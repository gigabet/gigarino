'use server'

import { isArray } from 'lodash'
import { cookies, headers } from 'next/headers'
import type { ApiResponse, ErrorResponse, User, Wallet } from '@/types'

export async function getToken() {
  const cookieStore = await cookies()
  return cookieStore.get('token')?.value
}

export async function getUser() {
  const token = await getToken()
  if (!token) return null

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/players/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    })

    if (!res.ok) {
      // A session can outlive the account's good standing: the auth guard answers 401
      // "Account is <status>" (e.g. suspended, closed, self-excluded). Treat it as signed out;
      // logging in again surfaces the reason (login answers 403 "Your account is <status>...").
      const { message } = (await res.json().catch(() => ({}))) as Partial<ErrorResponse>
      const text = isArray(message) ? message[0] : message
      if (text && /^account is /i.test(text)) console.warn('[auth] session rejected:', text)
      // TEMP diagnostics (iOS logout bug): Next reads the LAST `token` cookie, the sports guard the
      // FIRST, so duplicates make them disagree. Logs counts only, never token values.
      const h = await headers()
      const tokenCookies = (h.get('cookie') ?? '').split(/; */).filter(c => c.startsWith('token='))
      console.warn('[auth] token rejected', {
        status: res.status,
        message: text,
        tokenCookies: tokenCookies.length,
        userAgent: h.get('user-agent'),
      })
      return null
    }

    const { data } = (await res.json()) as ApiResponse<User>
    return data
  } catch (error) {
    console.error('Error fetching user:', error)
    return null
  }
}

export async function getUserWallet(currency?: string) {
  const token = await getToken()
  if (!token) return null

  const selectedCurrency = currency ?? process.env.NEXT_APP_CURRENCY ?? 'EUR'

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/wallets/${selectedCurrency}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      }
    )

    if (!res.ok) return null

    const { data } = (await res.json()) as ApiResponse<Wallet>
    return data
  } catch (error) {
    console.error('Error fetching user wallet:', error)
    return null
  }
}

export async function deleteToken() {
  const cookieStore = await cookies()
  cookieStore.delete({
    name: 'token',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    domain: process.env.COOKIE_DOMAIN, // '.gigarino.com', unset on localhost
  })
}

export async function logout() {
  const token = await getToken()
  if (!token) return null

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/players/logout`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    })
    if (!res.ok) {
      console.error('Logout request failed with status:', res.status)
    }
  } catch (error) {
    console.error('Logout error:', error)
  } finally {
    await deleteToken()
  }
}
