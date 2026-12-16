import { type ClassValue, clsx } from 'clsx'
import { type DateArg, format, isThisWeek, isToday, isTomorrow, isYesterday } from 'date-fns'
import { extendTailwindMerge } from 'tailwind-merge'
import type { SportKey } from '@/relay/__generated__/ResultsPageQuery.graphql'
import type { KnownEnum } from '@/types'

// our custom `text-glow-*` utilities (globals.css) are text-shadows, but tailwind-merge reads any
// unknown `text-*` as a text colour and drops the real colour next to them (`text-brand
// text-glow-sm` -> `text-glow-sm`); give them their own group
const twMerge = extendTailwindMerge<'text-glow'>({
  extend: { classGroups: { 'text-glow': [{ 'text-glow': ['', 'fg', 'sm', 'md'] }] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatBalance = (
  balance: number,
  currency: string = process.env.NEXT_PUBLIC_CURRENCY ?? 'EUR'
) =>
  new Intl.NumberFormat(navigator.language, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(balance)

export const formatBalanceBasic = (
  balance: number,
  currency: string = process.env.NEXT_PUBLIC_CURRENCY ?? 'EUR'
) =>
  new Intl.NumberFormat(navigator.language, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(balance)

export function addToDate(isoDate: string, amount: number, unit: 'HOURS' | 'DAYS'): Date {
  const date = new Date(isoDate)

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ISO date: ${isoDate}`)
  }

  const timeMs = date.getTime()
  const milliseconds = unit === 'HOURS' ? amount * 60 * 60 * 1000 : amount * 24 * 60 * 60 * 1000

  return new Date(timeMs + milliseconds)
}

interface StreamUpdate<T> {
  id: string
  timestamp: number
  data: T
}

export function createSSEStream<T>(
  url: string,
  signal: AbortSignal
): AsyncIterable<StreamUpdate<T>> {
  return {
    [Symbol.asyncIterator](): AsyncIterator<StreamUpdate<T>> {
      const eventSource = new EventSource(url)
      const queue: StreamUpdate<T>[] = []
      let resolveNext: ((value: IteratorResult<StreamUpdate<T>>) => void) | null = null
      let done = false

      // Close MockEventSource when fetch is aborted
      const onAbort = () => {
        done = true
        eventSource.close()
        resolveNext?.({ done: true, value: undefined })
      }
      // an already-aborted signal never fires 'abort' again
      if (signal.aborted) onAbort()
      else signal.addEventListener('abort', onAbort, { once: true })

      eventSource.onmessage = event => {
        try {
          const parsed: StreamUpdate<T> = JSON.parse(event.data)
          if (resolveNext) {
            resolveNext({ done: false, value: parsed })
            resolveNext = null
          } else {
            queue.push(parsed)
          }
        } catch (err) {
          console.error('Parse error:', err)
        }
      }

      eventSource.onerror = () => {
        done = true
        eventSource.close()
        resolveNext?.({ done: true, value: undefined })
      }

      return {
        next(): Promise<IteratorResult<StreamUpdate<T>>> {
          if (queue.length > 0) {
            // biome-ignore lint/style/noNonNullAssertion: If no error thrown, it must be non-null
            return Promise.resolve({ done: false, value: queue.shift()! })
          }
          if (done) {
            return Promise.resolve({ done: true, value: undefined })
          }
          return new Promise(resolve => {
            resolveNext = resolve
          })
        },
      }
    },
  }
}

export function getRelativeDayLabel(date: DateArg<Date>) {
  if (isToday(date)) return 'Today'
  if (isTomorrow(date)) return 'Tomorrow'
  if (isYesterday(date)) return 'Yesterday'
  if (isThisWeek(date, { weekStartsOn: 1 })) return format(date, 'EEE')
  return format(date, 'd MMM')
}

export function swap<T>(arr: T[], i: number, j: number): T[] {
  const copy = [...arr]
  ;[copy[i], copy[j]] = [copy[j], copy[i]]
  return copy
}

export function nCk(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  if (k === 0 || k === n) return 1

  k = Math.min(k, n - k)
  let result = 1
  for (let i = 0; i < k; i++) {
    result = (result * (n - i)) / (i + 1)
  }
  return Math.round(result)
}

// HACK: best-effort detection of an auth/session error surfaced through Relay
export function isAuthError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  // "Account is <status>" = the guard rejecting a session whose account was suspended/closed
  return /logg|auth|401|token|expired|^account is /i.test(message)
}

export function stringToHue(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    hash = input.charCodeAt(i) + ((hash << 5) - hash)
  }
  // avalanche: mix high bits into low bits
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x45d9f3b)
  hash ^= hash >>> 16
  return Math.abs(hash) % 360
}

export function pairToHues(a: string, b: string): [number, number] {
  const key = [a, b].sort().join('\u0000')

  let hash = 0
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  }
  // avalanche
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x45d9f3b) >>> 0
  hash ^= hash >>> 16

  const base = hash % 360
  // minimum guaranteed gap in degrees
  const MIN_GAP = 90
  const offset = MIN_GAP + ((hash >>> 8) % (360 - 2 * MIN_GAP + 1))
  return [base, (base + offset) % 360]
}

export function initials(name: string): string {
  const parts = name
    .trim()
    .replace(/[()0-9]/g, '')
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return '?' // blank, or nothing but digits/brackets
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

/**
 * Removes the category name from a tournament name ("England Premier League"
 * -> "Premier League") without cutting into other words ("Australian
 * Championship" with category "Australia" is left alone). Falls back to the
 * full name if nothing meaningful remains.
 */
export function stripCategory(name: string, category: string): string {
  if (!category) return name
  const escaped = category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // unicode-aware word boundaries: \b only understands ASCII
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu')
  const stripped = name
    .replace(re, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s\-–:·,]+|[\s\-–:·,]+$/g, '')
  return stripped || name
}

/**
 * Returns `path` only if it is a same-origin relative path, otherwise `fallback`.
 */
export function safeRelativePath(path: string | null | undefined, fallback = '/') {
  // biome-ignore lint/complexity/useOptionalChain: required for testing
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    return fallback
  }
  // Browsers drop tab/CR/LF anywhere in a URL before parsing it ("/\t/evil.com" -> "//evil.com"),
  // so don't pattern-match: resolve it the way a browser would and require the same origin.
  const base = 'http://localhost'
  try {
    if (new URL(path, base).origin !== base) return fallback
  } catch {
    return fallback
  }
  return path
}

// every SportKey enum value: a Record so a new value is a type error until it's listed here
const SPORT_KEYS: Record<KnownEnum<SportKey>, true> = {
  basketball: true,
  e_ice_hockey: true,
  ebasketball: true,
  esoccer: true,
  etennis: true,
  football: true,
  handball: true,
  ice_hockey: true,
  table_tennis: true,
  tennis: true,
  volleyball: true,
}

/** Narrows an untrusted string (e.g. a URL param) to a GraphQL `SportKey`. */
export function isSportKey(value: string | null | undefined): value is SportKey {
  return !!value && Object.hasOwn(SPORT_KEYS, value)
}
