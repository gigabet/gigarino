'use client'

import { useQuery } from '@tanstack/react-query'
import { ArrowRightIcon, ChevronLeft, ChevronRight, GiftIcon, HourglassIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { type ReactNode, useRef } from 'react'
import { BonusProgress, heldAction, pendingText } from '@/app/user/bonuses/active-bonus'
import {
  headline,
  lookOf,
  money,
  offerEnds,
  sportsFit,
  type Translate,
  timeUntil,
  wageringOf,
} from '@/app/user/bonuses/bonus-copy'
import BonusDetails from '@/app/user/bonuses/bonus-details'
import { rank } from '@/app/user/bonuses/bonus-list'
import { useOfferAction } from '@/app/user/bonuses/offer-card'
import { type FeedItem, feedQuery } from '@/app/user/context'
import { useImageTone } from '@/context/hooks'
import { useLocale, useT, useUser } from '@/context/providers'
import { cn } from '@/lib/utils'
import type { PlayerClaim, Promotion } from '@/types'

/** Banner proportions: copy on the left, the picture's subject on the right */
const WIDTH = 416
const HEIGHT = 192
/** The share of the banner the copy takes */
const COPY = 0.62

/** The call to action as ad copy, not a button: accent text and an arrow */
const CTA_TEXT =
  'group/cta text-brand font-display inline-flex items-center gap-1.5 text-base font-black tracking-wide uppercase italic disabled:opacity-50'

/**
 * The signed-in player's bonuses as a row of banners: everything the bonus page lists, with the ones
 * that work on sports bets first. Renders nothing while signed out, loading, failing or empty.
 */
export default function BonusCarousel() {
  const { user } = useUser()
  const { data } = useQuery({
    queryKey: ['promotions_feed', user?.id],
    queryFn: feedQuery,
    enabled: !!user,
  })

  const scrollRef = useRef<HTMLDivElement>(null)
  const scroll = (dir: 'left' | 'right') =>
    scrollRef.current?.scrollBy({
      left: (dir === 'left' ? -1 : 1) * (WIDTH + 16),
      behavior: 'smooth',
    })

  const t = useT()

  if (!user || !data?.length) return null

  // sports first, then what the player already holds, then the bonus page's own order
  const items = [...data].sort(
    (a, b) =>
      sportsFit(b.promotion, b.claim) - sportsFit(a.promotion, a.claim) ||
      Number(!!b.claim) - Number(!!a.claim) ||
      rank(a) - rank(b)
  )
  const offerNames = Object.fromEntries(data.map(i => [i.promotion.slug, i.promotion.name]))

  return (
    <section className='relative'>
      <div className='mb-1 flex items-center justify-between gap-4'>
        <h2 className='font-display text-foreground flex items-center gap-2 text-lg font-bold sm:text-xl'>
          <GiftIcon className='text-brand not-dark:text-purple-accent size-5' />
          {t('Bonuses for you')}
        </h2>
        <div className='flex items-center gap-2'>
          <Link
            href='/user/bonuses'
            className='text-secondary hover:text-foreground mr-1 text-xs font-semibold uppercase transition-colors'
          >
            {t('See all')}
          </Link>
          <button
            type='button'
            onClick={() => scroll('left')}
            aria-label={t('Scroll left')}
            className='bg-surface hover:bg-surface-2 text-foreground/60 hover:text-foreground hidden size-8 items-center justify-center rounded-full transition-colors sm:flex'
          >
            <ChevronLeft className='size-4' />
          </button>
          <button
            type='button'
            onClick={() => scroll('right')}
            aria-label={t('Scroll right')}
            className='bg-surface hover:bg-surface-2 text-foreground/60 hover:text-foreground hidden size-8 items-center justify-center rounded-full transition-colors sm:flex'
          >
            <ChevronRight className='size-4' />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className='flex snap-x snap-mandatory scrollbar-none gap-4 overflow-x-auto px-1 py-5'
      >
        {items.map(item =>
          item.claim ? (
            <HeldBanner
              key={item.claim.id}
              promotion={item.promotion}
              claim={item.claim}
              offerNames={offerNames}
            />
          ) : (
            <OfferBanner key={item.promotion.id} item={item} offerNames={offerNames} />
          )
        )}
      </div>
    </section>
  )
}

function OfferBanner(props: { item: FeedItem; offerNames: Record<string, string> }) {
  const p = props.item.promotion
  const t = useT()
  const locale = useLocale()
  const { action, error } = useOfferAction(p)

  return (
    <Banner
      promotion={p}
      offerNames={props.offerNames}
      headline={headline(t, p)}
      cta={action(CTA_TEXT)}
      dialogCta={action()}
      finePrint={offerFinePrint(t, locale, p)}
      error={error?.message}
    />
  )
}

function HeldBanner(props: {
  promotion: Promotion
  claim: PlayerClaim
  offerNames: Record<string, string>
}) {
  const { promotion: p, claim } = props
  const t = useT()
  const locale = useLocale()
  const pending = claim.status === 'PENDING_TRIGGER'
  const required = Number(claim.wageringRequired)
  const pct = required > 0 ? Math.min(100, (Number(claim.wageringProgress) / required) * 100) : 100

  return (
    <Banner
      promotion={p}
      claim={claim}
      offerNames={props.offerNames}
      status={
        pending ? (
          <>
            <HourglassIcon className='size-3' />
            {t('Waiting for deposit')}
          </>
        ) : (
          <>
            <span className='bg-brand size-1.5 animate-pulse rounded-full' />
            {t('Active')}
          </>
        )
      }
      headline={
        pending
          ? headline(t, p)
          : { value: money(claim.bonusBalance, claim.currency), caption: t('Bonus balance') }
      }
      meter={!pending && required > 0 ? pct : undefined}
      cta={heldAction(t, p, claim, CTA_TEXT)}
      dialogCta={heldAction(t, p, claim) ?? undefined}
      summary={
        pending ? undefined : (
          <div className='bg-foreground/3 border-line rounded-xl border p-4'>
            <BonusProgress claim={claim} pct={pct} />
          </div>
        )
      }
      finePrint={heldFinePrint(t, locale, p, claim)}
    />
  )
}

/**
 * One banner. With a picture, the picture is the banner: the copy sits on its left over a light
 * vignette, and takes whichever theme (light or dark text) reads on that part of the picture.
 * Without one, the offer's own colour panel with its icon as the artwork. The whole banner opens
 * the details; only the call to action acts.
 */
function Banner(props: {
  promotion: Promotion
  claim?: PlayerClaim
  offerNames: Record<string, string>
  status?: ReactNode
  headline: { lead?: string; value: string; caption: string }
  meter?: number
  cta: ReactNode
  dialogCta?: ReactNode
  summary?: ReactNode
  finePrint: string[]
  error?: string
}) {
  const p = props.promotion
  const t = useT()
  const look = lookOf(p)
  const Icon = look.icon
  const head = props.headline
  const tone = useImageTone(p.imageUrl, WIDTH / HEIGHT, COPY) ?? 'dark'
  const pictured = !!p.imageUrl

  return (
    <div className='w-[min(85vw,26rem)] shrink-0 snap-start'>
      <article
        className={cn(
          'relative h-48 overflow-hidden rounded-2xl border',
          pictured ? cn(tone, 'bg-surface border-foreground/10') : look.card
        )}
      >
        {pictured ? (
          <>
            <Image src={p.imageUrl ?? ''} alt='' fill sizes='26rem' className='object-cover' />
            <div
              aria-hidden
              className={cn(
                'absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--veil)_70%,transparent),color-mix(in_oklab,var(--veil)_40%,transparent)_40%,transparent_72%)]',
                tone === 'dark' ? '[--veil:black]' : '[--veil:white]'
              )}
            />
          </>
        ) : (
          <>
            <div
              aria-hidden
              className='absolute -top-9 -right-9 size-28 rounded-full bg-(--panel-shine) dark:hidden'
            />
            <Icon
              aria-hidden
              strokeWidth={1.5}
              className={cn(
                'icon-glow absolute top-1/2 right-6 size-28 -translate-y-1/2 -rotate-6',
                look.accent
              )}
            />
          </>
        )}

        <BonusDetails
          promotion={p}
          claim={props.claim}
          offerNames={props.offerNames}
          summary={props.summary}
          cta={props.dialogCta || undefined}
          trigger={
            <button
              type='button'
              aria-label={t('Details and terms')}
              className='absolute inset-0 cursor-pointer'
            />
          }
        />

        {props.status && (
          <span className='bg-background/75 text-foreground pointer-events-none absolute top-3 right-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6rem] font-bold tracking-wide uppercase backdrop-blur'>
            {props.status}
          </span>
        )}

        {/* clicks fall through the copy to the banner, except on the call to action */}
        <div
          className={cn(
            'pointer-events-none relative flex h-full max-w-[62%] flex-col p-5',
            pictured &&
              (tone === 'dark'
                ? '[text-shadow:0_1px_14px_rgb(0_0_0/55%)]'
                : '[text-shadow:0_1px_14px_rgb(255_255_255/65%)]')
          )}
        >
          <p
            className={cn(
              'font-display truncate text-xs font-black tracking-widest uppercase',
              look.accent
            )}
          >
            {/* eslint-disable-next-line local-i18n/no-untranslated-api-string -- the marketer's own offer name */}
            {p.name}
          </p>

          <div className='flex flex-1 flex-col justify-center'>
            {head.lead && (
              <span className='text-foreground text-xs font-black uppercase'>{head.lead}</span>
            )}
            <span
              className={cn(
                'font-display self-start text-5xl leading-[0.9] font-black tracking-tight italic',
                look.value ?? look.accent
              )}
            >
              {head.value}
            </span>
            <span className='font-display text-foreground mt-1 line-clamp-2 text-lg leading-[1.05] font-black uppercase'>
              {head.caption}
            </span>
            {props.meter !== undefined && (
              <span className='mt-2 flex items-center gap-2'>
                <span className='bg-foreground/20 h-1.5 w-28 overflow-hidden rounded-full'>
                  <span
                    className='bg-brand block h-full rounded-full'
                    style={{ width: `${props.meter}%` }}
                  />
                </span>
                <span className='text-foreground text-[0.65rem] font-bold uppercase'>
                  {t('{pct} wagered', { pct: `${Math.floor(props.meter)}%` })}
                </span>
              </span>
            )}
          </div>

          <div className='pointer-events-auto self-start'>
            {props.cta ?? (
              <span className={cn(CTA_TEXT, 'pointer-events-none')}>
                {t('Find out more')}
                <ArrowRightIcon className='size-4' />
              </span>
            )}
          </div>
        </div>
      </article>

      {props.error ? (
        <p role='alert' className='text-danger mt-2 px-1 text-center text-xs font-medium'>
          {t(props.error)}
        </p>
      ) : (
        props.finePrint.length > 0 && (
          <p className='text-secondary mt-2 line-clamp-2 px-1 text-center text-[0.65rem] leading-snug'>
            {props.finePrint.join('. ')}.
          </p>
        )
      )}
    </div>
  )
}

/** The small print under an offer: where it counts, what it takes, when it ends */
function offerFinePrint(t: Translate, locale: string, p: Promotion) {
  const parts: string[] = []
  const fit = sportsFit(p)
  if (fit === 2) parts.push(t('Sports bets count'))
  if (fit === 0) parts.push(t('Casino games only'))
  const w = wageringOf(p)
  if (fit === 2 && w?.minOddsPerSelection)
    parts.push(t('Min. odds {odds}', { odds: Number(w.minOddsPerSelection).toFixed(2) }))
  if (p.type === 'DEPOSIT_MATCH' && p.rules.triggerGuard.minAmount)
    parts.push(t('Min. deposit {amount}', { amount: money(p.rules.triggerGuard.minAmount) }))
  if (w) parts.push(t('{x}× wagering', { x: w.bonusMultiplier }))
  const endsIn = timeUntil(locale, offerEnds(p))
  if (endsIn) parts.push(t('Ends in {time}', { time: endsIn }))
  parts.push(t('Terms apply'))
  return parts
}

/** The small print under a bonus the player holds: what it waits for, its limits, its expiry */
function heldFinePrint(t: Translate, locale: string, p: Promotion, claim: PlayerClaim) {
  const parts: string[] = []
  if (claim.status === 'PENDING_TRIGGER') parts.push(pendingText(t, p).replace(/\.$/, ''))
  const left = timeUntil(locale, claim.validUntil)
  if (left) parts.push(t('Expires in {time}', { time: left }))
  const maxBet = claim.resolved.maxBetWhileWagering ?? wageringOf(p)?.maxBetWhileWagering
  if (maxBet) parts.push(t('Max. bet {amount}', { amount: money(maxBet, claim.currency) }))
  if (claim.resolved.maxWinFromBonus)
    parts.push(
      t('Max. win {amount}', { amount: money(claim.resolved.maxWinFromBonus, claim.currency) })
    )
  parts.push(t('Terms apply'))
  return parts
}
