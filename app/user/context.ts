import { isArray } from 'lodash'
import { MOCK_FEED } from '@/app/user/bonuses/mock-feed' // TEMPORARY: bonus page preview
import { getToken } from '@/lib/auth'
import type {
  ApiResponse,
  ErrorResponse,
  PaymentListDto,
  PlayerClaim,
  PlayerClaimListDto,
  PlayerClaimResponseDto,
  Promotion,
  PromotionFeedListDto,
  Transaction,
} from '@/types'

export const transactionsQuery = async ({ pageParam }: { pageParam: string | null }) => {
  try {
    const url = new URL(
      `${process.env.NEXT_PUBLIC_API_URL}/api/v1/wallets/transactions?cursor=${pageParam ?? ''}`
    )

    const token = await getToken()
    if (!token) throw new Error('You must be logged in')

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const { data } = (await res.json()) as ApiResponse<{
      data: Transaction[]
      nextCursor: string | null
    }>
    return data
  } catch (error) {
    console.error(error)

    return {
      data: [],
      nextCursor: null,
    }
  }
}

export const feedQuery = async () => {
  const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promotions/feed`)

  const token = await getToken()
  if (!token) throw new Error('You must be logged in')

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    const errorData = (await res.json()) as ErrorResponse
    throw new Error(
      isArray(errorData.message)
        ? errorData.message[0]
        : errorData.message || 'Failed to fetch promotion feed',
      { cause: errorData.error }
    )
  }

  const { data } = (await res.json()) as ApiResponse<PromotionFeedListDto>

  const feed = (data?.data ?? []) as FeedItem[]
  // TEMPORARY: bonus page preview, remove with app/user/bonuses/mock-feed.ts
  return process.env.NODE_ENV === 'development' ? [...feed, ...MOCK_FEED] : feed
}

/** One feed entry: an offer, plus the player's open (pending or active) claim on it, if any */
export type FeedItem = { promotion: Promotion; claim: PlayerClaim | null }

export const claimsQuery = async ({ pageParam }: { pageParam: string | null }) => {
  const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promotions/my-claims`)
  if (pageParam) url.searchParams.set('cursor', pageParam)

  const token = await getToken()
  if (!token) throw new Error('You must be logged in')

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    const errorData = (await res.json()) as ErrorResponse
    throw new Error(
      isArray(errorData.message)
        ? errorData.message[0]
        : errorData.message || 'Failed to fetch bonus history',
      { cause: errorData.error }
    )
  }

  const { data } = (await res.json()) as ApiResponse<PlayerClaimListDto>
  return { data: (data?.data ?? []) as PlayerClaim[], nextCursor: data?.nextCursor ?? null }
}

export const paymentsQuery = async ({ pageParam }: { pageParam: string | null }) => {
  const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/payments`)
  url.searchParams.set('limit', '10')
  if (pageParam) url.searchParams.set('cursor', pageParam)

  const token = await getToken()
  if (!token) throw new Error('You must be logged in')

  const res = await fetch(url.toString(), { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) {
    const errorData = (await res.json()) as ErrorResponse
    throw new Error(
      isArray(errorData.message)
        ? errorData.message[0]
        : errorData.message || 'Failed to fetch payments',
      { cause: errorData.error }
    )
  }

  const { data } = (await res.json()) as ApiResponse<PaymentListDto>
  return { data: data?.data ?? [], nextCursor: data?.nextCursor ?? null }
}

export type Bank = { id: number; name: string }

/** Banks a withdrawal can go to. Empty when the provider publishes no list (e.g. the simulator). */
export const banksQuery = async (): Promise<Bank[]> => {
  const token = await getToken()
  if (!token) return []

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/payments/banks`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return []
  // untyped in the spec: the provider's bank array, inside the usual envelope
  const json = (await res.json()) as ApiResponse<Bank[]> | Bank[]
  const banks = isArray(json) ? json : json.data
  return isArray(banks) ? banks.map(({ id, name }) => ({ id, name })) : []
}

export const claimBonusMutation = async (id: string) => {
  const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/promotions/${id}/claim`)

  const token = await getToken()
  if (!token) throw new Error('You must be logged in')

  const res = await fetch(url, {
    method: 'post',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      id,
    }),
  })

  if (!res.ok) {
    const errorData = (await res.json()) as ErrorResponse
    throw new Error(
      isArray(errorData.message)
        ? errorData.message[0]
        : errorData.message || 'Failed to claim promotion',
      { cause: errorData.error }
    )
  }

  const { data } = (await res.json()) as ApiResponse<PlayerClaimResponseDto>
  return data
}
