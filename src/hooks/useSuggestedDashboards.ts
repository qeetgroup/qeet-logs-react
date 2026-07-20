import { useCallback, useEffect, useRef, useState } from "react";
import type { SuggestedDashboards } from "@/types.js";
import { useClient } from "./useClient.js";

export interface UseSuggestedDashboardsOptions {
  /** When false, the request is not run automatically (call `refetch`). Default true. */
  enabled?: boolean;
}

export interface UseSuggestedDashboardsResult {
  data?: SuggestedDashboards;
  error?: Error;
  loading: boolean;
  /** Re-runs the request with the latest window. */
  refetch: () => Promise<void>;
}

/**
 * Fetches ranked, ready-to-save dashboard suggestions derived from the tenant's
 * activity over the trailing `windowSeconds` (default 3600 on the server) and
 * re-runs when the window changes. Requires the `logs:admin` scope.
 */
export function useSuggestedDashboards(
  windowSeconds?: number,
  options: UseSuggestedDashboardsOptions = {},
): UseSuggestedDashboardsResult {
  const client = useClient();
  const enabled = options.enabled ?? true;

  const [data, setData] = useState<SuggestedDashboards>();
  const [error, setError] = useState<Error>();
  const [loading, setLoading] = useState(enabled);

  const windowRef = useRef(windowSeconds);
  windowRef.current = windowSeconds;

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      setData(await client.suggestedDashboards(windowRef.current));
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    setError(undefined);
    client.suggestedDashboards(windowRef.current).then(
      (res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      },
      (e) => {
        if (!cancelled) {
          setError(e as Error);
          setLoading(false);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [client, enabled, windowSeconds]);

  return { data, error, loading, refetch };
}
