'use client'

import { ScrollText } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'
import {
  CATEGORY_LABEL,
  type Category,
  countryName,
  days,
  fill,
  formatDate,
  headline,
  kindLabel,
  list,
  lookOf,
  methodLabel,
  money,
  strong,
  type Translate,
  tagline,
  validityDays,
  wageringOf,
  windowLabel,
} from '@/app/user/bonuses/bonus-copy'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import * as Dialog from '@/components/ui/dialog'
import { useLocale, useT } from '@/context/providers'
import { cn } from '@/lib/utils'
import type { PlayerClaim, Promotion, ResolvedClaim } from '@/types'

const CATEGORIES = Object.keys(CATEGORY_LABEL) as Category[]

/**
 * The offer in full: what it is, how it works, where it counts and every term that applies.
 * `trigger` opens it; `cta` is pinned to its bottom (claim, deposit, play...).
 */
export default function BonusDetails(props: {
  promotion: Promotion
  claim?: PlayerClaim | null
  /** slug -> name of the other offers in the feed, to name the ones this can't be combined with */
  offerNames: Record<string, string>
  trigger: ReactNode
  cta?: ReactNode
  /** Shown over the terms for a claimed bonus: its balance and progress */
  summary?: ReactNode
}) {
  const p = props.promotion
  const t = useT()
  const locale = useLocale()
  const look = lookOf(p)
  const head = headline(t, p)
  const Icon = look.icon
  const w = wageringOf(p)
  const contributions = props.claim?.resolved.categoryContributions ?? w?.contributions ?? []

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{props.trigger}</Dialog.Trigger>
      <Dialog.Content
        className='not-dark:bg-surface! max-h-[92dvh] w-full gap-0 overflow-hidden p-0 sm:max-w-2xl'
        aria-describedby={undefined}
      >
        <div className='min-h-0 flex-1 overflow-y-auto'>
          {/* hero */}
          <div
            className={cn(
              look.card,
              'relative isolate overflow-hidden rounded-none border-0 border-b'
            )}
          >
            {p.imageUrl && (
              <>
                <Image
                  src={p.imageUrl}
                  alt=''
                  fill
                  sizes='(max-width: 672px) 100vw, 672px'
                  className='-z-10 object-cover opacity-35 not-dark:mix-blend-multiply'
                />
                <div className='dark:from-surface absolute inset-0 -z-10 bg-linear-to-r from-[var(--panel-bg,var(--surface))] from-35% to-transparent' />
              </>
            )}
            <div className='relative flex items-end justify-between gap-6 px-6 pt-7 pb-6 sm:px-8'>
              <div className='min-w-0'>
                <p
                  className={cn(
                    'mb-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase',
                    look.accent
                  )}
                >
                  <Icon className='icon-glow size-4' />
                  {kindLabel(t, p)}
                </p>
                <Dialog.Title className='font-display text-foreground text-2xl leading-tight font-black sm:text-3xl'>
                  {p.name}
                </Dialog.Title>
                <p className='text-secondary mt-2 max-w-md text-sm'>
                  {locale === 'en' && p.description ? p.description : tagline(t, locale, p)}
                </p>
              </div>
              <div className='shrink-0 text-right'>
                {head.lead && (
                  <p className='text-secondary text-xs font-bold uppercase'>{head.lead}</p>
                )}
                <p
                  className={cn(
                    'font-display text-glow-md text-5xl leading-none font-black italic sm:text-6xl',
                    look.value ?? look.accent
                  )}
                >
                  {head.value}
                </p>
                <p className='text-secondary mt-1 text-xs font-semibold uppercase'>
                  {head.caption}
                </p>
              </div>
            </div>
          </div>

          <div className='space-y-8 px-6 py-6 sm:px-8'>
            {props.summary}

            <Facts promotion={p} />

            {p.type === 'WITHDRAWAL_GIFT' && (
              <Section>
                <div className='border-line overflow-hidden rounded-xl border'>
                  <div className='bg-foreground/4 text-secondary grid grid-cols-2 px-4 py-2 text-xs font-bold uppercase'>
                    <span>{t('You withdraw')}</span>
                    <span className='text-right'>{t('You get')}</span>
                  </div>
                  {p.rules.tiers.map((tier, i) => (
                    <div
                      key={tier.minAmount}
                      className='border-line grid grid-cols-2 border-t px-4 py-2.5 text-sm'
                    >
                      <span className='text-foreground'>
                        {p.rules.tiers[i + 1]
                          ? t('{from} – {to}', {
                              from: money(tier.minAmount),
                              to: money(p.rules.tiers[i + 1].minAmount),
                            })
                          : t('{amount} or more', { amount: money(tier.minAmount) })}
                      </span>
                      <span className={cn('text-right font-bold', look.accent)}>
                        {money(tier.rewardAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            <Section title={t('How it works')}>
              <ol className='grid gap-3 sm:grid-cols-3'>
                {steps(t, p).map((step, i) => (
                  <li
                    key={step}
                    className='bg-foreground/3 border-line flex items-start gap-3 rounded-xl border p-3 text-sm sm:flex-col'
                  >
                    <span className='bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-black'>
                      {i + 1}
                    </span>
                    <span className='text-foreground font-medium'>{step}</span>
                  </li>
                ))}
              </ol>
            </Section>

            {w && contributions.length > 0 && (
              <Section title={t('Where your bets count')}>
                <ul className='space-y-2.5'>
                  {CATEGORIES.map(c => {
                    const pct = contributions.find(x => x.category === c)?.contributionPct ?? 0
                    return (
                      <li
                        key={c}
                        className='grid grid-cols-[8rem_1fr_3rem] items-center gap-3 text-sm'
                      >
                        <span className={cn(pct ? 'text-foreground' : 'text-subtle')}>
                          {t(CATEGORY_LABEL[c])}
                        </span>
                        <span className='bg-foreground/8 h-2 overflow-hidden rounded-full'>
                          <span
                            className='bg-primary block h-full rounded-full'
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                        <span
                          className={cn(
                            'text-right font-mono text-xs',
                            pct ? 'text-foreground font-bold' : 'text-subtle'
                          )}
                        >
                          {pct}%
                        </span>
                      </li>
                    )
                  })}
                </ul>
                <p className='text-secondary mt-3 text-xs'>
                  {t('The share of each bet that counts towards your wagering.')}
                </p>
              </Section>
            )}

            <Terms promotion={p} resolved={props.claim?.resolved} offerNames={props.offerNames} />
          </div>
        </div>

        {props.cta && (
          <div className='border-line bg-surface/80 flex flex-col-reverse items-stretch gap-2 border-t px-6 py-4 backdrop-blur sm:flex-row sm:items-center sm:justify-end sm:px-8'>
            <Dialog.Close className='text-secondary hover:text-foreground px-4 py-2 text-sm font-medium'>
              {t('Maybe later')}
            </Dialog.Close>
            {props.cta}
          </div>
        )}
      </Dialog.Content>
    </Dialog.Root>
  )
}

function Section(props: { title?: string; children: ReactNode }) {
  return (
    <section>
      {props.title && (
        <h3 className='text-secondary mb-3 text-xs font-bold tracking-widest uppercase'>
          {props.title}
        </h3>
      )}
      {props.children}
    </section>
  )
}

/** The headline terms as tiles: the four things a player checks before claiming */
export function factsOf(t: Translate, locale: string, p: Promotion) {
  const w = wageringOf(p)
  const valid = validityDays(p)
  const facts: { label: string; value: string }[] = []

  if (p.type === 'DEPOSIT_MATCH')
    facts.push({
      label: t('Min. deposit'),
      value: p.rules.triggerGuard.minAmount ? money(p.rules.triggerGuard.minAmount) : t('Any'),
    })
  if (p.type === 'LOSS_CASHBACK')
    facts.push({ label: t('Losses from'), value: windowLabel(locale, p.rules.window) })
  if (p.type === 'WITHDRAWAL_GIFT')
    facts.push({ label: t('Min. withdrawal'), value: money(p.rules.tiers[0]?.minAmount) })
  if (
    p.type === 'TIME_BASED' &&
    p.rules.rewardKind === 'DEPOSIT_MATCH' &&
    p.rules.caps.maxBonusPerClaim
  )
    facts.push({ label: t('Max. bonus'), value: money(p.rules.caps.maxBonusPerClaim) })
  if (p.type === 'FREESPIN_GRANT' && p.rules.resolvedStake)
    facts.push({ label: t('Spin value'), value: money(p.rules.resolvedStake.perSpinAmount) })

  facts.push({
    label: t('Wagering'),
    value: w ? `${w.bonusMultiplier}×` : t('None'),
  })
  if (valid) facts.push({ label: t('Valid for'), value: days(locale, valid) })
  if (w?.maxBetWhileWagering)
    facts.push({ label: t('Max. bet'), value: money(w.maxBetWhileWagering) })
  if (w?.minOddsPerSelection)
    facts.push({ label: t('Min. odds'), value: Number(w.minOddsPerSelection).toFixed(2) })

  return facts.slice(0, 4)
}

function Facts(props: { promotion: Promotion }) {
  const t = useT()
  const locale = useLocale()
  const facts = factsOf(t, locale, props.promotion)
  return (
    <dl className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
      {facts.map(f => (
        <div key={f.label} className='bg-foreground/3 border-line rounded-xl border px-3 py-2.5'>
          <dt className='text-secondary text-[0.65rem] font-bold tracking-wider uppercase'>
            {f.label}
          </dt>
          <dd className='text-foreground mt-0.5 text-lg font-black'>{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function steps(t: Translate, p: Promotion): string[] {
  const w = wageringOf(p)
  const last = w
    ? t('Wager it {x}× and cash out', { x: w.bonusMultiplier })
    : t('Cash out whenever you like')
  switch (p.type) {
    case 'DEPOSIT_MATCH': {
      const deposit = p.rules.triggerGuard.minAmount
        ? t('Deposit {amount} or more', { amount: money(p.rules.triggerGuard.minAmount) })
        : t('Make a deposit')
      return p.autoApplyOnTrigger
        ? [
            deposit,
            t('Your {pct} bonus is added automatically', { pct: `${p.rules.matchPct}%` }),
            last,
          ]
        : [t('Claim the offer'), deposit, last]
    }
    case 'LOSS_CASHBACK':
      return [
        t('Claim the offer'),
        t('Get {pct} of your losses back, instantly', { pct: `${p.rules.cashbackPct}%` }),
        last,
      ]
    case 'FREESPIN_GRANT':
      return [t('Claim the offer'), t('Your free spins are ready to play'), last]
    case 'WITHDRAWAL_GIFT':
      return [t('Request a withdrawal'), t('Your gift arrives once it is paid out'), last]
    case 'TIME_BASED': {
      const when =
        p.rules.occurrence === 'BIRTHDAY'
          ? t('Celebrate your birthday with us')
          : p.rules.occurrence === 'REGISTRATION_ANNIVERSARY'
            ? t('Celebrate your anniversary with us')
            : t('Play during the offer')
      return p.rules.rewardKind === 'FIXED_AMOUNT'
        ? [when, t('Your gift is added automatically'), last]
        : [when, t('Deposit to unlock your {pct} bonus', { pct: `${p.rules.matchPct}%` }), last]
    }
  }
}

/** Every term that applies to the offer, as plain sentences, grouped */
function Terms(props: {
  promotion: Promotion
  /** A claim's frozen terms win over the offer's current ones */
  resolved?: ResolvedClaim
  offerNames: Record<string, string>
}) {
  const p = props.promotion
  const t = useT()
  const locale = useLocale()
  const r = p.rules
  const w = wageringOf(p)
  const res = props.resolved
  const products = (cats: Category[]) =>
    list(
      locale,
      cats.map(c => t(CATEGORY_LABEL[c]))
    )
  const methods = (m: string[]) =>
    list(
      locale,
      m.map(x => methodLabel(t, x))
    )

  const offer: ReactNode[] = []
  const guard =
    p.type === 'DEPOSIT_MATCH' || p.type === 'WITHDRAWAL_GIFT' ? p.rules.triggerGuard : null
  const cap = r.caps.maxBonusPerClaim
  switch (p.type) {
    case 'DEPOSIT_MATCH':
      offer.push(
        fill(
          cap
            ? t('You get {pct} of your deposit as bonus money, up to {max}.')
            : t('You get {pct} of your deposit as bonus money.'),
          { pct: strong(`${p.rules.matchPct}%`), max: strong(money(cap)) }
        )
      )
      if (p.rules.eligibility.firstDepositOnly) offer.push(t('Only your first deposit qualifies.'))
      if (guard?.minAmount)
        offer.push(
          fill(t('The minimum qualifying deposit is {amount}.'), {
            amount: strong(money(guard.minAmount)),
          })
        )
      offer.push(
        p.autoApplyOnTrigger
          ? t('The bonus is added automatically once a qualifying deposit is confirmed.')
          : t(
              'Claim the offer first, then deposit: the bonus is added once your deposit is confirmed.'
            )
      )
      if (guard?.allowedMethods?.length)
        offer.push(
          t('Only deposits made with {methods} qualify.', {
            methods: methods(guard.allowedMethods),
          })
        )
      if (guard?.excludedMethods?.length)
        offer.push(
          t('Deposits made with {methods} do not qualify.', {
            methods: methods(guard.excludedMethods),
          })
        )
      if (p.rules.validProducts?.length)
        offer.push(
          t('The bonus can only be played on {products}.', {
            products: products(p.rules.validProducts),
          })
        )
      break
    case 'LOSS_CASHBACK':
      offer.push(
        fill(
          cap
            ? t(
                'You get back {pct} of your net losses from the last {window} as bonus money, up to {max}.'
              )
            : t('You get back {pct} of your net losses from the last {window} as bonus money.'),
          {
            pct: strong(`${p.rules.cashbackPct}%`),
            window: strong(windowLabel(locale, p.rules.window)),
            max: strong(money(cap)),
          }
        )
      )
      if (p.rules.countedProducts?.length)
        offer.push(
          t('Only losses on {products} count.', { products: products(p.rules.countedProducts) })
        )
      offer.push(t('Only real-money bets count: bets placed with bonus money are not included.'))
      if (p.rules.minNetLoss)
        offer.push(
          fill(t('Your net loss must be at least {amount}.'), {
            amount: strong(money(p.rules.minNetLoss)),
          })
        )
      if (p.rules.maxRealBalanceAtClaim)
        offer.push(
          fill(t('Your cash balance must be {amount} or less when you claim.'), {
            amount: strong(money(p.rules.maxRealBalanceAtClaim)),
          })
        )
      offer.push(t('Your cashback is worked out and credited the moment you claim it.'))
      break
    case 'FREESPIN_GRANT':
      offer.push(
        p.rules.resolvedStake
          ? fill(t('You get {n} free spins, worth {amount} each.'), {
              n: strong(p.rules.quantity),
              amount: strong(money(p.rules.resolvedStake.perSpinAmount)),
            })
          : fill(t('You get {n} free spins.'), { n: strong(p.rules.quantity) })
      )
      break
    case 'WITHDRAWAL_GIFT':
      offer.push(
        t(
          'When a withdrawal is paid out, you get a gift sized by its amount (see the table above).'
        )
      )
      offer.push(
        p.rules.wagerFree
          ? t('The gift is paid as cash you can withdraw straight away.')
          : t('The gift is paid as bonus money, subject to the wagering terms below.')
      )
      if (p.rules.maxClaimsPerCalendarDay)
        offer.push(
          fill(t('Gifts per day: at most {n}.'), { n: strong(p.rules.maxClaimsPerCalendarDay) })
        )
      offer.push(t('Cancelled or rejected withdrawals do not earn a gift.'))
      if (guard?.allowedMethods?.length)
        offer.push(
          t('Only withdrawals made with {methods} qualify.', {
            methods: methods(guard.allowedMethods),
          })
        )
      if (guard?.excludedMethods?.length)
        offer.push(
          t('Withdrawals made with {methods} do not qualify.', {
            methods: methods(guard.excludedMethods),
          })
        )
      break
    case 'TIME_BASED':
      offer.push(
        p.rules.occurrence === 'BIRTHDAY'
          ? t('Added to your account automatically on your birthday.')
          : p.rules.occurrence === 'REGISTRATION_ANNIVERSARY'
            ? t('Added to your account automatically every year on the day you joined.')
            : p.rules.scheduledFrom && p.rules.scheduledUntil
              ? fill(t('Added to your account automatically between {from} and {to}.'), {
                  from: strong(formatDate(locale, p.rules.scheduledFrom)),
                  to: strong(formatDate(locale, p.rules.scheduledUntil)),
                })
              : t('Added to your account automatically while the offer runs.')
      )
      offer.push(
        p.rules.rewardKind === 'FIXED_AMOUNT'
          ? fill(t('You get {amount} in bonus money.'), {
              amount: strong(money(p.rules.fixedAmount)),
            })
          : fill(
              p.rules.matchNextDepositOnly === false
                ? cap
                  ? t(
                      'You get {pct} of a deposit made during the offer as bonus money, up to {max}.'
                    )
                  : t('You get {pct} of a deposit made during the offer as bonus money.')
                : cap
                  ? t('You get {pct} of your next deposit as bonus money, up to {max}.')
                  : t('You get {pct} of your next deposit as bonus money.'),
              { pct: strong(`${p.rules.matchPct}%`), max: strong(money(cap)) }
            )
      )
      break
  }

  const el = r.eligibility
  const who: ReactNode[] = []
  if (el.newPlayersWithinDays)
    who.push(
      t('For players who joined in the last {days}.', {
        days: days(locale, el.newPlayersWithinDays),
      })
    )
  if (el.minAccountAgeDays)
    who.push(
      t('Your account must be at least {days} old.', { days: days(locale, el.minAccountAgeDays) })
    )
  if (el.minLifetimeDepositAmount)
    who.push(
      fill(t('You must have deposited at least {amount} in total.'), {
        amount: strong(money(el.minLifetimeDepositAmount)),
      })
    )
  if (el.kycStatuses?.length) who.push(t('Your identity must be verified.'))
  if (el.countries?.length)
    who.push(
      t('Available to residents of {countries}.', {
        countries: list(
          locale,
          el.countries.map(c => countryName(locale, c))
        ),
      })
    )

  const wagering: ReactNode[] = []
  if (w) {
    wagering.push(
      fill(
        t('Wager {x} times the bonus amount before the bonus and its winnings can be withdrawn.'),
        {
          x: strong(w.bonusMultiplier),
        }
      )
    )
    const example = Number(cap) || 100
    wagering.push(
      t('Example: a {bonus} bonus needs {total} in bets.', {
        bonus: money(example),
        total: money(example * w.bonusMultiplier),
      })
    )
    wagering.push(
      t('Bets count towards wagering at the rates shown above; other games do not count.')
    )
    const minOdds = res?.minOddsPerSelection ?? w.minOddsPerSelection
    if (minOdds)
      wagering.push(
        fill(t('Sports bets only count at odds of {odds} or higher per selection.'), {
          odds: strong(Number(minOdds).toFixed(2)),
        })
      )
    const minSelections = res?.minSelections ?? w.minSelections
    if (minSelections && minSelections > 1)
      wagering.push(
        fill(t('Accumulators need at least {n} selections to count.'), { n: strong(minSelections) })
      )
    const valid = res?.validityDays ?? validityDays(p)
    if (valid)
      wagering.push(
        fill(
          t(
            'You have {days} to complete wagering; after that, the remaining bonus and its winnings expire.'
          ),
          {
            days: strong(days(locale, valid)),
          }
        )
      )
    const maxBet = res?.maxBetWhileWagering ?? w.maxBetWhileWagering
    if (maxBet)
      wagering.push(
        fill(t('Maximum bet while wagering: {amount} per bet. Larger bets are refused.'), {
          amount: strong(money(maxBet)),
        })
      )
    const maxWin = res?.maxWinFromBonus ?? w.maxWinFromBonus
    if (maxWin)
      wagering.push(
        fill(t('Winnings from the bonus are capped at {amount}.'), {
          amount: strong(money(maxWin)),
        })
      )
    else if (w.maxWinMultiplier && p.type === 'DEPOSIT_MATCH')
      wagering.push(
        fill(t('Winnings from the bonus are capped at {x} times your deposit.'), {
          x: strong(w.maxWinMultiplier),
        })
      )
    wagering.push(t('Bonus money is used before your own money on eligible games.'))
  } else {
    wagering.push(t('No wagering: what you win is yours to withdraw.'))
  }

  const limits: ReactNode[] = []
  if (r.caps.maxBonusPerPlayerPerDay)
    limits.push(
      fill(t('You can receive up to {amount} from this offer per day.'), {
        amount: strong(money(r.caps.maxBonusPerPlayerPerDay)),
      })
    )
  if (r.caps.maxBonusPerPlayerLifetime)
    limits.push(
      fill(t('You can receive up to {amount} from this offer in total.'), {
        amount: strong(money(r.caps.maxBonusPerPlayerLifetime)),
      })
    )
  if (r.caps.maxClaimsPerPlayerPerDay)
    limits.push(
      fill(t('Claims per day: at most {n}.'), { n: strong(r.caps.maxClaimsPerPlayerPerDay) })
    )
  if (r.caps.maxBonusBudgetTotal)
    limits.push(t('This offer has a limited budget and may end early.'))
  if (p.validFrom && Date.parse(p.validFrom) > Date.now())
    limits.push(
      fill(t('The offer starts on {date}.'), { date: strong(formatDate(locale, p.validFrom)) })
    )
  if (p.validUntil)
    limits.push(
      fill(t('The offer ends on {date}.'), { date: strong(formatDate(locale, p.validUntil)) })
    )
  if (r.stacking?.exclusiveAcrossPromotions)
    limits.push(t('Cannot be combined with any other active bonus.'))
  else if (r.stacking?.incompatiblePromotionSlugs?.length) {
    const names = r.stacking.incompatiblePromotionSlugs
      .map(s => props.offerNames[s])
      .filter(Boolean)
    limits.push(
      names.length
        ? t('Cannot be combined with {offers}.', { offers: list(locale, names) })
        : t('Cannot be combined with some of our other offers.')
    )
  }

  const general: ReactNode[] = []
  if (p.type !== 'WITHDRAWAL_GIFT')
    general.push(
      t(
        'Requesting a withdrawal before wagering is complete cancels your active bonuses and their winnings.'
      )
    )
  general.push(t('If this offer changes, bonuses you already have keep the terms you accepted.'))
  general.push(t('We may end or change this offer at any time.'))

  const sections = [
    { id: 'offer', title: t('The offer'), items: offer },
    { id: 'who', title: t('Who can take part'), items: who },
    { id: 'wagering', title: t('Wagering'), items: wagering },
    { id: 'limits', title: t('Limits and dates'), items: limits },
    { id: 'general', title: t('General'), items: general },
  ].filter(s => s.items.length)

  return (
    <section>
      <h3 className='text-secondary mb-1 flex items-center gap-2 text-xs font-bold tracking-widest uppercase'>
        <ScrollText className='size-4' />
        {t('Terms and conditions')}
      </h3>
      <Accordion type='multiple' defaultValue={['offer']}>
        {sections.map(s => (
          <AccordionItem key={s.id} value={s.id} className='border-line'>
            <AccordionTrigger className='text-foreground text-sm font-bold'>
              {s.title}
            </AccordionTrigger>
            <AccordionContent>
              <ul className='text-secondary marker:text-subtle list-disc space-y-1.5 pl-5'>
                {s.items.map((item, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list built in order, never reordered
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
