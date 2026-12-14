import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { redirect } from 'next/navigation'
import { Activity } from 'react'
import { transactionsQuery } from '@/app/user/context'
import Header from '@/app/user/header'
import BalanceCard from '@/app/user/wallet/balance-card'
import DepositWithdrawal from '@/app/user/wallet/deposit-withdrawal'
import PaymentHistory from '@/app/user/wallet/payment-history'
import QuickStats from '@/app/user/wallet/quick-stats'
import TransactionsPreview from '@/app/user/wallet/transactions-preview'
import WalletError from '@/app/user/wallet-error'
import { getT } from '@/i18n/t'
import { getToken, getUser, getUserWallet } from '@/lib/auth'
import { formatBalance } from '@/lib/utils'

export default async function Wallet() {
  const user = await getUser()
  if (!user) redirect('/login?error=login-required&from=/user/wallet', 'replace')

  const wallet = await getUserWallet()

  const queryClient = new QueryClient()
  queryClient.prefetchInfiniteQuery({
    queryKey: ['transactions', user.id],
    initialPageParam: null,
    queryFn: transactionsQuery,
  })

  const token = (await getToken()) as string

  const t = await getT()

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <main className='grow'>
        <Header title={t('Wallet')} subtitle={t('Manage your funds, deposits, and withdrawals')} />

        <div className='grid grid-cols-1 gap-8 lg:grid-cols-3'>
          <div className='flex flex-col gap-6 md:flex-row lg:block lg:space-y-6'>
            <BalanceCard token={token} balance={formatBalance(Number(wallet?.balance) || 0)} />
            <QuickStats />
          </div>

          <DepositWithdrawal balance={Number(wallet?.balance) || 0} />
        </div>

        <PaymentHistory userId={user.id} />
        <TransactionsPreview id={user.id} />
      </main>
      <Activity mode={!wallet ? 'visible' : 'hidden'}>
        <WalletError />
      </Activity>
    </HydrationBoundary>
  )
}
