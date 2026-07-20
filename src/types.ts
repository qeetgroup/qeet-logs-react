export interface QueryParams {
  /**
   * LogQL++ statement. Time range, row limit, and service/level filters are
   * expressed inside the statement itself (`WHERE ts > …`, `LIMIT 100`,
   * `WHERE service = '…'`); the query API reads only `q`.
   */
  q: string;
}

/** The JSON query response: columns, a row count, and generic rows. */
export interface QueryResult {
  columns: string[];
  count: number;
  rows: Record<string, unknown>[];
}

/** The conventional shape of a `logs`-table row. */
export interface LogEntry {
  id: string;
  tenant_id: string;
  timestamp: string;
  service: string;
  environment?: string;
  level: string;
  message: string;
  body?: string;
  trace_id?: string;
  span_id?: string;
}

/** A record delivered by the live-tail stream (arbitrary keys). */
export type TailRecord = Record<string, unknown>;

export interface TopologyNode {
  service: string;
  call_count: number;
  error_count: number;
  coverage: "full" | "traces-only" | "logs-only";
}
export interface TopologyEdge {
  caller: string;
  callee: string;
  call_count: number;
  error_count: number;
  p95_ms: number;
}
export interface TopologyGraph {
  nodes: TopologyNode[];
  edges: TopologyEdge[];
  focus?: string;
  blast_radius?: string[];
}

export interface Incident {
  id: string;
  title: string;
  service: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "resolved";
  signal_count: number;
  opened_at: string;
  last_seen: string;
  resolved_at: string | null;
}

export interface SuggestedDashboardPanel {
  id: string;
  title: string;
  type: "timeseries" | "stat" | "bar" | "table";
  query: string;
  description?: string;
}

export interface SuggestedDashboard {
  name: string;
  description: string;
  kind: "service-health" | "error-hotspots" | "traffic-overview" | "latency";
  /** Confidence in the suggestion, 0..1. */
  confidence: number;
  reason: string;
  panels: SuggestedDashboardPanel[];
}

export interface SuggestedDashboards {
  window_seconds: number;
  generated_at: string;
  suggestions: SuggestedDashboard[];
}
