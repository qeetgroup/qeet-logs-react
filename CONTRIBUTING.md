# Contributing

Thanks for helping improve the Qeet Logs React SDK.

## Ground rules

- **`react` is a peer dependency** — never bundle it. Keep runtime dependencies at
  zero (the browser provides `fetch` and `WebSocket`).
- **Read-only surface.** This SDK targets the query/admin API for building
  dashboards; it does not ingest (browsers must not hold ingest keys).
- **Imports.** Use the `@/*` path alias for cross-directory imports (not `../../`);
  keep `./sibling` for same-directory imports and the `.js` extension.
- Follow the Rules of Hooks; `eslint-plugin-react-hooks` is enforced.
- Run `pnpm check` (typecheck + lint + test) before pushing.

## Adding a hook

1. Add the hook under `src/hooks/`, using `useClient()` to reach the client.
2. Return a stable shape (`{ data, loading, error, ... }`); clean up subscriptions
   in the effect's teardown; memoize callbacks with `useCallback`.
3. Add any new client method to `src/client/client.ts`.
4. Re-export from `src/hooks/index.ts` and `src/index.ts`.
5. Add a `test/*.test.tsx` using `@testing-library/react` `renderHook` with a
   `QeetLogsProvider` wrapper and a stubbed `fetch`/`WebSocket`.

## Releasing

Bump `package.json`, update the changelog, tag `vX.Y.Z`, and push the tag — the
release workflow runs `check` + `build` and publishes to npm.
