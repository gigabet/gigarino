'use client'
import Image from 'next/image'
import { useState } from 'react'
import { cn, initials, stringToHue } from '@/lib/utils'

export function TeamBadge(props: {
  name: string
  imageUrl?: string | null
  className?: string
  hue?: number
  /** phones only: small rounded rectangle (flag proportions) instead of a circle, no glow */
  rect?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const hue = props?.hue ?? stringToHue(initials(props.name))

  if (props.imageUrl && !failed)
    return (
      <Image
        src={props.imageUrl}
        alt=''
        width={80}
        height={80}
        onError={() => setFailed(true)}
        className={cn('size-6 min-w-6 shrink-0 object-contain', props.className)}
      />
    )

  return (
    <div
      className={cn(
        // white in both themes: the gradient is dark whatever the page
        'flex size-6 min-w-6 shrink-0 items-center justify-center rounded-full text-[0.55rem] font-bold text-white shadow-[0_0_8px_var(--glow)]',
        props.rect &&
          'max-sm:h-3.5 max-sm:w-5 max-sm:min-w-5 max-sm:rounded-[3px] max-sm:text-[0.5rem] max-sm:leading-none max-sm:shadow-none',
        props.className
      )}
      style={
        {
          background: `linear-gradient(135deg, hsl(${hue} 70% 42%), hsl(${(hue + 40) % 360} 70% 30%))`,
          '--glow': `hsla(${hue}, 70%, 55%, 0.35)`,
        } as React.CSSProperties
      }
    >
      {initials(props.name)}
    </div>
  )
}
