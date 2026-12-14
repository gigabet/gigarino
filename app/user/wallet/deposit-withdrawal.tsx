'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircleIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircle2Icon,
  ClockIcon,
  InfoIcon,
  Loader2Icon,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Form from 'next/form'
import { useSearchParams } from 'next/navigation'
import { useActionState, useEffect, useState } from 'react'
import { banksQuery } from '@/app/user/context'
import { deposit as depositAction, withdraw as withdrawAction } from '@/app/user/wallet/actions'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import * as Select from '@/components/ui/select'
import * as Tabs from '@/components/ui/tabs'
import { useT } from '@/context/providers'
import { formatBalance } from '@/lib/utils'

const quickAmounts = [20, 50, 100, 200, 500, 1000]

const messageBox = {
  error:
    'border-danger/30 bg-danger/10 not-dark:panel not-dark:panel-danger mb-4 flex items-center gap-2 rounded-lg border p-3 not-dark:border-transparent',
  success: 'border-success/30 bg-success/10 mb-4 flex items-center gap-2 rounded-lg border p-3',
  info: 'border-info/30 bg-info/10 mb-4 flex items-center gap-2 rounded-lg border p-3',
}

const submitButton =
  'group/button bg-primary hover:shadow-glow-lg text-primary-foreground relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-full px-10 py-4 text-base font-bold tracking-wide uppercase transition-all duration-300'

export default function DepositWithdrawal(props: { balance: number }) {
  const t = useT()
  const [activeTab, setActiveTab] = useState('deposit')

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className='lg:col-span-2'
    >
      <Tabs.Root value={activeTab} onValueChange={tab => setActiveTab(tab)} className='w-full'>
        <Tabs.List className='border-line mb-6 grid w-full grid-cols-2 border p-1'>
          <Tabs.Trigger
            value='deposit'
            className='data-[state=active]:bg-primary text-secondary data-[state=active]:text-primary-foreground'
          >
            <ArrowDownIcon className='mr-2 size-4' />
            {t('Deposit')}
          </Tabs.Trigger>
          <Tabs.Trigger
            value='withdraw'
            className='data-[state=active]:bg-primary text-secondary data-[state=active]:text-primary-foreground'
          >
            <ArrowUpIcon className='mr-2 size-4' />
            {t('Withdraw')}
          </Tabs.Trigger>
        </Tabs.List>

        <AnimatePresence mode='wait'>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Tabs.Content value='deposit' className='mt-0'>
              <DepositForm />
            </Tabs.Content>

            <Tabs.Content value='withdraw' className='mt-0'>
              <WithdrawForm balance={props.balance} />
            </Tabs.Content>
          </motion.div>
        </AnimatePresence>
      </Tabs.Root>
    </motion.div>
  )
}

/** Sends the player to the payment provider; they come back with `?deposit=returned`. */
function DepositForm() {
  const t = useT()
  const [state, deposit, isPending] = useActionState(depositAction, { error: null, amount: '' })
  const [amount, setAmount] = useState(state.amount)
  // one per form: a double submit returns the payment already created instead of a second one
  const [idempotencyKey] = useState(() => crypto.randomUUID())
  const returned = useSearchParams().get('deposit') === 'returned'

  return (
    <Form action={deposit} className='bg-background/40 border-line rounded-2xl border p-6'>
      <h2 className='text-foreground mb-6 text-xl font-bold'>{t('Add Funds')}</h2>
      <input type='hidden' name='idempotencyKey' value={idempotencyKey} suppressHydrationWarning />

      {returned && !state.error && (
        <div className={messageBox.info}>
          <InfoIcon className='text-info size-4 shrink-0' />
          <span className='text-info text-sm'>
            {t('Your deposit is being processed. Your balance updates once it is confirmed.')}
          </span>
        </div>
      )}

      <div className='mb-6'>
        <Label className='text-secondary mb-3 block text-sm' htmlFor='amount'>
          {t('Select Amount')}
        </Label>
        <div className='mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6'>
          {quickAmounts.map(amt => (
            <button
              type='button'
              key={amt}
              onClick={() => setAmount(amt.toFixed(2))}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                amount === amt.toFixed(2)
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-background border-line-2 text-secondary hover:text-foreground border'
              }`}
            >
              {formatBalance(amt).replace(/[.,]00(?!\d)/, '')}
            </button>
          ))}
        </div>
        <Input
          name='amount'
          id='amount'
          type='number'
          min='0.01'
          step='0.01'
          placeholder={t('Or enter custom amount')}
          value={amount}
          onChange={e => setAmount(e.target.value)}
          className='bg-background focus:border-brand border-line-2 text-foreground placeholder:text-muted-foreground'
        />
      </div>

      {!!state.error && (
        <div className={messageBox.error}>
          <AlertCircleIcon className='text-danger size-4 shrink-0' />
          <span className='text-danger text-sm'>{state.error}</span>
        </div>
      )}

      <button type='submit' disabled={isPending} className={submitButton}>
        <div className='from-primary to-primary absolute inset-0 bg-linear-to-r via-white/30 opacity-0 transition-opacity duration-500 group-hover/button:opacity-100' />
        <div className='absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/40 to-transparent transition-transform duration-1000 group-hover/button:translate-x-full' />
        {isPending ? (
          <div className='relative flex items-center'>
            <Loader2Icon className='mr-2 size-5 animate-spin' />
            {t('Processing...')}
          </div>
        ) : (
          <span className='relative'>{t('Continue to payment')}</span>
        )}
      </button>
      <p className='text-subtle mt-4 text-center text-xs'>
        {t('You will be redirected to our payment partner to complete the bank transfer.')}
      </p>
    </Form>
  )
}

function WithdrawForm(props: { balance: number }) {
  const t = useT()
  const qc = useQueryClient()
  const [state, withdraw, isPending] = useActionState(withdrawAction, {
    success: false,
    error: null,
    amount: '',
  })
  const [amount, setAmount] = useState(state.amount)
  const [bankCode, setBankCode] = useState('')
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())
  const { data: banks = [], isPending: banksPending } = useQuery({
    queryKey: ['payment-banks'],
    queryFn: banksQuery,
    staleTime: Infinity,
  })

  // a request went through: the next one is a new payment, and the history should show this one
  useEffect(() => {
    if (!state.success) return
    setIdempotencyKey(crypto.randomUUID())
    qc.invalidateQueries({ queryKey: ['payments'] })
  }, [state, qc])

  return (
    <Form action={withdraw} className='bg-background/40 border-line rounded-2xl border p-6'>
      <h2 className='text-foreground mb-6 text-xl font-bold'>{t('Withdraw Funds')}</h2>
      <input type='hidden' name='idempotencyKey' value={idempotencyKey} suppressHydrationWarning />

      <div className='mb-6 grid gap-4 sm:grid-cols-2'>
        <div className='space-y-2 sm:col-span-2'>
          <Label className='text-secondary text-sm' htmlFor='withdraw-amount'>
            {t('Amount')}
          </Label>
          <div className='relative'>
            <Input
              id='withdraw-amount'
              type='number'
              name='amount'
              min='0.01'
              step='0.01'
              placeholder={t('Enter amount')}
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className='bg-background focus:border-brand border-line-2 text-foreground placeholder:text-muted-foreground pr-20'
            />
            <button
              type='button'
              onClick={() => setAmount(props.balance.toFixed(2))}
              className='text-brand hover:text-brand absolute top-1/2 right-4 -translate-y-1/2 text-xs font-medium'
            >
              {t('MAX')}
            </button>
          </div>
        </div>

        <div className='space-y-2 sm:col-span-2'>
          <Label className='text-secondary text-sm' htmlFor='iban'>
            {t('IBAN')}
          </Label>
          <Input
            id='iban'
            name='iban'
            autoComplete='off'
            spellCheck={false}
            placeholder='TR00 0000 0000 0000 0000 0000 00'
            className='bg-background focus:border-brand border-line-2 text-foreground placeholder:text-muted-foreground font-mono uppercase'
          />
        </div>

        <div className='space-y-2'>
          <Label className='text-secondary text-sm' htmlFor='bankCode'>
            {t('Bank')}
          </Label>
          {/* the provider may not publish a bank list (the dev simulator doesn't): take the code */}
          {banks.length ? (
            <>
              <input type='hidden' name='bankCode' value={bankCode} />
              <Select.Select value={bankCode} onValueChange={setBankCode}>
                <Select.SelectTrigger id='bankCode' className='w-full'>
                  <Select.SelectValue placeholder={t('Choose your bank')} />
                </Select.SelectTrigger>
                <Select.SelectContent>
                  {banks.map(bank => (
                    <Select.SelectItem key={bank.id} value={String(bank.id)}>
                      {bank.name}
                    </Select.SelectItem>
                  ))}
                </Select.SelectContent>
              </Select.Select>
            </>
          ) : (
            <Input
              id='bankCode'
              name='bankCode'
              type='number'
              min='1'
              disabled={banksPending}
              placeholder={t('Bank code')}
              className='bg-background focus:border-brand border-line-2 text-foreground placeholder:text-muted-foreground'
            />
          )}
        </div>

        <div className='space-y-2'>
          <Label className='text-secondary text-sm' htmlFor='withdraw-password'>
            {t('Password')}
          </Label>
          <Input
            id='withdraw-password'
            name='password'
            type='password'
            autoComplete='current-password'
            placeholder={t('Confirm with your password')}
            className='bg-background focus:border-brand border-line-2 text-foreground placeholder:text-muted-foreground'
          />
        </div>
      </div>

      <div className='bg-background text-secondary mb-6 flex items-center gap-2 rounded-xl p-4 text-sm'>
        <ClockIcon className='size-4 shrink-0' />
        {t('The amount is reserved right away and refunded if the bank transfer fails.')}
      </div>

      {!!state.error && (
        <div className={messageBox.error}>
          <AlertCircleIcon className='text-danger size-4 shrink-0' />
          <span className='text-danger text-sm'>{state.error}</span>
        </div>
      )}

      {state.success && (
        <div className={messageBox.success}>
          <CheckCircle2Icon className='text-success size-4 shrink-0' />
          <span className='text-success text-sm'>
            {t('Withdrawal requested. You can follow it in your payment history.')}
          </span>
        </div>
      )}

      <button disabled={isPending} type='submit' className={submitButton}>
        <div className='from-primary to-primary absolute inset-0 bg-linear-to-r via-white/30 opacity-0 transition-opacity duration-500 group-hover/button:opacity-100' />
        <div className='absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/40 to-transparent transition-transform duration-1000 group-hover/button:translate-x-full' />
        {isPending ? (
          <div className='relative flex gap-2'>
            <Loader2Icon className='size-5 animate-spin' />
            {t('Processing...')}
          </div>
        ) : (
          <span className='relative'>{t('Request Withdrawal')}</span>
        )}
      </button>
    </Form>
  )
}
