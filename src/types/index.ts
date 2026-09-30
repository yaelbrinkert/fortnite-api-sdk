// Shop types
export interface Shop {
  refreshIntervalHrs: number;
  dailyPurchaseHrs: number;
  expiration: string;
  storefronts: Storefront[];
}

export interface Storefront {
  name: string;
  catalogEntries: CatalogEntry[];
}

export interface CatalogEntry {
  offerId: string;
  devName: string;
  offerType: string;
  prices: ShopPrice[];
  categories: string[];
  dailyLimit: number;
  weeklyLimit: number;
  monthlyLimit: number;
  refundable: boolean;
  appStoreId: string[];
  requirements: Requirement[];
  metaInfo: MetaInfo[];
  catalogGroup: string;
  catalogGroupPriority: number;
  sortPriority: number;
  title: string;
  shortDescription: string;
  description: string;
  displayAssetPath: string;
  itemGrants: EnrichedItemGrant[];
  giftInfo?: GiftInfo;
  bundle: ShopBundle | null;
  sectionId: string | null;
  sectionDisplayName: string;
  sectionPriority: number;
  sectionBackground: string | null;
  offerVisual: string | null;
  tileSize: string | null;
}

export interface ShopPrice {
  currencyType: string;
  regularPrice: number;
  finalPrice: number;
  saleType: string | null;
}

export interface ShopBundle {
  name: string | null;
  info: string;
  items: number;
  regularPrice: number;
  finalPrice: number;
  discount: number | null;
}

export interface EnrichedItemGrant {
  templateId: string;
  quantity: number;
  attributes: Record<string, any>;
  cosmetic: CosmeticEnrichment | null;
}

export interface CosmeticEnrichment {
  type: string;
  name: string;
  displayName: string;
  description: string;
  shortDescription: string;
  rarity: string;
  images: {
    icon: string | null;
    largeIcon: string | null;
  };
  gender: string | null;
  tags: string[];
  set: { value: string; backendValue: string } | null;
  introduction: {
    chapter: number | null;
    season: number | null;
  };
}

export interface Requirement {
  requirementType: string;
  requiredId: string;
  minQuantity: number;
}

export interface MetaInfo {
  key: string;
  value: string;
}

export interface GiftInfo {
  bIsEnabled: boolean;
  forcedGiftBoxTemplateId: string;
  purchaseRequirements: any[];
}

export interface TournamentsBundle {}

export interface ShopItem {
  id: string;
  name: string;
  type: string;
  rarity: string;
  images: {
    icon: string;
    featured?: string;
  };
}

// Tournament types
export interface Tournament {
  eventId: string;
  eventName: string;
  beginTime: string;
  endTime: string;
  regions: string[];
}

export interface Leaderboard {
  gameId: string;
  eventId: string;
  eventWindowId: string;
  page: number;
  totalPages: number;
  entries: LeaderboardEntry[];
}

export interface LeaderboardEntry {
  teamAccountIds: string[];
  teamAccountDisplayNames: string[];
  pointsEarned: number;
  rank: number;
  sessionHistory: any[];
}

// Profile types
export interface Profile {
  id: string;
  displayName: string;
  email?: string;
  country?: string;
}

export interface ProfileStats {
  accountId: string;
  stats: Record<string, number>;
}

// Calendar types
export interface SeasonInfo {
  seasonDateBegin: string;
  seasonDateEnd: string;
  seasonNumber: number;
  exTime: number;
}

// Oauth types
// Response types
export interface OAuthFlowResponse {
  success: boolean;
  flowId: string;
  verificationUri: string;
  expiresIn: number;
}

export interface OAuthCompleteResponse {
  success: boolean;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  accountId: string;
  displayName: string;
  deviceAuth: {
    accountId: string;
    deviceId: string;
    secret: string;
  };
}

export interface OAuthRefreshResponse {
  success: boolean;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  accountId: string;
  tokenChanged: boolean;
}

export interface OAuthDeviceRefreshResponse {
  success: boolean;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  accountId: string;
  displayName: string;
}

// Parsing Types
export interface ParsedReplayData {
  // Replays cannot be predicted
  [key: string]: any;
}

export interface ParsingResponse {
  success: boolean;
  data?: ParsedReplayData;
  error?: string;
}

export interface BatchParsingResponse {
  success: boolean;
  results?: ParsedReplayData[];
  error?: string;
}

// Tournament Tracker types
export interface TournamentTrackerEntry {
  eventWindowId: string;
  eventName: string;
  eventId: string;
  beginTime: string;
  endTime: string;
  region: string;
}

export interface TournamentTrackerResponse {
  tournaments_played: TournamentTrackerEntry[];
  total_count: number;
}

export interface TournamentEligibilityResponse {
  eligible: boolean;
  tournaments_played: number;
  tournaments_required: number;
  tournaments_remaining: number;
  calculation_period_days: number;
  oldest_tournament_date: string | null;
  newest_tournament_date: string | null;
  recent_tournaments: TournamentTrackerEntry[];
}

export type TokenRequirementType = "mustHave" | "mustHaveAny" | "mustNotHave";

export type TokenGroupType =
  | "requireAllTokens"
  | "requireAnyTokens"
  | "requireNoneTokensCaller"
  | "requireAllTokensCaller"
  | "requireAnyTokensCaller";

export interface VerifiedRequirement {
  token: string;
  label: string;
  type: TokenRequirementType;
  tokenGroup: TokenGroupType;
  met: boolean;
}

export interface UnverifiedRequirement {
  type: "accountLevel" | "systemFeature" | "mfa";
  key: string;
  label: string;
  description: string;
  /** Only present for accountLevel requirements */
  threshold?: number;
  /** Only present for accountLevel requirements */
  estimatedCurrentLevel?: number | null;
  /** Only present for accountLevel requirements */
  estimatedMet?: boolean | null;
}

export interface EventTokenEligibilityResponse {
  accountId: string;
  displayName: string;
  eventId: string;
  eventWindowId: string;
  isEligible: boolean;
  verifiedRequirements: VerifiedRequirement[];
  unverifiedRequirements: UnverifiedRequirement[];
}

// Weapons
export interface SeasonEntry {
  chapter: number;
  season: number;
  patch: string;
}

export interface WeaponsResponse {
  version: string;
  count: number;
  source: "cue4parse" | "lootpool" | "map-archives";
  availableSeasons: SeasonEntry[];
  lootPool?: {
    patchVersion: string;
    lastUpdated: string;
    replaysProcessed: number;
  };
  data: Record<string, WeaponsInfos>;
}

/** @deprecated Use WeaponsResponse instead */
export type Weapons = WeaponsResponse;

export interface WeaponsInfos {
  id: string;
  displayName: string;
  description: string;
  rarity: string;
  type: string;
  category: string | null;
  season: { chapter: number; season: number } | null;
  introductionSeason: { chapter: number; season: number } | null;
  seasons: SeasonEntry[];
  gamemode: "br" | "og";
  ammoType: string | null;
  triggerType: string | null;
  tags: string[];
  searchTags: string;
  stats: WeaponsStats;
  images: {
    icon: string | null;
    iconNoBackground: string | null;
    largeIcon: string | null;
  };
}

export interface WeaponsStats {
  firingRate: number;
  dynamicFiringRate: number;
  burstFiringRate: number;
  criticalDamageMultiplier: number;
  vulnerabilityDamageMultiplier: number;
  diceCritChance: number;
  diceCritDamageMultiplier: number;
  reloadTime: number;
  damagePerBullet: number;
  environmentDamagePerBullet: number;
  clipSize: number;
  ammoCostPerFire: number;
  bulletsPerCartridge: number;
  cartridgePerFire: number;
  overheatedCooldownDelay: number;
  maxDamagePerCartridge: number;
}

export interface BattlePass {
  battlePassContent: BattlePassContent;
  battlePassOffers: Array<BattlePassOffers>;
}

export interface MessagesBP {
  layout: string;
  image: string;
  hidden?: boolean;
  _type: string;
  title: string;
  body: string;
  spotlight: boolean;
}

export interface BattlePassContent {
  news: {
    _type: string;
    messages: Array<MessagesBP>;
  };
  _title: string;
  _noIndex: boolean;
  _activeDate: string;
  lastModified: string;
  _locale: string;
  _templateName: string;
  _suggestedPrefetch: Array<any>;
}

export interface PricesBP {
  currencyType: string;
  currencySubType: string;
  regularPrice: number;
  dynamicRegularPrice: number;
  finalPrice: number;
  saleExpiration: string;
  basePrice: number;
}

export interface RequirementsBP {
  requirementType: string;
  requiredId: string;
  minQuantity: number;
}

export interface MetaInfoBP {
  key: string;
  value: string;
}

export interface BattlePassOffers {
  offerId: string;
  devName: string;
  offerType: string;
  prices: Array<PricesBP>;
  categories: Array<any>;
  dailyLimit: number;
  weeklyLimit: number;
  monthlyLimit: number;
  refundable: boolean;
  appStoreId: Array<string>;
  requirements: Array<RequirementsBP>;
  metaInfo: Array<MetaInfoBP>;
  catalogGroup: string;
  catalogGroupPriority: number;
  sortPriority: number;
  title: string;
  shortDescription: string;
  description: string;
  displayAssetPath: string;
  itemGrants: Array<any>;
  sectionId: string | null;
  sectionDisplayName: string | null;
  sectionPriority: number | null;
  sectionBackground: null | null;
  offerVisual: string | null;
  tileSize: string;
}

// Quests types
export interface QuestsResponse {
  // The quests API returns dynamic data from Epic Games
  // Structure may vary based on season and available quests
  [key: string]: any;
}

// Account Service types
export interface Account {
  id: string;
  displayName: string;
  externalAuths?: Record<string, ExternalAuth>;
}

export interface ExternalAuth {
  accountId: string;
  type: string;
  externalAuthId?: string;
  externalDisplayName?: string;
  authIds?: Array<{
    id: string;
    type: string;
  }>;
}

export interface BulkExternalDisplayNameRequest {
  lookups: Array<{
    externalAuthType: string;
    displayName: string;
  }>;
}

export interface BulkExternalIdRequest {
  lookups: Array<{
    externalAuthType: string;
    externalId: string;
  }>;
}

// FN Service types
export interface BRInventory {
  stash?: {
    globalcash?: number;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface Keychain {
  keychain?: Array<{
    key: string;
    [key: string]: any;
  }>;
  [key: string]: any;
}

export interface Receipt {
  receiptId: string;
  purchaseDate: string;
  offerId: string;
  [key: string]: any;
}

export interface EnabledFeatures {
  [key: string]: any;
}

export interface VersionCheck {
  type: string;
  [key: string]: any;
}

export interface PrivacySettings {
  accountId?: string;
  optOutOfPublicLeaderboards?: boolean;
  [key: string]: any;
}

export interface EntitlementCheck {
  entitlement?: boolean;
  [key: string]: any;
}

// Friends Service types
export interface FriendsSummary {
  friends?: Friend[];
  incoming?: FriendRequest[];
  outgoing?: FriendRequest[];
  blocklist?: BlockedUser[];
  settings?: {
    [key: string]: any;
  };
}

export interface Friend {
  accountId: string;
  displayName?: string;
  status: "ACCEPTED" | "PENDING";
  direction: "INBOUND" | "OUTBOUND";
  created: string;
  favorite?: boolean;
  mutual?: number;
}

export interface FriendRequest {
  accountId: string;
  displayName?: string;
  status: string;
  direction: string;
  created: string;
}

export interface BlockedUser {
  accountId: string;
  displayName?: string;
}

export interface FriendshipInfo extends Friend {
  mutual: number;
}

export interface SuggestedFriend {
  accountId: string;
  displayName?: string;
  mutualFriends?: number;
}

// Profile Service types
export interface ProfileLevel {
  accountId: string;
  /** Current season level */
  level: number | null;
  /** Current season XP */
  xp: number | null;
  /** Cumulative lifetime account level across all seasons — used for eligibility requirements */
  accountLevel: number | null;
  battlePass: {
    tier: number | null;
    xp: number | null;
    purchased: boolean;
  };
}

export interface RankedProgress {
  trackguid: string;
  rankingType: string | null;
  gameMode: string;
  seasonId: string | null;
  seasonBegin: string | null;
  seasonEnd: string | null;
  isCurrent: boolean;
  currentDivision: number;
  currentRank: string;
  highestDivision: number;
  highestRank: string;
  rankProgress: number | null;
  unrealRank: number | null;
}

export interface TrackDefinition {
  trackguid: string;
  trackId: string;
  rankingType: string;
  divisionCount: number;
  beginTime: string | null;
  endTime: string | null;
  [key: string]: any;
}

// Player tokens types
export interface PlayerTokensResponse {
  [accountId: string]: string[];
}

// Stats Service types
export interface PlayerStats {
  accountId: string;
  stats: {
    [key: string]: any;
  };
}

export interface BulkStatsRequest {
  accountIds: string[];
  stats: string[];
  /** Unix timestamp in seconds */
  startTime?: number;
  /** Unix timestamp in seconds */
  endTime?: number;
}

export interface BulkStatsResponse {
  accountId: string;
  startTime: number;
  endTime: number;
  stats: {
    [key: string]: any;
  };
}

export interface LeaderboardOptions {
  limit?: number;
  offset?: number;
  window?: "alltime" | "season" | "weekly" | "daily";
}

export interface LeaderboardResponse {
  stat: string;
  window: string;
  entries: Array<{
    rank: number;
    accountId: string;
    displayName?: string;
    value: number;
  }>;
  pagination?: {
    limit: number;
    offset: number;
    total?: number;
  };
}

// Events Service types
export interface EventWindows {
  eventId: string;
  displayName?: string;
  windows: Array<{
    eventWindowId: string;
    beginTime: string;
    endTime: string;
    round?: number;
  }>;
}

export interface PlayerEventHistory {
  eventId: string;
  eventWindowId: string;
  eventName?: string;
  beginTime: string;
  endTime: string;
  region?: string;
}

export interface TournamentDetails {
  eventId: string;
  eventWindowId: string;
  beginTime: string;
  endTime: string;
  round?: number;
  payoutDelay?: number;
  [key: string]: any;
}

export interface ScoringRules {
  scoring: Array<{
    eventName: string;
    points: number;
  }>;
}

export interface EventLeaderboard {
  entries: Array<{
    rank: number;
    accountId: string;
    teamId?: string;
    pointsEarned: number;
    score: number;
    [key: string]: any;
  }>;
}

export interface PlayerEventData {
  accountId: string;
  teamId?: string;
  pointsEarned: number;
  rank?: number;
  percentile?: number;
  sessions?: Array<any>;
}

export interface RankRequirement {
  raw: string;
  trackId?: string;
  minimumRank?: number;
}

export interface WindowRequirements {
  mfa: boolean;
  eula: string | null;
  anticheat: string | null;
  rankRequirements: RankRequirement[] | null;
}

export interface EligibilityWindow {
  eventWindowId: string;
  beginTime: string;
  endTime: string;
  round: number;
  requireAllTokens: string[];
  requireAnyTokens: string[];
  requireNoneTokensCaller: string[];
  teammateEligibility: string | null;
  requirements: WindowRequirements;
}

export interface EligibilityRequirements {
  minimumAccountLevel: number | null;
  platforms: string[];
  systemFeatures: string[];
  tournamentType: string | null;
  regionLockType: string | null;
  accountLockType: string | null;
  teamLockType: string | null;
  disqualifyType: string | null;
}

export interface EligibilityStatus {
  eventId: string;
  region: string;
  groupId: string;
  name: string;
  requirements: EligibilityRequirements;
  windows: EligibilityWindow[];
}

// Dynamic player eligibility types
export interface EligibilityCheck {
  status: "pass" | "fail" | "unknown";
  required?: any;
  message?: string;
  playerPlatform?: string;
}

export interface RankCheck {
  status: "pass" | "fail" | "unknown";
  type: "OR";
  details: Array<{
    trackId: string;
    minimumRank: number;
    playerDivision: number | null;
    status: "pass" | "fail" | "unknown";
  }>;
}

export interface PlayerEligibilityWindow {
  eventWindowId: string;
  checks: {
    mfa?: EligibilityCheck;
    eula?: EligibilityCheck;
    rank?: RankCheck;
    requireNoneTokensCaller?: EligibilityCheck;
  };
}

export interface PlayerEligibilityResult {
  eventId: string;
  accountId: string;
  region: string;
  name: string;
  checks: {
    minimumAccountLevel?: EligibilityCheck;
    platform?: EligibilityCheck;
    systemFeatures?: EligibilityCheck;
  };
  windows: PlayerEligibilityWindow[];
  playerRanks: Record<
    string,
    {
      currentDivision: number | null;
      highestDivision: number | null;
      currentPlayerRanking: number | null;
    }
  >;
  checkedAt: string;
}

// OAuth authorize URL type
export interface OAuthAuthorizeUrlResponse {
  url: string;
}

// OAuth exchange code types
export interface OAuthExchangeCodeResponse {
  success: boolean;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  scope: string;
  accountId: string;
  displayName: string | null;
}

export interface PlayerWindowStandingSession {
  sessionId: string;
  placement: number;
  teamId: string;
  teamAccountIds: string[];
  score: number;
  trackedStats: Record<string, number>;
  gameSessionId?: string;
  gameSessionKey?: string;
  liveSessionId?: string;
}

/**
 * Player standing in a specific event window.
 * Returned by GET /api/v2/events/{eventId}/windows/{eventWindowId}/players/{accountId}
 */
export interface PlayerWindowStanding {
  eventId: string;
  eventWindowId: string;
  teamAccountIds: string[];
  teamAccountDisplayNames?: string[];
  pointsEarned: number;
  rank: number;
  percentile?: number;
  sessionHistory: PlayerWindowStandingSession[];
}

/**
 * Tracked stats carried on a Power Rankings ladder entry.
 * `PR` is the Power Rankings score itself; `countingEvents` is capped at 20
 * (Epic only counts a player's best 20 events).
 */
export interface PowerRankingsTrackedStats {
  PR: number;
  countingEvents: number;
  peakPerf: number;
  deltaPR: number;
  peakPR: number;
  deltaPosition?: number;
}

export interface PowerRankingsSession {
  sessionId: string;
  /** Date of the Epic snapshot this ladder was published from — identical across every entry. */
  endTime: string;
  trackedStats: PowerRankingsTrackedStats;
}

export interface PowerRankingsLeaderboardEntry {
  gameId: string;
  eventId: string;
  eventWindowId: string;
  teamId: string;
  teamAccountIds: string[];
  teamAccountDisplayNames?: string[];
  /** The player's PR value. `score` carries the same number. */
  pointsEarned: number;
  score: number;
  rank: number;
  percentile: number;
  pointBreakdown: Record<string, { timesAchieved: number; pointsEarned: number }>;
  sessionHistory: PowerRankingsSession[];
  /** Region/geo identity flag, e.g. `GroupIdentity_GeoIdentity_denmark`. */
  playerFlagTokens?: Record<string, string>;
  unscoredSessions?: any[];
}

/**
 * Returned by GET /api/v1/events/powerrankings
 */
export interface PowerRankingsLeaderboard {
  gameId: string;
  eventId: string;
  eventWindowId: string;
  page: number;
  totalPages: number;
  updatedTime: string;
  entries: PowerRankingsLeaderboardEntry[];
  /**
   * The token holder's own entry — present only when both `x-fortnite-token` and
   * `accountId` were supplied. `null` when that player is unranked.
   */
  playerEntry?: PowerRankingsLeaderboardEntry | null;
}

export interface PowerRankingsSearchResult {
  accountId: string;
  displayName: string;
  rank: number;
  score: number;
  countingEvents: number;
  peakPr: number;
  deltaPr: number;
}

/**
 * Returned by GET /api/v1/events/powerrankings/search
 */
export interface PowerRankingsSearchResponse {
  query: string;
  total: number;
  results: PowerRankingsSearchResult[];
}

/**
 * Returned by GET /api/v1/events/powerrankings/player/{identifier}
 * (requires the x-fortnite-token of the player being looked up)
 */
export interface PowerRankingsPlayerEntry {
  accountId: string;
  displayName: string;
  eventId: string;
  eventWindowId: string;
  rank?: number;
  pointsEarned?: number;
  trackedStats?: PowerRankingsTrackedStats;
}

/**
 * Returned by GET /api/v1/events/powerrankings/archive/{accountId}
 */
export interface PowerRankingsArchiveEntry {
  accountId: string;
  displayName: string;
  rank: number;
  score: number;
  bestRank: number;
  peakPr: number;
  deltaPr: number;
  countingEvents: number;
  /** When this archived row was last refreshed — not the date of Epic's snapshot. */
  lastUpdated: string;
  /** Chapter the ladder belongs to, e.g. `"C7 Power Rankings"`. */
  seasonLabel: string;
}

export interface PayoutTableReward {
  itemType: string;
  itemId?: string;
  itemGuid?: string;
  templateId?: string;
  quantity: number;
  rewardType?: string;
}

export interface PayoutTableRankEntry {
  threshold: number;
  items: PayoutTableReward[];
}

export interface PayoutTablePercentileEntry {
  scorePercent: number;
  scoreRank: number;
  items: PayoutTableReward[];
}

/**
 * Payout table for a specific event window.
 * `scoringType` determines which array is populated:
 * - `"rank"` → `rankPayoutTable` is present
 * - `"percentile"` → `percentilePayoutTable` is present
 */
export interface PayoutTable {
  scoringType: "rank" | "percentile" | string;
  rankPayoutTable?: PayoutTableRankEntry[];
  percentilePayoutTable?: PayoutTablePercentileEntry[];
  [key: string]: any;
}

/**
 * All payout tables keyed by event window ID.
 * Returned by GET /api/v1/events/cashprizes
 */
export interface CashPrizesResponse {
  [eventWindowId: string]: PayoutTable;
}

export interface ArenaHype {
  accountId: string;
  currentHype?: number;
  division?: string;
  divisionNumber?: number;
  progress?: number;
}

export interface EventRewards {
  prizes: Array<{
    placement: string;
    amount: number;
    currency?: string;
  }>;
}

// News types
/** Platforms accepted by the news endpoints (aliases pc, playstation, xbox also work). */
export type NewsPlatform =
  | "Windows" | "Mac" | "PS4" | "PS5" | "XboxOneGDK" | "XSX"
  | "Switch" | "Switch2" | "Android" | "IOS";

export interface NewsImage {
  width: number;
  height: number;
  url: string;
}

/**
 * A call-to-action button. `action` is "shop" (see `offerId`), "island" (see `linkId`: an
 * island code like "0017-2877-1308" or a playlist id like "playlist_juno"), or Epic's raw
 * action type when it is neither.
 */
export interface NewsButton {
  text: string | null;
  action: "shop" | "island" | string;
  offerId: string | null;
  linkId: string | null;
}

/** One entry of the lobby news carousel. */
export interface MOTD {
  id: string;
  position: number;
  /** Full-screen title. */
  title: string | null;
  /** Full-screen body text. */
  body: string | null;
  /** Title shown on the carousel tile. */
  tileTitle: string | null;
  /** Largest full-screen image. */
  image: string | null;
  /** Largest tile image. */
  tileImage: string | null;
  images: NewsImage[];
  tileImages: NewsImage[];
  buttons: NewsButton[];
  contentHash: string | null;
}

/** The lobby news carousel for one mode, as a generic account sees it. */
export interface NewsFeed {
  mode: "br" | "stw" | "creative" | "festival";
  /** Epic product tag queried, e.g. "Product.BR". */
  tag: string;
  language: string;
  platform: NewsPlatform;
  fetchedAt: string;
  motds: MOTD[];
}

/** An in-game emergency notice banner. */
export interface NewsNotice {
  title: string | null;
  body: string | null;
  /** Playlists or experiences the notice is shown in. */
  playlists: string[];
  /** When present, the notice is limited to these platforms. */
  platforms: string[] | null;
}

export interface AllNews {
  br: NewsFeed;
  stw: NewsFeed;
  creative: NewsFeed;
  festival: NewsFeed;
  notices: NewsNotice[];
}

/** @deprecated The API never wrapped news in { status, data }; this is now just `T`. */
export type NewsResponse<T> = T;
/** @deprecated Use NewsFeed. */
export type BRNews = NewsFeed;
/** @deprecated Use NewsFeed. */
export type STWNews = NewsFeed;
/** @deprecated Use NewsFeed. */
export type CreativeNews = NewsFeed;

// Cosmetics types
export interface CosmeticsResponse<T> {
  status: number;
  data: T;
}

export interface CosmeticsPaginatedResponse {
  status: number;
  data: CosmeticItem[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface CosmeticItem {
  id: string;
  name: string;
  description?: string;
  type: string;
  rarity: string;
  series?: string;
  set?: string;
  images?: {
    icon?: string;
    featured?: string;
    [key: string]: any;
  };
  introduction?: {
    season?: number;
    chapter?: number;
  };
  [key: string]: any;
}

export interface CosmeticsSearchParams {
  page?: number;
  pageSize?: number;
  type?: string;
  rarity?: string;
  set?: string;
  search?: string;
  season?: number;
  chapter?: number;
}

export interface RarityDefinition {
  value: string;
  displayValue: string;
  backendValue: string;
  color: string;
}

export interface RarityDefinitionsResponse {
  status: number;
  data: RarityDefinition[];
}

export interface AvailablePatchInfo {
  patch: string;
  isCurrent: boolean;
}

export interface AvailablePatchesResponse {
  status: number;
  current: string | null;
  patches: AvailablePatchInfo[];
}

// Crew types
export interface CrewPackResponse {
  status: number;
  data: {
    crew: {
      name: string;
      catalogEntries: any[];
      refreshIntervalHrs: number;
      dailyPurchaseHrs: number;
    } | null;
    count: number;
    message: string;
    lastModified: string;
  };
}

export interface CrewHistoryResponse {
  status: number;
  data: {
    history: any[];
    count: number;
    message: string;
    lastModified: string;
  };
}

// Map types

/** Game mode a map response describes. `br`, `og`, or `rotating:<codename>` (e.g. `rotating:blastberry`). */
export type MapMode = "br" | "og" | (string & {});

/**
 * World-space extent of the minimap image, in Unreal units (cm). Combine with
 * `imageWidth`/`imageHeight` to plot a POI onto the image:
 * `px = (x - minX) / (maxX - minX) * imageWidth` (and likewise y/height).
 */
export interface MapWorldBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** A single point of interest on the map. */
export interface MapPoi {
  /** Display name, e.g. "TILTED TOWERS". Empty string when the game ships the POI unnamed. */
  name: string;
  /** Source gameplay tag, e.g. `Athena.Location.POI.TiltedTowers`. Stable across patches. */
  tag?: string | null;
  /** `named`, `landmark`, `generic`, or `unnamed`. */
  type?: "named" | "landmark" | "generic" | "unnamed" | (string & {}) | null;
  /** World X (Unreal units / cm). */
  x?: number | null;
  /** World Y (Unreal units / cm). */
  y?: number | null;
  /** World Z (Unreal units / cm). */
  z?: number | null;
}

/** Map data for one version + mode. */
export interface MapData {
  version: string;
  chapter?: number | null;
  season?: number | null;
  patch?: string | null;
  releaseDate?: string | null;
  /** Which map this response describes: `br`, `og`, or `rotating:<codename>`. */
  mode: MapMode;
  /** Direct URL to the minimap image (raw GitHub). Prefer this over `map.getImage()`. */
  imageUrl?: string | null;
  /** Minimap image pixel dimensions — pair with `worldBounds` to plot POIs. */
  imageWidth?: number | null;
  imageHeight?: number | null;
  worldBounds?: MapWorldBounds | null;
  pois: MapPoi[];
  /** Every mode available for this version — valid values for the `mode` query parameter. */
  modes: MapMode[];
}

export interface MapResponse {
  status: number;
  data: MapData;
}

/** `map.getImage()` hits a 302 redirect to the raw image. Prefer `getCurrent().data.imageUrl`. */
export interface MapImageResponse {
  status: number;
  data: {
    [key: string]: any;
  };
}

/** One entry in the map history list. */
export interface MapHistoryEntry {
  version: string;
  chapter?: number | null;
  season?: number | null;
  patch?: string | null;
  releaseDate?: string | null;
  hasImage: boolean;
  imageUrl?: string | null;
  hasPois: boolean;
  /** Modes available for this version (`br`, `og`, `rotating:<codename>`). */
  modes: MapMode[];
}

export interface MapHistoryResponse {
  status: number;
  data: MapHistoryEntry[];
}

// Playlists types
export interface PlaylistsResponse {
  status: number;
  data: {
    playlists: {
      [playlistId: string]: Playlist;
    };
    conversion_config: any;
    lastModified: string;
  };
}

export interface ActivePlaylistsResponse {
  status: number;
  data: {
    playlists: {
      [playlistId: string]: Playlist;
    };
    count: number;
    lastModified: string;
  };
}

export interface PlaylistResponse {
  status: number;
  data: Playlist;
}

export interface Playlist {
  id: string;
  image: string;
  playlist_name: string;
  hidden: boolean;
  _type: string;
  lastModified?: string;
  [key: string]: any;
}

// Sprites (seasonal catalog — CH7 S3 extraction mechanic)
export interface SpriteImages {
  icon?: string | null;
  iconLarge?: string | null;
}

export interface SpriteBoonRef {
  id: string;
  chance?: number | null;
}

export interface SpriteVariant {
  id: string;
  /** Variant label: Base, Gold, Candy, Galaxy, Gem, Holofoil, Cube, ... */
  variant: string;
  name?: string | null;
  rarity?: string | null;
  /** False when the current hotfix disables the variant. */
  enabled: boolean;
  images?: SpriteImages | null;
  /** Weight as cooked in the game files (PAK). */
  baseWeight?: number | null;
  /** Weight after Epic's live hotfix overlay — what the game currently uses. */
  weight?: number | null;
  /** Current weight normalized within the family, percentage 0-100. */
  dropChancePercent?: number | null;
  boons: SpriteBoonRef[];
}

export interface SpriteFamily {
  id: string;
  name?: string | null;
  description?: string | null;
  /** Epic's own sprite-dex ordering number. */
  dexNumber?: number | null;
  rarity?: string | null;
  acquisitionHint?: string | null;
  extractRewardLootTier?: string | null;
  images?: SpriteImages | null;
  tags: string[];
  boons: SpriteBoonRef[];
  variants: SpriteVariant[];
}

export interface SpriteLevel {
  level: number;
  xp: number;
}

export interface SpriteEvent {
  name: string;
  weights: Record<string, number>;
}

export interface SpritesData {
  gameVersion: string;
  generated: string;
  /** True when the drop weights include the live CloudStorage hotfix overlay. */
  hotfixApplied: boolean;
  sprites: SpriteFamily[];
  /** Cumulative Sprite Dust thresholds per sprite level. */
  levelUpCurve: SpriteLevel[];
  /** Alternate weight sets from event hotfixes (Power Hours etc.). */
  events: SpriteEvent[];
}

export interface SpritesResponse {
  status: number;
  data: SpritesData;
}

export interface SpriteResponse {
  status: number;
  data: SpriteFamily;
}

export interface SpriteBoon {
  id: string;
  name?: string | null;
  description?: string | null;
}

export interface SpriteBoonsResponse {
  status: number;
  data: SpriteBoon[];
}

/** GET /events/player/{accountId}/session — the match a consenting player is in right now. */
export interface PlayerSession {
  accountId: string;
  /** False when the player's client is offline; no other field is meaningful then. */
  inParty: boolean;
  inMatch: boolean;
  /** The replay match ID while in a game; null in the lobby or offline. */
  sessionId: string | null;
  partySize?: number;
  isLeader?: boolean;
  /** e.g. "PreLobby" | "InGame" */
  location?: string | null;
  gameMode?: string | null;
  /** e.g. "playlist_showdown_cts_solo" — what they play, or what they have selected in the lobby. */
  playlist?: string | null;
  region?: string | null;
  /** The party runs on a custom match key. The key itself is never returned. */
  hasCustomKey?: boolean;
  matchStartedAt?: string | null;
  playersLeft?: number | null;
  /** Teammates by account id only. */
  members?: Array<{ accountId: string | null; isLeader: boolean }>;
  note?: string;
}
