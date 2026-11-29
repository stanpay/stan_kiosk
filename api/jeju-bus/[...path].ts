import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * 제주버스 BIS CORS 우회 프록시
 * GET /api/jeju-bus/OpenAPI/service/bis/...
 * → http://busopen.jeju.go.kr/OpenAPI/service/bis/...
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  const raw = req.query.path;
  const path = Array.isArray(raw) ? raw.join("/") : raw || "";
  if (!path) {
    res.status(400).json({ error: "path required" });
    return;
  }

  const url = new URL(path.replace(/^\//, ""), "http://busopen.jeju.go.kr/");
  for (const [key, value] of Object.entries(req.query)) {
    if (key === "path" || value == null) continue;
    if (Array.isArray(value)) {
      for (const item of value) url.searchParams.append(key, item);
    } else {
      url.searchParams.set(key, value);
    }
  }

  try {
    const response = await fetch(url.toString(), {
      method: req.method,
      headers: {
        Accept: "*/*",
        "User-Agent": "stan-kiosk-vercel-proxy/1.0",
      },
    });
    const body = Buffer.from(await response.arrayBuffer());
    res.status(response.status);
    res.setHeader(
      "Content-Type",
      response.headers.get("content-type") ?? "application/xml; charset=utf-8",
    );
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=15, stale-while-revalidate=30",
    );
    res.send(body);
  } catch (err) {
    console.error("[jeju-bus]", url.toString(), err);
    res.status(502).json({
      error: "Upstream request failed",
      detail: err instanceof Error ? err.message : String(err),
      upstream: url.toString(),
    });
  }
}
