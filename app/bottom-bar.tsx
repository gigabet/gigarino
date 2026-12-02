'use client'

import { cx } from 'class-variance-authority'
import { useAtomValue, useSetAtom } from 'jotai'
import type { LucideProps } from 'lucide-react'
import { TicketIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { betslipOpenAtom, betslipTabAtom } from '@/context/betslip'
import { useT } from '@/context/providers'
import { unseenResettlementsAtom } from '@/context/tickets'

type Icon = React.ForwardRefExoticComponent<
  Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>
>

export default function BottomBar(props: {
  links: { label: string; href: string; icon: Icon }[]
}) {
  const pathname = usePathname()
  const t = useT()

  return (
    <div className='glass-strong fixed bottom-0 left-0 z-50 h-20 w-full lg:hidden [body[data-scroll-locked]_&]:pr-(--removed-body-scroll-bar-size,0px)'>
      <nav className='mx-auto flex h-full w-full max-w-480 px-1'>
        {props.links.map(link => {
          // same rule as the navbar: /live/* (e.g. a live event) keeps In Play active
          const active =
            pathname === link.href ||
            (link.href.startsWith('/live') && pathname.startsWith('/live'))
          return (
            <Link key={link.label} href={link.href} className={itemClass(active)}>
              <ItemContent icon={link.icon} label={t(link.label)} active={active} />
            </Link>
          )
        })}
        <MyTicketsButton />
      </nav>
    </div>
  )
}

// every item: icon row aligned across the bar, label below wraps to a 2nd line rather than truncating
const itemClass = (active: boolean) =>
  cx(
    'group flex min-w-0 flex-1 flex-col items-center gap-1.5 px-0.5 pt-3.5 transition-colors duration-300',
    active ? 'text-brand dark:text-glow-md' : 'text-secondary hover:text-foreground'
  )

function ItemContent(props: { icon: Icon; label: string; active: boolean; dot?: boolean }) {
  return (
    <>
      <span
        className={cx(
          'relative flex h-6 w-12 items-center justify-center rounded-full transition-colors duration-300',
          // light: --brand is ink, so the active tab needs a lime fill to stand out
          props.active && 'not-dark:bg-primary not-dark:text-primary-foreground'
        )}
      >
        <props.icon className='relative z-1 size-4' />
        {props.dot && (
          <span className='bg-destructive absolute top-0.5 right-3 z-1 size-2 rounded-full' />
        )}
        {/* dark: soft glow behind the icon */}
        <span
          className={cx(
            'absolute top-1/2 left-1/2 size-8 -translate-1/2 rounded-full blur-lg transition-all duration-300 not-dark:hidden',
            props.active
              ? 'bg-primary/40'
              : 'bg-foreground/30 opacity-0 group-hover:opacity-100'
          )}
        />
      </span>
      <span
        className={cx(
          'w-full text-center text-[0.6875rem] leading-tight text-balance',
          props.active && 'font-semibold'
        )}
      >
        {props.label}
      </span>
    </>
  )
}

function MyTicketsButton() {
  const t = useT()
  const setOpen = useSetAtom(betslipOpenAtom)
  const setTab = useSetAtom(betslipTabAtom)
  const unseen = useAtomValue(unseenResettlementsAtom)
  const open = useAtomValue(betslipOpenAtom)
  const tab = useAtomValue(betslipTabAtom)
  const active = open && tab === 'tickets'

  return (
    <button
      type='button'
      onClick={() => {
        setTab('tickets')
        setOpen(true)
      }}
      className={itemClass(active)}
    >
      <ItemContent icon={TicketIcon} label={t('My Tickets')} active={active} dot={unseen > 0} />
    </button>
  )
}
