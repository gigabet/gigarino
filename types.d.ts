import type {
  AvailablePromotionDto,
  CategoryContributionDto,
  DepositMatchRulesDto,
  FreespinGrantRulesDto,
  LossCashbackRulesDto,
  PlayerClaimResponseDto,
  PlayerProfileDto,
  PromotionPreviewDto,
  TimeBasedRulesDto,
  WalletBalanceDto,
  WalletTransactionDto,
  WithdrawalGiftRulesDto,
} from '@/types'

export * from '@/api/generated'

export type ReplaceKey<T, K extends keyof T, NewType> = {
  [P in keyof T]: P extends K ? NewType : T[P]
}

export type ReplaceKeys<T, R extends Partial<Record<keyof T, unknown>>> = {
  [P in keyof T]: P extends keyof R ? R[P] : T[P]
}

/**
 * Strips Relay's `%future added value` member from a generated enum, so a `Record` over it must
 * list every real value (a new schema value is a compile error) without writing that literal.
 */
export type KnownEnum<T> = Exclude<T, `%${string}`>

export interface ApiResponse<T> {
  statusCode: number
  message: string
  data: T
}

export interface ErrorResponse {
  statusCode: number
  message: string | string[]
  error: string
}

export type Sport =
  | 'football'
  | 'basketball'
  | 'tennis'
  | 'ice_hockey'
  | 'volleyball'
  | 'handball'
  | 'table_tennis'
// | 'baseball' | 'american-football' | 'rugby-union' | 'rugby-league' | 'cricket' | 'darts' | 'snooker' | 'table-tennis' | 'mma' | 'boxing'

export type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export type User = PlayerProfileDto

export type Wallet = WalletBalanceDto

export type Transaction = WalletTransactionDto

export interface BalanceUpdate {
  playerId: string
  currency: string
  balance: string
  change: string
  type: 'CREDIT' | 'DEBIT'
  reason: string
  timestamp: string
}

export interface Game {
  id: string
  uuid: string
  name: string
  type: string
  providerName: string
  providerSlug: string
  image: string
  technology: string
  isMobile: boolean
  hasFreespins: boolean
  hasLobby: boolean
  playCount: number
  createdAt: string
  isNew: boolean
}

export interface GamesResponse {
  items: Game[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface GameProvider {
  id: string
  name: string
  providerSlug: string
  gamesCount: number
}

export type ProvidersResponse = GameProvider[]

export interface Tag {
  code: string
  label: string
  gamesCount: number
}
export type TagsResponse = Tag[]

/** `PromotionPreviewDto.basis`: untyped in the spec, built by casino's player-promotions.service */
export type PromotionPreviewBasis =
  | {
      type: 'DEPOSIT_MATCH'
      /** The player's latest confirmed deposit; null when there is none yet */
      basedOnDepositAmount: string | null
      matchPct: number
      maxBonusPerClaim: string | null
      capApplied: boolean
    }
  | {
      type: 'LOSS_CASHBACK'
      netLoss: string
      cashbackPct: number
      /** e.g. "24 hours" (English, from the backend): render from the rules' window instead */
      windowDescription: string
      maxBonusPerClaim: string | null
      capApplied: boolean
    }

export type PromotionPreview = ReplaceKey<PromotionPreviewDto, 'basis', PromotionPreviewBasis>

type PromotionOf<T extends AvailablePromotionDto['type'], R> = ReplaceKeys<
  AvailablePromotionDto,
  { type: T; rules: R; preview: PromotionPreview | null }
>

export type DepositMatchPromotion = PromotionOf<'DEPOSIT_MATCH', DepositMatchRulesDto>
export type FreespinGrantPromotion = PromotionOf<'FREESPIN_GRANT', FreespinGrantRulesDto>
export type LossCashbackPromotion = PromotionOf<'LOSS_CASHBACK', LossCashbackRulesDto>
export type WithdrawalGiftPromotion = PromotionOf<'WITHDRAWAL_GIFT', WithdrawalGiftRulesDto>
export type TimeBasedPromotion = PromotionOf<'TIME_BASED', TimeBasedRulesDto>

/** A player-facing promotion with its `rules` narrowed by `type` */
export type Promotion =
  | DepositMatchPromotion
  | FreespinGrantPromotion
  | LossCashbackPromotion
  | WithdrawalGiftPromotion
  | TimeBasedPromotion

/**
 * `PlayerClaimResponseDto.resolved` (casino `ResolvedClaimRules`): the terms frozen when the claim
 * activated. A claim still waiting for its trigger holds only `type`, so everything else is optional.
 */
export type ResolvedClaim = {
  type: Promotion['type']
  bonusAmount?: string
  wageringRequired?: string
  categoryContributions?: CategoryContributionDto[]
  maxWinFromBonus?: string
  maxBetWhileWagering?: string
  minOddsPerSelection?: string
  minSelections?: number
  validityDays?: number
  /** DEPOSIT_MATCH, TIME_BASED deposit match */
  triggerDepositAmount?: string
  /** LOSS_CASHBACK */
  netLossAtClaim?: string
  /** WITHDRAWAL_GIFT */
  triggerWithdrawalAmount?: string
  wagerFree?: boolean
}

export type PlayerClaim = ReplaceKeys<
  PlayerClaimResponseDto,
  { promotion: Promotion | null; resolved: ResolvedClaim }
>
