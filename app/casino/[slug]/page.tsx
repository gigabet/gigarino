import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { entries } from 'lodash'
import GameList from '@/app/casino/[slug]/game-list'
import { categories, getGameQuery, withFilters } from '@/app/casino/context'
import { getT } from '@/i18n/t'

// only the full list is narrowed by type/tag; the other categories are already a filter
const FILTERABLE = 'all'

export default async function GamesByCategory(props: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ type?: string; tag?: string }>
}) {
  const t = await getT()
  const { slug } = await props.params
  const [label, category] = entries(categories).find(([, v]) => v.slug === slug) ?? []
  const filterable = slug === FILTERABLE
  // same key as GameList builds, so the list renders from the prefetch
  const query = category
    ? filterable
      ? withFilters(category.query, await props.searchParams)
      : category.query
    : ''

  const queryClient = new QueryClient()
  if (category)
    await queryClient.prefetchInfiniteQuery({
      queryKey: ['games-infinite', query],
      queryFn: getGameQuery(query),
      initialPageParam: 1,
    })

  if (!label || !category)
    return (
      <div className='mx-auto max-w-360'>
        <div className='text-muted-foreground px-8 py-6 text-xl font-bold'>{t('No games')}</div>
      </div>
    )

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <GameList key={label} title={t(label)} query={category.query} filterable={filterable} />
    </HydrationBoundary>
  )
}
