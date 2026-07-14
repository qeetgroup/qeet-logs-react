import { useContext } from "react";
import type { QeetLogsClient } from "@/client/client.js";
import { QeetLogsContext } from "@/client/context.js";

/** Returns the client provided by the nearest `QeetLogsProvider`. Throws if none. */
export function useClient(): QeetLogsClient {
  const client = useContext(QeetLogsContext);
  if (!client) {
    throw new Error("useClient must be used within a <QeetLogsProvider>");
  }
  return client;
}
