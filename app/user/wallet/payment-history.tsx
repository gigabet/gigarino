'use client'
import { useInfiniteQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { ArrowDownIcon, ArrowUpIcon, LandmarkIcon, Loader2Icon } from 'lucide-react'
import { motion } from 'motion/react'
import { paymentsQuery } from '@/app/user/context'
import { Button } from '@/components/ui/button'
import { useT } from '@/context/providers'
import { tKey } from '@/i18n/tKey'
import { cn, formatBalance } from '@/lib/utils'
import type { PaymentSummaryDto } from '@/types'

type Status = PaymentSummaryDto['status']

const STATUS: Record<Status, { label: string; className: string }> = {
  PENDING: { label: tKey('Pending'), className: 'bg-warning/10 text-warning' },
  PROCESSING: { label: tKey('Processing'), className: 'bg-warning/10 text-warning' },
  CONFIRMED: { label: tKey('Confirmed'), className: 'bg-success/10 text-success' },
  REJECTED: { label: tKey('Rejected'), className: 'bg-danger/10 text-danger' },
  FAILED: { label: tKey('Failed'), className: 'bg-danger/10 text-danger' },
  CANCELLED: { label: tKey('Cancelled'), className: 'bg-foreground/10 text-secondary' },
}

const OPEN = new Set<Status>(['PENDING', 'PROCESSING'])
// the provider answers by webhook; poll while anything is still in flight
const POLL_MS = 5000

export default function PaymentHistory(props: { userId: string }) {
  const t = useT()
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: ['payments', props.userId],
    initialPageParam: null as string | null,
    getNextPageParam: last => last.nextCursor,
    queryFn: paymentsQuery,
    refetchInterval: query =>
      query.state.data?.pages.some(p => p.data.some(pay => OPEN.has(pay.status))) ? POLL_MS : false,
  })

  const payments = data?.pages.flatMap(p => p.data) ?? []
  if (!payments.length) return null

  return (
    <motion.section
      className='bg-background/40 border-line mt-8 rounded-2xl border p-6'
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <h3 className='text-foreground mb-6 flex items-center gap-2 text-lg font-bold'>
        <LandmarkIcon className='text-brand hidden size-5 md:block' />
        {t('Deposits & Withdrawals')}
      </h3>
      <ul className='divide-line divide-y'>
        {payments.map(pay => {
          const deposit = pay.direction === 'DEPOSIT'
          const status = STATUS[pay.status]
          return (
            <li
              key={pay.id}
              className='grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 py-3 text-sm'
            >
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-full',
                  deposit ? 'bg-info/10 text-info' : 'bg-danger/10 text-danger'
                )}
              >
                {deposit ? (
                  <ArrowDownIcon className='size-4' />
                ) : (
                  <ArrowUpIcon className='size-4' />
                )}
              </span>
              <span className='min-w-0'>
                <span className='text-foreground block font-medium'>
                  {deposit ? t('Deposit') : t('Withdrawal')}
                </span>
                <span className='text-secondary block truncate text-xs'>
                  {format(pay.createdAt, 'dd MMM y, HH:mm')} · {pay.reference}
                </span>
              </span>
              <span className='flex flex-col items-end gap-1'>
                <span className='text-foreground font-mono'>
                  {deposit ? '+' : '-'}
                  {formatBalance(Number(pay.amount), pay.currency)}
                </span>
                <span
                  title={pay.failureReason}
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase',
                    status.className
                  )}
                >
                  {t(status.label)}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
      {hasNextPage && (
        <div className='flex justify-center pt-4'>
          <Button variant='outline' disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
            {isFetchingNextPage && <Loader2Icon className='size-4 animate-spin' />}
            {t('Load more')}
          </Button>
        </div>
      )}
    </motion.section>
  )
}
