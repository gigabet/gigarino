'use client'
import { format } from 'date-fns'
import { useAtomValue } from 'jotai'
import Link from 'next/link'
import { Suspense } from 'react'
import { fetchQuery, graphql, useFragment, useRelayEnvironment } from 'react-relay'
import { CompetitorBadge } from '@/components/competitor-badge'
import { CompetitorName } from '@/components/competitor-name'
import { FavouriteButton } from '@/components/favourite-button'
import { ListViewMarkets, ListViewMarketsSkeleton, ROW_LEAD } from '@/components/list-view-markets'
import { TrackerButton } from '@/components/tracker-button'
import { buttonVariants } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { statisticsEnabledAtom } from '@/context/statistics'
import { cn, getRelativeDayLabel, pairToHues } from '@/lib/utils'
import type { PrematchEvent$key } from '@/relay/__generated__/PrematchEvent.graphql'
import PrematchSingleViewQueryNode from '@/relay/__generated__/PrematchSingleViewQuery.graphql'

export default function PrematchEvent(props: { node: PrematchEvent$key; scope?: string }) {
  const data = useFragment(
    graphql`
      fragment PrematchEvent on Event {
        id
        sport {
          key
        }
        homeCompetitor
        homeImageUrl
        homeCountryCode
        awayCompetitor
        awayImageUrl
        awayCountryCode
        startTime
        oddCount
        ...FavouriteButton
        ...TrackerButton
        ...ListViewMarkets @defer
      }
    `,
    props.node
  )

  const env = useRelayEnvironment()
  const showStats = useAtomValue(statisticsEnabledAtom)
  const prefetch = () => {
    fetchQuery(
      env,
      PrematchSingleViewQueryNode,
      { id: data.id, showStats },
      { fetchPolicy: 'store-or-network' }
    ).subscribe({})
  }

  const [homeHue, awayHue] = pairToHues(data.homeCompetitor, data.awayCompetitor)

  return (
    <div className='sport-texture group border-line-2 sm:border-line-2 sm:glass-row relative flex flex-col gap-2 overflow-hidden border-b py-3 last:border-b-0 sm:gap-3 sm:rounded-2xl sm:border-b-0 sm:px-4 lg:h-27 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-4 lg:px-5'>
      {/* hover shimmer sweep */}
      <div className='pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100' />

      {/* mobile row 1: teams + odds */}
      <div className='relative flex items-center gap-4 lg:contents'>
        <Link
          className={cn(
            ROW_LEAD,
            'flex flex-col gap-1 text-xs sm:gap-2 sm:text-sm lg:order-3 lg:ml-1'
          )}
          href={`/event/${data.id}`}
          onMouseEnter={prefetch}
          onMouseDown={prefetch}
          onFocus={prefetch}
          prefetch={false}
        >
          <div className='flex items-center gap-2'>
            <CompetitorBadge
              compact
              sport={data.sport.key}
              name={data.homeCompetitor}
              imageUrl={data.homeImageUrl}
              countryCode={data.homeCountryCode}
              hue={homeHue}
            />
            <CompetitorName sport={data.sport.key} name={data.homeCompetitor} />
          </div>
          <div className='flex items-center gap-2'>
            <CompetitorBadge
              compact
              sport={data.sport.key}
              name={data.awayCompetitor}
              imageUrl={data.awayImageUrl}
              countryCode={data.awayCountryCode}
              hue={awayHue}
            />
            <CompetitorName sport={data.sport.key} name={data.awayCompetitor} />
          </div>
        </Link>

        <Suspense fallback={<ListViewMarketsSkeleton scope={props.scope ?? data.sport.key} />}>
          <ListViewMarkets event={data} scope={props.scope} />
        </Suspense>
      </div>

      {/* mobile row 2: time + odds-count shortcut + chart */}
      <div className='relative flex items-center justify-between gap-4 lg:contents'>
        <time
          suppressHydrationWarning
          dateTime={data.startTime}
          className='text-secondary shrink-0 text-xs leading-relaxed lg:order-1 lg:w-16 lg:text-center'
        >
          {getRelativeDayLabel(data.startTime)} <span className='lg:hidden'>·</span>
          <br className='hidden lg:block' /> {format(data.startTime, 'HH:mm')}
        </time>

        <div className='flex items-center lg:order-5 lg:w-29 lg:justify-between'>
          <TrackerButton event={data} className='mb-0.5' />
          {data.oddCount > 0 && (
            <Link
              href={`/event/${data.id}`}
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              onMouseEnter={prefetch}
              onMouseDown={prefetch}
              onFocus={prefetch}
              prefetch={false}
            >
              +{data.oddCount}
            </Link>
          )}
          <FavouriteButton event={data} className='mb-0.5' />
          {/* <Button variant='ghost' size='icon-sm' className='rounded-full'>
            <ChartNoAxesColumnIcon />
          </Button> */}
        </div>
      </div>

      <Separator orientation='vertical' className='hidden lg:order-2 lg:block' />
    </div>
  )
}

export function PrematchEventSkeleton() {
  return <Skeleton className='bg-muted h-24 w-full lg:h-27' />
}
