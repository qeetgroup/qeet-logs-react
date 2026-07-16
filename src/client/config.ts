/**
 * Configures the browser client. It talks only to the query/admin API host (the
 * browser never ingests). The query API authenticates with the `X-Qeet-Api-Key`
 * credential, so set `apiKey` — use a narrowly-scoped (`logs:read`) key, since it
 * grants tenant-wide access. A Qeet ID Bearer JWT via `token`/`getToken` is
 * accepted as a fallback (admin routes / OIDC-enabled deployments).
 */
export interface QeetLogsClientConfig {
  /** Query/admin API host. Default `https://api.logs.qeet.in`. */
  baseUrl?: string;
  /**
   * Tenant API key — the query API's primary credential. Sent as the
   * `X-Qeet-Api-Key` header on HTTP requests, and as the `api_key` query param on
   * the live-tail WebSocket (the browser can't set WS headers). Scope it narrowly.
   */
  apiKey?: string;
  /** A Qeet ID OIDC access token (Bearer) — a fallback credential. */
  token?: string;
  /** Dynamic token source, resolved before each request (overrides `token`). */
  getToken?: () => string | undefined | Promise<string | undefined>;
  /** Override the fetch implementation (mainly for tests). */
  fetch?: typeof fetch;
}
