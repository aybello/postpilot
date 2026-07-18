import type { IncomingMessage, ServerResponse } from "node:http";
import { afterEach, describe, expect, it, vi } from "vitest";
import { storageProxyHandler } from "./storageProxy.js";

const originalForgeUrl = process.env.BUILT_IN_FORGE_API_URL;
const originalForgeKey = process.env.BUILT_IN_FORGE_API_KEY;

type CapturedResponse = {
  status?: number;
  headers?: Record<string, string>;
  body?: string;
};

function createResponse() {
  const captured: CapturedResponse = {};
  const response = {
    writeHead(status: number, headers: Record<string, string>) {
      captured.status = status;
      captured.headers = headers;
      return response;
    },
    end(body?: string) {
      captured.body = body;
      return response;
    },
  } as unknown as ServerResponse;
  return { captured, response };
}

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalForgeUrl === undefined) delete process.env.BUILT_IN_FORGE_API_URL;
  else process.env.BUILT_IN_FORGE_API_URL = originalForgeUrl;
  if (originalForgeKey === undefined) delete process.env.BUILT_IN_FORGE_API_KEY;
  else process.env.BUILT_IN_FORGE_API_KEY = originalForgeKey;
});

describe("storageProxyHandler", () => {
  it("rejects a missing storage key", async () => {
    const { captured, response } = createResponse();
    await storageProxyHandler(
      { url: "/" } as IncomingMessage,
      response,
    );

    expect(captured.status).toBe(400);
    expect(captured.body).toContain("Missing or invalid storage key");
  });

  it("redirects to the signed storage URL without exposing credentials", async () => {
    process.env.BUILT_IN_FORGE_API_URL = "https://forge.example";
    process.env.BUILT_IN_FORGE_API_KEY = "test-secret";
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: "https://signed.example/demo.png" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const { captured, response } = createResponse();

    await storageProxyHandler(
      { url: "/demo-image.png" } as IncomingMessage,
      response,
    );

    expect(fetchMock).toHaveBeenCalledOnce();
    const [requestUrl, requestInit] = fetchMock.mock.calls[0];
    expect(String(requestUrl)).toBe(
      "https://forge.example/v1/storage/presign/get?path=demo-image.png",
    );
    expect(requestInit).toEqual({
      headers: { Authorization: "Bearer test-secret" },
    });
    expect(captured.status).toBe(307);
    expect(captured.headers).toEqual({
      Location: "https://signed.example/demo.png",
      "Cache-Control": "no-store",
    });
  });
});
