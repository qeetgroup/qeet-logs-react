import type { LogEntry, QueryParams } from "@/types.js";
import { useQuery, type UseQueryOptions } from "./useQuery.js";

export interface UseLogsResult {
  logs: LogEntry[];
  error?: Error;
  loading: boolean;
  refetch: () => Promise<void>;
}

/**
 * Convenience over `useQuery` for the `logs` table: returns the rows typed as
 * `LogEntry[]`. Your query's SELECT should map onto the LogEntry shape.
 */
export function useLogs(params: QueryParams, options?: UseQueryOptions): UseLogsResult {
  const { data, error, loading, refetch } = useQuery(params, options);
  return { logs: (data?.rows ?? []) as unknown as LogEntry[], error, loading, refetch };
}
