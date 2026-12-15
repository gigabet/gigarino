import {
  GiBasketballBall,
  GiConsoleController,
  GiHockey,
  GiPingPongBat,
  GiSoccerBall,
  GiTennisBall,
  GiTrophyCup,
  GiVolleyballBall,
} from 'react-icons/gi'
import type { IconBaseProps } from 'react-icons/lib'
import { MdSportsHandball } from 'react-icons/md'
import { getSportTheme } from '@/lib/sport-theme'
import { cn } from '@/lib/utils'
import type { Sport } from '@/types'

/**
 * The glyph is only the panels: the seams between them are empty. Tinted dark that reads as an
 * inverted ball (dark panels, light seams), so it is drawn white over a black disc the size of the
 * ball, which shows through the seams as the black patches. Fixed colours on purpose: a ball
 * is white and black in both themes, and ignores `colored` and the inherited text colour.
 */
function SoccerBall({ className, style, ...props }: IconBaseProps) {
  return (
    // block-level like the other icons (preflight makes svg `display: block`); inline-flex sat on
    // the text baseline and added a line box below it
    <span className={cn('relative flex shrink-0', className)} style={style}>
      {/* the glyph's painted area is ~87% of its 512 box (x 6.0-93.1%, y 6.6-94.0%) */}
      <span aria-hidden className='absolute inset-[6.3%] rounded-full bg-black' />
      <GiSoccerBall {...props} className='relative size-full text-white' />
    </span>
  )
}

export function SportIcon({
  sport,
  colored,
  style,
  ...props
}: { sport: Sport | string; colored?: boolean } & IconBaseProps) {
  const mergedStyle = colored ? { color: getSportTheme(sport as string).primary, ...style } : style
  const finalProps = { ...props, style: mergedStyle }

  switch (sport) {
    case 'highlights':
      return <GiTrophyCup {...finalProps} />
    case 'football':
      return <SoccerBall {...props} style={style} />
    case 'basketball':
      return <GiBasketballBall {...finalProps} />
    case 'tennis':
      return <GiTennisBall {...finalProps} />
    case 'volleyball':
      return <GiVolleyballBall {...finalProps} />
    case 'handball':
      return <MdSportsHandball {...finalProps} />
    case 'table-tennis':
      return <GiPingPongBat {...finalProps} />
    case 'ice-hockey':
      return <GiHockey {...finalProps} />
    case 'esoccer':
    case 'etennis':
    case 'ebasketball':
    case 'e-ice-hockey':
    case 'esports':
      return <GiConsoleController {...finalProps} />
    default:
      return null
  }
}

/** Circular badge wrapping a SportIcon — a stronger visual anchor than a bare glyph, used in the
 * sidebar and tournament headers. Dark: a soft halo (wash + glow ring) around the coloured glyph.
 * Light: a halo on white is a smudge, so it's a solid disc in the sport colour, glyph in its fg. */
export function SportIconBadge(props: { sport: Sport | string; size?: 'sm' | 'md' }) {
  const theme = getSportTheme(props.sport as string)

  return (
    <span
      className={cn(
        'relative flex shrink-0 items-center justify-center rounded-full not-dark:bg-(--sport-c)',
        'dark:border dark:border-(--sport-glow) dark:bg-[radial-gradient(circle_at_30%_30%,var(--sport-soft),transparent_70%)]',
        props.size === 'sm' ? 'size-7' : 'size-9'
      )}
      style={
        {
          '--sport-c': theme.primary,
          '--sport-glow': theme.glow,
          '--sport-soft': theme.soft,
          '--sport-fg': theme.fg,
        } as React.CSSProperties
      }
    >
      <SportIcon
        sport={props.sport}
        className={cn(
          'text-(--sport-fg) dark:text-(--sport-c)',
          props.size === 'sm' ? 'size-3.5' : 'size-4.5'
        )}
      />
    </span>
  )
}
