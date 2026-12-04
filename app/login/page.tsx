import LoginForm from '@/app/login/login-form'
import { getUser } from '@/lib/auth'

export default async function Login() {
  // the root layout isn't re-rendered on client navigation, so the navbar can still show a user
  // whose session the server no longer sees (e.g. Safari dropped the cookie)
  const user = await getUser()

  return (
    <main className='flex flex-col items-center py-12'>
      <LoginForm loggedOut={!user} />
    </main>
  )
}
