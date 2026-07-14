import { useMemo, type ReactNode } from "react";
import { QeetLogsClient } from "./client.js";
import type { QeetLogsClientConfig } from "./config.js";
import { QeetLogsContext } from "./context.js";

export interface QeetLogsProviderProps {
  /** Client config (used to build a client if `client` is not supplied). */
  config?: QeetLogsClientConfig;
  /** A pre-built client (takes precedence over `config`). */
  client?: QeetLogsClient;
  children: ReactNode;
}

/**
 * Provides a `QeetLogsClient` to the hooks below it. Pass either a `client` or a
 * `config`. Wrap your app (or the logs section of it) once.
 */
export function QeetLogsProvider({ config, client, children }: QeetLogsProviderProps) {
  const value = useMemo(() => client ?? new QeetLogsClient(config), [client, config]);
  return <QeetLogsContext.Provider value={value}>{children}</QeetLogsContext.Provider>;
}
