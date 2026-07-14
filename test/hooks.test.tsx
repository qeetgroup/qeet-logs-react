import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QeetLogsClient, QeetLogsProvider, useLogs, useQuery, useTail } from "@/index.js";

function fetchReturning(body: string): typeof fetch {
  return (async () => new Response(body, { status: 200 })) as unknown as typeof fetch;
}

function wrapper(client: QeetLogsClient) {
  return ({ children }: { children: ReactNode }) => <QeetLogsProvider client={client}>{children}</QeetLogsProvider>;
}

describe("useQuery / useLogs", () => {
  it("resolves query data through the provider", async () => {
    const client = new QeetLogsClient({ baseUrl: "http://api.test", token: "t", fetch: fetchReturning(`{"columns":["service"],"count":1,"rows":[{"service":"api"}]}`) });
    const { result } = renderHook(() => useQuery({ q: "SELECT service FROM logs" }), { wrapper: wrapper(client) });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data?.count).toBe(1);
    expect(result.current.error).toBeUndefined();
  });

  it("useLogs exposes rows as LogEntry[]", async () => {
    const client = new QeetLogsClient({ baseUrl: "http://api.test", token: "t", fetch: fetchReturning(`{"columns":["message"],"count":1,"rows":[{"message":"boom","level":"error"}]}`) });
    const { result } = renderHook(() => useLogs({ q: "SELECT * FROM logs" }), { wrapper: wrapper(client) });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.logs[0]?.message).toBe("boom");
  });

  it("throws when used outside a provider", () => {
    // Suppress React's error boundary console noise for this expected throw.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useQuery({ q: "x" }))).toThrow(/QeetLogsProvider/);
    spy.mockRestore();
  });
});

// Minimal mock of the browser WebSocket for useTail.
class MockWebSocket {
  static last: MockWebSocket | undefined;
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  onclose: (() => void) | null = null;
  closed = false;
  constructor(readonly url: string) {
    MockWebSocket.last = this;
    queueMicrotask(() => this.onopen?.());
  }
  emit(data: string) {
    this.onmessage?.({ data });
  }
  close() {
    this.closed = true;
    this.onclose?.();
  }
}

describe("useTail", () => {
  afterEach(() => {
    MockWebSocket.last = undefined;
  });

  it("connects and buffers streamed records", async () => {
    vi.stubGlobal("WebSocket", MockWebSocket as unknown as typeof WebSocket);
    const client = new QeetLogsClient({ baseUrl: "http://api.test", token: "t" });
    const { result, unmount } = renderHook(() => useTail(`TAIL FROM logs WHERE level="error"`), { wrapper: wrapper(client) });

    await waitFor(() => expect(MockWebSocket.last).toBeDefined());
    expect(MockWebSocket.last!.url).toContain("ws://api.test/v1/query/tail");

    await act(async () => {
      MockWebSocket.last!.emit(`{"message":"boom"}`);
      MockWebSocket.last!.emit(`{"message":"boom2"}`);
    });

    await waitFor(() => expect(result.current.records).toHaveLength(2));
    expect(result.current.records[0]?.message).toBe("boom");

    unmount();
    expect(MockWebSocket.last!.closed).toBe(true);
    vi.unstubAllGlobals();
  });
});
