'use client'

import {
  AlertCircleIcon,
  CheckCircle2Icon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  LockIcon,
} from 'lucide-react'
import { motion } from 'motion/react'
import Form from 'next/form'
import { Activity, useActionState, useState } from 'react'
import { changePassword } from '@/app/user/account/actions'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useT } from '@/context/providers'

const getPasswordStrength = (password: string) => {
  let strength = 0
  if (password.length >= 8) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/[0-9]/.test(password)) strength++
  if (/[^A-Za-z0-9]/.test(password)) strength++
  return strength
}

function PasswordField(props: {
  id: string
  label: string
  placeholder: string
  autoComplete: 'current-password' | 'new-password'
  onChange?: (value: string) => void
  strength?: number
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className='relative space-y-2'>
      <Label htmlFor={props.id} className='text-sm font-medium text-gray-300'>
        {props.label}
      </Label>
      <div className='relative'>
        <LockIcon className='absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-500' />
        <Input
          id={props.id}
          name={props.id}
          type={visible ? 'text' : 'password'}
          autoComplete={props.autoComplete}
          onChange={e => props.onChange?.(e.target.value)}
          placeholder={props.placeholder}
          className='px-10'
          required
        />
        <button
          type='button'
          onClick={() => setVisible(!visible)}
          className='absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 transition-colors hover:text-gray-300'
        >
          {visible ? <EyeOffIcon className='size-5' /> : <EyeIcon className='size-5' />}
        </button>
      </div>
      {!!props.strength && (
        <div className='absolute -bottom-3 flex w-full gap-1'>
          {[1, 2, 3, 4].map(level => (
            <div
              key={level}
              className={`h-1 flex-1 rounded-full transition-colors ${
                props.strength! >= level
                  ? props.strength! >= 3
                    ? 'bg-green-500'
                    : props.strength! >= 2
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  : 'bg-gray-700'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function PasswordForm() {
  const t = useT()
  const [state, action, isPending] = useActionState(changePassword, {
    success: false,
    error: null as string | null,
  })
  const [newPassword, setNewPassword] = useState('')

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      className='relative w-full max-w-lg'
    >
      <div className='rounded-2xl border border-white/5 bg-black/20 p-8 shadow-2xl'>
        <h2 className='mb-6 text-lg font-semibold'>{t('Password')}</h2>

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
            <p className='text-sm text-green-400'>{t('Password changed.')}</p>
          </motion.div>
        </Activity>

        {/* React resets the (uncontrolled) fields after every submit; reset the strength meter too */}
        <Form action={action} onReset={() => setNewPassword('')} className='space-y-7'>
          <PasswordField
            id='currentPassword'
            label={t('Current password')}
            placeholder={t('Enter your current password')}
            autoComplete='current-password'
          />
          <PasswordField
            id='newPassword'
            label={t('New password')}
            placeholder={t('Create a password')}
            autoComplete='new-password'
            onChange={setNewPassword}
            strength={getPasswordStrength(newPassword)}
          />
          <PasswordField
            id='confirmPassword'
            label={t('Confirm new password')}
            placeholder={t('Confirm your password')}
            autoComplete='new-password'
          />

          <button
            type='submit'
            disabled={isPending}
            className='bg-primary enabled:hover:shadow-glow flex w-full cursor-default items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-black uppercase transition-all'
          >
            {isPending ? (
              <>
                <Loader2Icon className='mr-2 size-5 animate-spin' />
                {t('Changing Password...')}
              </>
            ) : (
              t('Change Password')
            )}
          </button>
        </Form>
      </div>
    </motion.div>
  )
}
