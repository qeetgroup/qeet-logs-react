/**
 * Configures the browser client. It talks only to the query/admin API host (the
 * browser never ingests). Authenticate with a Qeet ID Bearer JWT via `token`/
 * `getToken`; `apiKey` is supported for internal dashboards but is discouraged in
 * the browser (it grants tenant-wide access).
 */
export interface QeetLogsClientConfig {
  /** Query/admin API host. Default `https://api.logs.qeet.in`. */
  baseUrl?: string;
  /** A Qeet ID OIDC access token (Bearer). */
  token?: string;
  /** Dynamic token source, resolved before each request (overrides `token`). */
  getToken?: () => string | undefined | Promise<string | undefined>;
  /** Tenant API key — discouraged in the browser. */
  apiKey?: string;
  /** Override the fetch implementation (mainly for tests). */
  fetch?: typeof fetch;
}
