'use client'

import { useEffect } from 'react'
import { fetchQuery, graphql, useRefetchableFragment, useRelayEnvironment } from 'react-relay'
import { SportIcon } from '@/components/sport-icon'
import { useScrollFade } from '@/context/hooks'
import { useT } from '@/context/providers'
import { translateSportName } from '@/lib/api-names'
import { getSportTheme, type SportTheme } from '@/lib/sport-theme'
import { cn } from '@/lib/utils'
import type { LiveSportTabs$key, SportKey } from '@/relay/__generated__/LiveSportTabs.graphql'
import LiveSportTabsRefetchNode from '@/relay/__generated__/LiveSportTabsRefetch.graphql'

export default function LiveSportTabs(props: {
  query: LiveSportTabs$key
  active: SportKey | null
  onChangeAction: (sportKey: SportKey | null) => void
}) {
  const t = useT()
  const [data] = useRefetchableFragment(
    graphql`
      fragment LiveSportTabs on Query @refetchable(queryName: "LiveSportTabsRefetch") {
        allLive: liveEvents {
          totalCount
        }
        sports {
          key
          name
          liveEventCount
        }
      }
    `,
    props.query
  )

  const total = data.allLive.totalCount
  const fade = useScrollFade()

  const env = useRelayEnvironment()
  useEffect(() => {
    const timer = window.setInterval(
      () =>
        fetchQuery(env, LiveSportTabsRefetchNode, {}, { fetchPolicy: 'network-only' }).subscribe({
          error: (err: Error) => console.error('[live-sport-tabs] poll failed', err),
        }),
      30_000
    )
    return () => clearInterval(timer)
  }, [env])

  return (
    <div
      ref={fade.ref}
      style={fade.style}
      className='flex scrollbar-none items-stretch gap-2 overflow-x-auto py-1 lg:items-center lg:py-0'
    >
      <Tab
        active={props.active === null}
        theme={getSportTheme('highlights')}
        onClick={() => props.onChangeAction(null)}
        icon={<TabIcon sport='highlights' active={props.active === null} />}
        label={t('All')}
        count={total}
      />
      {data.sports
        .filter(s => s.liveEventCount > 0)
        .map(sport => {
          const isActive = props.active === sport.key
          return (
            <Tab
              key={sport.key}
              active={isActive}
              theme={getSportTheme(sport.key)}
              onClick={() => props.onChangeAction(sport.key)}
              icon={<TabIcon sport={sport.key} active={isActive} />}
              label={translateSportName(t, sport.key, sport.name)}
              count={sport.liveEventCount}
            />
          )
        })}
    </div>
  )
}

/** Active: the sport's fg on its solid fill (light), the sport colour (dark). Else the sport colour. */
function TabIcon(props: { sport: string; active: boolean }) {
  return (
    <SportIcon
      sport={props.sport}
      colored={!props.active}
      className={cn('size-5 lg:size-4', props.active && 'text-(--sport-fg) dark:text-(--sport-c)')}
    />
  )
}

function Tab(props: {
  active: boolean
  theme: SportTheme // active: solid fill + its fg (light), border + inner glow (dark)
  onClick: () => void
  icon: React.ReactNode
  label: string
  count: number
}) {
  return (
    <button
      type='button'
      onClick={props.onClick}
      style={
        { '--sport-c': props.theme.primary, '--sport-fg': props.theme.fg } as React.CSSProperties
      }
      className={cn(
        'sport-texture bg-control border-control-border relative shrink-0 border text-xs whitespace-nowrap transition-colors',
        // <lg: vertical squircle (on supported browsers)
        'flex min-w-20 flex-col items-center justify-center gap-1.5 rounded-2xl px-3 pt-4 pb-2.5 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[1.375rem] lg:[corner-shape:round]',
        // lg+: original horizontal pill
        'lg:min-w-0 lg:flex-row lg:gap-2 lg:rounded-2xl lg:px-3.5 lg:py-2',
        props.active
          ? 'text-foreground not-dark:border-transparent not-dark:bg-(--sport-c) not-dark:text-(--sport-fg) dark:border-(--sport-c) dark:shadow-[inset_0_0_10px_-2px_var(--sport-c)]'
          : 'lg:hover:bg-surface-2 hover:bg-surface-3 text-foreground/60 hover:text-foreground max-lg:text-foreground/75'
      )}
    >
      <span className='[&>svg]:size-5 lg:[&>svg]:size-4'>{props.icon}</span>
      <span className='max-w-20 truncate'>{props.label}</span>
      {/* plain-radius browsers (iOS Safari) get an inset position so the count stays inside the curve */}
      <span
        className={cn(
          'text-secondary absolute top-1.5 right-2.5 text-[0.65rem] lg:static lg:text-xs',
          props.active && 'not-dark:text-(--sport-fg)/80',
          'supports-[corner-shape:squircle]:top-1 supports-[corner-shape:squircle]:right-2'
        )}
      >
        {props.count}
      </span>
    </button>
  )
}
