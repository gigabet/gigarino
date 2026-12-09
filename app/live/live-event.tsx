'use client'

import { BanIcon, TriangleAlert } from 'lucide-react'
import Link from 'next/link'
import { useEffect } from 'react'
import { MdSignalWifiStatusbarConnectedNoInternet1 } from 'react-icons/md'
import { graphql, useFragment } from 'react-relay'
import { GoalBadge, hasGoals } from '@/app/live/goal-badge'
import { getPeriod, isTiebreak, useNow, useNowSelector } from '@/app/live/helpers'
import { FINISHED } from '@/app/live/live-state'
import { useLiveRowRegistration } from '@/app/live/live-subscriptions'
import { useRefetchBatcher, useRefetchRegistration } from '@/app/live/refetch-context'
import { ServeDot } from '@/app/live/serve-dot'
import { CompetitorBadge } from '@/components/competitor-badge'
import { CompetitorName } from '@/components/competitor-name'
import { FavouriteButton } from '@/components/favourite-button'
import { ListViewMarkets, ROW_LEAD } from '@/components/list-view-markets'
import { TrackerButton } from '@/components/tracker-button'
import { buttonVariants } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useGoalFlash } from '@/context/hooks'
import { useT } from '@/context/providers'
import { tKey } from '@/i18n/tKey'
import { cn, pairToHues } from '@/lib/utils'
import type { LiveEvent$key } from '@/relay/__generated__/LiveEvent.graphql'
import type { LiveScore$key } from '@/relay/__generated__/LiveScore.graphql'
import type { LiveTeams$key } from '@/relay/__generated__/LiveTeams.graphql'
import type { LiveTime$key } from '@/relay/__generated__/LiveTime.graphql'

const STATUS_LABEL: Record<string, string> = {
  ENDED: tKey('Ended'),
  CANCELLED: tKey('Cancelled'),
  ABANDONED: tKey('Abandoned'),
  POSTPONED: tKey('Postponed'),
}

export default function LiveEvent(props: { eventRef: LiveEvent$key; scope?: string }) {
  const event = useFragment(
    graphql`
      fragment LiveEvent on Event {
        id
        homeCompetitor
        awayCompetitor
        homeScore
        awayScore
        tradingStatus
        oddCount
        ...LiveTime
        ...LiveTeams
        ...LiveScore
        ...ListViewMarkets
        ...FavouriteButton
        ...TrackerButton
      }
    `,
    props.eventRef
  )

  useLiveRowRegistration(event.id)
  useRefetchRegistration(event.id)

  const stale = useIsStale(event)
  const suspended = stale || event.tradingStatus !== 'OPEN'

  return (
    <div
      className={cn(
        'sport-texture group border-line-2 sm:border-line sm:glass-row relative flex h-32 flex-col gap-2 overflow-hidden border-b py-3 last:border-b-0 max-sm:overflow-visible sm:gap-3 sm:rounded-2xl sm:border-b-0 sm:px-4 lg:h-27 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-4 lg:px-5',
        suspended && 'opacity-60'
      )}
    >
      <div className='relative flex items-center gap-4 lg:contents'>
        <Link
          href={`/live/event/${event.id}`}
          className={cn(
            ROW_LEAD,
            'flex justify-between text-xs sm:gap-2 sm:text-sm lg:order-3 lg:ml-1'
          )}
          prefetch={false}
        >
          <LiveTeams event={event} />
          <LiveScore event={event} />
        </Link>
        <ListViewMarkets event={event} scope={props.scope} live />
      </div>

      <div className='relative flex items-center justify-between gap-4 lg:contents'>
        <div className='text-secondary shrink-0 text-xs leading-relaxed lg:order-1 lg:w-16 lg:text-center'>
          <div className='flex flex-col items-center justify-center gap-1.5'>
            {/* <span className='relative inline-flex size-1.5'>
              <span className='bg-destructive absolute inline-flex size-full animate-ping rounded-full opacity-75' />
              <span className='bg-destructive relative inline-flex size-1.5 rounded-full' />
            </span> */}

            <LiveTime event={event} />
            {/* <span className='text-muted-foreground text-[0.5rem]'>
              widget:{event.sportradarMatchId ?? 'null'}
            </span> */}
          </div>
        </div>

        <div className='flex items-center lg:order-5 lg:w-29 lg:justify-between'>
          <TrackerButton event={event} />
          <Link
            href={`/live/event/${event.id}`}
            className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            prefetch={false}
          >
            +{event.oddCount}
          </Link>
          <FavouriteButton event={event} />
        </div>
      </div>

      <Separator orientation='vertical' className='hidden lg:order-2 lg:block' />
    </div>
  )
}

const STALE_AFTER_MS = 2 * 60_000

function useLiveTimeData(event: LiveTime$key) {
  return useFragment(
    graphql`
      fragment LiveTime on Event {
        id
        status
        period
        clockRunning
        clockDirection
        clockElapsedSeconds
        clockAnchorAt
        liveSeenAt
        tradingStatus
      }
    `,
    event
  )
}

function useRefreshWhenStale(id: string, stale: boolean) {
  const batcher = useRefetchBatcher()
  useEffect(() => {
    if (stale) batcher.refresh(id)
  }, [stale, batcher, id])
}

/**
 * Staleness only. Ticks internally but re-renders the caller solely when the
 * boolean flips, so rows don't repaint every second.
 */
export function useIsStale(event: LiveTime$key) {
  const data = useLiveTimeData(event)
  const finished = FINISHED.has(data.status)
  const seenAt = data.liveSeenAt ? Date.parse(data.liveSeenAt) : null
  const watching = seenAt !== null && !finished

  const stale = useNowSelector(
    now => seenAt !== null && !finished && now > seenAt + STALE_AFTER_MS,
    watching
  )

  useRefreshWhenStale(data.id, stale)
  return stale
}

/** Ticking clock. Use only in leaves that actually display the time. */
export function useLiveClock(event: LiveTime$key) {
  const data = useLiveTimeData(event)

  const finished = FINISHED.has(data.status)
  const seenAt = data.liveSeenAt ? Date.parse(data.liveSeenAt) : null
  const running = data.clockRunning && !finished && seenAt !== null
  const now = useNow(running)

  // Never extrapolate past the last server confirmation + grace.
  const horizon = seenAt !== null ? seenAt + STALE_AFTER_MS : now
  const effectiveNow = Math.min(now, horizon)
  const stale = seenAt !== null && !finished && now > horizon

  let seconds = data.clockElapsedSeconds
  if (seconds != null && running && data.clockAnchorAt) {
    const delta = Math.max(0, (effectiveNow - Date.parse(data.clockAnchorAt)) / 1000)
    seconds = data.clockDirection === 'DOWN' ? Math.max(0, seconds - delta) : seconds + delta
  }

  useRefreshWhenStale(data.id, stale)

  return { data, finished, seconds, stale }
}

export function LiveTime(props: { event: LiveTime$key; aside?: boolean; className?: string }) {
  const { data, finished, seconds, stale } = useLiveClock(props.event)
  const t = useT()

  if (finished) {
    return (
      <div className={cn('flex items-center gap-1.5', props.className)}>
        <div className='bg-subtle size-2 rounded-full' />
        <span className='text-foreground'>{t(STATUS_LABEL[data.status] ?? 'Ended')}</span>
      </div>
    )
  }

  const mins = Math.floor((seconds ?? 0) / 60)
  const secs = Math.floor((seconds ?? 0) % 60)

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-1',
        props.aside ? 'flex-row' : 'flex-row gap-2 lg:flex-col lg:gap-1',
        props.className
      )}
    >
      <div className='text-foreground flex items-center gap-1.5'>
        {!stale && (
          <>
            <div className='relative flex shrink-0 items-center justify-center'>
              <div className='bg-danger absolute size-2 animate-ping rounded-full' />
              <div className='bg-danger size-2 rounded-full' />
            </div>
            {seconds !== null ? (
              <time className='text-foreground font-mono'>
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </time>
            ) : (
              <span>{t('Live')}</span>
            )}
          </>
        )}
        {stale && <MdSignalWifiStatusbarConnectedNoInternet1 className='text-destructive size-5' />}
      </div>
      {!props.aside && seconds !== null && data.period && <span className='lg:hidden'>·</span>}
      {data.period && <div>{t(getPeriod(data.period).long)}</div>}
      {data.tradingStatus === 'SUSPENDED' && (
        <div className='text-warning flex items-center gap-1 truncate text-[0.6rem]'>
          <TriangleAlert className='size-3' /> <span>{t('Suspended')}</span>
        </div>
      )}
      {data.tradingStatus === 'CLOSED' && (
        <div className='text-destructive flex items-center gap-1 truncate text-[0.6rem]'>
          <BanIcon className='size-3' /> <span>{t('Closed')}</span>
        </div>
      )}
    </div>
  )
}

export function LiveTeams(props: { event: LiveTeams$key }) {
  const data = useFragment(
    graphql`
      fragment LiveTeams on Event {
        sport {
          key
        }
        homeCompetitor
        homeImageUrl
        homeCountryCode
        awayCompetitor
        awayImageUrl
        awayCountryCode
        status
        serving
        redCards {
          home
          away
        }
      }
    `,
    props.event
  )

  const [homeHue, awayHue] = pairToHues(data.homeCompetitor, data.awayCompetitor)
  const live = data.status === 'LIVE'

  // LiveTeams
  return (
    <div className='flex min-w-0 flex-col justify-center gap-2'>
      {/* home */}
      <div className='relative flex h-6 items-center gap-2'>
        {live && <ServeDot margin active={data.serving === 'HOME'} sport={data.sport.key} />}
        <CompetitorBadge
          compact
          sport={data.sport.key}
          name={data.homeCompetitor}
          imageUrl={data.homeImageUrl}
          countryCode={data.homeCountryCode}
          hue={homeHue}
        />
        <CompetitorName sport={data.sport.key} name={data.homeCompetitor} />
        <RedCardMark count={data.redCards?.home} />
      </div>
      {/* away */}
      <div className='relative flex h-6 items-center gap-2'>
        {live && <ServeDot margin active={data.serving === 'AWAY'} sport={data.sport.key} />}
        <CompetitorBadge
          compact
          sport={data.sport.key}
          name={data.awayCompetitor}
          imageUrl={data.awayImageUrl}
          countryCode={data.awayCountryCode}
          hue={awayHue}
        />
        <CompetitorName sport={data.sport.key} name={data.awayCompetitor} />
        <RedCardMark count={data.redCards?.away} />
      </div>
    </div>
  )
}

/** Pure formatting, so it takes the count verbatim instead of a fragment. */
function RedCardMark(props: { count: number | undefined }) {
  const t = useT()
  if (!props.count) return null

  return (
    <span
      role='img'
      title={t('Red cards')}
      aria-label={t('Red cards')}
      className='flex shrink-0 items-center gap-0.5 text-[0.65rem] font-bold'
    >
      <span className='bg-danger rounded-2xs h-3 w-2' />
      {props.count > 1 && props.count}
    </span>
  )
}

const CELL = 'flex h-6 min-w-3 items-center justify-center sm:min-w-4'

// two h-6 cells with gap-y-2, so every column lines up with the rows in LiveTeams
function Column(props: { home: React.ReactNode; away: React.ReactNode; className?: string }) {
  return (
    <div className={cn('grid grid-cols-1 gap-y-2', props.className)}>
      <span className={CELL}>{props.home}</span>
      <span className={CELL}>{props.away}</span>
    </div>
  )
}

// scored in sets: the period columns already show them, and the feed's total is unreliable
export const SET_SPORTS = new Set(['tennis', 'etennis', 'volleyball', 'table-tennis'])
/** `compact` (sidebar strip): the phone layout at every width, i.e. the running score only, plus
 * the set in play for set sports; no half/quarter columns. */
export function LiveScore(props: { event: LiveScore$key; compact?: boolean }) {
  const t = useT()
  const data = useFragment(
    graphql`
      fragment LiveScore on Event {
        status
        sport {
          key
        }
        homeScore
        awayScore
        serving
        pointScore {
          home
          away
        }
        periodScores {
          period
          home
          away
        }
      }
    `,
    props.event
  )

  const live = data.status === 'LIVE'
  const inSets = SET_SPORTS.has(data.sport.key)
  const enabled = live && hasGoals(data.sport.key)
  const emphasiseLast = live && inSets
  const current = data.periodScores.length - 1
  const showTotal = !inSets || data.periodScores.length === 0

  const tiebreak =
    live && !!data.pointScore && isTiebreak(data.pointScore.home, data.pointScore.away)

  return (
    <div className='relative ml-auto flex shrink-0 items-start gap-2 pl-3 font-mono font-semibold sm:gap-3'>
      {live && data.serving && (
        <Column
          home={<ServeDot active={data.serving === 'HOME'} sport={data.sport.key} />}
          away={<ServeDot active={data.serving === 'AWAY'} sport={data.sport.key} />}
          // phones: the dot hangs in the margin left of the names (see LiveTeams) instead
          className='max-sm:hidden'
        />
      )}

      {data.periodScores.length > 0 && !(props.compact && !inSets) && (
        <div
          className={cn(
            'text-secondary flex gap-1.5 text-xs font-normal sm:gap-2',
            // no room for quarters/periods next to the names on phones; the total remains
            !inSets && 'max-sm:hidden'
          )}
        >
          {data.periodScores.map((p, i) =>
            // sets: on phones (and when compact) only the set in play stays
            props.compact && i !== current ? null : (
              <Column
                key={p.period}
                home={p.home}
                away={p.away}
                className={cn(
                  emphasiseLast && i === current && 'text-foreground font-semibold',
                  inSets && i !== current && 'max-sm:hidden'
                )}
              />
            )
          )}
        </div>
      )}

      {live && data.pointScore && (
        <div className='relative'>
          {tiebreak && (
            <span
              title={t('Tiebreak')}
              className='bg-primary/15 text-brand not-dark:bg-primary not-dark:text-primary-foreground absolute -top-3.5 left-3 rounded px-1 text-[0.55rem] leading-4 font-bold tracking-wide uppercase'
            >
              {t('TB')}
            </span>
          )}
          <Column
            home={data.pointScore.home}
            away={data.pointScore.away}
            className='text-brand not-dark:text-lime-deep border-line-2 border-l pl-2 text-xs sm:pl-3'
          />
        </div>
      )}

      {showTotal && (
        <div className='grid grid-cols-1 gap-y-2 text-xs'>
          <ScoreCell value={data.homeScore} enabled={enabled} />
          <ScoreCell value={data.awayScore} enabled={enabled} />
        </div>
      )}
    </div>
  )
}

function ScoreCell(props: { value: number | null | undefined; enabled: boolean }) {
  const goalId = useGoalFlash(props.value, props.enabled)

  return (
    <span
      className={cn('relative flex h-6 items-center transition-colors', goalId && 'text-brand')}
      suppressHydrationWarning
    >
      <GoalBadge goalId={goalId} />
      {props.value ?? '-'}
    </span>
  )
}

export function LiveEventSkeleton() {
  return <div className='bg-muted h-32 w-full animate-pulse rounded-xl lg:h-27' />
}
