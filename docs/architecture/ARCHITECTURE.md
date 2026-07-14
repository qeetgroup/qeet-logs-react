# Architecture

The Qeet Logs React SDK is a small, read-oriented layer for building log dashboards
in the browser. `react` is a peer dependency; there are no runtime dependencies.

## Shape

```
<QeetLogsProvider>  →  QeetLogsClient (fetch-based, query/admin host only)
   └── hooks: useQuery · useLogs · useTail · useClient
```

`QeetLogsProvider` builds (or accepts) a `QeetLogsClient` and shares it via context.
Hooks read the client with `useClient()`.

## Design decisions

- **Browser talks to the query/admin API only.** Ingest is server-side; the browser
  never holds an ingest key. The client's base URL defaults to `api.logs.qeet.in`.
- **Bearer JWT auth, cookies for tail.** Authenticate reads with a short-lived Qeet
  ID token (`token`/`getToken`). Since the browser `WebSocket` API can't set headers,
  `useTail` appends the token as an `access_token` query param and relies on
  same-site session cookies for the upgrade.
- **`useQuery` re-runs on param change** (keyed by a stable serialization) and
  cancels stale responses in its effect cleanup; `refetch` re-runs on demand.
- **`useTail` buffers + caps** streamed records (default 500, oldest dropped) and
  closes the socket on unmount or query change.
- **Generic rows.** `QueryResult.rows` is `Record<string, unknown>[]`; `useLogs`
  casts them to `LogEntry[]` for the common `logs`-table case.
- **Path alias.** Source uses `@/*` → `src/*` (resolved by Vite/esbuild at build time
  and inlined; it never appears in `dist`).
