'use server'

import { isArray } from 'lodash'
import { revalidatePath } from 'next/cache'
import { getT } from '@/i18n/t'
import { getToken } from '@/lib/auth'
import type { ErrorResponse, PlayerChangePasswordDto, UpdatePlayerProfileDto } from '@/types'

const MIN_PASSWORD_LENGTH = 8
const MAX_DISPLAY_NAME_LENGTH = 64

export type DetailsState = { success: boolean; error: string | null; displayName: string }
export type PasswordState = { success: boolean; error: string | null }
export type VerificationState = { message: string | null; error: string | null }

/** Returns the error message to show, or null when the request succeeded. */
async function send(
  method: 'PATCH' | 'POST',
  path: string,
  body: UpdatePlayerProfileDto | PlayerChangePasswordDto | undefined,
  fallbackError: string
) {
  const t = await getT()

  let res: Response
  try {
    res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/players/${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${await getToken()}`,
      },
      body: body && JSON.stringify(body),
    })
  } catch (error) {
    console.error('Account update error:', error)
    return t('Error connecting to server.')
  }

  if (res.ok) return null

  const errorData = (await res.json().catch(() => ({}))) as Partial<ErrorResponse>
  return isArray(errorData.message) ? errorData.message[0] : errorData.message || fallbackError
}

// The API only lets a player edit their display name (plus name/language/birth date, which this
// form doesn't expose); username and email are read-only here.
export async function changeDetails(_state: DetailsState, formData: FormData) {
  const t = await getT()
  const displayName = String(formData.get('displayName') ?? '').trim()

  if (displayName.length > MAX_DISPLAY_NAME_LENGTH)
    return {
      success: false,
      error: t('Display name must be {n} characters or fewer.', { n: MAX_DISPLAY_NAME_LENGTH }),
      displayName,
    }

  const error = await send('PATCH', 'me', { displayName }, t('Could not change details.'))
  if (error) return { success: false, error, displayName }

  // the navbar shows the display name, so refresh everything under the root layout
  revalidatePath('/', 'layout')
  return { success: true, error: null, displayName }
}

export async function changePassword(_state: PasswordState, formData: FormData) {
  const t = await getT()
  const currentPassword = String(formData.get('currentPassword') ?? '')
  const newPassword = String(formData.get('newPassword') ?? '')
  const confirmPassword = String(formData.get('confirmPassword') ?? '')

  if (newPassword.length < MIN_PASSWORD_LENGTH)
    return {
      success: false,
      error: t('New password must be at least {n} characters.', { n: MIN_PASSWORD_LENGTH }),
    }
  if (newPassword !== confirmPassword)
    return { success: false, error: t('Passwords do not match.') }

  const error = await send(
    'POST',
    'change-password',
    { currentPassword, newPassword },
    t('Could not change password.')
  )
  return error ? { success: false, error } : { success: true, error: null }
}

// The profile doesn't say whether the email is verified; the API answers "already verified" itself.
export async function resendVerification(_state: VerificationState): Promise<VerificationState> {
  const t = await getT()
  const error = await send(
    'POST',
    'resend-verification',
    undefined,
    t('Could not send the verification email.')
  )
  return error
    ? { message: null, error }
    : { message: t('If your email is not verified yet, we sent you a new link.'), error: null }
}
