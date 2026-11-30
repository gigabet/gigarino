'use client'

import { AlertCircleIcon, CheckCircle2Icon, Loader2Icon, MailIcon, UserIcon } from 'lucide-react'
import { motion } from 'motion/react'
import Form from 'next/form'
import { Activity, useActionState } from 'react'
import { changeDetails } from '@/app/user/account/actions'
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
      <div className='rounded-2xl border border-white/5 bg-black/20 p-8 shadow-2xl'>
        <h2 className='mb-6 text-lg font-semibold'>{t('Details')}</h2>

        <Activity mode={state.error ? 'visible' : 'hidden'}>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className='mb-6 flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4'
          >
            <AlertCircleIcon className='size-5 shrink-0 text-red-400' />
            <p className='text-sm text-red-400'>{state.error}</p>
          </motion.div>
        </Activity>
        <Activity mode={state.success ? 'visible' : 'hidden'}>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className='mb-6 flex items-center gap-3 rounded-lg border border-green-500/30 bg-green-500/10 p-4'
          >
            <CheckCircle2Icon className='size-5 shrink-0 text-green-400' />
            <p className='text-sm text-green-400'>{t('Details changed.')}</p>
          </motion.div>
        </Activity>

        <Form action={action} className='space-y-7'>
          <div className='space-y-2'>
            <Label htmlFor='username' className='text-sm font-medium text-gray-300'>
              {t('Username')}
            </Label>
            <div className='relative'>
              <UserIcon className='absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-500' />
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
            <Label htmlFor='displayName' className='text-sm font-medium text-gray-300'>
              {t('Display name')}
            </Label>
            <div className='relative'>
              <UserIcon className='absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-500' />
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
            <Label htmlFor='email' className='text-sm font-medium text-gray-300'>
              {t('Email')}
            </Label>
            <div className='relative'>
              <MailIcon className='absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-500' />
              <Input
                id='email'
                type='email'
                value={props.email}
                className='pl-10'
                disabled
                readOnly
              />
            </div>
          </div>

          <button
            type='submit'
            disabled={isPending}
            className='bg-primary enabled:hover:shadow-glow flex w-full cursor-default items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-black uppercase transition-all'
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
