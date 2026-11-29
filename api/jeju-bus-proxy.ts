import type { VercelRequest, VercelResponse } from "@vercel/node";

export const config = {
  maxDuration: 30,
};

/**
 * 제주버스 BIS CORS 우회 프록시
 * vercel.json rewrite:
 *   /api/jeju-bus/:path* → /api/jeju-bus-proxy?path=:path*
 *
 * serviceKey 는 Encoding 키(% 포함)라 URLSearchParams 로 다시 넣으면
 * 이중 인코딩될 수 있어, 원문 쿼리에서 그대로 이어 붙인다.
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

  const incoming = new URL(req.url || "/", "http://localhost");
  const upstream = new URL(
    String(path).replace(/^\//, ""),
    "http://busopen.jeju.go.kr/",
  );

  for (const [key, value] of incoming.searchParams.entries()) {
    if (key === "path") continue;
    // Encoding 키는 이미 % 인코딩된 채로 올 수 있음 → 추가 인코딩 금지
    if (key === "serviceKey") {
      upstream.searchParams.append(key, value);
      continue;
    }
    upstream.searchParams.append(key, value);
  }

  try {
    const response = await fetch(upstream.toString(), {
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
    console.error("[jeju-bus]", upstream.toString(), err);
    res.status(502).json({
      error: "Upstream request failed",
      detail: err instanceof Error ? err.message : String(err),
      upstream: upstream.toString(),
    });
  }
}
