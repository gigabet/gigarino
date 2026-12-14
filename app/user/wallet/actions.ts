'use server'

import { isArray } from 'lodash'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getT } from '@/i18n/t'
import { getToken } from '@/lib/auth'
import type {
  ApiResponse,
  CreateDepositDto,
  CreateWithdrawalDto,
  ErrorResponse,
  PaymentSummaryDto,
} from '@/types'

// The generated client predates `SIMULATOR`, `idempotencyKey` and the withdrawal `password`;
// drop these widenings once api/generated is regenerated.
type Provider = 'ALENSOFT' | 'SIMULATOR'
type DepositBody = Omit<CreateDepositDto, 'provider'> & {
  provider?: Provider
  idempotencyKey?: string
}
type WithdrawalBody = Omit<CreateWithdrawalDto, 'provider'> & {
  provider?: Provider
  idempotencyKey?: string
  password: string
}

export type DepositState = { error: string | null; amount: string }
export type WithdrawState = { success: boolean; error: string | null; amount: string }

const currency = () => process.env.NEXT_PUBLIC_CURRENCY ?? 'EUR'
// Unset = the backend's PAYMENT_DEFAULT_PROVIDER. Dev can point it at SIMULATOR.
const provider = () => (process.env.PAYMENT_PROVIDER as Provider | undefined) || undefined

/** The payment, or the message to show. */
async function post(path: 'deposit' | 'withdraw', body: DepositBody | WithdrawalBody) {
  const t = await getT()
  let res: Response
  try {
    res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/payments/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${await getToken()}`,
      },
      body: JSON.stringify(body),
    })
  } catch (error) {
    console.error(`Payment ${path} error:`, error)
    return { error: t('Error connecting to server.') }
  }

  if (res.ok) {
    const { data } = (await res.json()) as ApiResponse<PaymentSummaryDto>
    return { payment: data }
  }
  // withdrawals: 5 wrong passwords in 15 minutes end the session
  if (res.status === 401) redirect('/login?error=login-required&from=/user/wallet')
  if (res.status === 403) return { error: t('Incorrect password.') }
  const errorData = (await res.json().catch(() => ({}))) as Partial<ErrorResponse>
  return {
    error:
      (isArray(errorData.message) ? errorData.message[0] : errorData.message) ||
      (path === 'deposit' ? t('Deposit failed.') : t('Withdrawal failed.')),
  }
}

/** Starts a deposit and sends the player to the provider; they come back to the wallet. */
export async function deposit(_state: DepositState, formData: FormData): Promise<DepositState> {
  const t = await getT()
  const amount = Number(formData.get('amount'))
  if (!(amount > 0)) return { error: t('Enter an amount.'), amount: '' }

  // server actions always carry Origin (Next checks it), so this is the site the player is on
  const origin = (await headers()).get('origin')
  const result = await post('deposit', {
    amount: amount.toFixed(2),
    currency: currency(),
    provider: provider(),
    idempotencyKey: String(formData.get('idempotencyKey') ?? '') || undefined,
    returnUrl: `${origin}/user/wallet?deposit=returned`,
  })
  if (!result.payment) return { error: result.error ?? null, amount: amount.toFixed(2) }

  const { redirectUrl, failureReason } = result.payment
  if (!redirectUrl)
    return { error: failureReason || t('Deposit failed.'), amount: amount.toFixed(2) }
  redirect(redirectUrl)
}

export async function withdraw(_state: WithdrawState, formData: FormData): Promise<WithdrawState> {
  const t = await getT()
  const amount = Number(formData.get('amount'))
  const iban = String(formData.get('iban') ?? '')
    .replace(/\s+/g, '')
    .toUpperCase()
  const bankCode = Number(formData.get('bankCode'))
  const password = String(formData.get('password') ?? '')
  const fail = (error: string) => ({
    success: false,
    error,
    amount: String(formData.get('amount')),
  })

  if (!(amount > 0)) return fail(t('Enter an amount.'))
  if (!iban) return fail(t('Enter your IBAN.'))
  if (!Number.isInteger(bankCode) || bankCode <= 0) return fail(t('Choose your bank.'))
  if (!password) return fail(t('Enter your password.'))

  const result = await post('withdraw', {
    amount: amount.toFixed(2),
    currency: currency(),
    provider: provider(),
    idempotencyKey: String(formData.get('idempotencyKey') ?? '') || undefined,
    iban,
    bankCode,
    password,
  })
  if (!result.payment) return fail(result.error ?? t('Withdrawal failed.'))
  if (result.payment.status === 'REJECTED' || result.payment.status === 'FAILED')
    return fail(result.payment.failureReason || t('Withdrawal failed.'))
  return { success: true, error: null, amount: '' }
}
