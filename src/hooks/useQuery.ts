import { useCallback, useEffect, useRef, useState } from "react";
import type { QueryParams, QueryResult } from "@/types.js";
import { useClient } from "./useClient.js";

export interface UseQueryOptions {
  /** When false, the query is not run automatically (call `refetch`). Default true. */
  enabled?: boolean;
}

export interface UseQueryResult {
  data?: QueryResult;
  error?: Error;
  loading: boolean;
  /** Re-runs the query with the latest params. */
  refetch: () => Promise<void>;
}

/**
 * Runs a LogQL++ query and re-runs it when the query params change. Returns the
 * result, a loading flag, any error, and a `refetch`.
 */
export function useQuery(params: QueryParams, options: UseQueryOptions = {}): UseQueryResult {
  const client = useClient();
  const enabled = options.enabled ?? true;
  const key = JSON.stringify(params);

  const [data, setData] = useState<QueryResult>();
  const [error, setError] = useState<Error>();
  const [loading, setLoading] = useState(enabled);

  const paramsRef = useRef(params);
  paramsRef.current = params;

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      setData(await client.query(paramsRef.current));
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
    client.query(paramsRef.current).then(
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
  }, [client, enabled, key]);

  return { data, error, loading, refetch };
}
