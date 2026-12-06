# Fortnite API SDK

Official JavaScript/TypeScript SDK for the Fortnite API ([api-fortnite.com](https://api-fortnite.com)).

## Installation

```bash
npm install @yaelouuu/fortnite-api
```

## API Key

Acquire your API Key by creating a Free Account here: https://api-fortnite.com

## Quick Start

```typescript
import { FortniteAPI } from "@yaelouuu/fortnite-api";

const client = new FortniteAPI({
  apiKey: "your-api-key-here",
});

// Get current shop
const shop = await client.shop.getCurrent();

// Get tournament leaderboard
const leaderboard = await client.tournaments.getLeaderboard({
  eventId: "epicgames_S37_BlitzCupsAllPlatforms_BR",
  eventWindowId: "S37_BlitzCupsAllPlatforms_Event1_BR",
  page: 0,
});
```

## Features

- ✅ Full TypeScript support with comprehensive type definitions
- ✅ Promise-based async/await API
- ✅ Automatic error handling with detailed error messages
- ✅ Every route of the public API: `client.endpoints`, generated from the API's own OpenAPI document
- ✅ Built-in OAuth flow helpers

## Every endpoint: `client.endpoints`

`client.endpoints` has one method per route of the public API (198 routes in 9.4.0), generated from the
API's OpenAPI document, with its parameters, request body and (where the API describes it) response type.
The hand-written resources below (`client.shop`, `client.tournaments`, …) are unchanged and call the same API.

```typescript
import { FortniteAPI, ROUTES } from "@yaelouuu/fortnite-api";

const client = new FortniteAPI({ apiKey: "your-api-key-here" });

const shop = await client.endpoints.shop.get({ lang: "fr" });          // GET /api/v1/shop
const island = await client.endpoints.islands.getByCode({ code: "1234-5678-9012" }); // GET /api/v1/islands/{code}
const chests = await client.endpoints.mapObjects.getChests();          // GET /api/v2/map/objects/chests (Custom)
const stats = await client.endpoints.replays.getParseStats({ matchId: "MATCH_ID" }); // 1 credit

// Routes that act for a player take their Fortnite token as an option:
const session = await client.endpoints.tournaments.getPlayerSession(
  { accountId: "ACCOUNT_ID" },
  { fortniteToken: "PLAYER_TOKEN" },
);

// Every route, with its plans and credit cost:
for (const r of ROUTES) console.log(r.method, r.path, `client.endpoints.${r.resource}.${r.name}()`, r.plans);
```

Method names are the HTTP verb followed by the path (`GET /api/v1/shop/3d/access` → `shop.get3dAccess()`).
Each method's comment carries the route, the plans allowed to call it and its credit cost; the complete list is
in the [endpoint reference](https://sdk.api-fortnite.com/#/reference). Response types are under `Schemas`
(`import { Schemas } from "@yaelouuu/fortnite-api"`).

---

## 📚 API Resources

### Shop

Access the current Fortnite Item Shop.

```typescript
// Get current item shop
const shop = await client.shop.getCurrent();
```

> `client.battlepass.getBattlePass()` is deprecated: the endpoint behind it
> (`/api/v1/shop/battlepass`) never returned the Battle Pass, only Epic's legacy 2021 news block.
> For the Battle Pass call `GET /api/v2/battlepass`.

---

### Tournaments

Comprehensive tournament data including leaderboards, events, and eligibility tracking.

#### Get Current Events
```typescript
const events = await client.tournaments.getCurrent();
```

#### Get Tournament Leaderboard (V1)
```typescript
const leaderboard = await client.tournaments.getLeaderboard({
  eventId: "epicgames_S37_BlitzCupsAllPlatforms_BR",
  eventWindowId: "S37_BlitzCupsAllPlatforms_Event1_BR",
  page: 0,
});
```

#### Get a Window Leaderboard (v2)

```typescript
const leaderboard = await client.endpoints.eventsV2.getWindowsLeaderboard({
  eventId: "epicgames_S37_BlitzCupsAllPlatforms_BR",
  eventWindowId: "S37_BlitzCupsAllPlatforms_Event1_BR",
});
```

`client.tournaments.getLeaderboardV2()` is deprecated: the `POST /api/v2/events/leaderboard` route it calls is no
longer part of the API.

#### Tournament Tracker
Track player participation history. Returns human-readable event names plus the official window `beginTime` / `endTime`:

```typescript
const tracker = await client.tournaments.getTracker(
  "accountId",
  "fortniteToken"
);
// Returns: tournaments the player took part in over the last 180 days.
// The first call for an account queues a backfill of a few minutes: while
// tracker.history.complete is false the count is a lower bound — re-poll.
```

#### Player Result in One Tournament — **no user token**
Final placement, points, team and every match played, without the OAuth flow:

```typescript
const result = await client.tournaments.getPlayerWindowMatches(
  "epicgames_S41_CashCup_DuosZB_OCE",
  "S41_CashCup_DuosZB_Event1Round1_OCE",
  "b6d0db0cefd74ccda92c111e7230ac33",
  { rankHint: 1 } // optional, but turns a page scan into a single fetch
);

console.log(result.rank);                  // 1
console.log(result.pointsEarned);          // 704
console.log(result.teamAccountIds.length); // 2 -> team size
console.log(result.matches[0].trackedStats.PLACEMENT_STAT_INDEX);
```

#### Recent Tournament Sessions — **token required**
A player's recent tournament sessions, grouped by event window. Epic keeps roughly the last **36 hours** of this data, so it is not a full history (use the tracker for 180 days), and private custom-key matches never appear. Epic only serves it to the player it belongs to, so a token-less call returns `403`:

```typescript
const matches = await client.tournaments.getPlayerMatches(
  "accountId",
  "fortniteToken",
  { after: "2026-01-01" }
);
```

#### Current Match of a Consenting Player — **token required, Custom plan**
The match a player is in right now, any mode — Battle Royale, Reload, Ranked or a custom-key scrim hosted by anyone. The only route to non-tournament matches: Epic has no match-history listing. `sessionId` is the replay match ID; `playlist` lets you filter for scrims before parsing.

```typescript
const session = await client.tournaments.getPlayerSession("accountId", "fortniteToken");
if (session.inMatch && session.playlist === "playlist_showdown_cts_solo") {
  console.log(session.sessionId); // parse it with the replay endpoints once the match has ended
}
```

Read before building on it: the token flow authenticates as the Fortnite client, not as your application — Epic warns the player accordingly, and if you ship an Epic Account Services application its developer terms do not allow routing your users through it (suited to tools a player runs for themselves, not third-party apps asking other players to log in); the token must be that player's **own** (verified — any other account's token is `403`); Fortnite kills every other session of an account when the game launches, so store the `deviceAuth` that `/oauth/complete` returns and re-authenticate with `/oauth/refresh-device` on `401`; the response is cached 10 s per account and Epic's party state lags the real match by about 1–2 minutes; the custom key is never returned (`hasCustomKey` only) and teammates appear as account ids only.

#### Check Tournament Eligibility
Verify if a player meets requirements for major tournaments (e.g., 14 tournaments in 180 days):

```typescript
const eligibility = await client.tournaments.checkEligibility(
  "accountId",
  "fortniteToken",
  {
    days: 180,
    requiredTournaments: 14,
  }
);

console.log(eligibility.eligible); // true/false
console.log(eligibility.tournaments_remaining); // How many more needed
```

#### Download Events
Get personalized event data:

```typescript
const events = await client.tournaments.download(
  {
    accountId: "your-account-id",
    region: "EU",
    platform: "Windows",
  },
  "fortniteToken"
);
```

---

### Power Rankings - **NEW**

Epic's own competitive Power Rankings ladder — the same figure shown in the in-game Compete tab and on Fortnite's competitive site. Read live from Epic's events service; nothing here is computed by the API or taken from a third-party tracker.

Top 10,000 players (100 pages x 100), chapter-scoped (e.g. `"C7 Power Rankings"`). Epic publishes the ladder as a periodic snapshot — every entry on every page carries the same `sessionHistory[0].endTime`, which is that snapshot's date. The API re-fetches Epic hourly and rebuilds the search index every 2 hours.

#### Leaderboard

```typescript
const board = await client.powerRankings.getLeaderboard({ page: 0 });

const top = board.entries[0];
console.log(top.rank);                              // 1
console.log(top.pointsEarned);                      // PR score
console.log(top.sessionHistory[0].trackedStats);    // PR, countingEvents (max 20), peakPR, deltaPR, peakPerf
console.log(top.teamAccountDisplayNames);           // display names, already resolved
```

Pass a token **and** the matching `accountId` to also get that player's own entry as `playerEntry`, even when they fall outside the requested page:

```typescript
const board = await client.powerRankings.getLeaderboard(
  { page: 0, accountId: "your-account-id" },
  "fortniteToken"
);
console.log(board.playerEntry); // null when unranked
```

#### Look up one player — **no token**

```typescript
const found = await client.powerRankings.search("scroll", 3);
console.log(found.results[0]); // { accountId, displayName, rank, score, countingEvents, peakPr, deltaPr }

const archived = await client.powerRankings.getFromArchive("accountId");
console.log(archived.rank, archived.bestRank, archived.seasonLabel, archived.lastUpdated);
```

#### Look up one player — **token required**

`getPlayer()` needs the `x-fortnite-token` of the player being looked up. Epic rejects the underlying `teamAccountIds` filter under service auth, so a token-less call returns **400** for every account, including accounts inside the top 10,000. With the token it resolves players ranked beyond the top 10,000 as well.

```typescript
const entry = await client.powerRankings.getPlayer("displayNameOrAccountId", "fortniteToken");
console.log(entry.rank, entry.pointsEarned, entry.trackedStats);
```

> **Note:** PR is a rolling aggregate of a player's best 20 events (`countingEvents` caps at 20). Epic does not publish how much any individual tournament contributed, so there is no per-event PR figure in this data.

---

### Quests - **NEW**

Access player quest progress, XP, and account level information.

```typescript
// Get quest data for an account
const quests = await client.quests.getQuests(
  "accountId",
  "fortniteToken"
);

// Returns comprehensive data:
// - Active quest progress
// - Account XP and level
// - Playtime statistics
// - Quest rewards
```

**Authentication Required**: User's personal Fortnite OAuth token

---

### Profiles

Player profile information and statistics.

```typescript
// Get profile by display name
const profile = await client.profiles.getByName("PlayerName");

// Get profile statistics
const stats = await client.profiles.getStats("accountId");
```

---

### Calendar

Fortnite in-game calendar and season information.

```typescript
// Get current season info
const season = await client.calendar.getCurrentSeason();

// Returns: Season number, start/end dates, and more
```

---

### Bundles

Fortnite game asset bundles and cosmetics.

```typescript
// Get all available bundles
const bundles = await client.bundles.getAll();
```

---

### Stats

Player stats by Epic account ID.

```typescript
// All stats of one player, optionally limited to a time range (Unix timestamps in seconds)
const stats = await client.stats.getPlayerStats("accountId", {
  startTime: 1756684800,
  endTime: 1759190400,
});

// Several players at once — `stats` (the exact stat keys) is required
const bulk = await client.stats.getBulkStats(["id1", "id2"], {
  stats: ["br_kills_keyboardmouse_m0_playlist_defaultsolo"],
  startTime: 1756684800, // optional, same meaning as in getPlayerStats()
  endTime: 1759190400,
});
```

Private or unknown accounts are left out of the bulk result instead of failing the call.
A stat key that does not exist fails the whole bulk request (400 `stat_not_found`) — not every
stat exists for every mode (e.g. `placetop10` exists for solo but not for duo).

---

### Weapons

Comprehensive weapon data including stats and metadata.

```typescript
// Get all weapons
const weapons = await client.weapons.getAll();

// Includes: Damage, fire rate, reload time, rarity, and more
```

---

### OAuth

OAuth authentication flow helpers for obtaining user tokens.

```typescript
// Start OAuth flow
const flow = await client.oauth.startFlow();
console.log(flow.verificationUri); // Show this URL to the user

// Complete OAuth flow
const authData = await client.oauth.completeFlow(flow.flowId);
console.log(authData.accessToken); // User's Fortnite token
console.log(authData.deviceAuth); // Device auth credentials

// Refresh token
const refreshed = await client.oauth.refreshToken(authData.refreshToken);
```

---

### Parsing

Parse Fortnite replay files to extract match data.

```typescript
// Parse a single replay file
const replayData = await client.parsing.parseReplay(fileBuffer);

// Parse multiple replays
const batchResults = await client.parsing.parseBatch([file1, file2, file3]);
```

---

### Account - **NEW**

Comprehensive account lookup and management with cross-platform support.

#### Lookup by Account ID
```typescript
const account = await client.account.getById('accountId123');
// Returns: { id, displayName, externalAuths }
```

#### Lookup by Display Name
```typescript
const account = await client.account.getByDisplayName('Ninja');
// Returns: Epic account information
```

#### Cross-Platform Lookup
Search for accounts by platform usernames (PSN, Xbox, Steam, Nintendo, Twitch, GitHub):

```typescript
// Find by PSN username
const account = await client.account.getByExternalDisplayName(
  'psn',
  'PSN_Username',
  true  // case insensitive
);

// Find by Xbox gamertag
const xboxAccount = await client.account.getByExternalDisplayName(
  'xbl',
  'Xbox_Gamertag',
  false  // case sensitive
);
```

**Supported Platforms:**
- `psn` - PlayStation Network
- `xbl` - Xbox Live
- `steam` - Steam
- `nintendo` - Nintendo Switch
- `twitch` - Twitch
- `github` - GitHub

#### Bulk Operations
Process multiple accounts efficiently:

```typescript
// Bulk account lookup (max 100)
const accounts = await client.account.getBulk([
  'accountId1',
  'accountId2',
  'accountId3'
]);

// Bulk external display name lookup
const accounts = await client.account.getBulkExternalDisplayNames({
  lookups: [
    { externalAuthType: 'psn', displayName: 'PSNUser1' },
    { externalAuthType: 'xbl', displayName: 'XboxUser1' },
    { externalAuthType: 'steam', displayName: 'SteamUser1' }
  ]
});

// Bulk external ID lookup
const accounts = await client.account.getBulkExternalIds({
  lookups: [
    { externalAuthType: 'psn', externalId: 'psn-id-123' },
    { externalAuthType: 'xbl', externalId: 'xbl-id-456' }
  ]
});
```

#### External Authentications
Get platform connection information:

```typescript
// List all linked platforms
const auths = await client.account.getExternalAuths('accountId123');
// Returns: Array of all connected platforms

// Get specific platform connection
const psnAuth = await client.account.getExternalAuth('accountId123', 'psn');
// Returns: PSN-specific connection details
```

---

### News

The in-game lobby news carousel (Epic's "message of the day"), fetched live from Epic as a
generic account and cached 10 minutes, plus the emergency notices. Pro and Custom plans.

```typescript
// Battle Royale lobby news — optional language and platform (default en / Windows)
const br = await client.news.getBRNews();
const brFr = await client.news.getBRNews("fr", "PS5");
// br.motds[0] → { id, position, title, body, tileTitle, image, tileImage,
//                  images, tileImages, buttons: [{ text, action, offerId, linkId }], contentHash }

// Fortnite Festival has its own rotation
const festival = await client.news.getFestivalNews();

// Save the World / Creative: Epic currently serves its general lobby rotation for both
const stw = await client.news.getSTWNews();
const creative = await client.news.getCreativeNews();

// Emergency notices (warning banners), e.g. a mode leaving
const notices = await client.news.getNotices();

// Everything at once: { br, stw, creative, festival, notices }
const all = await client.news.getAllNews("en", "Android");
```

Epic personalises the carousel per player, so a real account may see a slightly different set.

---

### Cosmetics - **NEW**

Browse and search the complete Fortnite cosmetics catalog.

#### Get All Cosmetics
```typescript
const cosmetics = await client.cosmetics.getAll({
  page: 1,
  pageSize: 50,
  type: 'outfit',  // outfit, backpack, pickaxe, glider, emote, wrap, music, etc.
  rarity: 'legendary',  // common, uncommon, rare, epic, legendary, mythic
  set: 'Dark Series'
});
// Returns: Paginated list with item details
```

#### Get Cosmetic by ID
```typescript
const item = await client.cosmetics.getById('CID_123_Athena');
// Returns: Detailed cosmetic information
```

#### Search Cosmetics
```typescript
const results = await client.cosmetics.search('galaxy', {
  page: 1,
  pageSize: 20,
  type: 'outfit'
});
// Search by name or description
```

#### Get New Cosmetics
```typescript
const newItems = await client.cosmetics.getNew({
  page: 1,
  pageSize: 50
});
// Returns: Recently added cosmetics
```

---

### Crew - **NEW**

Fortnite Crew subscription pack information.

```typescript
// Get current month's Crew Pack
const current = await client.crew.getCurrent();
// Returns: Current crew pack with cosmetics and details

// Get Crew Pack history
const history = await client.crew.getHistory();
// Returns: All previous crew packs
```

---

### Map - **NEW**

Current and historical Fortnite map data.

```typescript
// Get current map with POIs
const map = await client.map.getCurrent();
// Returns: Map data with points of interest

// Get map image URL
const mapImage = await client.map.getImage();
// Returns: Current map image URL

// Get historical map data
const history = await client.map.getHistory();
// Returns: Previous map versions
```

---

### Sprites - **NEW**

Seasonal Sprites catalog (Chapter 7 Season 3 extraction mechanic) — every sprite family and variant with rarity, icons, boons, and **live drop rates**. Drop weights include Epic's live hotfix overlay, so Power-Hour / "More Gem Sprites!" rotations show up without waiting for a game update.

```typescript
// Get the full catalog (families, variants, drop rates, level-up curve, event weight sets)
const catalog = await client.sprites.getSprites();
// catalog.data.sprites[0].variants[1].dropChancePercent -> e.g. 2 (% within the family)

// Only Gold variants across all families
const gold = await client.sprites.getSprites({ variant: "gold" });

// Search by name, filter by rarity
const ducks = await client.sprites.getSprites({ search: "duck" });
const legendaries = await client.sprites.getSprites({ rarity: "legendary" });

// One family — by family id, variant id, or display name
const duck = await client.sprites.getSprite("DuckSprite");

// All SpriteBoons perks with names and descriptions
const boons = await client.sprites.getBoons();
```

---

### Playlists - **NEW**

Fortnite playlists and game modes.

```typescript
// Get all playlists
const allPlaylists = await client.playlists.getAll();
// Returns: All game modes and playlists

// Get active playlists only
const active = await client.playlists.getActive();
// Returns: Currently available playlists

// Get specific playlist
const playlist = await client.playlists.getById('Playlist_DefaultSolo');
// Returns: Detailed playlist information
```

---

### FN (Fortnite Game) - **NEW**

Fortnite-specific game data including inventory, features, and settings.

#### Battle Royale Inventory
Get player V-Bucks and in-game currency:

```typescript
const inventory = await client.fn.getBRInventory('accountId123');
// Returns: { stash: { globalcash: 1250 } }
console.log(`Player has ${inventory.stash.globalcash} V-Bucks`);
```

#### Storefront Keychain
Get encryption keys for storefront data:

```typescript
const keychain = await client.fn.getKeychain();
// Returns: Storefront encryption keychain
```

#### Purchase Receipts
Get player purchase history:

```typescript
const receipts = await client.fn.getReceipts('accountId123');
// Returns: Array of purchase receipts
```

#### Enabled Features
Get currently active game features:

```typescript
const features = await client.fn.getEnabledFeatures();
// Returns: Currently enabled game features
```

#### Version Check
Validate game client version:

```typescript
const versionCheck = await client.fn.checkVersion(
  'Windows',
  '++Fortnite+Release-30.40-CL-35235494-Windows'
);
// Returns: { type: 'NO_UPDATE' } or update information
```

#### Privacy Settings (Requires User Token)
Manage player privacy settings:

```typescript
// Get privacy settings
const privacy = await client.fn.getPrivacySettings(
  'accountId123',
  'fortniteToken'
);

// Update privacy settings
await client.fn.updatePrivacySettings(
  'accountId123',
  {
    optOutOfPublicLeaderboards: true
  },
  'fortniteToken'
);
```

#### Entitlement (Requires User Token)
Check and request Fortnite access:

```typescript
// Check if user has Fortnite access
const check = await client.fn.checkEntitlement('fortniteToken');

// Request Fortnite access
await client.fn.requestEntitlement('accountId123', 'fortniteToken');
```

---

## 🔐 Authentication

Some endpoints require user-specific authentication:

### Endpoints Requiring User Token:
- `client.quests.getQuests()`
- `client.tournaments.getTracker()`
- `client.tournaments.checkEligibility()`
- `client.tournaments.download()`
- `client.fn.getPrivacySettings()`
- `client.fn.updatePrivacySettings()`
- `client.fn.checkEntitlement()`
- `client.fn.requestEntitlement()`

**How to obtain user tokens:**

1. Use the OAuth flow:
```typescript
const flow = await client.oauth.startFlow();
// Direct user to flow.verificationUri
const auth = await client.oauth.completeFlow(flow.flowId);
// Use auth.accessToken as the fortniteToken parameter
```

---

## 🚀 Advanced Usage

### Custom Base URL

```typescript
const client = new FortniteAPI({
  apiKey: "your-api-key",
  baseUrl: "https://custom-api-url.com/api",
});
```

### Error Handling

```typescript
import { FortniteAPIError } from "@yaelouuu/fortnite-api";

try {
  const shop = await client.shop.getCurrent();
} catch (error) {
  if (error instanceof FortniteAPIError) {
    console.error(`API Error: ${error.message}`);
    console.error(`Status Code: ${error.status}`);
    console.error(`Details:`, error.data);
  }
}
```

---

## 📖 Documentation

- **Full API Documentation (Swagger)**: https://documentation.api-fortnite.com/documentation
- **SDK Documentation**: https://sdk.api-fortnite.com/
- **Every endpoint (generated reference)**: https://sdk.api-fortnite.com/#/reference
- **Support**: https://api-fortnite.com

---

## 📝 License

MIT

---

## 🆕 Changelog

### v9.4.0 (2026-12-06)
- ✨ **`client.endpoints`: every route of the public API**, one method each (198 routes), generated from the
  API's OpenAPI document by `codegen/generate.mjs`, with typed parameters, bodies and responses (`Schemas`).
  New routes include the 3D shop, cosmetic media, map objects, islands, AES, custom matches, identity,
  observer sessions, `/replays/{matchId}/parse/tracks` and treasure.
- ✨ `ROUTES`: the list of routes this version was generated from, with plans and credit costs.
- ⚠️ `tournaments.getLeaderboardV2()` deprecated: its route was removed from the API.
- 🐛 README: `FortniteAPIError` exposes `status` (not `statusCode`).
- Nothing removed or renamed: every 9.3.0 method works as before.

### v9.3.0 (2026-09-30)
- 🐛 **`stats.getBulkStats()` requires `options.stats`.** It was optional in the SDK, but the API
  has always rejected a bulk request without stat keys (400). Missing or empty `stats` /
  `accountIds` now throw before any request is sent.
- ✨ `stats.getBulkStats()` takes `startTime` / `endTime` (Unix seconds), like `getPlayerStats()`.

### v9.2.0 (2026-09-27)
- 🐛 **News now returns the live lobby news.** `/api/v1/news*` used to return Epic's legacy CMS
  news blocks, which Epic stopped updating in 2020–2023. They now return the carousel the game
  shows today, with a new shape (`NewsFeed`: `motds[]` with title, body, images, shop/island
  buttons). The old `NewsResponse`/`BRNews`/`STWNews`/`CreativeNews` types are deprecated aliases.
- ✨ `news.getFestivalNews()`, `news.getNotices()`; every news method takes an optional `platform`.
- ⚠️ `battlepass.getBattlePass()` deprecated — its endpoint never returned the Battle Pass.

### v4.3.0 (2026-01-08)
- ✨ **NEW** `NewsResource` with 4 methods:
  - Battle Royale news
  - Save The World news
  - Creative news
  - All news in one call
- ✨ **NEW** `CosmeticsResource` with 4 methods:
  - Browse all cosmetics with filters (type, rarity, set)
  - Search cosmetics by name
  - Get cosmetic by ID
  - Get newly added cosmetics
- ✨ **NEW** `CrewResource` with 2 methods:
  - Current Crew Pack
  - Crew Pack history
- ✨ **NEW** `MapResource` with 3 methods:
  - Current map with POIs
  - Map image URL
  - Historical map data
- ✨ **NEW** `PlaylistsResource` with 3 methods:
  - All playlists/game modes
  - Active playlists only
  - Specific playlist by ID
- 📝 Comprehensive TypeScript types for all new endpoints
- 🎯 Complete SDK coverage for all API endpoints
- ✅ 100% backward compatible

### v4.2.0 (2026-01-06)
- ✨ **NEW** `AccountResource` with 8 methods:
  - Account lookups by ID, display name, and external platforms
  - Cross-platform search (PSN, Xbox, Steam, Nintendo, Twitch, GitHub)
  - Bulk operations (up to 100 accounts)
  - External authentication management
- ✨ **NEW** `FNResource` with 9 methods:
  - BR inventory (V-Bucks)
  - Storefront keychain
  - Purchase receipts
  - Enabled features
  - Version checking
  - Privacy settings management
  - Entitlement checking
- 📝 Comprehensive TypeScript types for all new endpoints
- 🎯 Full JSDoc documentation
- ✅ 100% backward compatible

### v4.1.0
- ✨ Added `WeaponsResource` with weapon stats and metadata
- 🐛 Various bug fixes and improvements

### v4.0.0
- ✨ Added `QuestsResource` with `getQuests()` method
- ✨ Added `getLeaderboardV2()` method to `TournamentsResource`
- 🐛 Fixed typo in `battlepass` property name
- 📝 Comprehensive JSDoc documentation for all resources
- 🎯 Full TypeScript type coverage
