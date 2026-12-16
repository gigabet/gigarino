'use client'

import { ChevronLeftIcon, ChevronRightIcon, HistoryIcon, SearchIcon } from 'lucide-react'
import Link from 'next/link'
import { Accordion, Popover } from 'radix-ui'
import { Suspense, useEffect, useRef, useState } from 'react'
import ReactCountryFlag from 'react-country-flag'
import {
  fetchQuery,
  graphql,
  type PreloadedQuery,
  useFragment,
  usePreloadedQuery,
  useQueryLoader,
  useRefetchableFragment,
  useRelayEnvironment,
} from 'react-relay'
import SidebarSearch from '@/app/(sport)/sidebar-search'
import TopTournaments, { TopTournamentsSkeleton } from '@/app/(sport)/top-tournaments'
import { SportIcon, SportIconBadge } from '@/components/sport-icon'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup } from '@/components/ui/field'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useSelectedTournaments } from '@/context/hooks'
import { useLocale, useT } from '@/context/providers'
import { getCountryName } from '@/i18n/countryNames'
import { translateSportName } from '@/lib/api-names'
import { getSportTheme } from '@/lib/sport-theme'
import type { PrematchLayoutQuery } from '@/relay/__generated__/PrematchLayoutQuery.graphql'
import PrematchLayoutQueryNode from '@/relay/__generated__/PrematchLayoutQuery.graphql'
import type { Sidebar$data, Sidebar$key } from '@/relay/__generated__/Sidebar.graphql'
import type { SidebarCountryItem$key } from '@/relay/__generated__/SidebarCountryItem.graphql'
import type { SidebarCountryList$key } from '@/relay/__generated__/SidebarCountryList.graphql'
import type { SidebarSport$key } from '@/relay/__generated__/SidebarSport.graphql'
import SidebarSportDetailsNode, {
  type SidebarSportDetails,
  type SportKey,
} from '@/relay/__generated__/SidebarSportDetails.graphql'
import type { SidebarTournaments$key } from '@/relay/__generated__/SidebarTournaments.graphql'
import SidebarTournamentsLoadNode, {
  type SidebarTournamentsLoad,
} from '@/relay/__generated__/SidebarTournamentsLoad.graphql'
import type { TopTournaments$key } from '@/relay/__generated__/TopTournaments.graphql'

export default function Sidebar(props: { queryRef: PreloadedQuery<PrematchLayoutQuery> }) {
  const preloaded = usePreloadedQuery<PrematchLayoutQuery>(PrematchLayoutQueryNode, props.queryRef)

  const data = useFragment<Sidebar$key>(
    graphql`
      fragment Sidebar on Query {
        sports @stream(initialCount: 4) {
          key
          name
          eventCount
          ...SidebarSport
        }
        sb_topTournaments: topTournaments(first: 4) @stream(initialCount: 1) {
          eventCount
        }
        ...TopTournaments
      }
    `,
    preloaded
  )

  // `sports` arrives in display order from the server (Sport.displayOrder)
  const filteredSports = data.sports.filter(s => s.eventCount > 0)

  const [expanded, setExpanded] = useState(false)
  const t = useT()

  const topTournamentsEventCount = data.sb_topTournaments.reduce(
    (acc, curr) => acc + Math.min(4, curr?.eventCount ?? 0),
    0
  )

  return (
    <>
      {/* ---- md and below: horizontal topbar, pills open a submenu ---- */}
      <div className='bg-background border-line sticky top-20 z-20 -mx-4 -mt-8 border-b px-4 py-2 sm:-mx-6 sm:px-6 lg:hidden'>
        <div className='flex scrollbar-none items-center gap-2 overflow-x-auto'>
          <Link
            href='/'
            prefetch
            className='bg-surface-2 sport-texture hover:bg-foreground/5 flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs whitespace-nowrap transition-colors'
          >
            <SportIcon sport='highlights' colored className='size-4' />
            {t('Highlights')}
          </Link>
          <Link
            href='/results'
            className='bg-surface-2 sport-texture hover:bg-foreground/5 flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs whitespace-nowrap transition-colors'
          >
            <HistoryIcon className='text-brand size-4' />
            {t('Results')}
          </Link>
          {filteredSports.map(sport => (
            <SportSubmenu
              key={sport.key}
              sportKey={sport.key}
              sportName={translateSportName(t, sport.key, sport.name)}
              side='bottom'
              trigger={
                <button
                  type='button'
                  className='bg-surface-2 sport-texture hover:bg-foreground/5 flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs whitespace-nowrap transition-colors'
                >
                  <SportIcon sport={sport.key} colored className='size-4' />
                  {translateSportName(t, sport.key, sport.name)}
                  <span className='text-secondary flex items-center'>{sport.eventCount}</span>
                </button>
              }
            />
          ))}
        </div>
      </div>

      {/* ---- lg only: icon strip; icons open a submenu, arrow expands to full size ---- */}
      <div className='sticky top-26.25 z-30 hidden h-fit lg:block xl:hidden'>
        <div className='bg-surface border-line flex w-16 flex-col items-center gap-3 rounded-2xl border py-4'>
          <button
            type='button'
            onClick={() => setExpanded(e => !e)}
            aria-label={expanded ? t('Collapse sidebar') : t('Expand sidebar')}
            className='text-secondary hover:bg-surface-2 hover:text-foreground flex size-8 items-center justify-center rounded-full transition-colors'
          >
            {expanded ? (
              <ChevronLeftIcon className='size-4' />
            ) : (
              <ChevronRightIcon className='size-4' />
            )}
          </button>
          <hr className='border-line w-8' />
          <Link
            href='/'
            className='text-secondary hover:bg-surface-2 hover:text-foreground flex size-9 items-center justify-center rounded-full transition-colors'
          >
            <SportIcon sport='highlights' colored className='size-5' />
          </Link>
          <Link
            href='/results'
            aria-label={t('Results')}
            title={t('Results')}
            className='text-secondary hover:bg-surface-2 hover:text-foreground flex size-9 items-center justify-center rounded-full transition-colors'
          >
            <HistoryIcon className='text-brand size-5' />
          </Link>
          {filteredSports.map(sport => (
            <SportSubmenu
              key={sport.key}
              sportKey={sport.key}
              sportName={translateSportName(t, sport.key, sport.name)}
              side='right'
              trigger={
                <button
                  type='button'
                  className='text-secondary hover:bg-surface-2 hover:text-foreground flex size-9 items-center justify-center rounded-full transition-colors'
                >
                  <SportIcon sport={sport.key} colored className='size-5' />
                </button>
              }
            />
          ))}
        </div>

        {expanded && (
          <div className='bg-surface fade-bottom border-line absolute top-0 left-full ml-2 max-h-[calc(100dvh-7rem)] w-72 overflow-y-auto rounded-2xl border p-3 pb-10 shadow-2xl'>
            <FullSidebarContent
              filteredSports={filteredSports}
              topTournamentsEventCount={topTournamentsEventCount}
              topTournaments={data}
            />
          </div>
        )}
      </div>

      {/* ---- xl and up: full sidebar ---- */}
      <aside className='scrollbar-hide! scrollbar-thumb-dark-300 fade-bottom sticky top-26.25 hidden max-h-[calc(100dvh-7rem)] w-full scrollbar-thin scrollbar-track-transparent place-self-start overflow-y-auto pb-10 xl:block'>
        <FullSidebarContent
          filteredSports={filteredSports}
          topTournamentsEventCount={topTournamentsEventCount}
          topTournaments={data}
        />
      </aside>
    </>
  )
}

export function SidebarSkeleton() {
  const t = useT()
  return (
    <>
      <div className='bg-background border-line sticky top-20 z-20 -mx-4 -mt-8 flex gap-2 overflow-hidden border-b px-4 py-2 sm:-mx-6 sm:px-6 lg:hidden'>
        {Array(6)
          .fill(6)
          .map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: identical
            <Skeleton key={i} className='h-9 w-24 shrink-0 rounded-full' />
          ))}
      </div>

      <div className='bg-surface border-line sticky top-26.25 hidden h-fit w-16 flex-col items-center gap-3 rounded-2xl border py-4 lg:flex xl:hidden'>
        {Array(6)
          .fill(6)
          .map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: identical
            <Skeleton key={i} className='size-9 rounded-full' />
          ))}
      </div>

      <aside className='scrollbar-hide! scrollbar-thumb-dark-300 sticky top-26.25 hidden max-h-[calc(100dvh-7rem)] w-full scrollbar-thin scrollbar-track-transparent place-self-start overflow-y-auto xl:block'>
        <div className='flex w-full flex-col gap-4'>
          <div className='bg-glass flex h-10 items-center justify-center gap-4 rounded-full border px-4 xl:justify-start'>
            <SearchIcon className='size-4 shrink-0' />
            <span className='text-muted-foreground hidden text-sm xl:inline'>
              {t('search games...')}
            </span>
          </div>

          <Separator className='bg-foreground/7' />
          <TopTournamentsSkeleton layout='list' />
          <Separator className='bg-foreground/7' />

          <div className='flex flex-col gap-2'>
            {Array(5)
              .fill(5)
              .map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: identical
                <div key={i} className='bg-surface overflow-hidden rounded-xl'>
                  <div className='hover:bg-foreground/4 data-[state=open]:bg-foreground/4 flex w-full items-center gap-2 px-4 py-3'>
                    <Skeleton className='size-5' />
                    <Skeleton className='h-4 w-20' />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </aside>
    </>
  )
}

// popover housing the country/tournament picker for one sport
function SportSubmenu(props: {
  sportKey: SportKey
  sportName: string
  side: 'right' | 'bottom'
  trigger: React.ReactNode
}) {
  const [queryRef, loadQuery, disposeQuery] =
    useQueryLoader<SidebarSportDetails>(SidebarSportDetailsNode)

  return (
    <Popover.Root
      onOpenChange={open => {
        if (open) loadQuery({ key: props.sportKey }, { fetchPolicy: 'store-or-network' })
        else disposeQuery()
      }}
    >
      <Popover.Trigger asChild>{props.trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side={props.side}
          align='start'
          sideOffset={8}
          collisionPadding={16}
          className='bg-surface border-line z-40 max-h-[70dvh] w-72 overflow-y-auto rounded-2xl border p-3 shadow-2xl'
        >
          <p className='text-secondary mb-2 px-1 text-xs font-semibold tracking-wider uppercase'>
            {props.sportName}
          </p>
          <Suspense fallback={<CategorySkeleton />}>
            {queryRef && <CountryList queryRef={queryRef} />}
          </Suspense>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

function FullSidebarContent(props: {
  filteredSports: Sidebar$data['sports']
  topTournamentsEventCount: number
  topTournaments: TopTournaments$key
}) {
  const t = useT()
  return (
    <div className='flex w-full flex-col gap-4'>
      <SidebarSearch />
      <Link
        href='/results'
        className='bg-surface sport-texture dark:hover:bg-foreground/4 not-dark:hover:ring-line-2 flex items-center gap-2 rounded-xl px-4 py-3 text-sm transition-colors not-dark:hover:ring-1 not-dark:hover:ring-inset'
      >
        <span className='bg-primary/10 text-brand flex size-6 items-center justify-center rounded-full'>
          <HistoryIcon className='size-3.5' />
        </span>
        <span className='mr-auto'>{t('Results')}</span>
        <ChevronRightIcon className='text-secondary size-4' />
      </Link>

      <Separator className='bg-foreground/7' />
      <SectionLabel>{t('Top tournaments')}</SectionLabel>
      <TopTournaments query={props.topTournaments} layout='list' />
      <Separator className='bg-foreground/7' />
      <SectionLabel>{t('All events')}</SectionLabel>

      <Accordion.Root
        data-slot='accordion'
        type='single'
        collapsible
        className='flex flex-col gap-2'
      >
        <div className='bg-surface sport-texture not-dark:hover:ring-line-2 overflow-hidden rounded-xl not-dark:hover:ring-1 not-dark:hover:ring-inset'>
          <Link
            href='/'
            className='group dark:hover:bg-foreground/4 data-[state=open]:bg-foreground/4 not-dark:data-[state=open]:bg-primary not-dark:data-[state=open]:text-primary-foreground flex w-full items-center gap-2 px-4 py-3 transition-colors'
            prefetch={true}
          >
            <SportIconBadge sport='highlights' size='sm' />
            <span className='mr-auto text-sm'>{t('Highlights')}</span>
            <span className='text-secondary flex items-center text-xs'>
              {props.topTournamentsEventCount}
            </span>
          </Link>
        </div>
        {props.filteredSports.map(sport => (
          <Sport key={sport.key} sport={sport} />
        ))}
      </Accordion.Root>
    </div>
  )
}

function SectionLabel(props: React.PropsWithChildren) {
  return (
    <p className='text-secondary -mb-2 px-1 text-xs font-semibold tracking-wider uppercase'>
      {props.children}
    </p>
  )
}

function Sport(props: { sport: SidebarSport$key }) {
  const data = useFragment(
    graphql`
      fragment SidebarSport on Sport {
        key
        name
        eventCount
      }
    `,
    props.sport
  )
  const t = useT()

  const [queryRef, loadQuery, disposeQuery] = useQueryLoader(graphql`
    query SidebarSportDetails($key: SportKey) {
      sport(key: $key) {
        ...SidebarCountryList
      }
    }
  `)

  useEffect(() => {
    return () => {
      disposeQuery()
    }
  }, [disposeQuery])

  return (
    <Accordion.Item
      data-slot='accordion-item'
      key={data.key}
      value={data.key}
      className='bg-surface sport-texture not-dark:hover:ring-line-2 overflow-hidden rounded-xl not-dark:hover:ring-1 not-dark:hover:ring-inset'
    >
      <Accordion.Trigger
        data-slot='accordion-trigger'
        // light: open = a solid fill in the sport's colour, like the active tab on the live page
        className='group dark:hover:bg-foreground/4 data-[state=open]:bg-foreground/4 flex w-full items-center gap-2 px-4 py-3 transition-colors not-dark:data-[state=open]:bg-(--sport-c) not-dark:data-[state=open]:text-(--sport-fg) not-dark:data-[state=open]:[&>span:first-child]:ring-[1.5px] not-dark:data-[state=open]:[&>span:first-child]:ring-(--sport-fg)'
        style={
          {
            '--sport-c': getSportTheme(data.key).primary,
            '--sport-fg': getSportTheme(data.key).fg,
          } as React.CSSProperties
        }
        onFocus={() => loadQuery({ key: data.key })}
        onMouseDown={() => loadQuery({ key: data.key })}
      >
        <SportIconBadge sport={data.key} size='sm' />
        <span className='mr-auto text-sm'>{translateSportName(t, data.key, data.name)}</span>
        <span className='text-secondary flex items-center text-xs not-dark:group-data-[state=open]:text-(--sport-fg)/80'>
          {data.eventCount}
        </span>
      </Accordion.Trigger>
      <Accordion.Content
        data-slot='accordion-content'
        className='data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden py-0.5 text-sm'
      >
        <Suspense fallback={<CategorySkeleton />}>
          {queryRef && <CountryList queryRef={queryRef} />}
        </Suspense>
      </Accordion.Content>
    </Accordion.Item>
  )
}

const HOVER_PREFETCH_DELAY_MS = 300

function CountryList(props: { queryRef: PreloadedQuery<SidebarSportDetails> }) {
  const preloaded = usePreloadedQuery<SidebarSportDetails>(SidebarSportDetailsNode, props.queryRef)
  const data = useFragment(
    graphql`
      fragment SidebarCountryList on Sport {
        categories {
          key
          eventCount
          countryCode
          ...SidebarCountryItem
        }
      }
    `,
    preloaded.sport as SidebarCountryList$key
  )

  const locale = useLocale()
  const t = useT()

  return (
    <Accordion.Root type='multiple' className='space-y-0.5'>
      {data.categories
        .filter(c => c.eventCount > 0)
        .sort((a, b) =>
          getCountryName(a.countryCode, locale, t).localeCompare(
            getCountryName(b.countryCode, locale, t),
            locale
          )
        )
        .map((country, i) => (
          <div
            key={country.key}
            className='animate-fade-in'
            style={{
              animationDelay: `${Math.min(i, 8) * 40}ms`,
              animationFillMode: 'backwards',
            }}
          >
            <CountryItem country={country} />
          </div>
        ))}
    </Accordion.Root>
  )
}

function CountryItem(props: { country: SidebarCountryItem$key }) {
  const data = useFragment(
    graphql`
      fragment SidebarCountryItem on Category {
        id
        key
        countryCode
        name
        ...SidebarTournaments
      }
    `,
    props.country as SidebarCountryItem$key
  )

  const environment = useRelayEnvironment()
  const hasPrefetched = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const prefetch = () => {
    if (hasPrefetched.current) return
    hasPrefetched.current = true
    fetchQuery<SidebarTournamentsLoad>(
      environment,
      SidebarTournamentsLoadNode,
      { id: data.id, open: true },
      { fetchPolicy: 'store-or-network' }
    ).subscribe({ error: () => (hasPrefetched.current = false) })
  }

  const locale = useLocale()
  const t = useT()

  return (
    <Accordion.Item value={data.key}>
      <Accordion.Trigger
        className='hover:bg-foreground/3 dark:data-[state=open]:bg-foreground/3 flex w-full items-center gap-2.5 px-4 py-2 text-sm transition-all data-[state=open]:pt-4 not-dark:data-[state=open]:shadow-[inset_3px_0_0_var(--primary)] not-dark:data-[state=open]:[&>span]:font-semibold'
        onMouseEnter={() => (timer.current = setTimeout(prefetch, HOVER_PREFETCH_DELAY_MS))}
        onMouseLeave={() => clearTimeout(timer.current)}
        onMouseDown={prefetch}
        onFocus={prefetch}
      >
        <ReactCountryFlag
          svg
          countryCode={data.countryCode ?? 'UN'}
          className='hover:ring-line-3 w-5 rounded-[3px] ring-1 ring-transparent transition-all'
          style={{ width: undefined, height: undefined }}
        />{' '}
        <span className='mr-auto text-[0.8rem] font-normal'>
          {getCountryName(data.countryCode, locale, t)}
        </span>
      </Accordion.Trigger>
      <Accordion.Content
        data-slot='accordion-content'
        className='data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down dark:bg-foreground/3 overflow-hidden px-4 pt-2 pb-3 text-sm not-dark:shadow-[inset_3px_0_0_var(--primary)]'
      >
        <Suspense fallback={<TournamentListSkeleton />}>
          <Tournaments category={data} />
        </Suspense>
      </Accordion.Content>
    </Accordion.Item>
  )
}

function Tournaments(props: { category: SidebarTournaments$key }) {
  const [data, refetch] = useRefetchableFragment(
    graphql`
      fragment SidebarTournaments on Category
      @argumentDefinitions(open: { type: "Boolean", defaultValue: false })
      @refetchable(queryName: "SidebarTournamentsLoad") {
        tournaments @include(if: $open) {
          sport {
            key
          }
          key
          name
          eventCount
        }
      }
    `,
    props.category
  )

  useEffect(() => {
    refetch({ open: true }, { fetchPolicy: 'store-or-network' })
  }, [refetch])

  const { toggle, selected } = useSelectedTournaments()
  if (!data?.tournaments) return null

  const validTourns = data.tournaments.filter(t => t.eventCount > 0)
  const ROW_HEIGHT = 42 // matches the Field row height incl. gap
  const totalHeight = (validTourns.length ?? 0) * ROW_HEIGHT

  return (
    <div className='relative pl-6'>
      <svg
        className='pointer-events-none absolute top-0 left-0'
        width={20}
        height={totalHeight}
        viewBox={`0 0 20 ${totalHeight}`}
      >
        {/* spine, stops at the last tick, not the container's full height */}
        <line
          x1={6}
          y1={0}
          x2={6}
          y2={(validTourns.length - 0.5) * ROW_HEIGHT}
          stroke='currentColor'
          strokeWidth={1}
          className='text-secondary/20'
        />
        {validTourns.map((t, i) => (
          <line
            key={t.key}
            x1={6}
            y1={(i + 0.5) * ROW_HEIGHT}
            x2={20}
            y2={(i + 0.5) * ROW_HEIGHT}
            stroke='currentColor'
            strokeWidth={1}
            className='text-secondary/20'
          />
        ))}
      </svg>

      <FieldGroup className='gap-0 py-0.5'>
        {validTourns.map((t, i) => (
          <Field
            key={t.key}
            orientation='horizontal'
            style={{
              height: ROW_HEIGHT,
              animationDelay: `${Math.min(i, 8) * 40}ms`,
              animationFillMode: 'backwards',
            }}
            className='animate-fade-in items-center'
          >
            <Checkbox
              id={t.key}
              name={t.key}
              className='peer border-secondary ml-2'
              checked={selected.includes(`${t.sport.key}:${t.key}`)}
              onCheckedChange={() => toggle(`${t.sport.key}:${t.key}`)}
            />
            <Label
              htmlFor={t.key}
              className='text-secondary peer-data-[state=checked]:text-foreground flex grow cursor-pointer justify-between gap-4 text-xs font-normal'
            >
              {/* eslint-disable-next-line local-i18n/no-untranslated-api-string -- proper noun */}
              <span className='line-clamp-2 leading-tight'>{t.name}</span>
              <span className='bg-surface-2 rounded-lg px-2 py-1 font-mono text-[0.67rem]'>
                {t.eventCount}
              </span>
            </Label>
          </Field>
        ))}
      </FieldGroup>
    </div>
  )
}

function CategorySkeleton() {
  return (
    <div className='space-y-0.5'>
      {Array(6)
        .fill(6)
        .map((_, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: identical elements
            key={i}
            className='hover:bg-foreground/3 data-[state=open]:bg-foreground/3 flex w-full items-center gap-2 px-4 py-2'
          >
            <Skeleton className='h-4 w-5 rounded-[3px]' /> <Skeleton className='h-4 w-25' />
          </div>
        ))}
    </div>
  )
}

function TournamentListSkeleton() {
  const ROW_HEIGHT = 42 // matches the Field row height incl. gap
  const totalHeight = 2 * ROW_HEIGHT
  const els = Array(2).fill(2)

  return (
    <div className='relative pl-6'>
      <svg
        className='pointer-events-none absolute top-0 left-0'
        width={20}
        height={totalHeight}
        viewBox={`0 0 20 ${totalHeight}`}
      >
        {/* spine, stops at the last tick, not the container's full height */}
        <line
          x1={6}
          y1={0}
          x2={6}
          y2={(6 - 0.5) * ROW_HEIGHT}
          stroke='currentColor'
          strokeWidth={1}
          className='text-secondary/20'
        />
        {els.map((_, i) => (
          <line
            // biome-ignore lint/suspicious/noArrayIndexKey: ...
            key={i}
            x1={6}
            y1={(i + 0.5) * ROW_HEIGHT}
            x2={20}
            y2={(i + 0.5) * ROW_HEIGHT}
            stroke='currentColor'
            strokeWidth={1}
            className='text-secondary/20'
          />
        ))}
      </svg>

      <FieldGroup className='gap-0 py-0.5'>
        {els.map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: ...
          <div key={i} style={{ height: ROW_HEIGHT }} className='flex items-center gap-3'>
            <Skeleton className='ml-2 size-4 rounded-xs' />
            <Skeleton className='h-4 w-30' />
          </div>
        ))}
      </FieldGroup>
    </div>
  )
}
