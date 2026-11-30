'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { format, formatDistanceToNowStrict } from 'date-fns'
import { ChevronRight, Loader2Icon } from 'lucide-react'
import Image from 'next/image'
import { Fragment, type ReactNode, useState } from 'react'
import { claimBonusMutation } from '@/app/user/context'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import * as Dialog from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { useT } from '@/context/providers'
import { addToDate, cn, formatBalance, formatBalanceBasic } from '@/lib/utils'
import placeholder from '@/public/images/freebet-active.jpg'
import type {
  DepositMatchPromotion,
  FreespinGrantPromotion,
  LossCashbackPromotion,
  PlayerClaimResponseDto,
} from '@/types'

type OfferProps = (DepositMatchPromotion | FreespinGrantPromotion | LossCashbackPromotion) & {
  claim?: PlayerClaimResponseDto | null
}

export default function Offer({ claim, ...props }: OfferProps) {
  const [open, setOpen] = useState(false)

  const qc = useQueryClient()
  const offerMt = useMutation({
    mutationFn: claimBonusMutation,
    onSuccess: () => {
      setOpen(false)
      qc.invalidateQueries({ queryKey: ['promotions_feed'] })
    },
  })

  const t = useT()

  return (
    <Dialog.Root
      open={open}
      onOpenChange={next => {
        setOpen(next)
        // don't carry a stale claim error over to the next time the dialog opens
        if (!next) offerMt.reset()
      }}
    >
      <Dialog.Trigger asChild>
        <Card
          // data-claimed={claim?.status}
          // className='group bg-dark-200 data-[claimed=PENDING_TRIGGER]:border-accent data-[claimed=ACTIVE]:border-primary data-[claimed=PENDING_TRIGGER]:shadow-accent data-[claimed=ACTIVE]:shadow-primary @container cursor-pointer gap-0 overflow-clip p-0 transition-transform duration-300 hover:scale-103 data-claimed:shadow-[0_0_6px]'
          className={cn(
            'group bg-dark-200 @container cursor-pointer gap-0 overflow-clip p-0 transition-transform duration-300 hover:scale-103 data-claimed:shadow-[0_0_6px]',
            claim?.status === 'PENDING_TRIGGER' && 'border-accent shadow-accent shadow-[0_0_6px]',
            claim?.status === 'ACTIVE' && 'border-primary shadow-primary shadow-[0_0_6px]',
            claim?.status === 'EXPIRED' && 'grayscale'
          )}
        >
          <CardContent className='relative isolate p-0'>
            <div className='relative aspect-8/9 w-1/2 overflow-hidden'>
              <Image
                src={props.imageUrl ?? placeholder}
                alt={props.name}
                fill
                sizes='(max-width: 600px) 50vw, 25vw'
                className='size-full object-cover'
              />
            </div>
            <div className='absolute inset-0 bg-linear-to-r from-transparent from-30% via-black via-50% to-black to-55%' />
            <CardHeader className='absolute top-0 right-1 flex h-full w-1/2 flex-col items-center justify-center text-center'>
              <CardTitle className='scale-120 text-sm leading-tight uppercase'>
                {props.name}
              </CardTitle>
              {getDesc(props, claim, t).summary}
              {!claim && (
                <div
                  className={cn(
                    buttonVariants({ size: 'sm' }),
                    'pointer-events-none mt-2 text-xs font-semibold uppercase'
                  )}
                >
                  {t('Claim now')} <ChevronRight className='-ml-1' />
                </div>
              )}
            </CardHeader>
          </CardContent>
        </Card>
      </Dialog.Trigger>
      <Dialog.Content
        className={cn(
          'data-claimed:border-accent data-claimed:shadow-accent w-full! max-w-3xl! gap-0 overflow-hidden p-0',
          claim?.status === 'PENDING_TRIGGER' &&
            'border-accent/70 shadow-accent/70 shadow-[0_0_24px]',
          claim?.status === 'ACTIVE' && 'border-primary/60 shadow-primary/50 shadow-[0_0_24px]',
          claim?.status === 'EXPIRED' && 'grayscale'
        )}
        aria-describedby={undefined}
      >
        <Dialog.Header className='relative'>
          <Dialog.Title className='bg-dark-200 px-6 py-4 text-center'>{props.name}</Dialog.Title>
        </Dialog.Header>
        <div className='flex flex-nowrap'>
          <div className='relative aspect-8/9 flex-2 overflow-hidden'>
            <Image
              src={props.imageUrl ?? placeholder}
              alt={props.name}
              fill
              sizes='(max-width: 600px) 50vw, 25vw'
              className='size-full object-cover'
            />
          </div>
          <div className='w-full flex-3 px-6 py-4'>
            {getDesc(props, claim, t).body}
            {!claim && (
              <>
                {offerMt.error && (
                  <p role='alert' className='mb-3 text-sm text-red-400'>
                    {offerMt.error.message}
                  </p>
                )}
                <Button
                  className='mb-2 w-full'
                  onClick={() => offerMt.mutate(props.id)}
                  disabled={offerMt.isPending}
                >
                  {offerMt.isPending ? (
                    <>
                      <Loader2Icon className='animate-spin' />
                      {t('Claiming...')}
                    </>
                  ) : (
                    t('Claim offer')
                  )}
                </Button>
                <Dialog.Close className='text-foreground/70 w-full text-center text-sm underline-offset-2 hover:underline'>
                  {t('Maybe later')}
                </Dialog.Close>
              </>
            )}
          </div>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  )
}

type Translate = ReturnType<typeof useT>

const highlight = (value: ReactNode) => <span className='text-primary'>{value}</span>
const emphasis = (value: ReactNode) => <span className='font-semibold'>{value}</span>

/**
 * Translated sentences can't take JSX params, so they keep `{name}` tokens (translators may reorder
 * them freely) and this swaps each token for its node, e.g. a highlighted amount.
 */
const fill = (text: string, nodes: Record<string, ReactNode>) =>
  text.split(/(\{\w+\})/).map((part, i) => {
    const name = /^\{(\w+)\}$/.exec(part)?.[1]
    // biome-ignore lint/suspicious/noArrayIndexKey: static split of one string, never reordered
    return <Fragment key={i}>{name && name in nodes ? nodes[name] : part}</Fragment>
  })

const windowLabel = (t: Translate, window: { duration: number; unit: 'HOURS' | 'DAYS' }) =>
  t(window.unit === 'HOURS' ? '{n} hours' : '{n} days', { n: window.duration })

const timeLeft = (t: Translate, date: Date) =>
  Date.parse(date.toISOString()) < Date.now()
    ? t('Expired')
    : t('{time} left', { time: formatDistanceToNowStrict(date) })

const label = 'text-foreground/70 text-xs tracking-wider text-nowrap uppercase'

// TODO: Ready to collect dialogs
const getDesc = (
  offer: DepositMatchPromotion | FreespinGrantPromotion | LossCashbackPromotion,
  claim: PlayerClaimResponseDto | null | undefined,
  t: Translate
) => {
  const remaining = claim ? Number(claim.wageringRequired) - Number(claim.wageringProgress) : 0
  const wageringPct = claim
    ? (Number(claim.wageringProgress) / Number(claim.wageringRequired)) * 100
    : 0

  if (offer.type === 'FREESPIN_GRANT')
    return {
      summary: (
        <div className='flex items-center justify-between text-xs'>
          <div className='text-primary'>
            {t('{amount} each', {
              amount: formatBalance(Number(offer.rules.resolvedStake?.perSpinAmount)),
            })}
          </div>
          {offer.validUntil && (
            <div className='text-foreground/70'>
              {t('expires {date}', { date: format(offer.validUntil, 'dd MMM y') })}
            </div>
          )}
        </div>
      ),
      body: (
        <div className=''>
          <h2 className='text-accent mb-2 text-sm font-bold tracking-wider uppercase'>
            {t('Bonus Details')}
          </h2>
          <Card className='mb-6 bg-black'>
            <CardContent>
              <ul className='text-card-foreground/60 space-y-3 text-sm'>
                <li>
                  {fill(t('The bonus includes {quantity} freespins for the game {game}.'), {
                    quantity: highlight(offer.rules.quantity),
                    game: highlight(offer.name.match(/spins for (.*)$/)?.[1]),
                  })}
                </li>
                <li>
                  {fill(t('Each freespin is worth {amount}.'), {
                    amount: highlight(
                      formatBalance(Number(offer.rules.resolvedStake?.perSpinAmount))
                    ),
                  })}
                </li>
                {offer.validUntil && (
                  <li>
                    {fill(t('The offer is valid until {date}.'), {
                      date: highlight(format(offer.validUntil, 'dd MMM y')),
                    })}
                  </li>
                )}
                {offer.rules.wagering?.bonusMultiplier && (
                  <li>
                    {fill(
                      t(
                        'You must bet a total of {amount} before you can withdraw your bonus winnings.'
                      ),
                      {
                        amount: highlight(
                          formatBalance(
                            Number(offer.rules.resolvedStake?.perSpinAmount) *
                              offer.rules.quantity *
                              offer.rules.wagering.bonusMultiplier
                          )
                        ),
                      }
                    )}
                  </li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>
      ),
    }
  if (offer.type === 'LOSS_CASHBACK') {
    const date = claim
      ? addToDate(claim.claimedAt, offer.rules.window.duration, offer.rules.window.unit)
      : new Date(0)
    const window = windowLabel(t, offer.rules.window)
    const maxBonus = offer.rules.caps.maxBonusPerPlayerLifetime
      ? formatBalance(Number(offer.rules.caps.maxBonusPerPlayerLifetime))
      : null
    const pct = emphasis(`${offer.rules.cashbackPct}%`)

    return {
      summary: (
        <>
          {!claim && (
            <p className='text-foreground/70 mt-2 text-xs text-nowrap uppercase'>
              {t('Reclaim your losses')}
              <br />
              {t('in the next {window}', { window })}
            </p>
          )}

          {claim && (
            <div className='my-2 flex flex-col'>
              <span className={cn(label)}>{t('Reclaimed')}</span>
              <span
                className={cn(
                  'text-accent text-lg leading-tight font-semibold',
                  claim.status === 'ACTIVE' && 'text-primary'
                )}
              >
                {formatBalance(Number(claim.bonusBalance))}
              </span>
            </div>
          )}

          {claim?.status === 'PENDING_TRIGGER' && (
            <div
              className={cn(
                buttonVariants({ size: 'sm' }),
                'bg-accent text-accent-foreground pointer-events-none text-xs font-semibold uppercase'
              )}
            >
              {timeLeft(t, date)}
            </div>
          )}

          {claim?.status === 'ACTIVE' && (
            <div className='flex w-full flex-col items-center gap-1.5'>
              <Progress value={wageringPct} />
              <div className='text-foreground text-center text-xs leading-none text-nowrap'>
                {fill(t('bet {amount} to unlock'), { amount: highlight(formatBalance(remaining)) })}
              </div>
            </div>
          )}
        </>
      ),
      body: (
        <>
          <section className='mb-8'>
            <h2 className='text-accent mb-3 text-sm font-bold tracking-wider uppercase'>
              {claim ? t('Offer Claimed') : t('Overview')}
            </h2>
            <div>
              {!claim && (
                <p className='mb-2 text-sm'>
                  {fill(
                    maxBonus
                      ? t(
                          'Claim this offer, then receive {pct} of your losses in the next {window} as bonus credit, up to {max}.'
                        )
                      : t(
                          'Claim this offer, then receive {pct} of your losses in the next {window} as bonus credit.'
                        ),
                    { pct, window, max: maxBonus }
                  )}
                </p>
              )}
              {claim?.status === 'PENDING_TRIGGER' && (
                <p className='mb-2 text-sm'>
                  {fill(
                    maxBonus
                      ? t('Accumulating {pct} of your losses as bonus credit, up to {max}.')
                      : t('Accumulating {pct} of your losses as bonus credit.'),
                    { pct, max: maxBonus }
                  )}
                </p>
              )}
              {claim?.status === 'ACTIVE' && (
                <p className='mb-2 text-sm'>
                  {fill(t('Bet {amount} more to withdraw your bonus.'), {
                    amount: highlight(formatBalance(remaining)),
                  })}
                </p>
              )}
              <p className='mb-4 text-sm'>
                {fill(t('Valid for {scope} only.'), {
                  scope: emphasis(
                    // eslint-disable-next-line i18next/no-literal-string
                    offer.slug.match('-slot-') ? t('Slot and Live Casino') : t('Sport Betting')
                  ),
                })}
              </p>
            </div>
            {claim?.status === 'ACTIVE' && (
              <div className='mt-6 mb-10 flex flex-nowrap items-start gap-4'>
                <div className='flex flex-col items-center gap-2'>
                  <span className={label}>{t('Bonus Balance')}</span>
                  <span className='text-primary text-lg leading-tight font-semibold'>
                    {formatBalance(Number(claim.bonusBalance))}
                  </span>
                </div>
                <div className='flex grow flex-col items-center gap-3'>
                  <span className={label}>{t('Wagering Progress')}</span>
                  <div className='relative w-full'>
                    <Progress className='h-4' value={wageringPct} />
                    <span className='absolute -bottom-5 w-full text-center text-xs'>
                      {formatBalance(Number(claim.wageringProgress))} /{' '}
                      {formatBalance(Number(claim.wageringRequired))}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {claim?.status === 'PENDING_TRIGGER' && (
              <div className='mt-6 mb-10 flex flex-nowrap items-start gap-4'>
                <div className='flex flex-1 flex-col items-center gap-2'>
                  <span className={label}>{t('Reclaimed')}</span>
                  <span className='text-accent text-lg leading-tight font-semibold'>
                    {formatBalance(Number(claim.bonusBalance))}
                  </span>
                </div>
                <div className='flex flex-1 flex-col items-center gap-2'>
                  <span className={label}>{t('Time remaining')}</span>
                  <span className='text-foreground text-lg leading-tight font-semibold'>
                    {timeLeft(t, date)}
                  </span>
                </div>
              </div>
            )}

            {!claim && (
              <div className='mb-8 flex gap-4'>
                <Card className='flex-1 items-center justify-center gap-1 py-4'>
                  <CardDescription className='text-foreground/60'>{t('Duration')}</CardDescription>
                  <CardTitle>{window}</CardTitle>
                </Card>
                {offer.rules.eligibility.minLifetimeDepositAmount && (
                  <Card className='flex-1 items-center justify-center gap-1 py-4'>
                    <CardDescription className='text-foreground/60'>
                      {t('Min deposit')}
                    </CardDescription>
                    <CardTitle>
                      {formatBalanceBasic(Number(offer.rules.eligibility.minLifetimeDepositAmount))}
                    </CardTitle>
                  </Card>
                )}
                {offer.rules.caps.maxBonusPerClaim && (
                  <Card className='flex-1 items-center justify-center gap-1 py-4'>
                    <CardDescription className='text-foreground/60'>
                      {t('Max bonus')}
                    </CardDescription>
                    <CardTitle>
                      {formatBalanceBasic(Number(offer.rules.caps.maxBonusPerClaim))}
                    </CardTitle>
                  </Card>
                )}
                {!offer.rules.eligibility.minLifetimeDepositAmount &&
                  !offer.rules.caps.maxBonusPerClaim && (
                    <Card className='flex-1 items-center justify-center gap-1 py-4'>
                      <CardDescription className='text-foreground/60'>
                        {t('Cashback')}
                      </CardDescription>
                      <CardTitle>{offer.rules.cashbackPct}%</CardTitle>
                    </Card>
                  )}
              </div>
            )}

            <h2 className='text-accent mb-3 text-sm font-bold tracking-wider uppercase'>
              {t('Wagering Requirements')}
            </h2>
            <Card className='mb-6 p-3'>
              <ul className='space-y-1 text-sm'>
                {!!offer.rules.wagering.bonusMultiplier && (
                  <li>
                    {t('Bonus Multiplier:')}{' '}
                    <span className='text-primary font-semibold'>
                      &times;{offer.rules.wagering.bonusMultiplier}
                    </span>
                  </li>
                )}
                {!!offer.rules.wagering.principalMultiplier && (
                  <li>
                    {t('Principal Multiplier:')}{' '}
                    <span className='text-primary font-semibold'>
                      &times;{offer.rules.wagering.principalMultiplier}
                    </span>
                  </li>
                )}
              </ul>
            </Card>
          </section>
          {claim?.status === 'PENDING_TRIGGER' && (
            <div
              className={cn(
                buttonVariants(),
                'bg-accent text-accent-foreground pointer-events-none mb-2 w-full'
              )}
            >
              {t('Accruing Cashback')}
            </div>
          )}
        </>
      ),
    }
  }
  if (offer.type === 'DEPOSIT_MATCH' && offer.slug.includes('-casino-welcome-bonus-')) {
    const pct = highlight(`${offer.rules.matchPct}%`)

    return {
      summary: (
        <>
          {claim?.status !== 'ACTIVE' && (
            <p className='text-foreground/70 mt-2 text-xs text-nowrap uppercase'>
              {t('double your deposit')}
              <br />
              {t('up to {amount}', {
                amount: formatBalanceBasic(Number(offer.rules.caps.maxBonusPerClaim)),
              })}
            </p>
          )}

          {claim?.status === 'ACTIVE' && (
            <>
              <div className='my-2 flex flex-col'>
                <span className={label}>{t('Balance')}</span>
                <span className='text-primary text-lg leading-tight font-semibold'>
                  {formatBalance(Number(claim.bonusBalance))}
                </span>
              </div>
              <div className='flex w-full flex-col items-center gap-1.5'>
                <Progress value={wageringPct} />
                <div className='text-foreground text-center text-xs leading-none text-nowrap'>
                  {fill(t('bet {amount} to unlock'), {
                    amount: highlight(formatBalance(remaining)),
                  })}
                </div>
              </div>
            </>
          )}

          {claim?.status === 'PENDING_TRIGGER' && (
            <div
              className={cn(
                buttonVariants({ size: 'sm' }),
                'bg-accent text-accent-foreground pointer-events-none mt-2 text-xs font-semibold uppercase'
              )}
            >
              {t('Awaiting deposit')}
            </div>
          )}
        </>
      ),
      body: (
        <>
          <section className='mb-8'>
            <h2 className='text-accent mb-3 text-sm font-bold tracking-wider uppercase'>
              {claim ? t('Offer Claimed') : t('Overview')}
            </h2>
            <div>
              {!claim && (
                <p className='mb-2 text-sm'>
                  {fill(
                    t(
                      'Claim this offer, then make a deposit to receive {pct} of your deposit as bonus credit.'
                    ),
                    { pct }
                  )}
                </p>
              )}
              {claim?.status === 'PENDING_TRIGGER' && (
                <p className='mb-2 text-sm'>
                  {fill(t('Make a deposit to receive {pct} of your deposit as bonus credit.'), {
                    pct,
                  })}
                </p>
              )}
              {claim?.status === 'ACTIVE' && (
                <p className='mb-2 text-sm'>
                  {fill(t('Bet {amount} more to withdraw your bonus.'), {
                    amount: highlight(formatBalance(remaining)),
                  })}
                </p>
              )}
              <p className='mb-4 text-sm'>
                {fill(t('Valid for {scope} only.'), {
                  scope: emphasis(t('Slot and Live Casino')),
                })}
              </p>
            </div>
            {claim?.status === 'ACTIVE' ? (
              <div className='mt-6 mb-10 flex flex-nowrap items-start gap-4'>
                <div className='flex flex-col items-center gap-2'>
                  <span className={label}>{t('Bonus Balance')}</span>
                  <span className='text-primary text-lg leading-tight font-semibold'>
                    {formatBalance(Number(claim.bonusBalance))}
                  </span>
                </div>
                <div className='flex grow flex-col items-center gap-3'>
                  <span className={label}>{t('Wagering Progress')}</span>
                  <div className='relative w-full'>
                    <Progress className='h-4' value={wageringPct} />
                    <span className='absolute -bottom-5 w-full text-center text-xs'>
                      {formatBalance(Number(claim.wageringProgress))} /{' '}
                      {formatBalance(Number(claim.wageringRequired))}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className='mb-8 flex gap-4'>
                <Card className='flex-1 items-center justify-center gap-1 py-4'>
                  <CardDescription className='text-foreground/60'>
                    {t('Min deposit')}
                  </CardDescription>
                  <CardTitle>
                    {formatBalanceBasic(Number(offer.rules.triggerGuard.minAmount))}
                  </CardTitle>
                </Card>
                <Card className='flex-1 items-center justify-center gap-1 py-4'>
                  <CardDescription className='text-foreground/60'>{t('Max bonus')}</CardDescription>
                  <CardTitle>
                    {formatBalanceBasic(Number(offer.rules.caps.maxBonusPerClaim))}
                  </CardTitle>
                </Card>
              </div>
            )}
            <h2 className='text-accent mb-3 text-sm font-bold tracking-wider uppercase'>
              {t('Wagering Requirements')}
            </h2>
            <Card className='mb-6 p-3'>
              <ul className='space-y-1 text-sm'>
                {offer.rules.wagering.bonusMultiplier && (
                  <li>
                    {t('Bonus Multiplier:')}{' '}
                    <span className='text-primary font-semibold'>
                      &times;{offer.rules.wagering.bonusMultiplier}
                    </span>
                  </li>
                )}
                {offer.rules.wagering.principalMultiplier && (
                  <li>
                    {t('Principal Multiplier:')}{' '}
                    <span className='text-primary font-semibold'>
                      &times;{offer.rules.wagering.principalMultiplier}
                    </span>
                  </li>
                )}
              </ul>
            </Card>
          </section>
          {claim?.status === 'PENDING_TRIGGER' && (
            <div
              className={cn(
                buttonVariants(),
                'bg-accent text-accent-foreground pointer-events-none mb-2 w-full'
              )}
            >
              {t('Awaiting deposit')}
            </div>
          )}
        </>
      ),
    }
  }
  return {}
}
