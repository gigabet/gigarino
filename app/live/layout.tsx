'use client'

import { useAtomValue } from 'jotai'
import { usePathname } from 'next/navigation'
import { Suspense, startTransition, useEffect, useMemo } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { graphql, useQueryLoader, useRelayEnvironment } from 'react-relay'
import LiveEventSidebar, {
  LiveEventSidebarSkeleton,
} from '@/app/live/event/[id]/live-event-sidebar'
import FavouriteLiveSection from '@/app/live/favourite-live-events'
import { syncServerClock } from '@/app/live/helpers'
import LiveHeader, { LiveHeaderSkeleton } from '@/app/live/live-header'
import {
  liveCountryFilterState,
  liveSearchState,
  liveSortState,
  liveSportFilterState,
  ORDER,
} from '@/app/live/live-state'
import { LiveSubscriptionsProvider } from '@/app/live/live-subscriptions'
import { RefetchBatcherProvider } from '@/app/live/refetch-context'
import Betslip, { BetslipDrawer, BetslipMobileBar } from '@/components/betslip'
import { SectionErrorFallback } from '@/components/section-error-fallback'
import { useBetslipQuote, useUser } from '@/context/providers'
import { RailPortal } from '@/context/rail'
import { cn } from '@/lib/utils'
import type { LiveLayoutQuery } from '@/relay/__generated__/LiveLayoutQuery.graphql'

export default function LiveLayout({ children }: React.PropsWithChildren) {
  const pathname = usePathname()
  const eventId = useMemo(() => {
    const match = pathname.match(/^\/live\/event\/([^/]+)/)
    return match ? decodeURIComponent(match[1]) : null
  }, [pathname])

  const sort = useAtomValue(liveSortState)
  const sportFilter = useAtomValue(liveSportFilterState)
  const search = useAtomValue(liveSearchState)
  const country = useAtomValue(liveCountryFilterState)

  // The favourites connection keeps filtering client-side: its filters must stay { favourites: true }.
  const [queryRef, loadQuery, disposeQuery] = useQueryLoader<LiveLayoutQuery>(graphql`
    query LiveLayoutQuery(
      $orderBy: LiveEventOrder!
      $sport: SportKey
      $search: String
      $category: String
      $hasUser: Boolean!
    ) {
      ...LiveHeader
      ...LiveEventSidebar
        @arguments(orderBy: $orderBy, sport: $sport, search: $search, category: $category)
      ...FavouriteLiveEvents @include(if: $hasUser) @alias(as: "favouriteLive")
    }
  `)

  const { user } = useUser()
  const hasUser = !!user

  useEffect(() => {
    startTransition(() => {
      loadQuery(
        {
          orderBy: ORDER[sort],
          sport: sportFilter,
          search: search || null,
          category: country,
          hasUser,
        },
        { fetchPolicy: 'store-and-network' }
      )
    })
  }, [loadQuery, sort, sportFilter, search, country, hasUser])

  // live clocks extrapolate from server timestamps, so they need the server's notion of now
  const env = useRelayEnvironment()
  useEffect(() => syncServerClock(env), [env])

  const betslip = useBetslipQuote()

  return (
    <LiveSubscriptionsProvider>
      <RefetchBatcherProvider>
        <div className='z-1 mx-auto min-h-screen w-full max-w-480 px-4 py-6 pb-24 sm:px-6 lg:px-8'>
          <div
            className={cn(
              'grid grid-cols-1 gap-8',
              eventId && 'xl:grid-cols-[16rem_minmax(auto,1fr)]'
            )}
          >
            {eventId && (
              <ErrorBoundary FallbackComponent={SectionErrorFallback}>
                <Suspense fallback={<LiveEventSidebarSkeleton />}>
                  {queryRef ? (
                    <LiveEventSidebar queryRef={queryRef} eventId={eventId} />
                  ) : (
                    <LiveEventSidebarSkeleton />
                  )}
                </Suspense>
              </ErrorBoundary>
            )}

            <div className='flex min-w-0 flex-col gap-4'>
              <ErrorBoundary FallbackComponent={SectionErrorFallback}>
                <Suspense fallback={<LiveHeaderSkeleton />}>
                  {queryRef ? (
                    <LiveHeader queryRef={queryRef} eventId={eventId} />
                  ) : (
                    <LiveHeaderSkeleton />
                  )}
                </Suspense>
              </ErrorBoundary>
              {/* favourites keep a fixed { favourites: true } connection, so they aren't searchable */}
              {!eventId && !search && <FavouriteLiveSection queryRef={queryRef} />}
              {children}
            </div>

            <RailPortal>
              <ErrorBoundary FallbackComponent={SectionErrorFallback}>
                <Betslip query={betslip} />
              </ErrorBoundary>
            </RailPortal>
            <div className='xl:hidden'>
              <BetslipMobileBar query={betslip} />
            </div>
          </div>
        </div>
      </RefetchBatcherProvider>
    </LiveSubscriptionsProvider>
  )
}
