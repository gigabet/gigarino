import { tKey } from '@/i18n/tKey'
import type { MarketKind, MarketPeriod } from '@/relay/__generated__/ListViewMarkets.graphql'
import type { KnownEnum } from '@/types'

type Column = {
  kind: KnownEnum<MarketKind>
  label: string
  /** Periods the column reads, in order of preference. Never falls back to another period. */
  periods: KnownEnum<MarketPeriod>[]
  /** Several lines are different markets (set 1, set 2...): show the lowest open one. */
  lowestLine?: boolean
}

const FULL_TIME: Column['periods'] = ['FULL_TIME', 'INCLUDING_OVERTIME']

/** Everything that can be a list column, keyed by column id. */
export const COLUMNS = {
  match_winner: { kind: 'match_winner', label: tKey('Match Winner'), periods: FULL_TIME },
  // ice hockey: 2-way incl. overtime, next to the regulation-time 3-way match_winner
  money_line: { kind: 'match_winner', label: tKey('Money Line'), periods: ['INCLUDING_OVERTIME'] },
  rest_of_game: { kind: 'rest_of_game', label: tKey('Rest of the Game'), periods: FULL_TIME },
  next_goal: { kind: 'next_goal', label: tKey('Next Goal'), periods: FULL_TIME },
  over_under: { kind: 'over_under', label: tKey('Over/Under'), periods: FULL_TIME },
  both_teams_to_score: {
    kind: 'both_teams_to_score',
    label: tKey('Both to Score'),
    periods: FULL_TIME,
  },
  double_chance: { kind: 'double_chance', label: tKey('Double Chance'), periods: FULL_TIME },
  draw_no_bet: { kind: 'draw_no_bet', label: tKey('Draw No Bet'), periods: FULL_TIME },
  handicap: { kind: 'handicap', label: tKey('Handicap'), periods: FULL_TIME },
  set_handicap: { kind: 'set_handicap', label: tKey('Set Handicap'), periods: FULL_TIME },
  total_odd_even: { kind: 'total_odd_even', label: tKey('Even/Odd'), periods: FULL_TIME },
  set_winner: {
    kind: 'set_winner',
    label: tKey('Set Winner'),
    periods: FULL_TIME,
    lowestLine: true,
  },
} as const satisfies Record<string, Column>

/** Id of a list column (see `COLUMNS`). */
export type ColumnKind = keyof typeof COLUMNS

/** Columns shown in a list row (matches marketVisibility in list-view-markets). */
export const MAX_COLUMNS = 4

/** Scope used by lists that mix sports (favourites, chronological live). */
export const MIXED_SCOPE = 'mixed'

/**
 * `defaults` are the columns a row starts with (the first MAX_COLUMNS of them; fewer columns
 * leave the room to the team names). `menu` can be swapped in from the header dropdowns.
 * Only list what the feed actually sends for that sport.
 */
type SportColumns = { defaults: ColumnKind[]; menu: ColumnKind[] }
type ModeColumns = { prematch: SportColumns; live: SportColumns }

const same = (c: SportColumns): ModeColumns => ({ prematch: c, live: c })

// rest of the game / next goal only exist live
const FOOTBALL: ModeColumns = {
  prematch: {
    defaults: ['match_winner', 'over_under', 'both_teams_to_score', 'double_chance'],
    menu: ['draw_no_bet', 'handicap', 'total_odd_even'],
  },
  live: {
    defaults: ['match_winner', 'rest_of_game', 'next_goal', 'over_under'],
    menu: ['both_teams_to_score', 'double_chance', 'draw_no_bet', 'handicap', 'total_odd_even'],
  },
}

// prematch: no BTTS / double chance; live: football without the book (handicap)
const ESOCCER: ModeColumns = {
  prematch: { defaults: ['match_winner', 'over_under'], menu: ['handicap', 'draw_no_bet'] },
  live: {
    defaults: ['match_winner', 'rest_of_game', 'next_goal', 'over_under'],
    menu: ['both_teams_to_score', 'double_chance', 'draw_no_bet', 'total_odd_even'],
  },
}

// games handicap is `handicap` (set_handicap is never sent for tennis)
const TENNIS = same({
  defaults: ['match_winner', 'set_winner', 'over_under'],
  menu: ['handicap'],
})

const BASKETBALL: ModeColumns = {
  prematch: { defaults: ['match_winner', 'handicap', 'over_under', 'total_odd_even'], menu: [] },
  live: { defaults: ['match_winner', 'handicap', 'over_under'], menu: [] },
}

// match_winner = regulation 3-way (prematch only), money_line = incl. overtime
const ICE_HOCKEY: ModeColumns = {
  prematch: {
    defaults: ['match_winner', 'money_line', 'handicap', 'over_under', 'double_chance'],
    menu: ['draw_no_bet', 'total_odd_even'],
  },
  live: { defaults: ['money_line', 'handicap', 'over_under'], menu: [] },
}

const VOLLEYBALL: ModeColumns = {
  prematch: { defaults: ['match_winner', 'over_under', 'total_odd_even'], menu: ['set_handicap'] },
  live: { defaults: ['match_winner', 'over_under'], menu: ['set_handicap'] },
}

const HANDBALL: ModeColumns = {
  prematch: {
    defaults: ['match_winner', 'over_under', 'handicap'],
    menu: ['double_chance', 'draw_no_bet'],
  },
  live: { defaults: ['handicap', 'over_under', 'draw_no_bet'], menu: [] },
}

const TABLE_TENNIS = same({ defaults: ['match_winner', 'over_under'], menu: ['set_handicap'] })

// Generic esports (CS, LoL, Dota...): winner, map handicap, total maps.
const ESPORTS = same({ defaults: ['match_winner', 'handicap', 'over_under'], menu: [] })

// Lists that mix sports: what every sport sends.
const MIXED = same({ defaults: ['match_winner', 'over_under'], menu: [] })

const BY_SPORT: Record<string, ModeColumns> = {
  football: FOOTBALL,
  esoccer: ESOCCER,
  tennis: TENNIS,
  etennis: TENNIS,
  basketball: BASKETBALL,
  ebasketball: BASKETBALL,
  'ice-hockey': ICE_HOCKEY,
  'e-ice-hockey': ICE_HOCKEY,
  volleyball: VOLLEYBALL,
  handball: HANDBALL,
  'table-tennis': TABLE_TENNIS,
  esports: ESPORTS,
}

export function getMarketColumns(
  scope: string | null | undefined,
  live: boolean
): { defaults: ColumnKind[]; available: ColumnKind[] } {
  const sport = (scope && BY_SPORT[scope]) || MIXED
  const { defaults, menu } = live ? sport.live : sport.prematch
  return { defaults, available: [...defaults, ...menu] }
}

// keyed by the English market name the API sends, without the trailing line
export const MARKET_NAME: Record<string, string> = {
  'Fulltime Result': tKey('Fulltime Result'),
  'Over/Under': tKey('Over/Under'),
  'Both Teams to Score': tKey('Both Teams to Score'),
  'Draw No Bet': tKey('Draw No Bet'),
  'Double Chance': tKey('Double Chance'),
  Handicap: tKey('Handicap'),
  'Even/Odd': tKey('Even/Odd'),
}

export const OUTCOME_NAME: Record<string, string> = {
  over: tKey('Over'),
  under: tKey('Under'),
  yes: tKey('Yes'),
  no: tKey('No'),
  draw: tKey('Draw'),
  odd: tKey('Odd'),
  even: tKey('Even'),
  // next goal: no more goals (translated as "no goal")
  none: tKey('None'),
}

/** "Over/Under 4.5" -> "Over/Under" + "4.5" */
export function splitMarketName(name: string | null | undefined) {
  const m = name?.match(/^(.*?)\s*([+-]?\d+(?:\.\d+)?)?$/)
  return { base: m?.[1] ?? name ?? '', line: m?.[2] ?? null }
}
