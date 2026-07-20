import { ApiError } from "@/errors.js";
import type { Incident, QueryParams, QueryResult, SuggestedDashboards, TopologyGraph } from "@/types.js";
import type { QeetLogsClientConfig } from "./config.js";

const DEFAULT_BASE_URL = "https://api.logs.qeet.in";

/**
 * A browser client for the Qeet Logs query/admin API. Read-oriented: LogQL++
 * queries, investigation reads, and a live-tail URL builder. Every method rejects
 * with an `ApiError` on failure.
 */
export class QeetLogsClient {
  private readonly baseUrl: string;
  private readonly cfg: QeetLogsClientConfig;
  private readonly fetchImpl: typeof fetch;

  constructor(cfg: QeetLogsClientConfig = {}) {
    this.cfg = cfg;
    this.baseUrl = (cfg.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.fetchImpl = cfg.fetch ?? globalThis.fetch.bind(globalThis);
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  /** Resolves the current auth token (from `getToken` or `token`). */
  async resolveToken(): Promise<string | undefined> {
    if (this.cfg.getToken) return this.cfg.getToken();
    return this.cfg.token;
  }

  private async authHeaders(): Promise<Record<string, string>> {
    // The query API authenticates with X-Qeet-Api-Key, so the API key is the
    // primary credential; a Qeet ID Bearer JWT is a fallback (accepted on the
    // admin routes / OIDC-enabled deployments).
    if (this.cfg.apiKey) return { "x-qeet-api-key": this.cfg.apiKey };
    const token = await this.resolveToken();
    if (token) return { authorization: `Bearer ${token}` };
    return {};
  }

  private async get<T>(path: string, query?: Record<string, string | number | undefined>): Promise<T> {
    const url = new URL(path, this.baseUrl + "/");
    for (const [k, v] of Object.entries(query ?? {})) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
    const res = await this.fetchImpl(url.toString(), {
      method: "GET",
      headers: { accept: "application/json", ...(await this.authHeaders()) },
      credentials: "include",
    });
    const requestId = res.headers.get("x-request-id") ?? undefined;
    const text = await res.text();
    if (res.status >= 300) {
      let code = "";
      let message = "";
      try {
        const env = JSON.parse(text) as { error?: unknown };
        if (typeof env.error === "string") message = env.error;
        else if (env.error && typeof env.error === "object") {
          const e = env.error as { code?: string; message?: string };
          code = e.code ?? "";
          message = e.message ?? "";
        }
      } catch {
        // non-JSON body
      }
      throw new ApiError({
        status: res.status,
        code: code || `http_${res.status}`,
        message: message || `request failed with status ${res.status}`,
        requestId,
      });
    }
    return (text ? JSON.parse(text) : undefined) as T;
  }

  /** Runs a LogQL++ query (GET /v1/query). Filters/limit/time-range live in `q`. */
  query(params: QueryParams): Promise<QueryResult> {
    return this.get<QueryResult>("/v1/query", { q: params.q });
  }

  /** Service dependency graph + blast radius (GET /v1/topology). */
  topology(params: { sinceSeconds?: number; service?: string } = {}): Promise<TopologyGraph> {
    return this.get<TopologyGraph>("/v1/topology", { since: params.sinceSeconds, service: params.service });
  }

  /** Correlated incident feed (GET /v1/incidents). */
  async incidents(params: { status?: string; service?: string; limit?: number } = {}): Promise<Incident[]> {
    const res = await this.get<{ count: number; incidents: Incident[] }>("/v1/incidents", {
      status: params.status,
      service: params.service,
      limit: params.limit,
    });
    return res.incidents ?? [];
  }

  /**
   * Ranked, ready-to-save dashboard suggestions derived from the tenant's activity
   * over the trailing `windowSeconds` (default 3600 on the server)
   * (GET /v1/admin/dashboards/suggested). Requires the `logs:admin` scope.
   */
  suggestedDashboards(windowSeconds?: number): Promise<SuggestedDashboards> {
    return this.get<SuggestedDashboards>("/v1/admin/dashboards/suggested", { window: windowSeconds });
  }

  /**
   * Builds the live-tail WebSocket URL for a `TAIL …` statement. The query API
   * authenticates the tail with the `X-Qeet-Api-Key` credential, but the browser
   * `WebSocket` API can't set request headers — so the key is passed as an
   * `api_key` query param instead (the query API's documented browser-tail auth).
   * If only a Qeet ID Bearer token is configured it is appended as `access_token`
   * for deployments that resolve the upgrade from a token or same-site cookie.
   */
  tailUrl(tailQuery: string, token?: string): string {
    const wsBase = this.baseUrl.replace(/^http/, "ws");
    const u = new URL("/v1/query/tail", wsBase);
    u.searchParams.set("q", tailQuery);
    if (this.cfg.apiKey) u.searchParams.set("api_key", this.cfg.apiKey);
    else if (token) u.searchParams.set("access_token", token);
    return u.toString();
  }
}
