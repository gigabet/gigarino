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
    <span className={cn('relative inline-flex shrink-0', className)} style={style}>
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

/** Circular gradient badge wrapping a colored SportIcon — a stronger visual
 * anchor than a bare glyph, used in the sidebar and tournament headers. */
export function SportIconBadge(props: { sport: Sport | string; size?: 'sm' | 'md' }) {
  const theme = getSportTheme(props.sport as string)
  const size = props.size === 'sm' ? 'size-7' : 'size-9'

  return (
    <span
      className={`relative flex ${size} shrink-0 items-center justify-center rounded-full`}
      style={{
        background: `radial-gradient(circle at 30% 30%, ${theme.soft}, transparent 70%)`,
        border: `1px solid ${theme.glow}`,
      }}
    >
      <SportIcon
        sport={props.sport}
        colored
        className={props.size === 'sm' ? 'size-3.5' : 'size-4.5'}
      />
    </span>
  )
}
