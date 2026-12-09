import { describe, expect, it } from 'vitest'
import {
  COLUMNS,
  getMarketColumns,
  MAX_COLUMNS,
  MIXED_SCOPE,
  splitMarketName,
} from '@/lib/sport-markets'

const SPORTS = [
  'football',
  'esoccer',
  'tennis',
  'etennis',
  'basketball',
  'ebasketball',
  'ice-hockey',
  'e-ice-hockey',
  'volleyball',
  'table-tennis',
  'esports',
  MIXED_SCOPE,
]

describe('getMarketColumns', () => {
  it.each([[undefined], [null], [''], [MIXED_SCOPE], ['curling']])(
    'falls back to the markets every sport offers for scope %j',
    scope => {
      for (const live of [false, true]) {
        expect(getMarketColumns(scope, live).available).toEqual(['match_winner', 'over_under'])
      }
    }
  )

  it('only offers draw-based markets where a draw is possible', () => {
    for (const sport of ['tennis', 'basketball', 'volleyball', 'table-tennis', 'esports']) {
      for (const live of [false, true]) {
        const { available } = getMarketColumns(sport, live)
        expect(available).not.toContain('double_chance')
        expect(available).not.toContain('draw_no_bet')
        expect(available).not.toContain('both_teams_to_score')
      }
    }
    expect(getMarketColumns('ice-hockey', false).available).toContain('double_chance')
    expect(getMarketColumns('ice-hockey', false).available).not.toContain('both_teams_to_score')
  })

  it('offers rest of the game and next goal only live', () => {
    for (const sport of ['football', 'esoccer']) {
      expect(getMarketColumns(sport, true).defaults).toEqual([
        'match_winner',
        'rest_of_game',
        'next_goal',
        'over_under',
      ])
      expect(getMarketColumns(sport, false).available).not.toContain('rest_of_game')
      expect(getMarketColumns(sport, false).available).not.toContain('next_goal')
    }
  })

  it('uses the handicap kind each sport actually sends', () => {
    expect(getMarketColumns('tennis', false).available).toContain('handicap')
    expect(getMarketColumns('tennis', true).available).not.toContain('set_handicap')
    expect(getMarketColumns('volleyball', true).available).toContain('set_handicap')
    expect(getMarketColumns('table-tennis', false).available).toContain('set_handicap')
  })

  it('splits ice hockey 3-way and incl. overtime money line', () => {
    expect(getMarketColumns('ice-hockey', false).defaults.slice(0, 2)).toEqual([
      'match_winner',
      'money_line',
    ])
    expect(getMarketColumns('ice-hockey', true).defaults).toEqual([
      'money_line',
      'handicap',
      'over_under',
    ])
  })

  it('every list is duplicate-free, uses known columns, and has 1-4 defaults first', () => {
    for (const scope of SPORTS) {
      for (const live of [false, true]) {
        const { defaults, available } = getMarketColumns(scope, live)
        expect(new Set(available).size).toBe(available.length)
        expect(available.slice(0, defaults.length)).toEqual(defaults)
        expect(defaults.length).toBeGreaterThan(0)
        expect(Math.min(defaults.length, MAX_COLUMNS)).toBeLessThanOrEqual(4)
        for (const m of available) expect(COLUMNS).toHaveProperty(m)
      }
    }
  })
})

describe('splitMarketName', () => {
  it.each([
    ['Over/Under 4.5', 'Over/Under', '4.5'],
    ['Handicap -1.5', 'Handicap', '-1.5'],
    ['Handicap +1', 'Handicap', '+1'],
    ['Over/Under 220', 'Over/Under', '220'],
    ['Fulltime Result', 'Fulltime Result', null],
    ['Both Teams to Score', 'Both Teams to Score', null],
  ])('%j -> base %j, line %j', (name, base, line) => {
    expect(splitMarketName(name)).toEqual({ base, line })
  })

  it.each([[null], [undefined], ['']])('returns an empty base for %j', name => {
    expect(splitMarketName(name)).toEqual({ base: '', line: null })
  })
})
