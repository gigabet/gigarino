'use client'

import { AlertCircleIcon, CheckCircle2Icon, Loader2Icon, MailIcon, UserIcon } from 'lucide-react'
import { motion } from 'motion/react'
import Form from 'next/form'
import { Activity, useActionState } from 'react'
import { changeDetails, resendVerification } from '@/app/user/account/actions'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useT } from '@/context/providers'

export default function DetailsForm(props: {
  username: string
  displayName?: string
  email: string
}) {
  const t = useT()
  const [state, action, isPending] = useActionState(changeDetails, {
    success: false,
    error: null as string | null,
    displayName: props.displayName ?? '',
  })

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className='relative w-full max-w-lg'
    >
      <div className='glass-flat rounded-2xl p-8'>
        <h2 className='mb-6 text-lg font-semibold'>{t('Details')}</h2>

        <Activity mode={state.error ? 'visible' : 'hidden'}>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className='border-danger/30 bg-danger/10 not-dark:panel not-dark:panel-danger mb-6 flex items-center gap-3 rounded-lg border p-4 not-dark:border-transparent'
          >
            <AlertCircleIcon className='text-danger size-5 shrink-0' />
            <p className='text-danger text-sm'>{state.error}</p>
          </motion.div>
        </Activity>
        <Activity mode={state.success ? 'visible' : 'hidden'}>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className='border-success/30 bg-success/10 mb-6 flex items-center gap-3 rounded-lg border p-4'
          >
            <CheckCircle2Icon className='text-success size-5 shrink-0' />
            <p className='text-success text-sm'>{t('Details changed.')}</p>
          </motion.div>
        </Activity>

        <Form action={action} className='space-y-7'>
          <div className='space-y-2'>
            <Label htmlFor='username' className='text-secondary text-sm font-medium'>
              {t('Username')}
            </Label>
            <div className='relative'>
              <UserIcon className='text-subtle absolute top-1/2 left-3 size-5 -translate-y-1/2' />
              <Input
                id='username'
                type='text'
                value={props.username}
                className='pl-10'
                disabled
                readOnly
              />
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='displayName' className='text-secondary text-sm font-medium'>
              {t('Display name')}
            </Label>
            <div className='relative'>
              <UserIcon className='text-subtle absolute top-1/2 left-3 size-5 -translate-y-1/2' />
              <Input
                id='displayName'
                name='displayName'
                type='text'
                defaultValue={state.displayName}
                placeholder={t('Choose a display name')}
                className='pl-10'
              />
            </div>
          </div>

          <div className='space-y-2'>
            <Label htmlFor='email' className='text-secondary text-sm font-medium'>
              {t('Email')}
            </Label>
            <div className='relative'>
              <MailIcon className='text-subtle absolute top-1/2 left-3 size-5 -translate-y-1/2' />
              <Input
                id='email'
                type='email'
                value={props.email}
                className='pl-10'
                disabled
                readOnly
              />
            </div>
            <ResendVerification />
          </div>

          <button
            type='submit'
            disabled={isPending}
            className='bg-primary enabled:hover:shadow-glow text-primary-foreground flex w-full cursor-default items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium uppercase transition-all'
          >
            {isPending ? (
              <>
                <Loader2Icon className='mr-2 size-5 animate-spin' />
                {t('Changing Details...')}
              </>
            ) : (
              t('Change Details')
            )}
          </button>
        </Form>
      </div>
    </motion.div>
  )
}

function ResendVerification() {
  const t = useT()
  const [state, action, isPending] = useActionState(resendVerification, {
    message: null,
    error: null,
  })

  return (
    <p className='text-secondary text-xs'>
      {state.message ?? state.error ?? t("Didn't get the verification email?")}{' '}
      {!state.message && (
        // formAction: this sits inside the details <form>, so it must not submit that one
        <button
          type='submit'
          formAction={action}
          disabled={isPending}
          className='text-brand font-medium hover:underline disabled:opacity-50'
        >
          {isPending ? t('Sending...') : t('Resend link')}
        </button>
      )}
    </p>
  )
}
