# @qeet-logs/react

React hooks for querying and live-tailing **Qeet Logs** in the browser — build log
dashboards, search views, and live consoles.

- **Read-oriented**: LogQL++ queries, investigation reads, and a live-tail hook.
- **Auth**: the query API authenticates with the `X-Qeet-Api-Key` credential —
  supply a narrowly-scoped (`logs:read`) `apiKey`; a Qeet ID Bearer JWT is accepted
  as a fallback.
- Tiny, `react` as a peer dependency, dual **ESM + CJS** with types.

```bash
npm install @qeet-logs/react
# or: pnpm add @qeet-logs/react
```

Requires React 18 or 19.

## Quick start

Wrap your app once, then use the hooks anywhere below it:

```tsx
import { QeetLogsProvider, useLogs, useTail } from "@qeet-logs/react";

function App() {
  return (
    <QeetLogsProvider config={{ apiKey: import.meta.env.VITE_QEET_LOGS_KEY }}>
      <Errors />
    </QeetLogsProvider>
  );
}

function Errors() {
  const { logs, loading, error } = useLogs({
    q: `SELECT id, timestamp, service, message FROM logs WHERE level="error" LIMIT 50`,
  });
  if (loading) return <p>Loading…</p>;
  if (error) return <p>{error.message}</p>;
  return <ul>{logs.map((l) => <li key={l.id}>{l.service}: {l.message}</li>)}</ul>;
}
```

## Provider

```tsx
<QeetLogsProvider
  config={{
    baseUrl: "https://api.logs.qeet.in",  // query/admin host (default)
    apiKey: "ql_…",                        // X-Qeet-Api-Key — the query API credential
    // getToken: () => session.accessToken, // Qeet ID Bearer JWT (fallback)
    // token: "…",                          // or a static token
  }}
>
  {children}
</QeetLogsProvider>
```

You can also pass a pre-built `client={new QeetLogsClient(config)}`.

## Hooks

- **`useQuery(params, { enabled? })`** → `{ data, loading, error, refetch }`. Runs a
  LogQL++ query; re-runs when `params` change.
- **`useLogs(params, opts?)`** → `{ logs, loading, error, refetch }`. Like `useQuery`
  but returns `rows` typed as `LogEntry[]`.
- **`useTail(tailQuery, { enabled?, limit? })`** → `{ records, connected, error, clear }`.
  Live-tails a `TAIL FROM logs [WHERE …]` statement over a WebSocket, buffering up to
  `limit` records (default 500).
- **`useClient()`** → the underlying `QeetLogsClient` for one-off calls
  (`query`, `topology`, `incidents`).

```tsx
const { records, connected } = useTail(`TAIL FROM logs WHERE service="payments"`);
```

## Live-tail auth (browser caveat)

The query API authenticates the tail with `X-Qeet-Api-Key`, but the browser
`WebSocket` API cannot set request headers — so `useTail` passes the tenant API key
as an `api_key` query parameter instead (the query API's documented browser-tail
auth). If only a Bearer token is configured it is sent as `access_token`. Either
way, avoid logging full request URLs — they carry the credential.

## Errors

Client calls reject with `ApiError` (`isUnauthorized`, `isForbidden`, `isNotFound`,
`isRateLimited`); hooks surface it as `error`.

## Versioning

Semantic Versioning. Pre-1.0, minor releases may include breaking changes — pin a
version and read [CHANGELOG.md](CHANGELOG.md).

## License

MIT — see [LICENSE](LICENSE).
