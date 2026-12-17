'use client'
import { useInfiniteQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { HistoryIcon } from 'lucide-react'
import { useEffect } from 'react'
import { useInView } from 'react-intersection-observer'
import { claimsQuery } from '@/app/user/context'
import { useT } from '@/context/providers'
import { tKey } from '@/i18n/tKey'
import { cn, formatBalance } from '@/lib/utils'
import type { PlayerClaimResponseDto } from '@/types'

type ClaimStatus = PlayerClaimResponseDto['status']

// Open claims already sit on their offer card above; this lists the ones that are over.
const CLOSED: Partial<Record<ClaimStatus, { label: string; className: string }>> = {
  COMPLETED: { label: tKey('Completed'), className: 'bg-success/10 text-success' },
  EXPIRED: { label: tKey('Expired'), className: 'bg-foreground/10 text-secondary' },
  VOIDED: { label: tKey('Voided'), className: 'bg-danger/10 text-danger' },
}

/** When the claim stopped counting: completion, voiding or the end of its validity. */
const endedAt = (c: PlayerClaimResponseDto) => c.completedAt ?? c.voidedAt ?? c.validUntil

export default function BonusHistory(props: { userId: string }) {
  const t = useT()
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: ['promotion_claims', props.userId],
    initialPageParam: null as string | null,
    getNextPageParam: last => last.nextCursor,
    queryFn: claimsQuery,
  })

  const { ref, inView } = useInView()
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) fetchNextPage()
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])

  const claims = data?.pages.flatMap(p => p.data).filter(c => CLOSED[c.status]) ?? []
  if (!claims.length && !hasNextPage) return null

  return (
    <section className='bg-background/40 border-line mt-8 rounded-2xl border p-6'>
      <h3 className='text-foreground mb-6 flex items-center gap-2 text-lg font-bold'>
        <HistoryIcon className='text-brand hidden size-5 md:block' />
        {t('Bonus History')}
      </h3>
      <ul className='divide-line divide-y'>
        {claims.map(claim => {
          const meta = CLOSED[claim.status]
          const end = endedAt(claim)
          return (
            <li
              key={claim.id}
              className='grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3 text-sm'
            >
              <span className='text-foreground truncate font-medium'>
                {claim.promotion?.name ?? t('Bonus')}
              </span>
              <span className='text-foreground text-right font-mono'>
                {formatBalance(Number(claim.bonusAmount), claim.currency)}
              </span>
              <span className='text-secondary flex items-center gap-2 text-xs'>
                {meta && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase',
                      meta.className
                    )}
                  >
                    {t(meta.label)}
                  </span>
                )}
                {format(claim.claimedAt, 'dd MMM y')}
                {end && ` – ${format(end, 'dd MMM y')}`}
              </span>
              <span className='text-secondary text-right font-mono text-xs'>
                {Number(claim.wageringRequired) > 0
                  ? t('Wagered {progress} / {required}', {
                      progress: formatBalance(Number(claim.wageringProgress), claim.currency),
                      required: formatBalance(Number(claim.wageringRequired), claim.currency),
                    })
                  : t('No wagering')}
              </span>
            </li>
          )
        })}
      </ul>
      <div ref={ref} />
    </section>
  )
}
