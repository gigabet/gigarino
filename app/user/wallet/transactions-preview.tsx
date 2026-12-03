'use client'
import { ChevronRightIcon, HistoryIcon } from 'lucide-react'
import { motion } from 'motion/react'
import Link from 'next/link'
import TransactionsTable from '@/app/user/transactions-table'
import { useT } from '@/context/providers'

export default function TransactionsPreview(props: { id: string }) {
  const t = useT()

  return (
    <motion.div
      className='bg-background/40 border-line mt-8 max-w-full rounded-2xl border p-6'
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <div className='mb-6 flex items-center justify-between'>
        <h3 className='text-foreground flex items-center gap-2 text-lg font-bold'>
          <HistoryIcon className='text-brand hidden size-5 md:block' />
          {t('Recent Transactions')}
        </h3>
        <Link
          href='/user/transactions'
          className='link inline-flex items-center gap-1 text-sm font-medium'
        >
          {t('View All')}
          <ChevronRightIcon className='size-4' />
        </Link>
      </div>

      <TransactionsTable id={props.id} />
    </motion.div>
  )
}
