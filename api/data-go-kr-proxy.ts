import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * data.go.kr CORS 우회 프록시
 * vercel.json rewrite:
 *   /api/data-go-kr/:path* → /api/data-go-kr-proxy?path=:path*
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

  const url = new URL(String(path).replace(/^\//, ""), "https://apis.data.go.kr/");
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
        Accept: req.headers.accept ?? "*/*",
        "User-Agent": "stan-kiosk-vercel-proxy/1.0",
      },
    });
    const body = Buffer.from(await response.arrayBuffer());
    res.status(response.status);
    res.setHeader(
      "Content-Type",
      response.headers.get("content-type") ?? "application/json; charset=utf-8",
    );
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=120",
    );
    res.send(body);
  } catch (err) {
    console.error("[data-go-kr]", url.toString(), err);
    res.status(502).json({
      error: "Upstream request failed",
      detail: err instanceof Error ? err.message : String(err),
      upstream: url.toString(),
    });
  }
}
