import type { IncomingMessage, ServerResponse } from "node:http";

function sendText(res: ServerResponse, status: number, message: string) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(message);
}

export async function storageProxyHandler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  const key = req.url?.split("?", 1)[0]?.replace(/^\/+/, "");
  if (!key || key.includes("..")) {
    sendText(res, 400, "Missing or invalid storage key");
    return;
  }

  const forgeBaseUrl = (process.env.BUILT_IN_FORGE_API_URL || "").replace(
    /\/+$/,
    "",
  );
  const forgeKey = process.env.BUILT_IN_FORGE_API_KEY;
  if (!forgeBaseUrl || !forgeKey) {
    sendText(res, 500, "Storage proxy not configured");
    return;
  }

  try {
    const forgeUrl = new URL("v1/storage/presign/get", `${forgeBaseUrl}/`);
    forgeUrl.searchParams.set("path", key);
    const forgeResponse = await fetch(forgeUrl, {
      headers: { Authorization: `Bearer ${forgeKey}` },
    });
    if (!forgeResponse.ok) {
      sendText(res, 502, "Storage backend error");
      return;
    }

    const payload = (await forgeResponse.json()) as { url?: string };
    if (!payload.url) {
      sendText(res, 502, "Empty signed URL");
      return;
    }

    res.writeHead(307, {
      Location: payload.url,
      "Cache-Control": "no-store",
    });
    res.end();
  } catch {
    sendText(res, 502, "Storage proxy error");
  }
}
