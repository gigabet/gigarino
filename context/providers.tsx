'use client'
import { environmentManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
// import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { cx } from 'class-variance-authority'
import { atom, useAtomValue } from 'jotai'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { graphql, requestSubscription, useRelayEnvironment } from 'react-relay'
import { BarLoader } from 'react-spinners'
import {
  createOperationDescriptor,
  getRequest,
  type IEnvironment,
  type OperationDescriptor,
} from 'relay-runtime'
import { Toaster } from '@/components/ui/sonner'
import { betslipInputAtom, useActiveBoost } from '@/context/betslip'
import type {
  BetslipSubscription,
  BetslipSubscription$data,
} from '@/relay/__generated__/BetslipSubscription.graphql'
import { RelayProvider } from '@/relay/relay-provider'
import type { User, Wallet } from '@/types'

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
      },
    },
  })
}

let browserQueryClient: QueryClient | undefined

function getQueryClient() {
  if (environmentManager.isServer()) {
    return makeQueryClient()
  } else {
    if (!browserQueryClient) browserQueryClient = makeQueryClient()
    return browserQueryClient
  }
}

export default function Providers({
  children,
  ...props
}: { children: React.ReactNode } & UserContext) {
  const queryClient = getQueryClient()

  return (
    <RelayProvider>
      <QueryClientProvider client={queryClient}>
        <BetslipQuoteProvider>
          <LoadingOverlay />
          <UserProvider {...props}>{children}</UserProvider>
          <Toaster position='top-center' />
          {/* <ReactQueryDevtools initialIsOpen={false} /> */}
        </BetslipQuoteProvider>
      </QueryClientProvider>
    </RelayProvider>
  )
}

type UserContext = { user: User | null; wallet: Wallet | null }
type UserContextValue = UserContext & { clearUser: () => void }

const UserContext = createContext<UserContextValue>({
  user: null,
  wallet: null,
  clearUser: () => {},
})

export function useUser() {
  return useContext(UserContext)
}

function UserProvider({ children, ...incoming }: { children: React.ReactNode } & UserContext) {
  const [state, setState] = useState<UserContext>(incoming)
  const incomingId = incoming.user?.id
  const [syncedId, setSyncedId] = useState(incomingId)

  // re-sync only when the server hands us a different user (login/logout),
  // not on unrelated re-renders or after a local clearUser()
  if (syncedId !== incomingId) {
    setSyncedId(incomingId)
    setState(incoming)
  }

  const clearUser = useCallback(() => {
    setState(prev =>
      prev.user === null && prev.wallet === null ? prev : { user: null, wallet: null }
    )
  }, [])

  return <UserContext.Provider value={{ ...state, clearUser }}>{children}</UserContext.Provider>
}

export const isLoadingOverlayState = atom(false)
function LoadingOverlay() {
  const isLoading = useAtomValue(isLoadingOverlayState)

  return (
    <div
      className={cx(
        isLoading ? 'flex' : 'hidden',
        'bg-background/40 text-foreground fixed top-0 left-0 isolate z-100 h-dvh w-dvw items-center justify-center overflow-hidden backdrop-blur-xs'
      )}
    >
      <BarLoader color='var(--foreground)' />
    </div>
  )
}

type Locale = 'en' | 'de' | 'tr'
type FlatDict = Record<string, string> // key -> translated string, for one locale

const LocaleContext = createContext<{ locale: Locale; dict: FlatDict } | null>(null)

export function LocaleProvider({
  locale,
  dict,
  children,
}: {
  locale: Locale
  dict: FlatDict
  children: React.ReactNode
}) {
  const value = useMemo(() => ({ locale, dict }), [locale, dict])
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

function substitute(str: string, params?: Record<string, string | number>): string {
  if (!params) return str
  return str.replace(/\{(\w+)\}/g, (match, name) =>
    params[name] !== undefined ? String(params[name]) : match
  )
}

export function useT() {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useT() must be used within a LocaleProvider')
  const { locale, dict } = ctx

  return function t(key: string, params?: Record<string, string | number>): string {
    if (locale === 'en') return substitute(key, params)
    return substitute(dict[key] || key, params)
  }
}

export function useLocale(): Locale {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useLocale() must be used within a LocaleProvider')
  return ctx.locale
}

export function useCurrency() {
  const { wallet } = useUser()
  return wallet?.currency ?? process.env.NEXT_PUBLIC_APP_CURRENCY ?? 'EUR'
}

type Quote = BetslipSubscription$data['betslipUpdated'] | null
const BetslipQuoteContext = createContext<Quote>(null)

/**
 * Why the current betslip has no up-to-date quote: `rejected` when the server refused the input
 * itself (e.g. too many selections; retrying the same slip can't help), `failed` for anything
 * else (5xx, dropped stream), which `retry` resubscribes for.
 */
type QuoteFailure = 'rejected' | 'failed'
const BetslipQuoteStatusContext = createContext<{
  failure: QuoteFailure | null
  retry: () => void
}>({ failure: null, retry: () => {} })

const isRejection = (err: Error) =>
  (err as { source?: { errors?: { extensions?: { code?: string } }[] | null } }).source?.errors?.some(
    e => e.extensions?.code === 'BAD_USER_INPUT'
  ) ?? false
const betslipSubscription = graphql`
  subscription BetslipSubscription($input: BetslipQuoteInput!) {
    betslipUpdated(input: $input) {
      ...Betslip
      ...BetslipMobileBar
    }
  }
`

export function BetslipQuoteProvider({ children }: { children: React.ReactNode }) {
  const environment = useRelayEnvironment()
  const betslipInput = useAtomValue(betslipInputAtom)
  // only an active boost (exactly the boosted selections) is sent, so the server quotes at its
  // price and reports `boostApplied`; the id is a primitive so the subscription isn't recreated
  const boostId = useActiveBoost()?.id
  const [state, setState] = useState<{
    environment: IEnvironment
    operation: OperationDescriptor
    quote: Quote
  } | null>(null)
  // bumped by retry() to resubscribe with the same input
  const [attempt, setAttempt] = useState(0)
  // tagged with what failed, so it no longer applies once the input changes or a retry starts
  const [failure, setFailure] = useState<{
    input: typeof betslipInput
    boostId: typeof boostId
    attempt: number
    kind: QuoteFailure
  } | null>(null)

  useEffect(() => {
    if (betslipInput.items.length === 0) {
      setState(null)
      return
    }

    const variables = { input: boostId ? { ...betslipInput, boostId } : betslipInput }
    const operation = createOperationDescriptor(getRequest(betslipSubscription), variables)
    // subscription payloads aren't retained by Relay, so the next GC (e.g. a query disposed by
    // router.refresh() on locale switch) would delete the quote we still hold a ref to
    const retained = environment.retain(operation)
    const { dispose } = requestSubscription<BetslipSubscription>(environment, {
      subscription: betslipSubscription,
      variables,
      onNext: response =>
        setState({ environment, operation, quote: response?.betslipUpdated ?? null }),
      // shown in the betslip, so not a console.error (which Next's dev overlay reports as a crash)
      onError: (err: Error) => {
        console.warn('[betslip] subscription failed', err)
        setFailure({
          input: betslipInput,
          boostId,
          attempt,
          kind: isRejection(err) ? 'rejected' : 'failed',
        })
      },
    })

    return () => {
      dispose()
      retained.dispose()
    }
  }, [environment, betslipInput, boostId, attempt])

  // the quote on screen outlives its subscription when the input changes, until the new one's
  // first payload replaces it (or forever, if that never comes). Its record is keyed by the old
  // input, so keep it retained while we still hand out a ref to it
  useEffect(() => {
    if (!state) return
    const retained = state.environment.retain(state.operation)
    return () => retained.dispose()
  }, [state])

  // after an HMR-recreated environment, the held ref points into a store nobody reads anymore
  const quote = state?.environment === environment ? state.quote : null

  const current =
    failure?.input === betslipInput && failure.boostId === boostId && failure.attempt === attempt
  const status = { failure: current ? failure.kind : null, retry: () => setAttempt(a => a + 1) }

  return (
    <BetslipQuoteContext.Provider value={quote}>
      <BetslipQuoteStatusContext.Provider value={status}>{children}</BetslipQuoteStatusContext.Provider>
    </BetslipQuoteContext.Provider>
  )
}

export const useBetslipQuote = () => useContext(BetslipQuoteContext)
/** Whether the quote from useBetslipQuote() is missing or stale because the server failed it. */
export const useBetslipQuoteStatus = () => useContext(BetslipQuoteStatusContext)
