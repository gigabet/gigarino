import { tKey } from '@/i18n/tKey'
import { MARKET_NAME, OUTCOME_NAME, splitMarketName } from '@/lib/sport-markets'
import type { SuspensionReason } from '@/relay/__generated__/MarketCard.graphql'
import type { MarketKind } from '@/relay/__generated__/MarketGroups.graphql'
import type { KnownEnum } from '@/types'

/** The `t` from `useT()` / `getT()`. */
type Translate = (key: string, params?: Record<string, string | number>) => string

/*
 * The API sends sport, market and outcome names in English and does not localise them, so they are
 * translated here. Every table value is the English text the API sends, wrapped in `tKey()` so the
 * extractor picks it up. Names that are not in a table (new sports, odd markets, team names,
 * correct scores) pass through as sent. The ESLint rule `local-i18n/no-untranslated-api-string`
 * flags rendering the raw API field instead of going through one of these.
 */

const has = (table: Record<string, string>, key: string) => Object.hasOwn(table, key)

// keyed by `Sport.key`
const SPORT_NAME: Record<string, string> = {
  football: tKey('Football'),
  tennis: tKey('Tennis'),
  'table_tennis': tKey('Table Tennis'),
  basketball: tKey('Basketball'),
  'ice_hockey': tKey('Ice Hockey'),
  volleyball: tKey('Volleyball'),
  handball: tKey('Handball'),
  'american-football': tKey('American Football'),
  baseball: tKey('Baseball'),
}

const SUSPENSION_REASON: Record<KnownEnum<SuspensionReason>, string> = {
  EVENT_CLOSED: tKey('Match closed'),
  EVENT_SUSPENDED: tKey('Match paused'),
  FEED_UNAVAILABLE: tKey('Live prices unavailable'),
  MARKET_SUSPENDED: tKey('Market paused'),
  NOT_OFFERED_LIVE: tKey('Not offered in play'),
  NO_PRICE: tKey('No price available'),
}

/** Why a selection or market is locked. Unknown (newer) reasons fall back to a generic text. */
export function translateSuspensionReason(t: Translate, reason: string) {
  return has(SUSPENSION_REASON, reason)
    ? t(SUSPENSION_REASON[reason as KnownEnum<SuspensionReason>])
    : t('Unavailable')
}

export function translateSportName(t: Translate, key: string, name: string) {
  return has(SPORT_NAME, key) ? t(SPORT_NAME[key]) : name
}

// keyed by `Market.kind`; exhaustive, so a kind added to the schema fails the typecheck until named
const MARKET_KIND_NAME: Record<KnownEnum<MarketKind>, string> = {
  anytime_goalscorer: tKey('Anytime Goalscorer'),
  away_over_under: tKey('Away Team Total'),
  both_teams_to_score: tKey('Both Teams to Score'),
  cards_both_teams: tKey('Both Teams to Get a Card'),
  cards_both_teams_red: tKey('Both Teams to Get a Red Card'),
  cards_over_under: tKey('Total Cards'),
  corners_3_way: tKey('Most Corners'),
  corners_away_over_under: tKey('Away Team Corners'),
  corners_bands: tKey('Corners Range'),
  corners_home_over_under: tKey('Home Team Corners'),
  corners_over_under: tKey('Total Corners'),
  correct_score: tKey('Correct Score'),
  correct_set_score: tKey('Set Betting'),
  deciding_set: tKey('Deciding Set'),
  double_chance: tKey('Double Chance'),
  double_chance_goals_range: tKey('Double Chance & Goals Range'),
  draw_no_bet: tKey('Draw No Bet'),
  first_goal: tKey('First Goal'),
  first_set_winner: tKey('First Set Winner'),
  game_winner: tKey('Game Winner'),
  goals_range: tKey('Goals Range'),
  handicap: tKey('Handicap'),
  highest_scoring_period: tKey('Highest Scoring Period'),
  home_over_under: tKey('Home Team Total'),
  last_goal: tKey('Last Goal'),
  match_winner: tKey('Match Winner'),
  next_goal: tKey('Next Goal'),
  over_under: tKey('Over/Under'),
  rest_of_game: tKey('Rest of the Game'),
  result_btts: tKey('Result & Both Teams to Score'),
  result_goals_range: tKey('Result & Goals Range'),
  result_total_goals: tKey('Result & Total Goals'),
  set_correct_score: tKey('Set Correct Score'),
  set_handicap: tKey('Set Handicap'),
  set_winner: tKey('Set Winner'),
  team_goals_range: tKey('Team Goals Range'),
  team_to_score: tKey('Team to Score'),
  teams_to_score: tKey('Teams to Score'),
  three_way_handicap: tKey('3-Way Handicap'),
  tied_after_regulation: tKey('Tied After Regulation'),
  total_goals_btts: tKey('Total Goals & Both Teams to Score'),
  total_odd_even: tKey('Even/Odd'),
  winning_margin: tKey('Winning Margin'),
}

/** Title for a family of markets. Kinds newer than this build fall back to the prettified slug. */
export function translateMarketKind(t: Translate, kind: MarketKind) {
  return has(MARKET_KIND_NAME, kind)
    ? t(MARKET_KIND_NAME[kind as KnownEnum<MarketKind>])
    : kind.replaceAll('_', ' ')
}

/** "Over/Under 2.5" -> the translated market name followed by the untouched line. */
export function translateMarketName(t: Translate, name: string) {
  const { base, line } = splitMarketName(name)
  if (!has(MARKET_NAME, base)) return name
  const label = t(MARKET_NAME[base])
  return line ? `${label} ${line}` : label
}

const SIDE_NAME: Record<string, string> = {
  home: tKey('Home'),
  away: tKey('Away'),
}

/** Label for an outcome `key` (`home`, `draw`, `over`...). Other keys (`2-1`) pass through. */
export function translateOutcomeKey(t: Translate, key: string) {
  if (has(OUTCOME_NAME, key)) return t(OUTCOME_NAME[key])
  if (has(SIDE_NAME, key)) return t(SIDE_NAME[key])
  return key
}

// the English words an outcome name is built from; each is also its own translation key
const OUTCOME_WORDS = new Set([...Object.values(OUTCOME_NAME), ...Object.values(SIDE_NAME)])

/**
 * "Over 2.5", "Home or Draw", "Home +1.5" -> translated, keeping the line. Use
 * `translateOutcomeKey` when the outcome `key` is at hand. Names with any other word (team names,
 * scores) pass through.
 */
export function translateOutcomeName(t: Translate, name: string) {
  const { base, line } = splitMarketName(name)
  const words = base.split(' or ')
  if (!words.every(word => OUTCOME_WORDS.has(word))) return name
  const label = words.map(word => t(word)).join(` ${t('or')} `)
  return line ? `${label} ${line}` : label
}

/*
 * Short tags. 1X2 notation is universal, so the tags are not translated. A market switches to them
 * when a translated label would not fit its cell (`fitOutcomeLabels`).
 */
const OUTCOME_TAG: Record<string, string> = { Home: '1', Draw: 'X', Away: '2' }
const OUTCOME_KEY_TAG: Record<string, string> = { home: '1', draw: 'X', away: '2' }

/** `home` -> `1`, `draw` -> `X`, `away` -> `2`. Other keys have no tag. */
export function shortOutcomeKey(key: string) {
  return has(OUTCOME_KEY_TAG, key) ? OUTCOME_KEY_TAG[key] : null
}

/** "Home" -> "1", "Home or Draw" -> "1X", "Home +1.5" -> "1 +1.5". Anything else has no tag. */
export function shortOutcomeName(name: string) {
  const { base, line } = splitMarketName(name)
  const tags = base.split(' or ').map(word => (has(OUTCOME_TAG, word) ? OUTCOME_TAG[word] : null))
  if (tags.some(tag => tag === null)) return null
  const tag = tags.join('')
  return line ? `${tag} ${line}` : tag
}

/**
 * Picks the text for the outcomes of one market. If any full label is longer than `maxChars`, and
 * every outcome has a short tag, all of them switch to the tag (mixing "1" with "Beraberlik" looks
 * broken); the full label moves to `title`. Pure and based on length only, so it renders the same
 * on the server and the client.
 */
export function fitOutcomeLabels(
  items: { label: string; short: string | null }[],
  maxChars: number
): { text: string; title?: string }[] {
  const useShort =
    items.some(item => item.label.length > maxChars) && items.every(item => item.short !== null)
  return items.map(item =>
    useShort && item.short !== null ? { text: item.short, title: item.label } : { text: item.label }
  )
}
