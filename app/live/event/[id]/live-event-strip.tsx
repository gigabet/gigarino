'use client'

import { sortBy } from 'lodash'
import { LockKeyhole } from 'lucide-react'
import Link from 'next/link'
import { Toggle } from 'radix-ui'
import { graphql, useFragment } from 'react-relay'
import { LiveScore, LiveTeams, LiveTime } from '@/app/live/live-event'
import { useLiveRowRegistration } from '@/app/live/live-subscriptions'
import { useRefetchRegistration } from '@/app/live/refetch-context'
import { OddDelta } from '@/components/odd-delta'
import { useHasOdd, useToggleOdd } from '@/context/betslip'
import { useUpDown } from '@/context/hooks'
import { useT } from '@/context/providers'
import { translateOutcomeName } from '@/lib/api-names'
import { cn } from '@/lib/utils'
import type { LiveEventStrip$key } from '@/relay/__generated__/LiveEventStrip.graphql'
import type { LiveStripMarket$key } from '@/relay/__generated__/LiveStripMarket.graphql'
import type { LiveStripOdd$key } from '@/relay/__generated__/LiveStripOdd.graphql'
import type { LiveStripOdds$key } from '@/relay/__generated__/LiveStripOdds.graphql'

export default function LiveEventStrip(props: { event: LiveEventStrip$key; active: boolean }) {
  const data = useFragment(
    graphql`
      fragment LiveEventStrip on Event {
        id
        tradingStatus
        ...LiveTime
        ...LiveTeams
        ...LiveScore
        ...LiveStripOdds
      }
    `,
    props.event
  )

  useLiveRowRegistration(data.id)
  useRefetchRegistration(data.id)
  const t = useT()

  return (
    <div
      className={cn(
        'relative flex flex-col gap-2 rounded-xl border p-3 transition-colors',
        props.active
          ? 'border-brand bg-brand-tint glow-sm not-dark:bg-surface not-dark:ring-primary not-dark:border-transparent not-dark:ring-2 not-dark:ring-inset'
          : 'border-control-border bg-control hover:border-line-3',
        data.tradingStatus === 'SUSPENDED' && 'opacity-60'
      )}
    >
      {props.active && (
        <span className='bg-primary text-primary-foreground absolute -top-2 left-3 rounded-full px-2 py-0.5 text-[0.6rem] font-bold tracking-wide uppercase'>
          {t('Viewing')}
        </span>
      )}
      <Link
        href={`/live/event/${data.id}`}
        replace
        aria-current={props.active || undefined}
        className={cn('flex flex-col gap-2 text-xs', props.active && 'pointer-events-none')}
      >
        <div className='text-secondary text-[0.65rem]'>
          <LiveTime event={data} aside />
        </div>
        <div className='flex min-w-0 justify-between gap-2'>
          <LiveTeams event={data} />
          <LiveScore event={data} compact />
        </div>
      </Link>

      <LiveStripOdds event={data} />
    </div>
  )
}

function LiveStripOdds(props: { event: LiveStripOdds$key }) {
  const data = useFragment(
    graphql`
      fragment LiveStripOdds on Event {
        tradingStatus
        mainMarkets: markets(groups: [MAIN]) {
          id
          kind
          ...LiveStripMarket
        }
      }
    `,
    props.event
  )

  const market =
    data.mainMarkets.find(m => m.kind === 'match_winner') ?? data.mainMarkets[0] ?? null
  if (!market) return null

  return <LiveStripMarket market={market} suspended={data.tradingStatus === 'SUSPENDED'} />
}

function LiveStripMarket(props: { market: LiveStripMarket$key; suspended: boolean }) {
  const market = useFragment(
    graphql`
      fragment LiveStripMarket on Market {
        outcomes {
          id
          index
          ...LiveStripOdd
        }
      }
    `,
    props.market
  )

  return (
    <div className='flex gap-1.5'>
      {sortBy(market.outcomes, o => o.index).map(outcome => (
        <LiveStripOdd key={outcome.id} outcome={outcome} suspended={props.suspended} />
      ))}
    </div>
  )
}

function LiveStripOdd(props: { outcome: LiveStripOdd$key; suspended: boolean }) {
  const outcome = useFragment(
    graphql`
      fragment LiveStripOdd on Outcome {
        id
        name
        price
        status
      }
    `,
    props.outcome
  )

  const hasOdd = useHasOdd()
  const toggleOdd = useToggleOdd()
  const upDown = useUpDown(Number(outcome.price))
  const t = useT()

  return (
    <Toggle.Root
      disabled={props.suspended || outcome.status !== 'OPEN'}
      suppressHydrationWarning
      className={cn(
        'group/odd not-data-[state=on]:not-dark:hover:bg-foreground/8 not-data-[state=on]:not-dark:hover:border-line-3 dark:hover:bg-brand-tint dark:hover:border-brand/60 data-[state=on]:border-brand data-[state=on]:bg-brand-tint not-dark:data-[state=on]:panel not-dark:data-[state=on]:panel-lime not-dark:data-[state=on]:border-line-2 border-control-border bg-control flex flex-1 flex-col items-center justify-center gap-0.5 rounded-lg border py-1.5 transition-all disabled:pointer-events-none disabled:opacity-40',
        'dark:data-[state=on]:glow-sm',
        upDown === 'up' && 'animate-odds-flash-up',
        upDown === 'down' && 'animate-odds-flash-down'
      )}
      pressed={hasOdd(outcome.id)}
      onPressedChange={() => toggleOdd(outcome.id)}
    >
      <span className='text-secondary group-data-[state=on]/odd:text-foreground text-[0.6rem]'>
        {translateOutcomeName(t, outcome.name)}
      </span>
      {props.suspended || outcome.status !== 'OPEN' ? (
        <LockKeyhole className='size-3' />
      ) : (
        <span
          className='text-foreground group-data-[state=on]/odd:text-brand relative text-xs font-semibold'
          suppressHydrationWarning
        >
          {Number(outcome.price).toFixed(2)}
          <OddDelta price={Number(outcome.price)} placement='side' className='text-[0.55rem]' />
        </span>
      )}
    </Toggle.Root>
  )
}
