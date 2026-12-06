import { ShopResource } from "./resources/shop";
import { TournamentsResource } from "./resources/tournaments";
import { ProfilesResource } from "./resources/profiles";
import { CalendarResource } from "./resources/calendar";
import { FortniteAPIError } from "./errors";
import { BundlesResource } from "./resources/bundles";
import { OauthResource } from "./resources/oauth";
import { ParsingResource } from "./resources/parsing";
import { ReplaysResource } from "./resources/replays";
import { WeaponsResource } from "./resources/weapons";
import { BattlePassResource } from "./resources/battlepass";
import { QuestsResource } from "./resources/quests";
import { AccountResource } from "./resources/account";
import { FNResource } from "./resources/fn";
import { FriendsResource } from "./resources/friends";
import { StatsResource } from "./resources/stats";
import { EventsResource } from "./resources/events";
import { NewsResource } from "./resources/news";
import { CosmeticsResource } from "./resources/cosmetics";
import { CrewResource } from "./resources/crew";
import { MapResource } from "./resources/map";
import { PlaylistsResource } from "./resources/playlists";
import { SpritesResource } from "./resources/sprites";
import { PowerRankingsResource } from "./resources/powerrankings";
import { Endpoints } from "./generated/endpoints";

export interface ClientOptions {
  apiKey: string;
  baseUrl?: string;
}

/** Per-call options of the generated `client.endpoints` methods. */
export interface RequestOptions {
  /** A player's Fortnite token, sent as `x-fortnite-token` (routes that act for a player need it). */
  fortniteToken?: string;
  /** Extra headers for this call. */
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export class FortniteAPI {
  private apiKey: string;
  private baseUrl: string;

  // Resources
  public shop: ShopResource;
  public tournaments: TournamentsResource;
  public profiles: ProfilesResource;
  public calendar: CalendarResource;
  public bundles: BundlesResource;
  public oauth: OauthResource;
  public parsing: ParsingResource;
  public replays: ReplaysResource;
  public weapons: WeaponsResource;
  public battlepass: BattlePassResource;
  public quests: QuestsResource;
  public account: AccountResource;
  public fn: FNResource;
  public friends: FriendsResource;
  public stats: StatsResource;
  public events: EventsResource;
  public news: NewsResource;
  public cosmetics: CosmeticsResource;
  public crew: CrewResource;
  public map: MapResource;
  public playlists: PlaylistsResource;
  public sprites: SpritesResource;
  public powerRankings: PowerRankingsResource;

  /**
   * Every route of the public API, one method each, generated from the API's OpenAPI document
   * (`ROUTES` lists them). The resources above stay the hand-written way in; both call the same API.
   */
  public endpoints: Endpoints;

  constructor(options: ClientOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = options.baseUrl || "https://prod.api-fortnite.com/api";
    // this.baseUrl = options.baseUrl || "http://localhost:4321/api/v1";

    // Initialize resources
    this.shop = new ShopResource(this);
    this.tournaments = new TournamentsResource(this);
    this.profiles = new ProfilesResource(this);
    this.calendar = new CalendarResource(this);
    this.bundles = new BundlesResource(this);
    this.oauth = new OauthResource(this);
    this.parsing = new ParsingResource(this);
    this.replays = new ReplaysResource(this);
    this.weapons = new WeaponsResource(this);
    this.battlepass = new BattlePassResource(this);
    this.quests = new QuestsResource(this);
    this.account = new AccountResource(this);
    this.fn = new FNResource(this);
    this.friends = new FriendsResource(this);
    this.stats = new StatsResource(this);
    this.events = new EventsResource(this);
    this.news = new NewsResource(this);
    this.cosmetics = new CosmeticsResource(this);
    this.crew = new CrewResource(this);
    this.map = new MapResource(this);
    this.playlists = new PlaylistsResource(this);
    this.sprites = new SpritesResource(this);
    this.powerRankings = new PowerRankingsResource(this);
    this.endpoints = new Endpoints(this);
  }

  /**
   * The call behind every `client.endpoints` method: fills the path, adds the query, sends JSON or a file,
   * and reads JSON, text or bytes back depending on what the route answers.
   * @internal
   */
  async send<T>(
    method: string,
    template: string,
    queryNames: string[],
    args: Record<string, any> | undefined,
    options: RequestOptions = {}
  ): Promise<T> {
    const a = args || {};
    const path = template.replace(/\{(\w+)\}/g, (_, key: string) => {
      const v = a[key];
      if (v === undefined || v === null || v === "") {
        throw new FortniteAPIError(`Missing path parameter "${key}" for ${method} ${template}`, 0);
      }
      return encodeURIComponent(String(v));
    });
    const query = new URLSearchParams();
    for (const key of queryNames) {
      const v = a[key];
      if (v === undefined || v === null) continue;
      if (Array.isArray(v)) v.forEach((x) => query.append(key, String(x)));
      else query.append(key, String(v));
    }
    // baseUrl ends at /api (https://prod.api-fortnite.com/api); the routes carry their full path.
    const origin = this.baseUrl.replace(/\/+$/, "").replace(/\/api$/, "");
    const url = origin + path + (query.toString() ? `?${query}` : "");

    const headers: Record<string, string> = { "x-api-key": this.apiKey };
    if (options.fortniteToken) headers["x-fortnite-token"] = options.fortniteToken;
    let body: any;
    if (a.file !== undefined) {
      const form = new FormData();
      form.append("file", a.file);
      body = form;
    } else if (a.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(a.body);
    }

    const response = await fetch(url, {
      method,
      headers: { ...headers, ...options.headers },
      body,
      signal: options.signal,
    });

    if (!response.ok) {
      let errorData: any;
      try {
        errorData = await response.json();
      } catch {
        errorData = { error: "Request failed" };
      }
      throw new FortniteAPIError(
        errorData.error || errorData.detail || errorData.title || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }
    if (response.status === 204) return undefined as T;
    const type = response.headers.get("content-type") || "";
    if (type.includes("json")) return (await response.json()) as T;
    if (type.startsWith("text/")) return (await response.text()) as unknown as T;
    return (await response.arrayBuffer()) as unknown as T;
  }

  /**
   * Internal method to make HTTP requests
   */
  async request<T>(
    endpoint: string,
    options: RequestInit = {},
    version: "v1" | "v2" = "v1"
  ): Promise<T> {
    const url = `${this.baseUrl}/${version}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        "x-api-key": this.apiKey,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      let errorData: any;
      try {
        errorData = await response.json();
      } catch {
        errorData = { error: "Request failed" };
      }

      throw new FortniteAPIError(
        errorData.error || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }

    const data = await response.json();
    return data as T;
  }

  /**
   * Internal method for binary (application/octet-stream) downloads
   */
  async requestBinary(
    endpoint: string,
    version: "v1" | "v2" = "v1"
  ): Promise<ArrayBuffer> {
    const url = `${this.baseUrl}/${version}${endpoint}`;

    const response = await fetch(url, {
      headers: {
        "x-api-key": this.apiKey,
      },
    });

    if (!response.ok) {
      let errorData: any;
      try {
        errorData = await response.json();
      } catch {
        errorData = { error: "Request failed" };
      }
      throw new FortniteAPIError(
        errorData.error || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }

    return response.arrayBuffer();
  }

  /**
   * Internal method for multipart/form-data requests (file uploads)
   */
  async requestMultipart<T>(
    endpoint: string,
    formData: FormData,
    version: "v1" | "v2" = "v1"
  ): Promise<T> {
    const url = `${this.baseUrl}/${version}${endpoint}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "x-api-key": this.apiKey,
        // Don't set Content-Type - browser/node will set it with boundary
      },
      body: formData,
    });

    if (!response.ok) {
      let errorData: any;
      try {
        errorData = await response.json();
      } catch {
        errorData = { error: "Request failed" };
      }

      throw new FortniteAPIError(
        errorData.error || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }

    const data = await response.json();
    return data as T;
  }
}
