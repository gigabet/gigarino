'use client'

import { format } from 'date-fns'
import { ChevronDownIcon } from 'lucide-react'
import { useState } from 'react'
import { graphql, useFragment } from 'react-relay'
import { getPeriodAt } from '@/app/live/helpers'
import { CompetitorBadge } from '@/components/competitor-badge'
import { CompetitorName } from '@/components/competitor-name'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/context/providers'
import { tKey } from '@/i18n/tKey'
import { cn, pairToHues } from '@/lib/utils'
import type { ResultRow$data, ResultRow$key } from '@/relay/__generated__/ResultRow.graphql'

const CALLED_OFF_LABEL: Record<string, string> = {
  CANCELLED: tKey('Cancelled'),
  ABANDONED: tKey('Abandoned'),
  POSTPONED: tKey('Postponed'),
}

const FOOTBALL = new Set(['football', 'esoccer'])

export default function ResultRow(props: { eventRef: ResultRow$key }) {
  const data = useFragment(
    graphql`
      fragment ResultRow on Event {
        sport {
          key
        }
        startTime
        homeCompetitor
        homeImageUrl
        homeCountryCode
        awayCompetitor
        awayImageUrl
        awayCountryCode
        result {
          status
          confirmed
          homeScore
          awayScore
          scoreText
          periodScores {
            period
            home
            away
          }
          scorers {
            name
            side
          }
          corners {
            home
            away
          }
          yellowCards {
            home
            away
          }
          redCards {
            home
            away
          }
        }
      }
    `,
    props.eventRef
  )
  const t = useT()
  const [open, setOpen] = useState(false)

  const result = data.result
  const sport = data.sport.key
  const [homeHue, awayHue] = pairToHues(data.homeCompetitor, data.awayCompetitor)

  const home = result?.homeScore
  const away = result?.awayScore
  const played = home != null && away != null
  const calledOff = result && result.status !== 'ENDED' ? CALLED_OFF_LABEL[result.status] : null
  const homeWon = played && home > away
  const awayWon = played && away > home

  // football settles on 90 minutes; the source's text then shows extra time / penalties
  const fullScore =
    FOOTBALL.has(sport) && played && result?.scoreText && result.scoreText !== `${home}-${away}`
      ? result.scoreText
      : null
  const stats = [
    { label: t('Corners'), value: result?.corners },
    { label: t('Yellow cards'), value: result?.yellowCards },
    { label: t('Red cards'), value: result?.redCards },
  ].filter(s => s.value != null)
  const hasDetails = !!result && (result.scorers.length > 0 || stats.length > 0 || !!fullScore)

  const sides = [
    {
      side: 'HOME',
      name: data.homeCompetitor,
      imageUrl: data.homeImageUrl,
      countryCode: data.homeCountryCode,
      hue: homeHue,
      score: home,
      won: homeWon,
    },
    {
      side: 'AWAY',
      name: data.awayCompetitor,
      imageUrl: data.awayImageUrl,
      countryCode: data.awayCountryCode,
      hue: awayHue,
      score: away,
      won: awayWon,
    },
  ] as const
  const [homeSide, awaySide] = sides
  const dim = (won: boolean) => (played && !won ? 'text-secondary' : 'text-foreground')

  const periods = result?.periodScores ?? []
  const periodLabel = (n: number) => t(getPeriodAt(sport, n)?.short ?? String(n))

  const time = (
    <div className='text-secondary flex shrink-0 flex-col text-xs'>
      <time suppressHydrationWarning dateTime={data.startTime}>
        {format(data.startTime, 'HH:mm')}
      </time>
      {result && !result.confirmed && (
        <span className='text-[0.65rem] text-amber-500' title={t('Not yet confirmed')}>
          {t('Provisional')}
        </span>
      )}
    </div>
  )
  const chevron = (
    <ChevronDownIcon
      className={cn(
        'text-secondary size-4 shrink-0 transition-transform',
        open && 'rotate-180',
        !hasDetails && 'invisible'
      )}
    />
  )
  const competitor = (s: (typeof sides)[number]) => (
    <div className={cn('flex min-w-0 items-center gap-2', dim(s.won))}>
      <CompetitorBadge
        compact
        sport={sport}
        // eslint-disable-next-line local-i18n/no-untranslated-api-string -- proper noun
        name={s.name}
        imageUrl={s.imageUrl}
        countryCode={s.countryCode}
        hue={s.hue}
      />
      {/* eslint-disable-next-line local-i18n/no-untranslated-api-string -- proper noun */}
      <CompetitorName sport={sport} name={s.name} />
    </div>
  )

  return (
    <div className='border-line-2 sm:glass-row border-b last:border-b-0 sm:rounded-2xl sm:border-b-0'>
      <button
        type='button'
        disabled={!hasDetails}
        aria-expanded={hasDetails ? open : undefined}
        onClick={() => setOpen(o => !o)}
        className='w-full py-3 text-left enabled:cursor-pointer sm:px-4'
      >
        {/* box score: one line per team, its period scores and total on the same line */}
        <div className='grid grid-cols-[3rem_minmax(0,1fr)_auto_auto_1rem] items-center gap-x-3 gap-y-1.5 text-sm'>
          <div className='row-span-2'>{time}</div>
          {competitor(homeSide)}
          {calledOff ? (
            <div className='col-span-2 row-span-2 justify-self-end'>
              <CalledOff label={t(calledOff)} />
            </div>
          ) : (
            <>
              <PeriodCells periods={periods} side='HOME' label={periodLabel} />
              <Total score={home} dim={played && !homeWon} />
            </>
          )}
          <div className='row-span-2'>{chevron}</div>
          {competitor(awaySide)}
          {!calledOff && (
            <>
              <PeriodCells periods={periods} side='AWAY' label={periodLabel} />
              <Total score={away} dim={played && !awayWon} />
            </>
          )}
        </div>
      </button>

      {open && result && (
        <div className='border-line flex flex-col gap-1.5 border-t py-3 text-xs sm:px-4'>
          {fullScore && (
            <DetailRow label={t('Full score')} home={null} away={null}>
              <span className='font-mono'>{fullScore}</span>
            </DetailRow>
          )}
          {result.scorers.length > 0 && (
            <DetailRow
              label={t('Goal scorer')}
              home={<Scorers scorers={result.scorers} side='HOME' />}
              away={<Scorers scorers={result.scorers} side='AWAY' />}
            />
          )}
          {stats.map(s => (
            <DetailRow
              key={s.label}
              label={s.label}
              home={<span className='font-mono'>{s.value?.home}</span>}
              away={<span className='font-mono'>{s.value?.away}</span>}
            />
          ))}
        </div>
      )}
    </div>
  )
}

type Periods = NonNullable<ResultRow$data['result']>['periodScores']

/** One team's score in each period; the period's higher score is highlighted. */
function PeriodCells(props: {
  periods: Periods
  side: 'HOME' | 'AWAY'
  label: (period: number) => string
}) {
  return (
    <div className='text-secondary flex gap-1 font-mono text-xs tabular-nums'>
      {props.periods.map(p => {
        const mine = props.side === 'HOME' ? p.home : p.away
        const theirs = props.side === 'HOME' ? p.away : p.home
        return (
          <span
            key={p.period}
            title={props.label(p.period)}
            className={cn('w-4 text-center sm:w-6', Number(mine) > Number(theirs) && 'text-foreground')}
          >
            {mine}
          </span>
        )
      })}
    </div>
  )
}

function Total(props: { score: number | null | undefined; dim: boolean }) {
  return (
    <span
      className={cn(
        'bg-surface-2 min-w-9 rounded-md px-1.5 py-0.5 text-center font-mono font-semibold tabular-nums',
        props.dim && 'text-secondary'
      )}
    >
      {props.score ?? '-'}
    </span>
  )
}

function CalledOff(props: { label: string }) {
  return (
    <span className='bg-surface-2 text-secondary shrink-0 rounded-full px-2.5 py-1 text-xs'>
      {props.label}
    </span>
  )
}

/** One line of the expanded match: home value | label | away value, under the row's columns. */
function DetailRow(
  props: React.PropsWithChildren<{
    label: string
    home: React.ReactNode
    away: React.ReactNode
  }>
) {
  return (
    <div className='grid grid-cols-[minmax(0,1fr)_8rem_minmax(0,1fr)] items-start gap-4'>
      <div className='text-right'>{props.home}</div>
      <div className='text-secondary text-center'>
        {props.label}
        {props.children && <div className='text-foreground'>{props.children}</div>}
      </div>
      <div>{props.away}</div>
    </div>
  )
}

function Scorers(props: {
  scorers: NonNullable<ResultRow$data['result']>['scorers']
  side: 'HOME' | 'AWAY'
}) {
  return (
    <ul>
      {props.scorers
        .filter(sc => sc.side === props.side)
        .map((sc, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a player can score twice
          <li key={i} className='text-foreground/90 truncate'>
            {/* eslint-disable-next-line local-i18n/no-untranslated-api-string -- proper noun */}
            {sc.name}
          </li>
        ))}
    </ul>
  )
}

export function ResultRowSkeleton() {
  return (
    <div className='flex items-center gap-4 py-3 sm:px-4'>
      <Skeleton className='h-3 w-10' />
      <div className='flex flex-1 flex-col gap-2'>
        <Skeleton className='h-4 w-40' />
        <Skeleton className='h-4 w-32' />
      </div>
      <Skeleton className='h-9 w-6' />
    </div>
  )
}
