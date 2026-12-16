'use client'

import { addDays, startOfDay, subDays } from 'date-fns'
import { SearchIcon, SearchXIcon } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Suspense, startTransition, useEffect, useState } from 'react'
import ReactCountryFlag from 'react-country-flag'
import { ErrorBoundary } from 'react-error-boundary'
import {
  graphql,
  type PreloadedQuery,
  useFragment,
  usePaginationFragment,
  usePreloadedQuery,
  useQueryLoader,
} from 'react-relay'
import ResultRow, { ResultRowSkeleton } from '@/app/(sport)/results/result-row'
import { SectionErrorFallback } from '@/components/section-error-fallback'
import { SportIcon, SportIconBadge } from '@/components/sport-icon'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import { useDebounce } from '@/context/hooks'
import { useLocale, useT } from '@/context/providers'
import { translateSportName } from '@/lib/api-names'
import { getSportTheme } from '@/lib/sport-theme'
import { cn, isSportKey, stripCategory } from '@/lib/utils'
import type { ResultsList$key } from '@/relay/__generated__/ResultsList.graphql'
import type { ResultsPageQuery } from '@/relay/__generated__/ResultsPageQuery.graphql'
import type { ResultsSportFilter$key } from '@/relay/__generated__/ResultsSportFilter.graphql'

/** The API keeps results for 7 days: today plus the 6 before it. */
const DAYS = 7
const PAGE_SIZE = 30

const resultsQuery = graphql`
  query ResultsPageQuery($sport: SportKey, $from: DateTimeISO, $to: DateTimeISO, $search: String) {
    ...ResultsSportFilter
    ...ResultsList @arguments(sport: $sport, from: $from, to: $to, search: $search)
  }
`

const PILL =
  'flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs whitespace-nowrap transition-colors'
const PILL_IDLE = 'bg-surface-2 sport-texture hover:bg-foreground/5'
const PILL_ACTIVE = 'bg-primary text-primary-foreground'

export default function ResultsPage() {
  // useSearchParams needs a boundary of its own for the static shell
  return (
    <Suspense fallback={<ResultsSkeleton />}>
      <Results />
    </Suspense>
  )
}

function Results() {
  const t = useT()
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const sportParam = searchParams.get('sport')
  const sport = isSportKey(sportParam) ? sportParam : null
  const day = Math.min(Math.max(Number(searchParams.get('day')) || 0, 0), DAYS - 1)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search.trim(), 300)

  // one calendar day in the player's time zone, local midnight to the next
  const dayStart = startOfDay(subDays(new Date(), day))
  const from = dayStart.toISOString()
  const to = addDays(dayStart, 1).toISOString()

  const [queryRef, loadQuery, disposeQuery] = useQueryLoader<ResultsPageQuery>(resultsQuery)

  // in a transition so changing a filter keeps the current list on screen until the new one lands
  useEffect(() => {
    startTransition(() => {
      loadQuery(
        { sport, from, to, search: debouncedSearch || null },
        { fetchPolicy: 'store-and-network' }
      )
    })
  }, [loadQuery, sport, from, to, debouncedSearch])

  useEffect(() => () => disposeQuery(), [disposeQuery])

  const setParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams)
    if (value == null) params.delete(key)
    else params.set(key, value)
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric' })
  const dayLabel = (offset: number) =>
    offset === 0
      ? t('Today')
      : offset === 1
        ? t('Yesterday')
        : weekday.format(subDays(new Date(), offset))

  return (
    <main className='mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4'>
      <title>{t('Results')}</title>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <h1 className='text-foreground text-lg font-semibold'>{t('Results')}</h1>
        <InputGroup className='sm:w-72'>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type='search'
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('Team or tournament')}
            aria-label={t('Search results')}
          />
        </InputGroup>
      </div>

      <nav aria-label={t('Day')} className='flex scrollbar-none gap-2 overflow-x-auto md:flex-wrap md:overflow-visible'>
        {Array.from({ length: DAYS }, (_, offset) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: the offset is the identity
            key={offset}
            type='button'
            aria-pressed={offset === day}
            onClick={() => setParam('day', offset === 0 ? null : String(offset))}
            className={cn(PILL, offset === day ? PILL_ACTIVE : PILL_IDLE)}
            suppressHydrationWarning
          >
            {dayLabel(offset)}
          </button>
        ))}
      </nav>

      <ErrorBoundary FallbackComponent={SectionErrorFallback}>
        <Suspense fallback={<ResultsListSkeleton />}>
          {queryRef ? (
            <ResultsView
              queryRef={queryRef}
              sport={sport}
              onSportChange={key => setParam('sport', key)}
              onShowYesterday={day === 0 ? () => setParam('day', '1') : undefined}
            />
          ) : (
            <ResultsListSkeleton />
          )}
        </Suspense>
      </ErrorBoundary>
    </main>
  )
}

function ResultsView(props: {
  queryRef: PreloadedQuery<ResultsPageQuery>
  sport: string | null
  onSportChange: (key: string | null) => void
  onShowYesterday?: () => void
}) {
  const data = usePreloadedQuery<ResultsPageQuery>(resultsQuery, props.queryRef)
  return (
    <>
      <ResultsSportFilter
        queryRef={data}
        selected={props.sport}
        onSelectAction={props.onSportChange}
      />
      <ResultsList queryRef={data} onShowYesterday={props.onShowYesterday} />
    </>
  )
}

function ResultsSportFilter(props: {
  queryRef: ResultsSportFilter$key
  selected: string | null
  onSelectAction: (key: string | null) => void
}) {
  const data = useFragment(
    graphql`
      fragment ResultsSportFilter on Query {
        sports {
          key
          name
        }
      }
    `,
    props.queryRef
  )
  const t = useT()

  return (
    <nav aria-label={t('Sport')} className='flex scrollbar-none gap-2 overflow-x-auto md:flex-wrap md:overflow-visible'>
      <button
        type='button'
        aria-pressed={props.selected == null}
        onClick={() => props.onSelectAction(null)}
        className={cn(PILL, props.selected == null ? PILL_ACTIVE : PILL_IDLE)}
      >
        {t('All sports')}
      </button>
      {data.sports.map(sport => (
        <button
          key={sport.key}
          type='button'
          aria-pressed={props.selected === sport.key}
          onClick={() => props.onSelectAction(sport.key)}
          className={cn(PILL, props.selected === sport.key ? PILL_ACTIVE : PILL_IDLE)}
        >
          <SportIcon sport={sport.key} colored={props.selected !== sport.key} className='size-4' />
          {translateSportName(t, sport.key, sport.name)}
        </button>
      ))}
    </nav>
  )
}

function ResultsList(props: { queryRef: ResultsList$key; onShowYesterday?: () => void }) {
  const { data, loadNext, hasNext, isLoadingNext } = usePaginationFragment(
    graphql`
      fragment ResultsList on Query
      @refetchable(queryName: "ResultsListPaginationQuery")
      @argumentDefinitions(
        count: { type: "Int", defaultValue: 30 }
        cursor: { type: "String" }
        sport: { type: "SportKey" }
        from: { type: "DateTimeISO" }
        to: { type: "DateTimeISO" }
        search: { type: "String" }
      ) {
        results(
          first: $count
          after: $cursor
          sport: $sport
          from: $from
          to: $to
          search: $search
        ) @connection(key: "ResultsList_results") {
          totalCount
          edges {
            node {
              id
              sport {
                key
              }
              tournament {
                id
                name
                category {
                  name
                  countryCode
                }
              }
              ...ResultRow
            }
          }
        }
      }
    `,
    props.queryRef
  )
  const t = useT()

  const edges = data.results.edges
  if (edges.length === 0)
    return (
      <Empty className='glass-flat rounded-2xl'>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <SearchXIcon />
          </EmptyMedia>
          <EmptyTitle>{t('No results')}</EmptyTitle>
          <EmptyDescription>{t('No finished matches for this selection.')}</EmptyDescription>
        </EmptyHeader>
        {props.onShowYesterday && (
          <button
            type='button'
            onClick={props.onShowYesterday}
            className='hover:bg-primary/10 not-dark:hover:bg-primary hover:border-brand/30 hover:text-brand border-control-border bg-control text-foreground rounded-full border px-4 py-2 text-xs font-medium uppercase transition-all'
          >
            {t('Show yesterday')}
          </button>
        )}
      </Empty>
    )

  // newest kick-off first; a tournament's group sits where its latest match does
  type Edge = (typeof edges)[number]
  const groups = new Map<string, { node: Edge['node']; events: Edge[] }>()
  for (const edge of edges) {
    const group = groups.get(edge.node.tournament.id)
    if (group) group.events.push(edge)
    else groups.set(edge.node.tournament.id, { node: edge.node, events: [edge] })
  }

  return (
    <div className='flex flex-col gap-6'>
      <p className='text-secondary text-xs'>
        {t('{count} matches', { count: data.results.totalCount })}
      </p>
      {[...groups.values()].map(({ node, events }) => (
        <section key={node.tournament.id}>
          <TournamentHeader
            sport={node.sport.key}
            countryCode={node.tournament.category.countryCode}
            name={stripCategory(node.tournament.name, node.tournament.category.name)}
          />
          <div className='flex flex-col sm:gap-2'>
            {events.map(edge => (
              <ResultRow key={edge.node.id} eventRef={edge.node} />
            ))}
          </div>
        </section>
      ))}
      {hasNext && (
        <button
          type='button'
          disabled={isLoadingNext}
          onClick={() => loadNext(PAGE_SIZE)}
          className='hover:bg-primary/10 not-dark:hover:bg-primary hover:border-brand/30 hover:text-brand border-control-border bg-control text-foreground self-center rounded-full border px-4 py-2 text-xs font-medium uppercase transition-all disabled:opacity-60'
        >
          {t('Show more')}
        </button>
      )}
    </div>
  )
}

function TournamentHeader(props: {
  sport: string
  countryCode: string | null | undefined
  name: string
}) {
  const theme = getSportTheme(props.sport)
  return (
    <h2 className='text-secondary border-line relative mb-2 flex items-center gap-2 border-b py-2 text-sm'>
      <span
        className='pointer-events-none absolute inset-x-0 -bottom-px h-px opacity-70'
        style={{ background: `linear-gradient(90deg, ${theme.primary}, transparent 65%)` }}
      />
      <SportIconBadge sport={props.sport} size='sm' />
      <ReactCountryFlag
        svg
        countryCode={props.countryCode ?? 'UN'}
        className='w-5 shrink-0 rounded-xs shadow-xs'
        style={{ width: undefined, height: undefined }}
      />
      <span className='min-w-0 truncate'>{props.name}</span>
    </h2>
  )
}

function ResultsListSkeleton() {
  return (
    <div className='flex flex-col gap-4'>
      <div className='flex gap-2 overflow-hidden'>
        {Array.from({ length: 6 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: identical
          <Skeleton key={i} className='h-8 w-24 shrink-0 rounded-full' />
        ))}
      </div>
      <Skeleton className='h-5 w-64' />
      {Array.from({ length: 6 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: identical
        <ResultRowSkeleton key={i} />
      ))}
    </div>
  )
}

function ResultsSkeleton() {
  return (
    <main className='mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4'>
      <Skeleton className='h-7 w-32' />
      <ResultsListSkeleton />
    </main>
  )
}
