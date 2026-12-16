import { useSyncExternalStore } from 'react'
import { type Environment, fetchQuery, graphql } from 'relay-runtime'
import { tKeysObj } from '@/i18n/tKey'
import type { HelpersServerTimeQuery } from '@/relay/__generated__/HelpersServerTimeQuery.graphql'
import type { MatchPeriod } from '@/relay/__generated__/LiveTime.graphql'

const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function subscribe(cb: () => void) {
  listeners.add(cb)
  timer ??= setInterval(
    () =>
      listeners.forEach(l => {
        l()
      }),
    250
  )
  return () => {
    listeners.delete(cb)
    if (listeners.size === 0) {
      clearInterval(timer)
      timer = undefined
    }
  }
}

const noop = () => () => {}
/** Server clock minus device clock in ms, so live clocks don't drift with a skewed device clock. */
let clockOffset = 0
// floored to the second so the snapshot is stable between ticks
const snapshot = () => Math.floor((Date.now() + clockOffset) / 1000) * 1000

const serverTimeQuery = graphql`
  query HelpersServerTimeQuery {
    serverTime
  }
`
const CLOCK_SAMPLES = 3

/**
 * Measures the device clock against `serverTime`: the fastest of a few round trips gives
 * offset = serverTime + roundTrip / 2 - now. Re-measures when the tab wakes up (sleep skews clocks).
 * Returns the cleanup, for a useEffect.
 */
export function syncServerClock(env: Environment) {
  let cancelled = false

  async function sync() {
    let best: { rtt: number; offset: number } | null = null
    for (let i = 0; i < CLOCK_SAMPLES && !cancelled; i++) {
      const sent = Date.now()
      try {
        const d = await fetchQuery<HelpersServerTimeQuery>(
          env,
          serverTimeQuery,
          {},
          { fetchPolicy: 'network-only' }
        ).toPromise()
        const received = Date.now()
        const rtt = received - sent
        if (d && (!best || rtt < best.rtt))
          best = { rtt, offset: Date.parse(d.serverTime) + rtt / 2 - received }
      } catch (e) {
        console.error('[server-clock] sync failed', e)
        return
      }
    }
    if (best && !cancelled) clockOffset = best.offset
  }

  const onVisibility = () => {
    if (document.visibilityState === 'visible') sync()
  }
  sync()
  document.addEventListener('visibilitychange', onVisibility)
  return () => {
    cancelled = true
    document.removeEventListener('visibilitychange', onVisibility)
  }
}

/** Current time, re-rendering once a second while `active`. Remount-safe: always fresh. */
export function useNow(active = true) {
  return useSyncExternalStore(active ? subscribe : noop, snapshot, snapshot)
}

/** Re-renders only when `select(now)` changes. */
export function useNowSelector<T>(select: (now: number) => T, active = true): T {
  const get = () => select(snapshot())
  return useSyncExternalStore(active ? subscribe : noop, get, get)
}

export function getPeriod(period: MatchPeriod | null | undefined) {
  switch (period) {
    case 'BREAK':
      return tKeysObj({ long: 'Break', short: 'Break' })
    case 'EXTRA_TIME':
      return tKeysObj({ long: 'Extra Time', short: 'ET' })
    case 'FIRST_HALF':
      return tKeysObj({ long: '1. Half', short: '1H' })
    case 'FIRST_PERIOD':
      return tKeysObj({ long: '1. Period', short: '1P' })
    case 'HALF_TIME':
      return tKeysObj({ long: 'Halftime', short: 'HT' })
    case 'PENALTIES':
      return tKeysObj({ long: 'Penalties', short: 'PEN' })
    case 'SECOND_HALF':
      return tKeysObj({ long: '2. Half', short: '2H' })
    case 'SECOND_PERIOD':
      return tKeysObj({ long: '2. Period', short: '2P' })
    case 'THIRD_PERIOD':
      return tKeysObj({ long: '3. Period', short: '3P' })
    case 'FIFTH_SET':
      return tKeysObj({ long: '5. Set', short: '5S' })
    case 'FIRST_SET':
      return tKeysObj({ long: '1. Set', short: '1S' })
    case 'FOURTH_PERIOD':
      return tKeysObj({ long: '4. Period', short: '4P' })
    case 'FOURTH_SET':
      return tKeysObj({ long: '4. Set', short: '4S' })
    case 'OVERTIME':
      return tKeysObj({ long: 'Overtime', short: 'OT' })
    case 'SECOND_SET':
      return tKeysObj({ long: '2. Set', short: '2S' })
    case 'THIRD_SET':
      return tKeysObj({ long: '3. Set', short: '3S' })
    case 'SIXTH_SET':
      return tKeysObj({ long: '6. Set', short: '6S' })
    case 'SEVENTH_SET':
      return tKeysObj({ long: '7. Set', short: '7S' })
    default:
      return { long: 'Live', short: 'Live' }
  }
}

const HALVES: MatchPeriod[] = ['FIRST_HALF', 'SECOND_HALF', 'EXTRA_TIME']
const QUARTERS: MatchPeriod[] = [
  'FIRST_PERIOD',
  'SECOND_PERIOD',
  'THIRD_PERIOD',
  'FOURTH_PERIOD',
  'OVERTIME',
]
const THIRDS: MatchPeriod[] = ['FIRST_PERIOD', 'SECOND_PERIOD', 'THIRD_PERIOD', 'OVERTIME']
const SETS: MatchPeriod[] = [
  'FIRST_SET',
  'SECOND_SET',
  'THIRD_SET',
  'FOURTH_SET',
  'FIFTH_SET',
  'SIXTH_SET',
  'SEVENTH_SET',
]

// what the n-th entry of Event.periodScores means, per sport
const PERIODS_BY_SPORT: Record<string, MatchPeriod[]> = {
  football: HALVES,
  esoccer: HALVES,
  basketball: QUARTERS,
  ebasketball: QUARTERS,
  'ice_hockey': THIRDS,
  'e_ice_hockey': THIRDS,
  tennis: SETS,
  etennis: SETS,
  volleyball: SETS,
  'table_tennis': SETS,
}

/** Names the n-th (1-based) entry of `periodScores`; null when the sport or index is unmapped. */
export function getPeriodAt(sport: string, n: number) {
  const period = PERIODS_BY_SPORT[sport]?.[n - 1]
  return period ? getPeriod(period) : null
}

const GAME_POINTS = new Set(['0', '15', '30', '40', 'A', 'AD'])

/**
 * In a tiebreak the feed switches from 0/15/30/40 to plain counts (1, 2, 3...),
 * so any other value means we are in one.
 */
export function isTiebreak(home: string, away: string) {
  return !GAME_POINTS.has(home) || !GAME_POINTS.has(away)
}
