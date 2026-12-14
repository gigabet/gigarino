'use client'

import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { cx } from 'class-variance-authority'
import { Gamepad2Icon, OctagonAlertIcon } from 'lucide-react'
import { motion } from 'motion/react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Activity, useEffect, useRef } from 'react'
import { useInView } from 'react-intersection-observer'
import {
  GAME_TYPE_LABELS,
  gameTagsQuery,
  gameTypesQuery,
  getGameQuery,
  withFilters,
} from '@/app/casino/context'
import { GameCard } from '@/app/casino/game-section'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/context/providers'
import { cn } from '@/lib/utils'

interface GameListProps {
  title: string
  query: string
  /** Show type/tag chips; the picks live in the URL (`?type=`, `?tag=`). */
  filterable?: boolean
}

export default function GameList({ title, query: baseQuery, filterable }: GameListProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const t = useT()
  const searchParams = useSearchParams()
  const query = filterable
    ? withFilters(baseQuery, { type: searchParams.get('type'), tag: searchParams.get('tag') })
    : baseQuery

  const { ref, inView } = useInView()
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage, error, isPending } =
    useInfiniteQuery({
      queryKey: ['games-infinite', query],
      initialPageParam: 1,
      getNextPageParam: last => (last.page < last.totalPages ? last.page + 1 : null),
      getPreviousPageParam: last => (last.page > 1 ? last.page - 1 : null),
      queryFn: getGameQuery(query),
    })

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])

  return (
    <section ref={sectionRef} className={cx('relative pt-8 pb-16 sm:pb-20')}>
      <div className='mx-auto max-w-360 px-6 lg:px-8'>
        <Activity mode={error ? 'visible' : 'hidden'}>
          <motion.div
            className='mb-4'
            initial={{ opacity: 0, scaleY: 0, translateY: '-50%' }}
            animate={{ opacity: 1, scaleY: 1, translateY: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Alert className='text-destructive border-destructive bg-destructive/10 inline-flex w-auto min-w-sm items-center [&>svg]:translate-0'>
              <OctagonAlertIcon className='' />
              <AlertTitle>{error?.message ?? t('Something went wrong.')}</AlertTitle>
              <div className='ml-auto'>
                <Button size='sm' variant='outline' onClick={() => router.refresh()}>
                  {t('Retry')}
                </Button>
              </div>
            </Alert>
          </motion.div>
        </Activity>
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={cx('mb-6 flex items-center justify-between')}
        >
          <div className='flex items-center gap-2'>
            <h2 className='font-display text-2xl font-bold sm:text-3xl'>{title}</h2>
          </div>
        </motion.div>
        {filterable && <GameFilters />}

        {!data?.pages && !isPending && (
          <Empty className='text-muted-foreground'>
            <EmptyHeader>
              <EmptyMedia>
                <Gamepad2Icon />
              </EmptyMedia>
              <EmptyTitle>{t('No games')}</EmptyTitle>
            </EmptyHeader>
          </Empty>
        )}

        {/* Games Container */}
        <div className='grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4'>
          {isPending && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.2,
                }}
              >
                <Skeleton className='aspect-video w-full' />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.25,
                }}
              >
                <Skeleton className='aspect-video w-full' />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.3,
                }}
              >
                <Skeleton className='aspect-video w-full' />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.35,
                }}
              >
                <Skeleton className='aspect-video w-full' />
              </motion.div>
            </>
          )}
          {data?.pages.map((page, pageNo) =>
            page.items.map((game, index) => (
              <motion.div
                key={game.uuid}
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                  delay: (pageNo * 24 + index) * 0.05,
                }}
              >
                <GameCard game={game} />
              </motion.div>
            ))
          )}
        </div>
        <div ref={ref} />
      </div>
    </section>
  )
}

/** Type and tag chips from the catalog. Hidden when the catalog has none. */
function GameFilters() {
  const t = useT()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { data: types = [] } = useQuery({ queryKey: ['game-types'], queryFn: gameTypesQuery })
  const { data: tags = [] } = useQuery({ queryKey: ['game-tags'], queryFn: gameTagsQuery })

  const type = searchParams.get('type')
  const tag = searchParams.get('tag')
  // clicking the active chip clears it
  const href = (key: 'type' | 'tag', value: string) => {
    const params = new URLSearchParams(searchParams)
    if (params.get(key) === value) params.delete(key)
    else params.set(key, value)
    const s = params.toString()
    return s ? `${pathname}?${s}` : pathname
  }

  const chip = (active: boolean) =>
    cn(
      'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
      active
        ? 'bg-primary text-primary-foreground'
        : 'bg-surface text-foreground/70 hover:bg-foreground/10 hover:text-foreground'
    )

  // one type only is no choice at all
  const showTypes = types.length > 1
  if (!showTypes && !tags.length) return null

  return (
    <div className='mb-6 space-y-2'>
      {showTypes && (
        <div className='custom-scrollbar flex gap-2 overflow-x-auto pb-1'>
          {types.map(({ type: value, count }) => {
            const label = GAME_TYPE_LABELS[value.toLowerCase()]
            return (
              <Link
                key={value}
                href={href('type', value)}
                scroll={false}
                className={chip(type === value)}
              >
                {label ? t(label) : value} <span className='opacity-60'>{count}</span>
              </Link>
            )
          })}
        </div>
      )}
      {tags.length > 0 && (
        <div className='custom-scrollbar flex gap-2 overflow-x-auto pb-1'>
          {tags.map(({ code, label, gamesCount }) => (
            <Link key={code} href={href('tag', code)} scroll={false} className={chip(tag === code)}>
              {label} <span className='opacity-60'>{gamesCount}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
