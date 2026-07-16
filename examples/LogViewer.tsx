// A minimal log viewer: recent errors + a live tail. Wrap your app in
// <QeetLogsProvider> once, then use the hooks anywhere below it. The query API
// authenticates with X-Qeet-Api-Key, so pass a narrowly-scoped (logs:read) apiKey;
// useTail sends it as the `api_key` query param since the browser can't set WS headers.
import { QeetLogsProvider, useLogs, useTail } from "@qeet-logs/react";

export function App() {
  return (
    <QeetLogsProvider config={{ baseUrl: "https://api.logs.qeet.in", apiKey: localStorage.getItem("qeet_logs_key") ?? undefined }}>
      <RecentErrors />
      <LiveTail />
    </QeetLogsProvider>
  );
}

function RecentErrors() {
  const { logs, loading, error, refetch } = useLogs({
    q: `SELECT id, timestamp, service, level, message FROM logs WHERE level="error" LIMIT 50`,
  });
  if (loading) return <p>Loading…</p>;
  if (error) return <p role="alert">Error: {error.message}</p>;
  return (
    <div>
      <button onClick={() => void refetch()}>Refresh</button>
      <ul>
        {logs.map((l) => (
          <li key={l.id}>
            <code>{l.timestamp}</code> {l.service}: {l.message}
          </li>
        ))}
      </ul>
    </div>
  );
}

function LiveTail() {
  const { records, connected } = useTail(`TAIL FROM logs WHERE level="error"`);
  return (
    <div>
      <p>Live tail: {connected ? "connected" : "connecting…"}</p>
      <ul>
        {records.map((r, i) => (
          <li key={i}>
            {String(r.service)}: {String(r.message)}
          </li>
        ))}
      </ul>
    </div>
  );
}
