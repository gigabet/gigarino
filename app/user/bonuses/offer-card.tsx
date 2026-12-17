'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRightIcon, CheckIcon, Loader2Icon, TimerIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import {
  CTA,
  fill,
  headline,
  kindLabel,
  lookOf,
  money,
  needsClaim,
  offerEnds,
  type Translate,
  tagline,
  timeUntil,
  windowLabel,
} from '@/app/user/bonuses/bonus-copy'
import BonusDetails, { factsOf } from '@/app/user/bonuses/bonus-details'
import { claimBonusMutation } from '@/app/user/context'
import { useLocale, useT } from '@/context/providers'
import { cn } from '@/lib/utils'
import type { Promotion } from '@/types'

/** An offer the player hasn't taken yet */
export default function OfferCard(props: {
  promotion: Promotion
  offerNames: Record<string, string>
}) {
  const p = props.promotion
  const t = useT()
  const locale = useLocale()
  const look = lookOf(p)
  const head = headline(t, p)
  const Icon = look.icon

  const endsIn = timeUntil(locale, offerEnds(p))
  const { action, error } = useOfferAction(p)

  return (
    <article
      className={cn(look.card, 'relative flex h-full flex-col overflow-hidden rounded-2xl border')}
    >
      <div
        aria-hidden
        className='absolute -top-9 -right-9 size-28 rounded-full bg-(--panel-shine) dark:hidden'
      />

      {p.imageUrl && (
        <div className='relative -mb-12 aspect-16/7 w-full overflow-hidden'>
          <Image
            src={p.imageUrl}
            alt=''
            fill
            sizes='(max-width: 768px) 100vw, (max-width: 1536px) 50vw, 33vw'
            className='object-cover'
          />
          <div className='dark:from-surface absolute inset-0 bg-linear-to-t from-[var(--panel-bg,var(--surface))] to-transparent' />
        </div>
      )}

      <div className='relative flex flex-1 flex-col gap-4 p-5'>
        <div className='flex items-center justify-between gap-2'>
          <span
            className={cn(
              'flex items-center gap-1.5 text-[0.65rem] font-bold tracking-widest uppercase',
              look.accent
            )}
          >
            <Icon className='icon-glow size-4' />
            {kindLabel(t, p)}
          </span>
          {endsIn && (
            <span className='bg-foreground/8 text-foreground flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.6rem] font-bold tracking-wide uppercase'>
              <TimerIcon className='size-3' />
              {t('Ends in {time}', { time: endsIn })}
            </span>
          )}
        </div>

        <div>
          <h3 className='font-display text-foreground text-xl leading-tight font-black'>
            {p.name}
          </h3>
          <p className='text-secondary mt-1 line-clamp-2 text-sm'>
            {locale === 'en' && p.description ? p.description : tagline(t, locale, p)}
          </p>
        </div>

        <div className='flex items-end gap-3'>
          <div className='shrink-0'>
            {head.lead && (
              <span className='text-secondary block text-xs font-bold uppercase'>{head.lead}</span>
            )}
            <span
              className={cn(
                'font-display text-glow-md block text-6xl leading-[0.85] font-black tracking-tight italic',
                look.value ?? look.accent
              )}
            >
              {head.value}
            </span>
          </div>
          <span className='text-secondary max-w-40 pb-1 text-xs leading-tight font-bold uppercase'>
            {head.caption}
          </span>
        </div>

        <PreviewLine t={t} locale={locale} promotion={p} />

        <dl className='mt-auto grid grid-cols-3 gap-2'>
          {factsOf(t, locale, p)
            .slice(0, 3)
            .map(f => (
              <div key={f.label} className='bg-foreground/5 min-w-0 rounded-lg px-2.5 py-1.5'>
                <dt className='text-secondary truncate text-[0.55rem] font-bold tracking-wider uppercase'>
                  {f.label}
                </dt>
                <dd className='text-foreground truncate text-sm font-black'>{f.value}</dd>
              </div>
            ))}
        </dl>

        {error && (
          <p role='alert' className='text-danger text-xs font-medium'>
            {t(error.message)}
          </p>
        )}

        <div className='flex items-center justify-between gap-3'>
          <BonusDetails
            promotion={p}
            offerNames={props.offerNames}
            cta={action()}
            trigger={
              <button
                type='button'
                className='text-secondary hover:text-foreground text-xs font-semibold underline decoration-current/30 underline-offset-4 transition-colors'
              >
                {t('Details and terms')}
              </button>
            }
          />
          {action()}
        </div>
      </div>
    </article>
  )
}

/**
 * The offer's call to action and its claim error. `action(className)` renders it: claim, deposit,
 * or, as a pill (the default style only), "added automatically"; null when there's nothing to do.
 */
export function useOfferAction(p: Promotion) {
  const t = useT()
  const qc = useQueryClient()
  const claim = useMutation({
    mutationFn: claimBonusMutation,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['promotions_feed'] })
      qc.invalidateQueries({ queryKey: ['promotion_claims'] })
    },
  })

  const preview = p.preview
  const previewAmount = preview?.bonusAmount ? Number(preview.bonusAmount) : null
  // cashback with nothing to refund yet: claiming would grant nothing (or be refused)
  const nothingYet = p.type === 'LOSS_CASHBACK' && previewAmount !== null && previewAmount <= 0

  const action = (className = CTA) =>
    needsClaim(p) ? (
      <button
        type='button'
        className={className}
        disabled={claim.isPending || nothingYet}
        onClick={() => claim.mutate(p.id)}
      >
        {claim.isPending ? (
          <>
            <Loader2Icon className='size-3.5 animate-spin' />
            {t('Claiming...')}
          </>
        ) : (
          <>
            {previewAmount && previewAmount > 0 && p.type === 'LOSS_CASHBACK'
              ? t('Claim {amount}', { amount: money(previewAmount, preview?.currency) })
              : t('Claim offer')}
            <ArrowRightIcon className='size-3.5 transition-transform group-hover/cta:translate-x-0.5' />
          </>
        )}
      </button>
    ) : p.type === 'DEPOSIT_MATCH' ? (
      <Link href='/user/wallet' className={className}>
        {t('Deposit now')}
        <ArrowRightIcon className='size-3.5 transition-transform group-hover/cta:translate-x-0.5' />
      </Link>
    ) : className !== CTA ? null : (
      <span className='bg-foreground/8 text-foreground inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold uppercase'>
        <CheckIcon className='size-3.5' />
        {t('Added automatically')}
      </span>
    )

  return { action, error: claim.error }
}

/** What claiming would get the player right now, from the feed's live preview */
function PreviewLine(props: { t: Translate; locale: string; promotion: Promotion }) {
  const { t, promotion: p } = props
  const preview = p.preview
  if (!preview) return null
  const basis = preview.basis
  const box = 'bg-foreground/6 border-line rounded-lg border px-3 py-2 text-xs text-secondary'
  const hl = (v: string) => <strong className='text-foreground font-black'>{v}</strong>

  if (basis.type === 'DEPOSIT_MATCH' && basis.basedOnDepositAmount && preview.bonusAmount)
    return (
      <p className={box}>
        {fill(t('A deposit like your last one ({deposit}) gets you {bonus}.'), {
          deposit: hl(money(basis.basedOnDepositAmount, preview.currency)),
          bonus: hl(money(preview.bonusAmount, preview.currency)),
        })}
      </p>
    )
  if (basis.type === 'LOSS_CASHBACK' && p.type === 'LOSS_CASHBACK') {
    const window = windowLabel(props.locale, p.rules.window)
    return Number(preview.bonusAmount) > 0 ? (
      <p className={box}>
        {fill(t('Your cashback right now: {amount}, from the last {window}.'), {
          amount: hl(money(preview.bonusAmount, preview.currency)),
          window,
        })}
      </p>
    ) : (
      <p className={box}>{t('No net losses to refund from the last {window}.', { window })}</p>
    )
  }
  return null
}
