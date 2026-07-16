import { describe, expect, it } from "vitest";
import { ApiError, QeetLogsClient } from "@/index.js";

interface Cap {
  url?: string;
  init?: RequestInit;
}

function mockFetch(status: number, body: string, cap: Cap): typeof fetch {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    cap.url = String(url);
    cap.init = init;
    return new Response(body, { status, headers: { "x-request-id": "req_test" } });
  }) as unknown as typeof fetch;
}

describe("QeetLogsClient", () => {
  it("queries with a Bearer token and decodes the result", async () => {
    const cap: Cap = {};
    const client = new QeetLogsClient({ baseUrl: "http://api.test", token: "jwt.abc", fetch: mockFetch(200, `{"columns":["s"],"count":1,"rows":[{"s":"api"}]}`, cap) });
    const res = await client.query({ q: "SELECT s FROM logs LIMIT 5" });
    expect(cap.url).toBe("http://api.test/v1/query?q=SELECT+s+FROM+logs+LIMIT+5");
    expect((cap.init?.headers as Record<string, string>)["authorization"]).toBe("Bearer jwt.abc");
    expect(res.count).toBe(1);
    expect(res.rows[0]?.s).toBe("api");
  });

  it("throws a typed ApiError on failure", async () => {
    const cap: Cap = {};
    const client = new QeetLogsClient({ baseUrl: "http://api.test", token: "t", fetch: mockFetch(403, `{"error":"missing logs:read scope"}`, cap) });
    await expect(client.query({ q: "x" })).rejects.toMatchObject({ status: 403, message: "missing logs:read scope" });
    try {
      await client.query({ q: "x" });
    } catch (e) {
      expect(e).toBeInstanceOf(ApiError);
      expect((e as ApiError).isForbidden()).toBe(true);
    }
  });

  it("builds a ws:// tail URL with the api_key query param", () => {
    const client = new QeetLogsClient({ baseUrl: "http://api.test", apiKey: "ql_secret" });
    const url = client.tailUrl(`TAIL FROM logs WHERE level="error"`);
    expect(url.startsWith("ws://api.test/v1/query/tail?")).toBe(true);
    expect(url).toContain("api_key=ql_secret");
    expect(url).toContain("q=TAIL+FROM+logs");
  });

  it("falls back to access_token when only a Bearer token is configured", () => {
    const client = new QeetLogsClient({ baseUrl: "http://api.test" });
    const url = client.tailUrl(`TAIL FROM logs WHERE level="error"`, "jwt.abc");
    expect(url).toContain("access_token=jwt.abc");
    expect(url).not.toContain("api_key=");
  });
});
