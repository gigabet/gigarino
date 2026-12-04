'use client'

import Bowser from 'bowser'
import { AlertCircleIcon, EyeIcon, EyeOffIcon, Loader2Icon, LockIcon, MailIcon } from 'lucide-react'
import { motion } from 'motion/react'
import Form from 'next/form'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Activity, useActionState, useEffect, useState } from 'react'
import { login } from '@/app/login/actions'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useT, useUser } from '@/context/providers'
import { tKeysObj } from '@/i18n/tKey'

// `?error=` codes sent by proxy.ts and the /user pages. Unknown codes are not shown, so a crafted
// link cannot put arbitrary text on the login page.
const REDIRECT_ERROR_LABELS: Record<string, string | undefined> = tKeysObj({
  'login-required': 'You must be logged in',
})

export default function LoginForm(props: { from?: string; loggedOut?: boolean }) {
  const [formData, action, isPending] = useActionState(login, {
    identifier: '',
    password: '',
    error: null,
    rememberMe: true,
  })
  const [showPassword, setShowPassword] = useState(false)

  const { userAgent } = navigator
  const device = Bowser.parse(
    navigator.userAgent,
    // biome-ignore lint/suspicious/noExplicitAny: userAgentData is an experimental feature that isn't in TS definitions yet
    (navigator as any).userAgentData
  ).platform.type

  const router = useRouter()
  const searchParams = useSearchParams()
  const [registered, setRegistered] = useState(false)
  useEffect(() => {
    const isRegistered = searchParams.get('registered') === 'true'

    if (isRegistered) {
      setRegistered(true)
      // remove query param without adding history entry
      router.replace('/login')
    }
  }, [router.replace, searchParams.get])

  // the server sees no session: drop the client's stale user so the navbar matches
  const { clearUser } = useUser()
  useEffect(() => {
    if (props.loggedOut) clearUser()
  }, [props.loggedOut, clearUser])

  const t = useT()
  const redirectErrorLabel = REDIRECT_ERROR_LABELS[searchParams.get('error') ?? '']
  const error = formData.error || (redirectErrorLabel && t(redirectErrorLabel))

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className='relative w-full max-w-md'
    >
      {/* Card */}
      <div className='min-[28rem]:glass-strong border-0 p-8 min-[28rem]:rounded-2xl min-[28rem]:border min-[28rem]:shadow-2xl'>
        {/* Header */}
        <div className='mb-8 text-center'>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className='font-display text-foreground mb-2 text-3xl font-bold'
          >
            {t('Welcome Back')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className='text-secondary'
          >
            {t('Sign in to your {acc} account', { acc: 'Gigarino' })}
          </motion.p>
        </div>

        {/* Error Message */}
        <Activity mode={error ? 'visible' : 'hidden'}>
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            className='border-danger/30 bg-danger/10 mb-6 flex items-center gap-3 rounded-lg border p-4'
          >
            <AlertCircleIcon className='text-danger size-5 shrink-0' />
            <p className='text-danger text-sm'>{error}</p>
          </motion.div>
        </Activity>

        {/* Success Message */}
        <Activity mode={registered ? 'visible' : 'hidden'}>
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className='border-brand/30 bg-primary/10 not-dark:bg-primary not-dark:border-transparent mb-6 flex items-center gap-3 rounded-lg border p-4'
          >
            <AlertCircleIcon className='text-brand size-5 shrink-0' />
            <p className='text-brand text-sm'>{t('Registration successful!')}</p>
          </motion.div>
        </Activity>

        {/* Form */}
        <Form action={action} className='space-y-6'>
          {/* Email Field */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className='space-y-2'
          >
            <Label htmlFor='identifier' className='text-secondary text-sm font-medium'>
              {t('Email or Username')}
            </Label>
            <div className='relative'>
              <MailIcon className='text-subtle absolute top-1/2 left-3 size-5 -translate-y-1/2' />
              <Input
                className='pl-10'
                id='identifier'
                name='identifier'
                type='text'
                defaultValue={formData.identifier}
                placeholder={t('Enter your username or email')}
                required
              />
            </div>
          </motion.div>

          {/* Password Field */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className='space-y-2'
          >
            <Label htmlFor='password' className='text-secondary text-sm font-medium'>
              {t('Password')}
            </Label>
            <div className='relative'>
              <LockIcon className='text-subtle absolute top-1/2 left-3 size-5 -translate-y-1/2' />
              <Input
                className='px-10'
                id='password'
                name='password'
                type={showPassword ? 'text' : 'password'}
                defaultValue={formData.password}
                placeholder={t('Enter your password')}
                required
              />
              <button
                type='button'
                onClick={() => setShowPassword(!showPassword)}
                className='text-subtle hover:text-secondary absolute top-1/2 right-3 -translate-y-1/2 transition-colors'
              >
                {showPassword ? <EyeOffIcon className='size-5' /> : <EyeIcon className='size-5' />}
              </button>
            </div>
          </motion.div>

          {/* Remember Me & Forgot Password */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className='flex items-center justify-between'
          >
            <div className='flex items-center space-x-2'>
              <Checkbox id='rememberMe' name='rememberMe' defaultChecked={formData.rememberMe} />
              <Label htmlFor='rememberMe' className='text-secondary cursor-pointer text-sm'>
                {t('Remember me')}
              </Label>
            </div>
            <Link
              href='/forgot-password'
              className='text-brand group hover:text-foreground relative text-sm transition-colors'
            >
              {t('Forgot password?')}
              <span className='bg-brand absolute -bottom-0.5 left-0 h-px w-0 transition-all duration-300 group-hover:w-full' />
            </Link>
          </motion.div>

          <input type='hidden' name='userAgent' value={userAgent} />
          <input type='hidden' name='device' value={device} />
          <input type='hidden' name='from' value={props.from ?? searchParams.get('from') ?? '/'} />

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <button
              type='submit'
              disabled={isPending}
              className='bg-primary hover:shadow-glow text-primary-foreground flex w-full cursor-default items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium uppercase transition-all'
            >
              {isPending ? (
                <>
                  <Loader2Icon className='mr-2 size-5 animate-spin' />
                  {t('Logging in')}...
                </>
              ) : (
                t('Log In')
              )}
            </button>
          </motion.div>
        </Form>

        {/* Divider */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className='my-8 flex items-center gap-4'
        >
          <div className='grow'>
            <div className='border-line-2 w-full border-t' />
          </div>
          <div className='text-subtle text-sm'>{t('Or continue with')}</div>
          <div className='grow'>
            <div className='border-line-2 w-full border-t' />
          </div>
        </motion.div>

        {/* Social Login */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className='grid grid-cols-2 gap-4'
        >
          {/* eslint-disable i18next/no-literal-string -- brand names */}
          <Button
            type='button'
            variant='outline'
            className='border-line-3 text-foreground hover:border-line-3 hover:bg-foreground/5'
          >
            <svg className='mr-1 size-5' viewBox='0 0 24 24' aria-hidden='true'>
              <path
                fill='currentColor'
                d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
              />
              <path
                fill='currentColor'
                d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
              />
              <path
                fill='currentColor'
                d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
              />
              <path
                fill='currentColor'
                d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
              />
            </svg>
            Google
          </Button>
          <Button
            type='button'
            variant='outline'
            className='border-line-3 text-foreground hover:border-line-3 hover:bg-foreground/5'
          >
            <svg className='mr-1 size-5' fill='currentColor' viewBox='0 0 24 24' aria-hidden='true'>
              <path d='M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' />
            </svg>
            Facebook
          </Button>
          {/* eslint-enable i18next/no-literal-string */}
        </motion.div>

        {/* Register Link */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className='text-secondary mt-8 text-center text-sm'
        >
          {t("Don't have an account?")}{' '}
          <Link
            href='/register'
            className='text-brand group hover:text-foreground relative font-medium transition-colors'
          >
            {t('Register now')}
            <span className='bg-brand absolute -bottom-0.5 left-0 h-px w-0 transition-all duration-300 group-hover:w-full' />
          </Link>
        </motion.p>
      </div>
    </motion.div>
  )
}
