import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { redirect } from 'next/navigation'
import BonusHistory from '@/app/user/bonuses/bonus-history'
import BonusList from '@/app/user/bonuses/bonus-list'
import { feedQuery } from '@/app/user/context'
import Header from '@/app/user/header'
import { getT } from '@/i18n/t'
import { getUser } from '@/lib/auth'

export default async function Bonuses() {
  const user = await getUser()
  if (!user) redirect('/login?error=login-required&from=/user/bonuses', 'replace')

  const queryClient = new QueryClient()
  queryClient.prefetchQuery({
    queryKey: ['promotions_feed', user.id],
    queryFn: feedQuery,
  })

  const t = await getT()

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <main className='grow'>
        <Header
          title={t('Bonuses')}
          subtitle={t('Extra cash, cashback and gifts: claim your offers and track them here.')}
        />
        <BonusList user={user} />
        <BonusHistory userId={user.id} />
      </main>
    </HydrationBoundary>
  )
}
