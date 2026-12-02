'use client'

import { cx } from 'class-variance-authority'
import { atom, useAtom, useAtomValue } from 'jotai'
import { last } from 'lodash'
import {
  ChevronDownIcon,
  CoinsIcon,
  CreditCardIcon,
  GiftIcon,
  LogOutIcon,
  RadioIcon,
  TicketIcon,
  TvMinimalPlayIcon,
  UserIcon,
  VolleyballIcon,
  WalletIcon,
} from 'lucide-react'
import { motion } from 'motion/react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import BottomBar from '@/app/bottom-bar'
import Search from '@/app/search'
import ThemeToggle from '@/app/theme-toggle'
import { CountBadge } from '@/components/count-badge'
import LoginDialog from '@/components/login-dialog'
import Logo from '@/components/logo'
import * as DropdownMenu from '@/components/ui/dropdown-menu'
import { useBalanceUpdates } from '@/context/hooks'
import { useT, useUser } from '@/context/providers'
import { unseenResettlementsAtom } from '@/context/tickets'
import { tKey } from '@/i18n/tKey'
import { logout } from '@/lib/auth'
import { formatBalance } from '@/lib/utils'
import type { Wallet } from '@/types'

const navLinks = [
  { label: tKey('Sports'), href: '/', icon: VolleyballIcon },
  { label: tKey('In Play'), href: '/live', icon: TvMinimalPlayIcon },
  { label: tKey('Casino'), href: '/casino', icon: CoinsIcon },
  { label: tKey('Live Casino'), href: '/casino/live-casino', icon: RadioIcon },
]
const navbarMobileMenuState = atom(false)
export const NAVBAR_HEIGHT = 'h-20'

export default function Navbar(props: { token: string | undefined }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, wallet, clearUser } = useUser()
  const unseen = useAtomValue(unseenResettlementsAtom)

  const handleLogout = async () => {
    await logout()
    clearUser()
    router.refresh()
  }

  const t = useT()

  return (
    <>
      <header className='bg-background/90 not-dark:panel not-dark:panel-ink border-line sticky top-0 right-0 left-0 z-50 border-b backdrop-blur-xl transition-all duration-500'>
        <div className='mx-auto max-w-480 px-4 sm:px-6 lg:px-8'>
          {/* Top Bar */}
          <div className={cx(NAVBAR_HEIGHT, 'flex items-center justify-between py-3')}>
            {/* Left Section */}
            <div className='flex shrink-0 items-center gap-4'>
              <Link href='/' className='group'>
                <Logo />
              </Link>
            </div>

            {/* Middle Section */}
            <div className='hidden sm:flex'>
              {/* Navigation Links - Desktop */}
              <div className='mx-auto hidden h-16 items-center lg:flex'>
                <nav className='flex w-full grow items-center gap-1 overflow-x-auto px-4'>
                  {navLinks.map(link => (
                    <Link
                      key={link.label}
                      href={link.href}
                      className={cx(
                        'group/nav relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-300',
                        pathname === link.href ||
                          (pathname.startsWith('/live') && link.href.startsWith('/live'))
                          ? 'text-brand'
                          : 'text-secondary hover:text-foreground'
                      )}
                    >
                      <span>{t(link.label)}</span>
                      <span
                        className={cx(
                          'bg-brand absolute bottom-0 left-1/2 h-0.5 w-0 -translate-x-1/2 transition-all duration-300',
                          pathname === link.href ||
                            (pathname.startsWith('/live') && link.href.startsWith('/live'))
                            ? 'w-3/4'
                            : 'group-hover/nav:w-3/4'
                        )}
                      />
                    </Link>
                  ))}
                </nav>
              </div>
            </div>

            {/* Right Actions */}
            <div className='flex min-w-0 items-center gap-1 sm:gap-3'>
              <Search />
              <ThemeToggle />

              {!!user && !!wallet && (
                <>
                  {/** biome-ignore lint/style/noNonNullAssertion: can't be null if wallet is non-null */}
                  <BalanceDisplay token={props.token!} wallet={wallet} />
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                      <button
                        type='button'
                        className='hover:bg-foreground/5 -mr-2 flex items-center gap-2 rounded-full p-1.5 transition-colors'
                      >
                        <div className='from-primary to-primary/70 relative flex size-6 items-center justify-center rounded-full bg-linear-to-br sm:size-8'>
                          <UserIcon className='text-primary-foreground size-3 sm:size-4' />
                          <CountBadge count={unseen} className='absolute -top-1.5 -right-1.5' />
                        </div>
                        <span className='text-foreground hidden text-sm font-medium md:block'>
                          {user.displayName}
                        </span>
                        <ChevronDownIcon className='text-secondary hidden size-4 sm:block' />
                      </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Content align='end' className='w-56'>
                      <div className='border-line-2 border-b px-3 py-2'>
                        <p className='text-foreground text-sm font-medium'>{user.username}</p>
                        <p className='text-secondary text-xs'>{user.email}</p>
                      </div>
                      <DropdownMenu.Item
                        onClick={() => router.push('/user/account')}
                        className='text-secondary focus:bg-foreground/5 focus:text-foreground cursor-pointer'
                      >
                        <UserIcon className='mr-2 size-4' />
                        {t('Account')}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        onClick={() => router.push('/user/wallet')}
                        className='text-secondary focus:bg-foreground/5 focus:text-foreground cursor-pointer'
                      >
                        <WalletIcon className='mr-2 size-4' />
                        {t('Wallet')}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        onClick={() => router.push('/user/transactions')}
                        className='text-secondary focus:bg-foreground/5 focus:text-foreground cursor-pointer'
                      >
                        <CreditCardIcon className='mr-2 size-4' />
                        {t('Transactions')}
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        onClick={() => router.push('/user/tickets')}
                        className='text-secondary focus:bg-foreground/5 focus:text-foreground cursor-pointer'
                      >
                        <TicketIcon className='mr-2 size-4' />
                        {t('My Tickets')}
                        <CountBadge count={unseen} className='ml-auto' />
                      </DropdownMenu.Item>
                      <DropdownMenu.Item
                        onClick={() => router.push('/user/bonuses')}
                        className='text-secondary focus:bg-foreground/5 focus:text-foreground cursor-pointer'
                      >
                        <GiftIcon className='mr-2 size-4' />
                        {t('Bonuses')}
                      </DropdownMenu.Item>
                      <DropdownMenu.Separator className='bg-foreground/10' />
                      <DropdownMenu.Item
                        className='group/logout text-danger focus:bg-danger/10 focus:text-danger cursor-pointer'
                        onClick={handleLogout}
                      >
                        <LogOutIcon className='group-focus/logout:text-danger mr-2 size-4' />
                        {t('Logout')}
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Root>
                </>
              )}

              {/* Auth Buttons */}
              {!user && (
                <>
                  <Link
                    href='/register'
                    className='border-line-3 text-foreground hover:bg-foreground/5 hidden cursor-default rounded-full border px-4 py-2 text-sm font-medium uppercase transition-all sm:block'
                  >
                    {t('Register')}
                  </Link>
                  <Link
                    href='/login'
                    className='bg-primary hover:shadow-glow text-primary-foreground flex cursor-default items-center gap-2 rounded-full px-4 py-2 text-sm font-medium uppercase transition-all'
                  >
                    <span className='tracking-wide'>{t('Log in')}</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <MobileMenu />
      <BottomBar links={navLinks} />
      <LoginDialog />
    </>
  )
}

function BalanceDisplay(props: { token: string; wallet: Wallet }) {
  const { data } = useBalanceUpdates(String(props.token))
  const balance = last(data)?.data.balance ?? props.wallet.balance

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className='border-brand/30 bg-primary/10 flex shrink-0 items-center gap-2 rounded-full border px-2 py-1 sm:px-3 sm:py-1.5'
    >
      <span className='text-brand text-xs font-semibold sm:text-sm'>
        {formatBalance(Number(balance))}
      </span>
    </motion.div>
  )
}

function MobileMenu() {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useAtom(navbarMobileMenuState)

  return (
    <div
      className={`fixed inset-0 z-40 transition-all duration-300 lg:hidden ${
        isMobileMenuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/** biome-ignore lint/a11y/noStaticElementInteractions: is background overlay */}
      {/** biome-ignore lint/a11y/useKeyWithClickEvents: no need */}
      <div
        className='bg-background/95 absolute inset-0 backdrop-blur-xl'
        onClick={() => setIsMobileMenuOpen(false)}
      />
      <div
        className={`absolute top-20 right-0 left-0 p-4 transition-transform duration-300 ${
          isMobileMenuOpen ? 'translate-y-0' : '-translate-y-4'
        }`}
      >
        {/* Mobile Main Nav */}
        <div className='mb-6 space-y-2'>
          {navLinks.map(link => (
            <Link
              href={link.href}
              key={link.label}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all ${
                pathname === link.href
                  ? 'bg-primary/10 text-brand border-brand/30 border'
                  : 'text-secondary hover:bg-foreground/5 hover:text-foreground'
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <link.icon className='size-5' />
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
