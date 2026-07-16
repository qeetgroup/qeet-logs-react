import { useCallback, useEffect, useRef, useState } from "react";
import type { TailRecord } from "@/types.js";
import { useClient } from "./useClient.js";

export interface UseTailOptions {
  /** When false, no connection is opened. Default true. */
  enabled?: boolean;
  /** Max records buffered in `records` (oldest dropped). Default 500. */
  limit?: number;
}

export interface UseTailResult {
  records: TailRecord[];
  connected: boolean;
  error?: Error;
  /** Clears the buffered records. */
  clear: () => void;
}

/**
 * Live-tails matching records over a WebSocket for a `TAIL FROM logs [WHERE …]`
 * statement, buffering them in `records` (capped at `limit`). Reconnects when the
 * query changes; closes on unmount.
 *
 * Browser note: the WebSocket handshake can't send request headers, so the client
 * passes the tenant API key as an `api_key` query param (the query API's browser-
 * tail auth). If only a Qeet ID Bearer token is configured it is sent as an
 * `access_token` param instead. Ensure your deployment accepts one of those.
 */
export function useTail(tailQuery: string, options: UseTailOptions = {}): UseTailResult {
  const client = useClient();
  const enabled = options.enabled ?? true;
  const limit = options.limit ?? 500;

  const [records, setRecords] = useState<TailRecord[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<Error>();
  const wsRef = useRef<WebSocket | null>(null);

  const clear = useCallback(() => setRecords([]), []);

  useEffect(() => {
    if (!enabled) return;
    if (typeof WebSocket === "undefined") {
      setError(new Error("WebSocket is not available in this environment"));
      return;
    }
    let cancelled = false;

    void (async () => {
      const token = await client.resolveToken();
      if (cancelled) return;
      const ws = new WebSocket(client.tailUrl(tailQuery, token));
      wsRef.current = ws;
      ws.onopen = () => setConnected(true);
      ws.onmessage = (ev: MessageEvent) => {
        try {
          const rec = JSON.parse(String(ev.data)) as TailRecord;
          setRecords((prev) => (prev.length >= limit ? [...prev.slice(prev.length - limit + 1), rec] : [...prev, rec]));
        } catch {
          // skip malformed frames
        }
      };
      ws.onerror = () => setError(new Error("tail websocket error"));
      ws.onclose = () => setConnected(false);
    })();

    return () => {
      cancelled = true;
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [client, tailQuery, enabled, limit]);

  return { records, connected, error, clear };
}
