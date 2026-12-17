'use client'

import { ArrowRightIcon, HourglassIcon, Info } from 'lucide-react'
import Link from 'next/link'
import {
  CTA,
  fill,
  kindLabel,
  lookOf,
  money,
  playHref,
  timeUntil,
  wageringOf,
} from '@/app/user/bonuses/bonus-copy'
import BonusDetails from '@/app/user/bonuses/bonus-details'
import { Progress } from '@/components/ui/progress'
import { useLocale, useT } from '@/context/providers'
import { cn } from '@/lib/utils'
import type { PlayerClaim, Promotion } from '@/types'

const LABEL = 'text-secondary text-[0.6rem] font-bold tracking-widest uppercase'

/** A bonus the player holds: waiting for its deposit, or being wagered */
export default function ActiveBonus(props: {
  promotion: Promotion
  claim: PlayerClaim
  offerNames: Record<string, string>
}) {
  const { promotion: p, claim } = props
  const t = useT()
  const locale = useLocale()
  const look = lookOf(p)
  const Icon = look.icon
  const pending = claim.status === 'PENDING_TRIGGER'
  const cur = claim.currency

  const required = Number(claim.wageringRequired)
  const progress = Number(claim.wageringProgress)
  const pct = required > 0 ? Math.min(100, (progress / required) * 100) : 100
  const left = timeUntil(locale, claim.validUntil)
  const maxBet = claim.resolved.maxBetWhileWagering ?? wageringOf(p)?.maxBetWhileWagering
  const maxWin = claim.resolved.maxWinFromBonus

  const action = heldAction(t, p, claim)

  const summary = (
    <div className='bg-foreground/3 border-line rounded-xl border p-4'>
      <BonusProgress {...{ claim, pct }} />
    </div>
  )

  return (
    <article
      className={cn(
        look.card,
        'relative grid gap-5 overflow-hidden rounded-2xl border p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] md:items-center md:gap-8'
      )}
    >
      {/* <div
        aria-hidden
        className='absolute -top-9 -right-9 size-28 rounded-full bg-(--panel-shine) dark:hidden'
      /> */}

      <div className='relative min-w-0'>
        <div className='mb-1.5 flex items-center gap-2'>
          <span
            className={cn(
              'flex items-center gap-1.5 text-[0.65rem] font-bold tracking-widest uppercase',
              look.accent
            )}
          >
            <Icon className='icon-glow size-4' />
            {kindLabel(t, p)}
          </span>
          <span
            className={cn(
              'flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.6rem] font-bold uppercase',
              pending ? 'bg-foreground/8 text-foreground' : 'bg-primary text-primary-foreground'
            )}
          >
            {pending ? (
              <HourglassIcon className='size-3' />
            ) : (
              <span className='bg-primary-foreground size-1.5 animate-pulse rounded-full' />
            )}
            {pending ? t('Waiting for deposit') : t('Active')}
          </span>
        </div>
        <h3 className='font-display text-foreground truncate text-xl font-black'>{p.name}</h3>
        {pending ? (
          <p className='text-secondary mt-1 text-sm'>{pendingText(t, p)}</p>
        ) : (
          <div className='mt-2'>
            <p className={LABEL}>{t('Bonus balance')}</p>
            <p
              className={cn(
                'font-display text-glow-md text-4xl font-black italic',
                look.value ?? look.accent
              )}
            >
              {money(claim.bonusBalance, cur)}
            </p>
            <p className='text-secondary text-xs'>
              {t('from a {amount} bonus', { amount: money(claim.bonusAmount, cur) })}
            </p>
          </div>
        )}
      </div>

      <div className='relative min-w-0'>
        {!pending && <BonusProgress {...{ claim, pct }} />}
        <div className='mt-3 flex flex-wrap gap-2'>
          {left && (
            <Chip>
              {fill(t('Expires in {time}'), {
                time: <strong className='text-foreground'>{left}</strong>,
              })}
            </Chip>
          )}
          {maxBet && (
            <Chip>
              {fill(t('Max. bet {amount}'), {
                amount: <strong className='text-foreground'>{money(maxBet, cur)}</strong>,
              })}
            </Chip>
          )}
          {maxWin && (
            <Chip>
              {fill(t('Max. win {amount}'), {
                amount: <strong className='text-foreground'>{money(maxWin, cur)}</strong>,
              })}
            </Chip>
          )}
        </div>
      </div>

      <div className='relative flex items-center gap-4 md:flex-col md:items-end'>
        {action}
        <BonusDetails
          promotion={p}
          claim={claim}
          offerNames={props.offerNames}
          summary={pending ? undefined : summary}
          cta={action || undefined}
          trigger={
            <button
              type='button'
              className='text-secondary hover:text-foreground flex items-center gap-1 text-xs font-semibold transition-colors'
            >
              <Info className='size-3.5' />
              {t('Terms')}
            </button>
          }
        />
      </div>
    </article>
  )
}

/** Deposit now while it waits for its deposit, play now once it's active; null if neither applies */
export function heldAction(
  t: ReturnType<typeof useT>,
  p: Promotion,
  claim: PlayerClaim,
  className = CTA
) {
  const awaitsDeposit =
    p.type === 'DEPOSIT_MATCH' ||
    (p.type === 'TIME_BASED' && p.rules.rewardKind === 'DEPOSIT_MATCH')
  if (claim.status === 'PENDING_TRIGGER')
    return awaitsDeposit ? (
      <Link href='/user/wallet' className={className}>
        {t('Deposit now')}
        <ArrowRightIcon className='size-3.5 transition-transform group-hover/cta:translate-x-0.5' />
      </Link>
    ) : null
  return (
    <Link
      href={playHref(claim.resolved.categoryContributions ?? wageringOf(p)?.contributions)}
      className={className}
    >
      {t('Play now')}
      <ArrowRightIcon className='size-3.5 transition-transform group-hover/cta:translate-x-0.5' />
    </Link>
  )
}

function Chip(props: { children: React.ReactNode }) {
  return (
    <span className='bg-foreground/6 text-secondary rounded-full px-2.5 py-1 text-[0.65rem] font-medium'>
      {props.children}
    </span>
  )
}

export function BonusProgress(props: { claim: PlayerClaim; pct: number }) {
  const t = useT()
  const { claim, pct } = props
  const required = Number(claim.wageringRequired)
  if (required <= 0)
    return <p className='text-foreground text-sm font-bold'>{t('No wagering: it’s all yours.')}</p>

  const remaining = Math.max(0, required - Number(claim.wageringProgress))
  return (
    <div>
      <div className='mb-1.5 flex items-baseline justify-between gap-3'>
        <span className={LABEL}>{t('Wagering progress')}</span>
        <span className='text-foreground font-mono text-sm font-black'>{Math.floor(pct)}%</span>
      </div>
      <Progress value={pct} className='h-2.5' />
      <div className='text-secondary mt-1.5 flex justify-between gap-3 text-xs'>
        <span>
          {t('{done} of {total} wagered', {
            done: money(claim.wageringProgress, claim.currency),
            total: money(required, claim.currency),
          })}
        </span>
        <span className='text-foreground font-semibold'>
          {t('{amount} to go', { amount: money(remaining, claim.currency) })}
        </span>
      </div>
    </div>
  )
}

export function pendingText(t: ReturnType<typeof useT>, p: Promotion) {
  if (p.type === 'DEPOSIT_MATCH') {
    const min = p.rules.triggerGuard.minAmount
    const pct = `${p.rules.matchPct}%`
    return min
      ? t('Deposit {amount} or more to get your {pct} bonus.', { amount: money(min), pct })
      : t('Make a deposit to get your {pct} bonus.', { pct })
  }
  if (p.type === 'TIME_BASED' && p.rules.rewardKind === 'DEPOSIT_MATCH')
    return t('Make a deposit to get your {pct} bonus.', { pct: `${p.rules.matchPct}%` })
  return t('Your bonus will be activated shortly.')
}
