import { CheckCircle2Icon, XCircleIcon } from 'lucide-react'
import Link from 'next/link'
import { getT } from '@/i18n/t'
import { getUser } from '@/lib/auth'
import type { ErrorResponse, VerifyEmailDto } from '@/types'

/** The link in the verification email lands here: `/verify-email?token=...`. */
export default async function VerifyEmail(props: { searchParams: Promise<{ token?: string }> }) {
  const t = await getT()
  const { token } = await props.searchParams
  const [error, user] = await Promise.all([verify(token), getUser()])

  return (
    <main className='flex flex-col items-center py-12'>
      <div className='min-[28rem]:glass-strong w-full max-w-md border-0 p-8 text-center min-[28rem]:rounded-2xl min-[28rem]:border min-[28rem]:shadow-2xl'>
        {error === null ? (
          <>
            <CheckCircle2Icon className='text-success mx-auto mb-4 size-12' />
            <h1 className='font-display text-foreground mb-2 text-3xl font-bold'>
              {t('Email verified')}
            </h1>
            <p className='text-secondary mb-8'>{t('Thanks! Your email address is confirmed.')}</p>
          </>
        ) : (
          <>
            <XCircleIcon className='text-danger mx-auto mb-4 size-12' />
            <h1 className='font-display text-foreground mb-2 text-3xl font-bold'>
              {t('Verification failed')}
            </h1>
            <p className='text-secondary mb-8'>
              {error === 'used'
                ? t('This link has already been used.')
                : t('This verification link is invalid or has expired.')}{' '}
              {error !== 'used' && t('You can request a new one from your account.')}
            </p>
          </>
        )}
        <Link
          href={user ? '/user/account' : '/login?from=/user/account'}
          className='bg-primary hover:shadow-glow text-primary-foreground inline-flex rounded-full px-8 py-2 text-sm font-medium uppercase transition-all'
        >
          {user ? t('Go to account') : t('Log in')}
        </Link>
      </div>
    </main>
  )
}

/** null on success; otherwise why it failed. Every rejection is a 401 with only the message to tell them apart. */
async function verify(token: string | undefined): Promise<null | 'used' | 'invalid'> {
  if (!token) return 'invalid'
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/players/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token } satisfies VerifyEmailDto),
      cache: 'no-store',
    })
    if (res.ok) return null
    const { message } = (await res.json().catch(() => ({}))) as Partial<ErrorResponse>
    return String(message).includes('already been used') ? 'used' : 'invalid'
  } catch (e) {
    console.error('Verify email error:', e)
    return 'invalid'
  }
}
