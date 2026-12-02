'use client'

import { getSportTheme } from '@/lib/sport-theme'

/** Fixed-size slot, so nothing shifts when the serve changes sides. */
export function ServeDot(props: { active: boolean; sport: string }) {
  const color = getSportTheme(props.sport).primary

  return (
    <span
      role={props.active ? 'img' : undefined}
      aria-hidden={props.active ? undefined : true}
      className='flex size-2 shrink-0 items-center justify-center'
    >
      {props.active && (
        // plain dot in the sport colour; the halo is dark-only
        <span
          className='dark:glow-xs size-1.5 rounded-full bg-(--glow-c)'
          style={{ '--glow-c': color } as React.CSSProperties}
        />
      )}
    </span>
  )
}
