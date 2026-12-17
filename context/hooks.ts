'use client'
import { experimental_streamedQuery, useQuery } from '@tanstack/react-query'
import { atom, useAtom } from 'jotai'
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createSSEStream } from '@/lib/utils'
import type { BalanceUpdate } from '@/types'

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    // Cleanup timeout if value changes or component unmounts
    return () => clearTimeout(handler)
  }, [value, delay])

  return debouncedValue
}

export function useBalanceUpdates(token: string) {
  return useQuery({
    queryKey: ['balance-updates', token],
    queryFn: experimental_streamedQuery({
      streamFn: ({ signal }) =>
        Promise.resolve(
          createSSEStream<BalanceUpdate>(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/players/balance-stream?token=${token}`,
            signal
          )
        ),
      refetchMode: 'replace',
    }),
  })
}

export const useUpDown = (value: number) => {
  const [prevValue, setPrevValue] = useState(value)
  const [upDown, setUpDown] = useState<'up' | 'down' | ''>('')
  const highlight = useRef(0)

  useEffect(() => {
    if (Number(prevValue) > Number(value)) {
      clearTimeout(highlight.current)
      setUpDown('down')
    } else if (Number(prevValue) < Number(value)) {
      clearTimeout(highlight.current)
      setUpDown('up')
    }
    setPrevValue(value)
    highlight.current = window.setTimeout(() => setUpDown(''), 1500)
    return () => {
      clearTimeout(highlight.current)
    }
  }, [prevValue, value])

  return upDown
}

export const useDelta = (value: number, ttl = 2000) => {
  const prev = useRef(value)
  const [delta, setDelta] = useState(0)

  useEffect(() => {
    const d = Math.round((value - prev.current) * 100) / 100
    prev.current = value
    if (d === 0) return
    setDelta(d)
    const id = setTimeout(() => setDelta(0), ttl)
    return () => clearTimeout(id)
  }, [value, ttl])

  return delta
}

export function useSelectedTournaments() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const selected = useMemo(
    () => searchParams.get('tournaments')?.split(',').filter(Boolean) ?? [],
    [searchParams]
  )

  const commit = useCallback(
    (next: string[]) => {
      const params = new URLSearchParams(searchParams)
      next.length ? params.set('tournaments', next.join(',')) : params.delete('tournaments')
      params.delete('q') // selecting a tournament exits search mode — same view can't show both

      // Search-param-only change — Next treats this as a shallow update,
      // not a route match change, so page.tsx/layout.tsx are not remounted.
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [searchParams, pathname, router]
  )

  // checkbox behaviour: add to / remove from the selection
  const toggle = useCallback(
    (id: string) =>
      commit(selected.includes(id) ? selected.filter(v => v !== id) : [...selected, id]),
    [selected, commit]
  )

  // radio behaviour: replace the whole selection; null clears it
  const select = useCallback((id: string | null) => commit(id ? [id] : []), [commit])

  return { selected, toggle, select }
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(query)
    setMatches(mql.matches)
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [query])

  return matches
}

export function useSidebarSearch() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const term = searchParams.get('q') ?? ''

  const setTerm = useCallback(
    (value: string) => {
      if (value === term) return
      const params = new URLSearchParams(searchParams)
      if (value) {
        params.set('q', value)
        params.delete('tournaments') // searching exits tournament filter mode — same view can't show both
      } else {
        params.delete('q')
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [searchParams, pathname, router, term]
  )

  return { term, setTerm }
}

/** Returns an id while a goal "just happened" (score went up), else null. */
export function useGoalFlash(score: number | null | undefined, enabled = true, ttl = 6000) {
  const prev = useRef(score)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [goalId, setGoalId] = useState<number | null>(null)

  useEffect(() => {
    const before = prev.current ?? 0
    prev.current = score // always track, even when disabled
    if (!enabled || score == null || score <= before) return

    clearTimeout(timer.current)
    setGoalId(Date.now()) // new key => badge re-animates on back-to-back goals
    timer.current = setTimeout(() => setGoalId(null), ttl)
  }, [score, enabled, ttl])

  useEffect(() => () => clearTimeout(timer.current), [])

  return goalId
}

/** Width of the fade that hints at more content beyond a scroll edge. */
const FADE = '1.5rem'

/**
 * Fades the edges of a horizontally scrolling strip that have more content behind them,
 * in lieu of a scrollbar. Spread the result on the scroll container:
 * `<div ref={fade.ref} style={fade.style} className='overflow-x-auto'>`.
 *
 * `ref` is a callback ref kept in state, so a container that mounts late
 * (e.g. after an early return) is picked up without fake effect dependencies.
 */
export function useScrollFade() {
  const [el, setEl] = useState<HTMLElement | null>(null)
  const [edges, setEdges] = useState({ start: false, end: false })

  useEffect(() => {
    if (!el) return

    const update = () => {
      const start = el.scrollLeft > 1
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
      setEdges(prev => (prev.start === start && prev.end === end ? prev : { start, end }))
    }

    // content width changes when children resize (labels, counts) or come and go
    const resize = new ResizeObserver(update)
    const watch = () => {
      resize.disconnect()
      resize.observe(el)
      for (const child of el.children) resize.observe(child)
    }
    const mutation = new MutationObserver(watch)

    watch()
    mutation.observe(el, { childList: true })
    el.addEventListener('scroll', update, { passive: true })

    return () => {
      el.removeEventListener('scroll', update)
      mutation.disconnect()
      resize.disconnect()
    }
  }, [el])

  const mask = `linear-gradient(to right, ${edges.start ? 'transparent' : 'black'}, black ${
    edges.start ? FADE : '0px'
  }, black calc(100% - ${edges.end ? FADE : '0px'}), ${edges.end ? 'transparent' : 'black'})`

  return { ref: setEl, style: { maskImage: mask, WebkitMaskImage: mask } }
}

/**
 * Whether a picture is mostly light or mostly dark, i.e. whether dark or light text reads better on
 * it. Samples the centre crop a box of `aspect` (width / height) would show with object-cover, or
 * just its left `share` of that, where the text sits.
 * null until the image is in, or when it can't be read (another origin without CORS).
 */
export function useImageTone(src: string | null | undefined, aspect = 1, share = 1) {
  const [result, setResult] = useState<{ src: string; tone: 'light' | 'dark' } | null>(null)

  useEffect(() => {
    if (!src) return
    let cancelled = false
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (cancelled) return
      // the part object-cover keeps
      const w = Math.min(img.naturalWidth, img.naturalHeight * aspect)
      const h = w / aspect
      const size = 24
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return
      ctx.drawImage(
        img,
        (img.naturalWidth - w) / 2,
        (img.naturalHeight - h) / 2,
        w * share,
        h,
        0,
        0,
        size,
        size
      )
      let data: Uint8ClampedArray
      try {
        data = ctx.getImageData(0, 0, size, size).data
      } catch {
        return // tainted canvas
      }
      // mean relative luminance (WCAG), then whichever of black / white text contrasts more
      const lin = (c: number) => {
        const v = c / 255
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
      }
      let sum = 0
      for (let i = 0; i < data.length; i += 4)
        sum += 0.2126 * lin(data[i]) + 0.7152 * lin(data[i + 1]) + 0.0722 * lin(data[i + 2])
      const luminance = sum / (data.length / 4)
      // white wins when 1.05 / (L + .05) > (L + .05) / .05, i.e. below L ≈ 0.18
      setResult({ src, tone: luminance > 0.18 ? 'light' : 'dark' })
    }
    img.src = src
    return () => {
      cancelled = true
    }
  }, [src, aspect, share])

  return result && result.src === src ? result.tone : null
}
