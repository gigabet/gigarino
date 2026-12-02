import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { redirect } from 'next/navigation'
import { Activity } from 'react'
import { transactionsQuery } from '@/app/user/context'
import Header from '@/app/user/header'
import TransactionHistory from '@/app/user/transactions/transaction-history'
import WalletError from '@/app/user/wallet-error'
import { getT } from '@/i18n/t'
import { getUser, getUserWallet } from '@/lib/auth'

export default async function Transactions() {
  const user = await getUser()
  if (!user) redirect('/login?error=login-required&from=/user/transactions', 'replace')

  const wallet = await getUserWallet(user.preferredCurrency)

  const queryClient = new QueryClient()
  queryClient.prefetchInfiniteQuery({
    queryKey: ['transactions', user.id],
    initialPageParam: null,
    queryFn: transactionsQuery,
  })

  const t = await getT()

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <main className='grow'>
        <Header title={t('Transactions')} subtitle={t('View all your transactions')} />
        <TransactionHistory id={user.id} />
      </main>
      <Activity mode={!wallet ? 'visible' : 'hidden'}>
        <WalletError />
      </Activity>
    </HydrationBoundary>
  )
}
