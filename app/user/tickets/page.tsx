import { redirect } from 'next/navigation'
import Header from '@/app/user/header'
import TicketHistory from '@/app/user/tickets/ticket-history'
import { getT } from '@/i18n/t'
import { getUser } from '@/lib/auth'

export default async function Tickets() {
  const user = await getUser()
  if (!user) redirect('/login?error=login-required&from=/user/tickets', 'replace')

  const t = await getT()

  return (
    <main className='min-w-0 grow'>
      <Header title={t('My Tickets')} subtitle={t('Track your open bets and betting history')} />
      <TicketHistory />
    </main>
  )
}
