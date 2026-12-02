'use client'

import { GlobeIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

const LOCALES = [
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'tr', label: 'Türkçe' },
]

/** `field`: a regular form select (account preferences) instead of the footer's inline text. */
export function LocaleSwitcher({ current, field }: { current: string; field?: boolean }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleChange(locale: string) {
    // biome-ignore lint/suspicious/noDocumentCookie: is only way to set client side cookie
    document.cookie = `locale=${locale}; path=/; max-age=${60 * 60 * 24 * 365}`
    startTransition(() => router.refresh())
  }

  const currentLabel = LOCALES.find(l => l.code === current)?.label ?? current

  return (
    <Select value={current} onValueChange={handleChange} disabled={isPending}>
      <SelectTrigger
        size='sm'
        className={cn(
          field
            ? 'w-full max-w-60'
            : 'hover:text-brand data-[state=open]:text-brand text-subtle h-auto gap-1.5 border-none bg-transparent p-0 text-xs shadow-none transition-colors dark:bg-transparent dark:hover:bg-transparent'
        )}
      >
        <GlobeIcon className='size-3.5' />
        <SelectValue>{currentLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent
        side={field ? 'bottom' : 'top'}
        align={field ? 'start' : 'end'}
        position='popper'
        sideOffset={8}
        className='bg-surface border-line-2 min-w-32 text-xs'
      >
        {LOCALES.map(l => (
          <SelectItem key={l.code} value={l.code} className='text-xs'>
            {l.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
