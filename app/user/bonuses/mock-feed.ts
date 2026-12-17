// TEMPORARY: mock reload bonuses to preview the bonus page's states. Delete this file and its import
// in app/user/context.ts once real promotions exist. Development only, never shipped.
import type { FeedItem } from '@/app/user/context'
import type { DepositMatchPromotion, PlayerClaim } from '@/types'

const day = 86_400_000
const at = (offset: number) => new Date(Date.now() + offset).toISOString()
const currency = process.env.NEXT_PUBLIC_CURRENCY ?? 'EUR'

/** The backoffice's "Reload bonus" template, with its recommended values */
const reload = (
  id: string,
  name: string,
  matchPct: number,
  cap: string
): DepositMatchPromotion => ({
  id,
  name,
  slug: `mock-${id}`,
  description: `Get a ${matchPct}% bonus on your deposit.`,
  type: 'DEPOSIT_MATCH',
  version: 1,
  validFrom: at(-3 * day),
  validUntil: at(5 * day),
  autoApplyOnTrigger: false,
  imageUrl: null,
  preview: null,
  rules: {
    matchPct,
    validProducts: ['SLOT', 'LIVE_CASINO'],
    eligibility: { minAccountAgeDays: 7 },
    triggerGuard: { minAmount: '500', excludedMethods: ['CREDIT_CARD', 'CRYPTO'] },
    caps: { maxBonusPerClaim: cap, maxClaimsPerPlayerPerDay: 1 },
    wagering: {
      bonusMultiplier: 5,
      contributions: [
        { category: 'SLOT', contributionPct: 100 },
        { category: 'LIVE_CASINO', contributionPct: 100 },
      ],
      validityDays: 14,
      maxWinMultiplier: 10,
      maxBetWhileWagering: '100',
    },
  },
})

const claim = (promotion: DepositMatchPromotion, c: Partial<PlayerClaim>): PlayerClaim => ({
  id: `claim-${promotion.id}`,
  promotionId: promotion.id,
  promotionVersion: 1,
  currency,
  status: 'ACTIVE',
  bonusAmount: '0',
  wageringRequired: '0',
  wageringProgress: '0',
  bonusBalance: '0',
  validUntil: null,
  claimedAt: at(-2 * day),
  resolved: { type: 'DEPOSIT_MATCH' },
  promotion: null,
  ...c,
})

const unclaimed: DepositMatchPromotion = {
  ...reload('mock-reload', 'Reload Bonus', 50, '2500'),
  imageUrl: '/images/freebet-active.jpg',
  preview: {
    bonusAmount: '400.0000',
    currency,
    basis: {
      type: 'DEPOSIT_MATCH',
      basedOnDepositAmount: '800.0000',
      matchPct: 50,
      maxBonusPerClaim: '2500.0000',
      capApplied: false,
    },
  },
}

/** A sportsbook reload: only sports bets count, at odds of 1.50 or more */
const sports: DepositMatchPromotion = {
  ...reload('mock-matchday-reload', 'Matchday Reload', 100, '500'),
  description: 'Double your deposit for the weekend fixtures.',
  imageUrl: '/images/freebet-active.jpg',
}
sports.rules = {
  ...sports.rules,
  validProducts: ['SPORTS'],
  wagering: {
    ...sports.rules.wagering,
    contributions: [{ category: 'SPORTS', contributionPct: 100 }],
    minOddsPerSelection: '1.50',
  },
}

const active: DepositMatchPromotion = {
  ...reload('mock-weekend-reload', 'Weekend Reload', 50, '2500'),
  imageUrl: '/images/freebet-active.jpg',
}
const pending = reload('mock-midweek-reload', 'Midweek Reload', 25, '1000')

export const MOCK_FEED: FeedItem[] = [
  { promotion: unclaimed, claim: null },
  { promotion: sports, claim: null },
  {
    promotion: active,
    claim: claim(active, {
      bonusAmount: '400.0000',
      wageringRequired: '2000.0000',
      wageringProgress: '1240.0000',
      bonusBalance: '352.5000',
      activatedAt: at(-2 * day),
      validUntil: at(12 * day),
      resolved: {
        type: 'DEPOSIT_MATCH',
        bonusAmount: '400.0000',
        wageringRequired: '2000.0000',
        categoryContributions: active.rules.wagering.contributions,
        maxBetWhileWagering: '100',
        maxWinFromBonus: '8000',
        validityDays: 14,
        triggerDepositAmount: '800.0000',
      },
    }),
  },
  { promotion: pending, claim: claim(pending, { status: 'PENDING_TRIGGER', claimedAt: at(-day) }) },
]
