import { FortniteAPI } from "../client";
import {
  PlayerStats,
  BulkStatsRequest,
  BulkStatsResponse,
  LeaderboardResponse,
  LeaderboardOptions,
} from "../types";

/**
 * Stats Resource
 * Handles player statistics queries
 */
export class StatsResource {
  constructor(private client: FortniteAPI) {}

  /**
   * Get player stats with optional filters
   * @param accountId - Account ID
   * @param options - Query options
   * @param fortniteToken - Optional user Fortnite token
   * @returns Player statistics
   */
  async getPlayerStats(
    accountId: string,
    options?: {
      /** Unix timestamp (e.g. 1773900001). NOT an ISO date string. */
      startTime?: string | number;
      /** Unix timestamp (e.g. 1782950340). NOT an ISO date string. */
      endTime?: string | number;
      stats?: string[];
    },
    fortniteToken?: string
  ): Promise<PlayerStats> {
    const headers: Record<string, string> = {};
    if (fortniteToken) {
      headers["x-fortnite-token"] = fortniteToken;
    }

    const queryParams = new URLSearchParams();
    if (options?.startTime) queryParams.append("startTime", String(options.startTime));
    if (options?.endTime) queryParams.append("endTime", String(options.endTime));
    if (options?.stats) queryParams.append("stats", options.stats.join(","));

    const query = queryParams.toString();
    const url = `/stats/${accountId}${query ? `?${query}` : ""}`;

    return this.client.request<PlayerStats>(url, { headers }, "v2");
  }

  /**
   * Get bulk stats for multiple players
   * @param accountIds - Array of account IDs (at least one)
   * @param options - `stats` is required: the exact stat keys to fetch (bulk cannot return
   *   every stat; use getPlayerStats() for a full listing). One key that does not exist fails
   *   the whole request with 400 stat_not_found. `startTime`/`endTime` limit the stats to a
   *   period, exactly like getPlayerStats().
   * @param fortniteToken - Optional user Fortnite token
   * @returns Array of player statistics. Private or unknown accounts are omitted, not errors.
   */
  async getBulkStats(
    accountIds: string[],
    options: {
      stats: string[];
      /** Unix timestamp in seconds (e.g. 1773900001). NOT an ISO date string. */
      startTime?: string | number;
      /** Unix timestamp in seconds (e.g. 1782950340). NOT an ISO date string. */
      endTime?: string | number;
    },
    fortniteToken?: string
  ): Promise<BulkStatsResponse[]> {
    if (!accountIds?.length) {
      throw new Error("getBulkStats: accountIds must contain at least one account ID");
    }
    if (!options?.stats?.length) {
      throw new Error(
        "getBulkStats: options.stats is required — a non-empty array of stat keys, e.g. [\"br_kills_keyboardmouse_m0_playlist_defaultsolo\"]"
      );
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (fortniteToken) {
      headers["x-fortnite-token"] = fortniteToken;
    }

    const body: BulkStatsRequest = {
      accountIds,
      stats: options.stats,
    };
    if (options.startTime !== undefined) body.startTime = Number(options.startTime);
    if (options.endTime !== undefined) body.endTime = Number(options.endTime);

    return this.client.request<BulkStatsResponse[]>(
      "/stats/bulk",
      {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      },
      "v2"
    );
  }

  /**
   * Get leaderboard for specific stat
   * @param stat - Stat name to query
   * @param options - Query options
   * @param fortniteToken - Optional user Fortnite token
   * @returns Leaderboard data
   */
  async getLeaderboard(
    stat: string,
    options?: LeaderboardOptions,
    fortniteToken?: string
  ): Promise<LeaderboardResponse> {
    const headers: Record<string, string> = {};
    if (fortniteToken) {
      headers["x-fortnite-token"] = fortniteToken;
    }

    const queryParams = new URLSearchParams();
    if (options?.limit) queryParams.append("limit", options.limit.toString());
    if (options?.offset)
      queryParams.append("offset", options.offset.toString());
    if (options?.window) queryParams.append("window", options.window);

    const query = queryParams.toString();
    const url = `/stats/leaderboard/${stat}${query ? `?${query}` : ""}`;

    return this.client.request<LeaderboardResponse>(url, { headers }, "v2");
  }
}
