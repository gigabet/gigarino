import {
  BadgePercent,
  Cake,
  CalendarHeart,
  Dices,
  Gift,
  HandCoins,
  type LucideIcon,
  PartyPopper,
  Undo2,
} from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import type { useT } from '@/context/providers'
import { tKeysObj } from '@/i18n/tKey'
import { formatBalance, formatBalanceBasic } from '@/lib/utils'
import type {
  CategoryContributionDto,
  PlayerClaim,
  Promotion,
  WageringRequirementDto,
} from '@/types'

export type Translate = ReturnType<typeof useT>
export type Category = CategoryContributionDto['category']

export const CATEGORY_LABEL = tKeysObj<Record<Category, string>>({
  SLOT: 'Slots',
  LIVE_CASINO: 'Live casino',
  SPORTS: 'Sports betting',
  LEVERAGED_GAME: 'Crash games',
  OTHER: 'Other games',
})

/** Payment method names are free-form provider strings; these are the ones worth translating */
const METHOD_LABEL = tKeysObj<Record<string, string>>({
  CREDIT_CARD: 'Credit card',
  DEBIT_CARD: 'Debit card',
  CRYPTO: 'Crypto',
  BANK_TRANSFER: 'Bank transfer',
  E_WALLET: 'E-wallet',
})

export const methodLabel = (t: Translate, method: string) =>
  METHOD_LABEL[method]
    ? t(METHOD_LABEL[method])
    : method.charAt(0) + method.slice(1).toLowerCase().replaceAll('_', ' ')

/** Amounts arrive as decimal strings: whole amounts drop the cents ("€500", "€12.50") */
export const money = (value: string | number | null | undefined, currency?: string) => {
  const n = Number(value ?? 0)
  return Number.isInteger(n) ? formatBalanceBasic(n, currency) : formatBalance(n, currency)
}

export const formatDate = (locale: string, date: string | Date) =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(date)
  )

/** "3 days" / "5 hours" / "12 minutes" until `date`, localised; null once it has passed */
export function timeUntil(locale: string, date: string | null | undefined) {
  if (!date) return null
  const ms = Date.parse(date) - Date.now()
  if (ms <= 0) return null
  const [value, unit] =
    ms >= 2 * 86_400_000
      ? [Math.floor(ms / 86_400_000), 'day']
      : ms >= 3_600_000
        ? [Math.floor(ms / 3_600_000), 'hour']
        : [Math.max(1, Math.floor(ms / 60_000)), 'minute']
  return new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'long' }).format(value)
}

export const days = (locale: string, n: number) =>
  new Intl.NumberFormat(locale, { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(n)

export const hours = (locale: string, n: number) =>
  new Intl.NumberFormat(locale, { style: 'unit', unit: 'hour', unitDisplay: 'long' }).format(n)

export const list = (locale: string, items: string[]) =>
  new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(items)

export const countryName = (locale: string, code: string) =>
  new Intl.DisplayNames(locale, { type: 'region' }).of(code.toUpperCase()) ?? code

/**
 * Translated sentences can't take JSX params, so they keep `{name}` tokens (translators may reorder
 * them freely) and this swaps each token for its node, e.g. a highlighted amount.
 */
export const fill = (text: string, nodes: Record<string, ReactNode>) =>
  text.split(/(\{\w+\})/).map((part, i) => {
    const name = /^\{(\w+)\}$/.exec(part)?.[1]
    // biome-ignore lint/suspicious/noArrayIndexKey: static split of one string, never reordered
    return <Fragment key={i}>{name && name in nodes ? nodes[name] : part}</Fragment>
  })

export const strong = (value: ReactNode) => (
  <strong className='text-foreground font-semibold'>{value}</strong>
)

/** The primary pill button on bonus cards */
export const CTA =
  'group/cta bg-primary text-primary-foreground hover:bg-primary/85 active:scale-[0.98] inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold uppercase transition-all disabled:pointer-events-none disabled:opacity-50'

// ── Look: every kind of offer gets the colours of one of the promo panels ──────────────────────

/** `value` styles the big headline number */
type Look = { card: string; accent: string; value?: string; icon: LucideIcon }

// light: a pale lime card lit from the icon corner, not a solid lime block (too loud at this size)
const LIME =
  'bg-surface dark:promo-tint border-brand/40 not-dark:border-(--color-lime-300) not-dark:shadow-(--elev-sm) not-dark:[--panel-shine:color-mix(in_oklab,var(--color-lime-300)_55%,transparent)] not-dark:[--promo-motif-alpha:45%] not-dark:bg-[radial-gradient(ellipse_75%_55%_at_100%_0%,var(--color-lime-200),transparent_75%),linear-gradient(160deg,color-mix(in_oklab,var(--color-lime-200)_45%,var(--surface)),var(--surface)_70%)] promo-motif promo-motif-boost'
const VIOLET =
  'bg-surface dark:glow-accent dark:promo-tint not-dark:panel not-dark:panel-violet border-purple-accent/40 not-dark:border-transparent promo-motif promo-motif-combo'
const INK =
  'bg-surface dark:glow-info dark:promo-tint not-dark:panel not-dark:panel-ink border-info/40 not-dark:border-transparent promo-motif promo-motif-pick'

export function lookOf(p: Promotion): Look {
  switch (p.type) {
    case 'DEPOSIT_MATCH':
      return {
        card: LIME,
        accent: 'text-brand',
        // ink on a lime highlighter stroke in light, a lime gradient in dark
        value: 'gradient-text-primary inline-block px-1',
        icon: p.rules.eligibility.firstDepositOnly ? Gift : BadgePercent,
      }
    case 'LOSS_CASHBACK':
      return { card: VIOLET, accent: 'text-purple-accent', icon: Undo2 }
    case 'FREESPIN_GRANT':
      return { card: VIOLET, accent: 'text-purple-accent', icon: Dices }
    case 'WITHDRAWAL_GIFT':
      return { card: INK, accent: 'text-brand dark:text-info', icon: HandCoins }
    case 'TIME_BASED':
      return {
        card: INK,
        accent: 'text-brand dark:text-info',
        icon:
          p.rules.occurrence === 'BIRTHDAY'
            ? Cake
            : p.rules.occurrence === 'REGISTRATION_ANNIVERSARY'
              ? PartyPopper
              : CalendarHeart,
      }
  }
}

// ── Copy ───────────────────────────────────────────────────────────────────────────────────────

/** The eyebrow over the offer's name */
export function kindLabel(t: Translate, p: Promotion) {
  switch (p.type) {
    case 'DEPOSIT_MATCH':
      return p.rules.eligibility.firstDepositOnly ? t('Welcome bonus') : t('Deposit bonus')
    case 'LOSS_CASHBACK':
      return t('Cashback')
    case 'FREESPIN_GRANT':
      return t('Free spins')
    case 'WITHDRAWAL_GIFT':
      return t('Withdrawal gift')
    case 'TIME_BASED':
      return p.rules.occurrence === 'BIRTHDAY'
        ? t('Birthday gift')
        : p.rules.occurrence === 'REGISTRATION_ANNIVERSARY'
          ? t('Anniversary gift')
          : t('Special gift')
  }
}

const topTier = (p: Extract<Promotion, { type: 'WITHDRAWAL_GIFT' }>) =>
  p.rules.tiers.reduce((top, tier) => Math.max(top, Number(tier.rewardAmount)), 0)

/** The big number on the card: `{lead} VALUE caption`, e.g. "100%" + "bonus up to €500" */
export function headline(
  t: Translate,
  p: Promotion
): { lead?: string; value: string; caption: string } {
  const cap = p.rules.caps.maxBonusPerClaim
  switch (p.type) {
    case 'DEPOSIT_MATCH':
      return {
        value: `${p.rules.matchPct}%`,
        caption: cap ? t('bonus up to {amount}', { amount: money(cap) }) : t('deposit bonus'),
      }
    case 'LOSS_CASHBACK':
      return {
        value: `${p.rules.cashbackPct}%`,
        caption: cap ? t('cashback up to {amount}', { amount: money(cap) }) : t('cashback'),
      }
    case 'FREESPIN_GRANT':
      return { value: String(p.rules.quantity), caption: t('free spins') }
    case 'WITHDRAWAL_GIFT':
      return {
        lead: p.rules.tiers.length > 1 ? t('Up to') : undefined,
        value: money(topTier(p)),
        caption: p.rules.wagerFree ? t('in cash, on your payouts') : t('bonus, on your payouts'),
      }
    case 'TIME_BASED':
      return p.rules.rewardKind === 'FIXED_AMOUNT'
        ? { value: money(p.rules.fixedAmount), caption: t('bonus gift') }
        : {
            value: `${p.rules.matchPct}%`,
            caption: cap ? t('bonus up to {amount}', { amount: money(cap) }) : t('deposit bonus'),
          }
  }
}

/** One-line pitch, localised; used whenever the marketer's own (English) text can't be */
export function tagline(t: Translate, locale: string, p: Promotion) {
  switch (p.type) {
    case 'DEPOSIT_MATCH':
      return p.rules.eligibility.firstDepositOnly
        ? t('Get {pct} extra on your first deposit.', { pct: `${p.rules.matchPct}%` })
        : t('Get {pct} extra on your deposit.', { pct: `${p.rules.matchPct}%` })
    case 'LOSS_CASHBACK': {
      const products = p.rules.countedProducts ?? []
      const window = windowLabel(locale, p.rules.window)
      return products.length
        ? t('Get back {pct} of your {products} losses from the last {window}.', {
            pct: `${p.rules.cashbackPct}%`,
            products: list(
              locale,
              products.map(c => t(CATEGORY_LABEL[c]).toLowerCase())
            ),
            window,
          })
        : t('Get back {pct} of your losses from the last {window}.', {
            pct: `${p.rules.cashbackPct}%`,
            window,
          })
    }
    case 'FREESPIN_GRANT':
      return t('{n} free spins, on us.', { n: p.rules.quantity })
    case 'WITHDRAWAL_GIFT':
      return t('Cash out {amount} or more and we add a gift on top.', {
        amount: money(p.rules.tiers[0]?.minAmount),
      })
    case 'TIME_BASED':
      return p.rules.occurrence === 'BIRTHDAY'
        ? t('It’s your day: a gift from us, every birthday.')
        : p.rules.occurrence === 'REGISTRATION_ANNIVERSARY'
          ? t('Another year together: a gift on the day you joined.')
          : p.rules.scheduledFrom && p.rules.scheduledUntil
            ? t('A special gift, from {from} to {to}.', {
                from: formatDate(locale, p.rules.scheduledFrom),
                to: formatDate(locale, p.rules.scheduledUntil),
              })
            : t('A special gift, for a limited time.')
  }
}

export const windowLabel = (locale: string, w: { duration: number; unit: 'HOURS' | 'DAYS' }) =>
  w.unit === 'HOURS' ? hours(locale, w.duration) : days(locale, w.duration)

/**
 * The wagering that actually applies, or null for none. Only the bonus multiplier counts: the
 * engine sizes `wageringRequired` as bonus × bonusMultiplier and ignores `principalMultiplier`.
 */
export function wageringOf(p: Promotion): WageringRequirementDto | null {
  if (p.type === 'WITHDRAWAL_GIFT' && p.rules.wagerFree) return null
  const w = p.rules.wagering
  return w?.bonusMultiplier ? w : null
}

/** How long the player has to use the bonus once it's credited, in days */
export function validityDays(p: Promotion) {
  // fixed calendar gifts run for the claim window (default 30), not wagering.validityDays
  if (p.type === 'TIME_BASED' && p.rules.rewardKind === 'FIXED_AMOUNT')
    return p.rules.claimWindowDays || 30
  if (p.type === 'FREESPIN_GRANT') return p.rules.validityDays ?? p.rules.wagering?.validityDays
  return p.rules.wagering?.validityDays
}

/** When the offer stops being available (a scheduled gift's own window, when it has one) */
export const offerEnds = (p: Promotion) =>
  p.type === 'TIME_BASED' && p.rules.occurrence === 'SCHEDULED'
    ? (p.rules.scheduledUntil ?? p.validUntil)
    : p.validUntil

/** Whether the player has to press "Claim" (vs. it arriving on its own) */
export const needsClaim = (p: Promotion) =>
  (p.type === 'DEPOSIT_MATCH' && !p.autoApplyOnTrigger) ||
  p.type === 'LOSS_CASHBACK' ||
  p.type === 'FREESPIN_GRANT'

/** Where the bonus can be played: sports-only bonuses go to the sportsbook */
export function playHref(contributions: CategoryContributionDto[] | undefined) {
  const cats = (contributions ?? []).filter(c => c.contributionPct > 0).map(c => c.category)
  return cats.length && cats.every(c => c === 'SPORTS') ? '/' : '/casino'
}

/**
 * How much a bonus is about sports betting: 2 = sports bets count (or sports losses are refunded),
 * 1 = no wagering, so it's usable anywhere, 0 = casino only
 */
export function sportsFit(p: Promotion, claim?: PlayerClaim | null): 0 | 1 | 2 {
  if (p.type === 'FREESPIN_GRANT') return 0
  if (p.type === 'LOSS_CASHBACK') {
    const products = p.rules.countedProducts ?? []
    return !products.length || products.includes('SPORTS') ? 2 : 0
  }
  if (p.type === 'DEPOSIT_MATCH' && p.rules.validProducts?.length)
    if (!p.rules.validProducts.includes('SPORTS')) return 0
  if (!wageringOf(p)) return 1
  const contributions = claim?.resolved.categoryContributions ?? wageringOf(p)?.contributions
  return contributions?.some(c => c.category === 'SPORTS' && c.contributionPct > 0) ? 2 : 0
}
