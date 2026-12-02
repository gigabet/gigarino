'use client'

import { getSportTheme } from '@/lib/sport-theme'

/** Fixed-size slot, so nothing shifts when the serve changes sides.
 * `margin` (phones only): a bare dot hanging in the margin left of the (relative) parent, taking
 * no width; from sm up it hides and the score block's serve column is used instead. */
export function ServeDot(props: { active: boolean; sport: string; margin?: boolean }) {
  const color = getSportTheme(props.sport).primary

  if (props.margin) {
    if (!props.active) return null
    return (
      <span
        role='img'
        className='dark:glow-xs absolute top-1/2 -left-2 size-1 -translate-y-1/2 rounded-full bg-(--glow-c) sm:hidden'
        style={{ '--glow-c': color } as React.CSSProperties}
      />
    )
  }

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
