'use client'
import { useQuery } from '@tanstack/react-query'
import { useSetAtom } from 'jotai'
import { AlertCircleIcon, ArrowRightIcon, GiftIcon, SparklesIcon } from 'lucide-react'
import { motion } from 'motion/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type ReactNode, useEffect } from 'react'
import ActiveBonus from '@/app/user/bonuses/active-bonus'
import { needsClaim } from '@/app/user/bonuses/bonus-copy'
import OfferCard from '@/app/user/bonuses/offer-card'
import { type FeedItem, feedQuery } from '@/app/user/context'
import { loginDialogOpenAtom } from '@/components/login-dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useT, useUser } from '@/context/providers'
import { isAuthError } from '@/lib/utils'
import type { Promotion, User } from '@/types'

const KIND_ORDER: Promotion['type'][] = [
  'DEPOSIT_MATCH',
  'LOSS_CASHBACK',
  'FREESPIN_GRANT',
  'TIME_BASED',
  'WITHDRAWAL_GIFT',
]

/** Offers the player can act on first, then the ones that arrive on their own; welcome offers lead */
export const rank = ({ promotion: p }: FeedItem) =>
  (needsClaim(p) ? 0 : p.type === 'DEPOSIT_MATCH' ? 10 : 20) +
  KIND_ORDER.indexOf(p.type) -
  (p.type === 'DEPOSIT_MATCH' && p.rules.eligibility.firstDepositOnly ? 1 : 0)

const GRID = 'grid grid-cols-1 gap-5 @min-2xl/offers:grid-cols-2 @min-6xl/offers:grid-cols-3'

export default function BonusList(props: { user: User }) {
  const { data, error, isPending } = useQuery({
    queryKey: ['promotions_feed', props.user.id],
    queryFn: feedQuery,
  })
  const router = useRouter()
  const { clearUser } = useUser()
  const setLoginOpen = useSetAtom(loginDialogOpenAtom)

  // an expired session surfaces as a fetch error: drop the stale user and prompt a re-login
  // instead of leaving the person with a "Retry" button that can't succeed
  useEffect(() => {
    if (!error || !isAuthError(error)) return
    clearUser()
    setLoginOpen(true)
  }, [error, clearUser, setLoginOpen])

  const t = useT()

  if (isPending)
    return (
      <div className='@container/offers space-y-10'>
        <Skeleton className='h-36 w-full rounded-2xl' />
        <div className={GRID}>
          <Skeleton className='h-104 rounded-2xl' />
          <Skeleton className='h-104 rounded-2xl' />
          <Skeleton className='h-104 rounded-2xl' />
        </div>
      </div>
    )

  const items = data ?? []
  const active = items.filter(i => i.claim)
  const offers = items.filter(i => !i.claim).sort((a, b) => rank(a) - rank(b))
  const offerNames = Object.fromEntries(items.map(i => [i.promotion.slug, i.promotion.name]))

  return (
    <div className='@container/offers space-y-12'>
      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className='border-danger/30 bg-danger/10 text-danger inline-flex items-center gap-8 rounded-lg border p-4'
        >
          <div className='flex items-center gap-3'>
            <AlertCircleIcon className='size-5 shrink-0' />
            <p className='text-sm'>{t(error.message || 'Something went wrong.')}</p>
          </div>
          <Button variant='outline' onClick={() => router.refresh()}>
            {t('Retry')}
          </Button>
        </motion.div>
      )}

      {active.length > 0 && (
        <Section
          icon={<SparklesIcon className='text-brand not-dark:text-purple-accent size-5' />}
          title={t('Your bonuses')}
          count={active.length}
        >
          <div className='space-y-4'>
            {active.map(({ promotion, claim }, i) =>
              claim ? (
                <Reveal key={claim.id} i={i}>
                  <ActiveBonus promotion={promotion} claim={claim} offerNames={offerNames} />
                </Reveal>
              ) : null
            )}
          </div>
        </Section>
      )}

      <Section
        icon={<GiftIcon className='text-brand not-dark:text-purple-accent size-5' />}
        title={active.length ? t('More offers for you') : t('Offers for you')}
        count={offers.length}
      >
        {offers.length ? (
          <div className={GRID}>
            {offers.map(({ promotion }, i) => (
              <Reveal key={promotion.id} i={i}>
                <OfferCard promotion={promotion} offerNames={offerNames} />
              </Reveal>
            ))}
          </div>
        ) : (
          !error && <NoOffers hasActive={active.length > 0} />
        )}
      </Section>
    </div>
  )
}

function Section(props: { icon: ReactNode; title: string; count: number; children: ReactNode }) {
  return (
    <section>
      <h2 className='font-display text-foreground mb-4 flex items-center gap-2 text-lg font-bold sm:text-xl'>
        {props.icon}
        {props.title}
        {props.count > 0 && (
          <span className='bg-foreground/8 text-secondary rounded-full px-2 py-0.5 text-xs font-bold'>
            {props.count}
          </span>
        )}
      </h2>
      {props.children}
    </section>
  )
}

function Reveal(props: { i: number; children: ReactNode }) {
  return (
    <motion.div
      className='h-full'
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05 + props.i * 0.08 }}
    >
      {props.children}
    </motion.div>
  )
}

function NoOffers(props: { hasActive: boolean }) {
  const t = useT()
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className='border-line bg-foreground/2 flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-14 text-center'
    >
      <span className='bg-primary/15 not-dark:bg-primary flex size-16 items-center justify-center rounded-full'>
        <GiftIcon className='text-brand size-8' />
      </span>
      <div>
        <p className='font-display text-foreground text-xl font-bold'>
          {props.hasActive ? t('That’s everything for now') : t('No offers right now')}
        </p>
        <p className='text-secondary mx-auto mt-1 max-w-sm text-sm'>
          {t('New bonuses land here first, so check back soon.')}
        </p>
      </div>
      <Link
        href='/casino'
        className='text-foreground hover:text-brand flex items-center gap-1 text-sm font-semibold transition-colors'
      >
        {t('Explore the casino')}
        <ArrowRightIcon className='size-4' />
      </Link>
    </motion.div>
  )
}
