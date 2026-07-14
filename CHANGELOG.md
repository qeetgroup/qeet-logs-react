# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); this project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html) (pre-1.0: minor
versions may include breaking changes).

## [Unreleased]

## [0.1.0]

Initial release. React hooks for querying and live-tailing Qeet Logs.

### Added

- `QeetLogsProvider` + `QeetLogsClient` — a browser client for the query/admin API,
  authenticating with a Qeet ID Bearer JWT (`token`/`getToken`) or, for internal
  dashboards, an `apiKey`.
- Hooks: `useClient`, `useQuery` (LogQL++ with `refetch`), `useLogs` (rows typed as
  `LogEntry[]`), and `useTail` (live-tail over a browser WebSocket, buffered + capped).
- Types: `QueryResult`, `LogEntry`, `TailRecord`, `TopologyGraph`, `Incident`, and
  `ApiError` with `is*` predicates.
- Dual ESM + CJS build with a rolled-up type declaration; `react` as a peer dependency.
