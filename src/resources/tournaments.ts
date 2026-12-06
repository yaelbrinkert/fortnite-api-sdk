import { FortniteAPI } from "../client";
import {
  Tournament,
  Leaderboard,
  TournamentTrackerResponse,
  TournamentEligibilityResponse,
  EventTokenEligibilityResponse,
  CashPrizesResponse,
  PayoutTable,
  PlayerSession,
} from "../types";

export class TournamentsResource {
  constructor(private client: FortniteAPI) {}

  /**
   * Get currently active and upcoming tournaments, enriched with CMS metadata
   */
  async getCurrent(): Promise<any> {
    return this.client.request("/events/global");
  }

  /**
   * Get all tournaments including past ones, enriched with CMS metadata
   */
  async getPast(): Promise<any> {
    return this.client.request("/events/global/history");
  }

  /**
   * Get global events with metadata (alias for getCurrent)
   */
  async getGlobal(): Promise<any> {
    return this.client.request("/events/global");
  }

  async getSessions(params: { eventId: string }): Promise<any> {
    const { eventId } = params;
    return this.client.request(`/events/sessions?eventId=${eventId}`);
  }

  /**
   * Download events for a specific account
   * Requires user's own Fortnite token
   * @param params.accountId - Epic Games Account ID
   * @param params.region - Region (EU, NAE, NAW, etc.)
   * @param params.platform - Platform (Windows, PlayStation, etc.)
   * @param fortniteToken - User's Fortnite access token (from OAuth flow)
   */
  async download(
    params: {
      accountId: string;
      region: string;
      platform: string;
    },
    fortniteToken: string,
  ): Promise<any> {
    const query = new URLSearchParams({
      accountId: params.accountId,
      region: params.region,
      platform: params.platform,
    }).toString();

    return this.client.request(`/events/player?${query}`, {
      headers: {
        "x-fortnite-token": fortniteToken,
      },
    });
  }

  /**
   * Get tournament leaderboard
   *
   * The `leaderboardDef` parameter serves two distinct purposes depending on the tournament type:
   *
   * **1. Ranked Cup (rank-tier leaderboards)**
   * Pass the rank-tier def ID found in `eventWindow.metadata.defaultLeaderboardByRank`.
   * The server resolves this to a different internal window ID to return rank-filtered results.
   * Example: `"ranked_br_division_7"`
   *
   * **2. Cumulative leaderboard**
   * Pass the cumulative def ID found in `eventWindow.scoreLocations` where
   * `isMainWindowLeaderboard === false`. The server forwards this as Epic's `sm=` query param,
   * returning the combined leaderboard across all sessions in the same group (e.g. Day 1 + Day 2).
   * Example: `"S40_FNCSMajor1_PlayInStage_CumulativeLeaderboardDef"`
   *
   * @param params.eventId - Event ID (e.g. `"epicgames_S40_FNCSMajor1_PlayInStage_EU"`)
   * @param params.eventWindowId - Event window ID (e.g. `"S40_FNCSMajor1_PlayInStage_Day1_EU"`)
   * @param params.page - Page number (default: 0)
   * @param params.leaderboardDef - Optional leaderboard definition ID (Ranked Cup tier or cumulative def)
   * @param params.accountId - Optional account ID — highlights that player in the response
   * @param fortniteToken - Optional user's Fortnite access token for personalized view
   */
  async getLeaderboard(
    params: {
      eventId: string;
      eventWindowId: string;
      page?: number;
      leaderboardDef?: string;
      accountId?: string;
    },
    fortniteToken?: string,
  ): Promise<Leaderboard> {
    const {
      eventId,
      eventWindowId,
      page = 0,
      leaderboardDef,
      accountId,
    } = params;

    const query = new URLSearchParams({
      eventId,
      eventWindowId,
      page: page.toString(),
    });

    if (leaderboardDef) {
      query.append("leaderboardDef", leaderboardDef);
    }

    if (accountId) {
      query.append("accountId", accountId);
    }

    const options = fortniteToken
      ? {
          headers: {
            "x-fortnite-token": fortniteToken,
          },
        }
      : undefined;

    return this.client.request<Leaderboard>(
      `/events/global/leaderboard?${query.toString()}`,
      options,
    );
  }

  /**
   * Get a player's result in one tournament window — **no user token required.**
   *
   * Returns their final `rank` (placement), `pointsEarned`, `teamAccountIds` (team
   * size is `teamAccountIds.length`) and every match they played in that window,
   * each with `sessionId`, `endTime` and `trackedStats` (`PLACEMENT_STAT_INDEX`,
   * `TEAM_ELIMS_STAT_INDEX`, `TIME_ALIVE_STAT`, `VICTORY_ROYALE_STAT`, ...).
   *
   * The lookup works by scanning leaderboard pages until the player's team is found.
   * Pass `rankHint` (their approximate final rank) to turn it into a single page
   * fetch — without it up to `maxPages` pages are scanned in order, which is slower
   * and may miss players placed beyond that point.
   *
   * Use this when you do not have the player's OAuth token. For their full history
   * across every tournament, use `client.events.getPlayerEventHistory()` (token
   * required).
   *
   * @param eventId - Event identifier (e.g. `"epicgames_S41_CashCup_DuosZB_OCE"`)
   * @param eventWindowId - Event window identifier (e.g. `"S41_CashCup_DuosZB_Event1Round1_OCE"`)
   * @param accountId - Epic account ID of any player on the team
   * @param options.rankHint - Approximate leaderboard rank, if known — makes this a single page fetch
   * @param options.maxPages - Max leaderboard pages to scan (default: 15, max: 100)
   *
   * @throws {FortniteAPIError} 404 when the player was not found within the scanned pages
   */
  async getPlayerWindowMatches(
    eventId: string,
    eventWindowId: string,
    accountId: string,
    options?: { rankHint?: number; maxPages?: number },
  ): Promise<any> {
    const params = new URLSearchParams();
    if (options?.rankHint != null) params.append("rankHint", String(options.rankHint));
    if (options?.maxPages != null) params.append("maxPages", String(options.maxPages));
    const qs = params.toString();

    return this.client.request<any>(
      `/events/${encodeURIComponent(eventId)}/${encodeURIComponent(eventWindowId)}/player/${encodeURIComponent(accountId)}/matches${qs ? `?${qs}` : ""}`,
    );
  }

  /**
   * A player's RECENT tournament sessions, grouped by event window. Epic keeps roughly
   * the last 36 hours of this data — it is not a full history. Tournament sessions
   * only: private custom-key matches never appear here.
   *
   * Sourced from Epic's player-scoped download data, which Epic only serves to the
   * player it belongs to — so `fortniteToken` is required (without it Epic returns
   * **403**). For a 180-day participation history use {@link getTracker}; for a
   * token-free lookup scoped to one tournament use {@link getPlayerWindowMatches};
   * for the match a player is in right now use {@link getPlayerSession}.
   *
   * @param accountId - Epic Games Account ID
   * @param fortniteToken - Fortnite access token of that same player (from OAuth flow)
   * @param options.after - Only matches ending at or after this UTC timestamp
   * @param options.before - Only matches ending before this UTC timestamp
   * @param options.region - Region for the events catalogue (default: EU). The sessions themselves are global.
   * @param options.platform - Platform (default: Windows)
   */
  async getPlayerMatches(
    accountId: string,
    fortniteToken: string,
    options?: {
      after?: string;
      before?: string;
      region?: string;
      platform?: string;
    },
  ): Promise<any> {
    const params = new URLSearchParams();
    if (options?.after) params.append("after", options.after);
    if (options?.before) params.append("before", options.before);
    if (options?.region) params.append("region", options.region);
    if (options?.platform) params.append("platform", options.platform);
    const qs = params.toString();

    return this.client.request<any>(
      `/events/player/${encodeURIComponent(accountId)}/matches${qs ? `?${qs}` : ""}`,
      { headers: { "x-fortnite-token": fortniteToken } },
    );
  }

  /**
   * Get tournament participation history for a player
   * Requires user's own Fortnite token
   * @param accountId - Epic Games Account ID
   * @param fortniteToken - User's Fortnite access token (from OAuth flow)
   */
  async getTracker(
    accountId: string,
    fortniteToken: string,
  ): Promise<TournamentTrackerResponse> {
    return this.client.request<TournamentTrackerResponse>(
      `/events/tracker?accountId=${accountId}`,
      {
        headers: {
          "x-fortnite-token": fortniteToken,
        },
      },
    );
  }

  /**
   * Check if a player is eligible for major tournaments
   * Requires user's own Fortnite token
   * @param accountId - Epic Games Account ID
   * @param fortniteToken - User's Fortnite access token (from OAuth flow)
   * @param options - Optional configuration for eligibility check
   * @param options.days - Number of days to check (default: 180, max: 365)
   * @param options.requiredTournaments - Required tournaments for eligibility (default: 14, max: 50)
   */
  async checkEligibility(
    accountId: string,
    fortniteToken: string,
    options?: {
      days?: number;
      requiredTournaments?: number;
    },
  ): Promise<TournamentEligibilityResponse> {
    const params = new URLSearchParams({ accountId });

    if (options?.days) {
      params.append("days", options.days.toString());
    }

    if (options?.requiredTournaments) {
      params.append(
        "requiredTournaments",
        options.requiredTournaments.toString(),
      );
    }

    return this.client.request<TournamentEligibilityResponse>(
      `/events/tracker/eligibility?${params.toString()}`,
      {
        headers: {
          "x-fortnite-token": fortniteToken,
        },
      },
    );
  }

  /**
   * Check a player's token eligibility for a specific event window.
   *
   * Verifies all token requirements (requireAllTokens, requireAnyTokens,
   * requireNoneTokensCaller, etc.) using the Epic tokens endpoint — no player
   * auth needed. Hardware/system requirements and MFA are always listed as
   * unverified since they cannot be checked remotely.
   *
   * Accepts a display name or an Epic account ID (with or without dashes).
   *
   * @param identifier - Player display name or Epic account ID
   * @param eventId - Epic event ID (e.g. `"epicgames_S40_FNCSMajor1_LCQ_EU"`)
   * @param options.eventWindowId - Optional window ID; defaults to the most relevant window (live → upcoming → latest ended)
   * @param options.fortniteToken - Optional user Fortnite token for future extended checks
   */
  async checkEventEligibility(
    identifier: string,
    eventId: string,
    options?: {
      eventWindowId?: string;
      fortniteToken?: string;
    },
  ): Promise<EventTokenEligibilityResponse> {
    const query = new URLSearchParams();

    if (options?.eventWindowId) {
      query.append("eventWindowId", options.eventWindowId);
    }

    const qs = query.toString();
    const path = `/events/tracker/eligibility/${encodeURIComponent(identifier)}/${encodeURIComponent(eventId)}${qs ? `?${qs}` : ""}`;

    const requestOptions =
      options?.fortniteToken
        ? { headers: { "x-fortnite-token": options.fortniteToken } }
        : undefined;

    return this.client.request<EventTokenEligibilityResponse>(path, requestOptions);
  }

  /**
   * Get tournament leaderboard using V2 endpoint (POST with teams body)
   *
   * This is an enhanced version of the leaderboard endpoint that accepts a POST request
   * with a teams array in the body. Use this endpoint when you need to query leaderboard
   * data for multiple teams at once or for Ranked Cups that require specific team lookups.
   *
   * **Differences from V1**:
   * - Uses POST method instead of GET
   * - Accepts teams array in request body
   * - Better suited for bulk team queries
   * - Required for certain Ranked Cup leaderboards
   *
   * **Authentication**: Optional. Include fortniteToken for personalized leaderboard views
   *
   * **API Version**: v2
   *
   * **Rate Limit**: Standard API rate limits apply
   *
   * @param params - Leaderboard query parameters
   * @param params.eventId - Event ID (e.g., "epicgames_S37_BlitzCupsAllPlatforms_BR")
   * @param params.eventWindowId - Event window ID (e.g., "S37_BlitzCupsAllPlatforms_Event1_BR")
   * @param params.leaderboardDef - Optional leaderboard definition ID (required for Ranked Cups with multiple leaderboards)
   * @param teams - Array of team member account ID arrays. Each team is an array of account IDs.
   *                For solo events: [["accountId1"], ["accountId2"]]
   *                For duo events: [["player1Id", "player2Id"], ["player3Id", "player4Id"]]
   * @param fortniteToken - Optional user's Fortnite access token for personalized leaderboard view
   *
   * @returns Promise resolving to leaderboard data with entries, ranks, and stats
   *
   * @throws {FortniteAPIError} When the request fails (invalid event, missing leaderboardDef, etc.)
   *
   * @example
   * ```typescript
   * // Get leaderboard for multiple solo players
   * const leaderboard = await client.tournaments.getLeaderboardV2(
   *   {
   *     eventId: "epicgames_S37_BlitzCupsAllPlatforms_BR",
   *     eventWindowId: "S37_BlitzCupsAllPlatforms_Event1_BR"
   *   },
   *   [
   *     ["accountId1"],
   *     ["accountId2"],
   *     ["accountId3"]
   *   ]
   * );
   *
   * // For duo tournament
   * const duoLeaderboard = await client.tournaments.getLeaderboardV2(
   *   {
   *     eventId: "epicgames_S37_DuoCup_BR",
   *     eventWindowId: "S37_DuoCup_Event1_BR"
   *   },
   *   [
   *     ["player1Id", "player2Id"],
   *     ["player3Id", "player4Id"]
   *   ]
   * );
   *
   * // For Ranked Cup with leaderboardDef
   * const rankedLeaderboard = await client.tournaments.getLeaderboardV2(
   *   {
   *     eventId: "epicgames_S37_RankedCup_BR",
   *     eventWindowId: "S37_RankedCup_Event1_BR",
   *     leaderboardDef: "ranked_br_division_7"
   *   },
   *   [["accountId1"], ["accountId2"]]
   * );
   * ```
   */
  /**
   * Get all payout tables across all event windows.
   *
   * Player-specific data is stripped — only the reward/prize structures are returned.
   * The response is an object keyed by event window ID (e.g. `"epicgames_S40_RankedCupSolo_EU_1_Elite"`).
   * Response is cached for 4 hours.
   *
   * No authentication required.
   */
  async getCashPrizes(): Promise<CashPrizesResponse> {
    return this.client.request<CashPrizesResponse>("/events/cashprizes");
  }

  /**
   * Get the payout table for a specific event window.
   *
   * @param eventWindowId - Event window identifier (e.g. `"epicgames_S40_RankedCupSolo_EU_1_Elite"`)
   *
   * @throws {FortniteAPIError} 404 if no payout table exists for the given event window
   */
  async getCashPrize(eventWindowId: string): Promise<PayoutTable> {
    return this.client.request<PayoutTable>(
      `/events/cashprize/${encodeURIComponent(eventWindowId)}`
    );
  }

  /**
   * Get top performers for a specific tracked stat across the entire leaderboard.
   * Fetches all pages in parallel so high-stat but low-placed teams are always included.
   * Response includes an `availableStats` array listing every stat key tracked in this tournament.
   * Requires pro or custom plan.
   * @param eventId - Event identifier (e.g. "epicgames_Bratwurst_Official")
   * @param eventWindowId - Event window identifier (e.g. "Bratwurst_UpperBracket_Day1")
   * @param statKey - Tracked stat key to rank by (e.g. TEAM_ELIMS_STAT_INDEX, DamageDealt, Headshots)
   * @param top - Number of teams to return (default: 10, max: 100)
   */
  async getEventStats(
    eventId: string,
    eventWindowId: string,
    statKey: string,
    top?: number,
  ): Promise<any> {
    const params = new URLSearchParams();
    if (top != null) params.append("top", String(top));
    const qs = params.toString();
    return this.client.request<any>(
      `/events/stats/${encodeURIComponent(eventId)}/${encodeURIComponent(eventWindowId)}/${encodeURIComponent(statKey)}${qs ? `?${qs}` : ""}`,
    );
  }

  /**
   * Get all tracked stats for a specific team.
   * Returns every stat tracked in this tournament for that team (total + per-game), plus their
   * rank in the requested statKey across all teams in the event.
   * Accepts an Epic account ID (32 hex chars) or display name — clan tags are stripped for matching.
   * Requires pro or custom plan.
   * @param eventId - Event identifier
   * @param eventWindowId - Event window identifier
   * @param statKey - Stat to show this team's rank in (e.g. DamageDealt, TEAM_ELIMS_STAT_INDEX)
   * @param teamIdentifier - Epic account ID or display name of any player on the team
   */
  async getTeamEventStats(
    eventId: string,
    eventWindowId: string,
    statKey: string,
    teamIdentifier: string,
  ): Promise<any> {
    return this.client.request<any>(
      `/events/stats/${encodeURIComponent(eventId)}/${encodeURIComponent(eventWindowId)}/${encodeURIComponent(statKey)}/${encodeURIComponent(teamIdentifier)}`,
    );
  }

  /**
   * @deprecated `POST /api/v2/events/leaderboard` is no longer part of the API. Use
   * `client.endpoints.eventsV2.getWindowsLeaderboard({ eventId, eventWindowId })` for a window's leaderboard, or
   * `client.tournaments.getLeaderboard(...)`.
   */
  async getLeaderboardV2(
    params: {
      eventId: string;
      eventWindowId: string;
      leaderboardDef?: string;
    },
    teams: string[][],
    fortniteToken?: string,
  ): Promise<Leaderboard> {
    const query = new URLSearchParams({
      eventId: params.eventId,
      eventWindowId: params.eventWindowId,
    });

    if (params.leaderboardDef) {
      query.append("leaderboardDef", params.leaderboardDef);
    }

    const options: RequestInit = {
      method: "POST",
      body: JSON.stringify({ teams }),
    };

    if (fortniteToken) {
      options.headers = {
        "x-fortnite-token": fortniteToken,
      };
    }

    return this.client.request<Leaderboard>(
      `/events/leaderboard?${query.toString()}`,
      options,
      "v2",
    );
  }

  /**
   * The match a consenting player is in right now — any mode: Battle Royale, Reload,
   * Ranked, or a custom-key scrim hosted by anyone. This is the only route to a player's
   * non-tournament matches: Epic exposes no match-history listing. **Custom plan.**
   *
   * The token flow authenticates as the Fortnite client, not as your application: Epic warns
   * the player, and Epic Account Services developer terms do not allow routing your users
   * through it — suited to tools a player runs for themselves, not third-party apps asking
   * other players to log in.
   *
   * Requires that player's OWN Fortnite token: it is verified against `accountId` before
   * anything is forwarded (any other account's token returns **403**). Fortnite kills every
   * other session of an account when the game launches, so a token obtained before the
   * player started playing is dead by the time they play — store the `deviceAuth` that
   * `/oauth/complete` returns and re-authenticate with `/oauth/refresh-device` on 401.
   *
   * While the player is in a game, `sessionId` is the replay match ID: pass it to the
   * replay endpoints once the match has ended. `playlist` lets you filter (e.g. scrims)
   * before parsing. Cached 10 s per account (polling faster gains nothing); Epic's own
   * party state lags the real match by about 1-2 minutes; a session ID does not change
   * during a match. Never returns the custom match key (`hasCustomKey` only) nor
   * teammates' state (account ids only). `inParty` is false when the client is offline.
   *
   * @param accountId - Epic Games Account ID
   * @param fortniteToken - That same player's Fortnite access token
   */
  async getPlayerSession(accountId: string, fortniteToken: string): Promise<PlayerSession> {
    return this.client.request<PlayerSession>(
      `/events/player/${encodeURIComponent(accountId)}/session`,
      { headers: { "x-fortnite-token": fortniteToken } },
    );
  }
}
