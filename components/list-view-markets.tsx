'use client'

import { atom, useAtomValue, useSetAtom } from 'jotai'
import { minBy, sortBy } from 'lodash'
import { LockKeyhole } from 'lucide-react'
import { Toggle } from 'radix-ui'
import { useCallback } from 'react'
import { graphql, useFragment } from 'react-relay'
import { OddDelta } from '@/components/odd-delta'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useHasOdd, useToggleOdd } from '@/context/betslip'
import { useUpDown } from '@/context/hooks'
import { useT } from '@/context/providers'
import {
  fitOutcomeLabels,
  shortOutcomeKey,
  translateOutcomeKey,
  translateSuspensionReason,
} from '@/lib/api-names'
import { COLUMNS, type ColumnKind, getMarketColumns, MAX_COLUMNS } from '@/lib/sport-markets'
import { cn, swap } from '@/lib/utils'
import type {
  ListViewMarket$data,
  ListViewMarket$key,
} from '@/relay/__generated__/ListViewMarket.graphql'
import type { ListViewMarkets$key, MarketKind } from '@/relay/__generated__/ListViewMarkets.graphql'

// Odds area: grows first (huge grow factor) up to a cap of its cells + gaps,
// so everything beyond the cap flows to the name block.
const MARKETS_COL =
  '@container/markets flex min-w-0 flex-[1_1_10.5rem] items-center justify-end gap-4 lg:flex-[1000_1_0%]'

// Cap per column count: n cells of 12.5rem (xl: 15rem) + 1rem gaps.
// Sports with fewer columns leave the rest to the team names.
const MARKETS_MAX_W = [
  'max-w-0',
  'max-w-50 xl:max-w-60',
  'max-w-104 xl:max-w-124',
  'max-w-158 xl:max-w-188',
  'max-w-212 xl:max-w-252',
]

// One odds column. No max-w: it fills the container.
export const MARKET_CELL = 'min-w-42 flex-1'

// Roughly how many characters of text-xs fit across MARKET_CELL, shared by its outcomes.
const CELL_CHARS = 26

// Teams + score block in a row
export const ROW_LEAD = 'min-w-0 shrink-0 grow basis-34 sm:basis-40 lg:basis-64'

// Tournament title block in a header row
// (lg: row lead basis + time column, gaps, separator and row padding = lead + 7.5rem)
export const HEADER_LEAD = 'min-w-0 shrink-0 grow basis-34 overflow-hidden sm:basis-44 lg:basis-94'

const marketVisibility = [
  '', // (10.5 + 1 + 10.5) + 11.5 + 11.5...
  'hidden @min-[22rem]/markets:flex', // 352px
  'hidden @min-[33.5rem]/markets:flex', // 536px
  'hidden @min-[45rem]/markets:flex', // 720px
]

// column selection per scope (a sport key, or MIXED_SCOPE)
const selectedMarketsByScope = atom<Record<string, ColumnKind[]>>({})

function useMarketColumns(scope: string | null | undefined, live: boolean) {
  const { defaults, available } = getMarketColumns(scope, live)
  const key = `${live ? 'live' : 'prematch'}:${scope ?? 'mixed'}`
  const stored = useAtomValue(selectedMarketsByScope)[key]
  const setAll = useSetAtom(selectedMarketsByScope)

  // as many columns as the sport has defaults; drop anything it doesn't offer,
  // then fill up from the defaults
  const count = Math.min(defaults.length, MAX_COLUMNS)
  const selected = (stored ?? []).filter(k => available.includes(k)).slice(0, count)
  for (const k of available) {
    if (selected.length >= count) break
    if (!selected.includes(k)) selected.push(k)
  }

  const choose = useCallback(
    (index: number, value: ColumnKind) =>
      setAll(prev => {
        const current = prev[key] ?? selected
        const target = current.indexOf(value)
        const next =
          target === -1
            ? current.map((m, i) => (i === index ? value : m))
            : swap(current, index, target)
        return { ...prev, [key]: next }
      }),
    [setAll, key, selected]
  )

  return { selected, available, choose, width: MARKETS_MAX_W[count] }
}

type PickableMarket = {
  kind: MarketKind
  period: string
  line: unknown
  outcomes: ReadonlyArray<{ price: unknown; status: string }>
}

/**
 * One market per column: the column's first period that has one (never another period),
 * then the main line, or for per-set markets the lowest open set.
 */
function pickMarket<T extends PickableMarket>(
  markets: ReadonlyArray<T>,
  column: ColumnKind
): T | null {
  const spec: { kind: string; periods: readonly string[]; lowestLine?: boolean } = COLUMNS[column]
  const all = markets.filter(m => m.kind === spec.kind)
  const period = spec.periods.find(p => all.some(m => m.period === p))
  const pool = all.filter(m => m.period === period)
  if (pool.length < 2 || pool.some(m => m.line == null)) return pool[0] ?? null

  if (spec.lowestLine) {
    const open = pool.filter(m => m.outcomes.some(o => o.status === 'OPEN'))
    return minBy(open.length > 0 ? open : pool, m => Number(m.line)) ?? null
  }

  const spread = (m: T) => {
    const prices = m.outcomes.map(o => Number(o.price))
    return Math.max(...prices) - Math.min(...prices)
  }
  return minBy(pool, spread) ?? null
}

export function ListViewMarkets(props: {
  event: ListViewMarkets$key
  scope?: string
  live?: boolean
}) {
  const data = useFragment(
    graphql`
      fragment ListViewMarkets on Event {
        sport {
          key
        }
        markets {
          id
          kind
          period
          line
          outcomes {
            price
            status
          }
          ...ListViewMarket
        }
      }
    `,
    props.event
  )

  const { selected, width } = useMarketColumns(props.scope ?? data?.sport.key, !!props.live)

  if (!data?.markets) return <div className='ml-auto grow' />

  const sortedMarkets = selected.map(kind => pickMarket(data.markets, kind))

  return (
    <div className={cn(MARKETS_COL, width, 'lg:order-4')}>
      {sortedMarkets.map((market, i) =>
        market ? (
          <Market key={market.id} className={marketVisibility[i] ?? 'hidden'} market={market} />
        ) : (
          <div
            key={selected[i]}
            className={cn(MARKET_CELL, 'flex h-15 gap-1', marketVisibility[i] ?? 'hidden')}
          />
        )
      )}
    </div>
  )
}
export function ListViewMarketsSkeleton(props: { scope?: string; live?: boolean }) {
  const { selected, width } = useMarketColumns(props.scope, !!props.live)
  return (
    <div className={cn(MARKETS_COL, width, 'lg:order-4')}>
      {selected.map((kind, i) => (
        <MarketSkeleton key={kind} className={marketVisibility[i] ?? 'hidden'} />
      ))}
    </div>
  )
}

export function ListViewMarketDropdowns(props: { sport?: string | null; live?: boolean }) {
  const { selected, available, choose, width } = useMarketColumns(props.sport, !!props.live)
  const t = useT()

  return (
    <div className={cn(MARKETS_COL, width, 'text-foreground')}>
      {selected.map((market, i) => (
        <Select key={market} value={market} onValueChange={(v: ColumnKind) => choose(i, v)}>
          <SelectTrigger className={cn(MARKET_CELL, marketVisibility[i] ?? 'hidden')} size='sm'>
            <SelectValue>{t(COLUMNS[market].label)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {available.map(kind => (
              <SelectItem key={kind} value={kind}>
                {t(COLUMNS[kind].label)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
    </div>
  )
}

function Market(props: { className?: string; market: ListViewMarket$key }) {
  const t = useT()
  const data = useFragment(
    graphql`
      fragment ListViewMarket on Market {
        kind
        line
        outcomes {
          id
          index
          key
          price
          status
          suspensionReason
        }
      }
    `,
    props.market
  )

  const lineFor = (outcomeKey: string): string | null => {
    if (data.line == null) return null
    const n = Number(data.line)
    if (Number.isNaN(n)) return null

    if (data.kind === 'over_under') return String(n)

    if (data.kind === 'handicap' || data.kind === 'set_handicap') {
      const v = outcomeKey === 'home' ? n : outcomeKey === 'away' ? -n : null
      if (v === null) return null
      return v > 0 ? `+${v}` : String(v)
    }

    return null
  }

  const outcomes = sortBy(data.outcomes, e => e.index)
  const labels = fitOutcomeLabels(
    outcomes.map(odd => {
      const line = lineFor(odd.key)
      const withLine = (text: string) => (line ? `${text} ${line}` : text)
      const tag = shortOutcomeKey(odd.key)
      return {
        label: withLine(translateOutcomeKey(t, odd.key)),
        short: tag && withLine(tag),
      }
    }),
    Math.floor(CELL_CHARS / outcomes.length)
  )

  return (
    <div className={cn(MARKET_CELL, 'flex h-15 gap-1', props.className)}>
      {outcomes.map((odd, i) => (
        <OddToggle key={odd.id} odd={odd} label={labels[i].text} title={labels[i].title} />
      ))}
    </div>
  )
}

function OddToggle(props: {
  odd: ListViewMarket$data['outcomes'][number]
  label: string
  /** The full label, when `label` is a short tag. */
  title?: string
}) {
  const hasOdd = useHasOdd()
  const toggleOdd = useToggleOdd()
  const upDown = useUpDown(Number(props.odd.price))
  const t = useT()
  const reason = props.odd.suspensionReason
    ? translateSuspensionReason(t, props.odd.suspensionReason)
    : undefined

  return (
    // a locked toggle ignores the pointer, so the hover text sits on this wrapper
    <div className='flex flex-1' title={reason}>
      <Toggle.Root
        suppressHydrationWarning
        className={cn(
          'group not-data-[state=on]:not-dark:hover:bg-foreground/8 not-data-[state=on]:not-dark:hover:border-line-3 dark:hover:bg-brand-tint dark:hover:border-brand/60 data-[state=on]:border-brand data-[state=on]:bg-brand-tint not-dark:data-[state=on]:panel not-dark:data-[state=on]:panel-lime not-dark:data-[state=on]:border-line-2 border-control-border bg-control flex flex-1 flex-col items-center justify-center gap-1 rounded-lg border transition-all disabled:pointer-events-none disabled:opacity-40',
          'dark:data-[state=on]:glow-sm',
          upDown === 'up' && 'animate-odds-flash-up',
          upDown === 'down' && 'animate-odds-flash-down'
        )}
        pressed={hasOdd(props.odd.id)}
        onPressedChange={() => toggleOdd(props.odd.id)}
        disabled={props.odd.status !== 'OPEN'}
      >
        <span
          title={props.title}
          className='group-data-[state=on]:text-foreground text-secondary group-data-[state=on]:text-glow-fg max-w-full text-xs capitalize'
        >
          {props.label}
        </span>
        <span className='group-data-[state=on]:text-brand text-foreground group-data-[state=on]:text-glow-sm relative flex flex-col items-center justify-center gap-1 text-sm font-semibold'>
          {props.odd.status === 'OPEN' ? (
            <>
              <span suppressHydrationWarning>{Number(props.odd.price).toFixed(2)}</span>
              <OddDelta price={Number(props.odd.price)} />
            </>
          ) : (
            <>
              <LockKeyhole className='size-3' />
              {reason && <span className='sr-only'>{reason}</span>}
            </>
          )}
        </span>
      </Toggle.Root>
    </div>
  )
}

function MarketSkeleton(props: { className?: string }) {
  return (
    <div className={cn(MARKET_CELL, 'flex h-15 gap-1', props.className)}>
      <Skeleton className='h-full w-full flex-1' />
      <Skeleton className='h-full w-full flex-1' />
      <Skeleton className='h-full w-full flex-1' />
    </div>
  )
}
