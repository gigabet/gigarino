import { redirect } from 'next/navigation'
import DetailsForm from '@/app/user/account/details-form'
import PasswordForm from '@/app/user/account/password-form'
import Header from '@/app/user/header'
import { getT } from '@/i18n/t'
import { getUser } from '@/lib/auth'

export default async function Account() {
  const t = await getT()
  const user = await getUser()
  if (!user) redirect('/login?error=You must be logged in&from=/user/account', 'replace')

  return (
    <main className='grow'>
      <Header title={t('Account')} subtitle={t('Change your account details')} />
      <div className='flex flex-col items-start gap-8 lg:flex-row'>
        <DetailsForm username={user.username} displayName={user.displayName} email={user.email} />
        <PasswordForm />
      </div>
    </main>
  )
}
