import { createContext } from "react";
import type { QeetLogsClient } from "./client.js";

/** React context holding the shared browser client. `null` until a provider mounts. */
export const QeetLogsContext = createContext<QeetLogsClient | null>(null);
