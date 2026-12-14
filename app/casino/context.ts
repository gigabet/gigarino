import { isArray } from 'lodash'
import { tKey, tKeysObj } from '@/i18n/tKey'
import { getToken } from '@/lib/auth'
import type {
  ApiResponse,
  ErrorResponse,
  GameDetailDto,
  GameSessionListDto,
  GamesResponse,
  GameTagDto,
  GameTypeDto,
  ProvidersResponse,
} from '@/types'

export const categories = {
  [tKey('Providers')]: { icon: 'StoreIcon', slug: 'providers', query: '' },
  [tKey('Top Games')]: { icon: 'Flame', slug: 'top', query: '?category=top' },
  [tKey('New Releases')]: {
    icon: 'Sparkles',
    slug: 'new',
    query: '?category=new',
  },
  [tKey('Mobile Games')]: {
    icon: 'Smartphone',
    slug: 'mobile',
    query: '?isMobile=true',
  },
  [tKey('Free Spins (ingame)')]: {
    icon: 'HandCoins',
    slug: 'free-spins-ingame',
    query: '?tag=free-spins-ingame',
  },
  [tKey('Autoplay')]: {
    icon: 'RefreshCcwDot',
    slug: 'autoplay',
    query: '?tag=autoplay',
  },
  [tKey('Bonus Buy')]: {
    icon: 'CirclePlus',
    slug: 'bonus-buy',
    query: '?tag=bonus-buy',
  },
  [tKey('Classic')]: {
    icon: 'Landmark',
    slug: 'classic',
    query: '?tag=classic',
  },
  [tKey('Live Casino')]: {
    icon: 'RadioIcon',
    slug: 'live-casino',
    query: '?type=roulette',
  },
  [tKey('All Games')]: {
    icon: 'GalleryHorizontalEnd',
    slug: 'all',
    query: '?limit=24',
  },
}

export const getGameQuery = (query: string) => {
  return async ({ pageParam }: { pageParam?: unknown }) => {
    const url = new URL(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/games${query}`)

    if (pageParam) {
      url.searchParams.set('page', String(pageParam))
    }

    const res = await fetch(url.toString())

    if (!res?.ok) {
      const errorData = (await res.json()) as ErrorResponse
      throw new Error(
        isArray(errorData.message)
          ? errorData.message[0]
          : errorData.message || tKey('Failed to fetch games'),
        { cause: errorData.error }
      )
    }

    const { data } = (await res.json()) as ApiResponse<GamesResponse>
    return data
  }
}

/** Adds the list filters (`?type=`, `?tag=`) to a category's base query. */
export function withFilters(query: string, filters: { type?: string | null; tag?: string | null }) {
  const params = new URLSearchParams(query)
  if (filters.type) params.set('type', filters.type)
  if (filters.tag) params.set('tag', filters.tag)
  const s = params.toString()
  return s ? `?${s}` : ''
}

export const gameTypesQuery = async (): Promise<GameTypeDto[]> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/games/types`)
  if (!res.ok) return []
  const { data } = (await res.json()) as ApiResponse<GameTypeDto[]>
  return data ?? []
}

export const gameTagsQuery = async (): Promise<GameTagDto[]> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/games/tags`)
  if (!res.ok) return []
  const { data } = (await res.json()) as ApiResponse<GameTagDto[]>
  return data ?? []
}

/** Game types come from the provider catalog; the common ones are translated, others shown as-is. */
export const GAME_TYPE_LABELS: Record<string, string> = tKeysObj({
  slots: 'Slots',
  roulette: 'Roulette',
  blackjack: 'Blackjack',
  baccarat: 'Baccarat',
  poker: 'Poker',
  'video poker': 'Video Poker',
  'table games': 'Table Games',
  'live casino': 'Live Casino',
  'live dealer': 'Live Dealer',
  crash: 'Crash',
  lottery: 'Lottery',
  bingo: 'Bingo',
  keno: 'Keno',
  scratch: 'Scratch Cards',
  'scratch cards': 'Scratch Cards',
  'virtual sports': 'Virtual Sports',
})

const RECENT_GAMES = 4

/** The player's last few distinct games, newest first, from their game sessions. */
export const recentGamesQuery = async (): Promise<GameDetailDto[]> => {
  const token = await getToken()
  if (!token) return []

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/game-sessions/sessions`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return []
  const { data } = (await res.json()) as ApiResponse<GameSessionListDto[]>

  const uuids = [...new Set((data ?? []).map(s => s.gameUuid))].slice(0, RECENT_GAMES)
  const games = await Promise.all(
    uuids.map(async uuid => {
      const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/games/${uuid}`)
      if (!r.ok) return null // a game can leave the catalog after it was played
      return ((await r.json()) as ApiResponse<GameDetailDto>).data ?? null
    })
  )
  return games.filter(g => g !== null)
}

export const providersQuery = async (): Promise<ProvidersResponse | []> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/games/providers`)

  const { data } = (await res.json()) as ApiResponse<ProvidersResponse>
  return data
}

export const getGameDemo = async (gameUuid: string) => {
  const token = await getToken()
  let url = '/api/v1/public/games/init-demo',
    headers: Record<string, string> = {}
  if (token) {
    url = '/api/v1/game-sessions/init'
    headers = {
      Authorization: `Bearer ${token}`,
    }
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({
        gameUuid,
        returnUrl: window.location.href,
        language: 'en',
        device: 'mobile',
      }),
    })
    const { data } = (await res.json()) as ApiResponse<{
      url: string
      sessionId: string
    }>
    return data.url
  } catch (error) {
    console.error(error)
    return '#!'
  }
}
