import type { VercelRequest, VercelResponse } from "@vercel/node";
import { joinCatchAllPath, proxyGet } from "../_lib/proxy";

/**
 * 제주버스 BIS CORS 우회 프록시
 * GET /api/jeju-bus/OpenAPI/service/bis/...
 * → http://busopen.jeju.go.kr/OpenAPI/service/bis/...
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = joinCatchAllPath(req.query.path as string | string[] | undefined);
  if (!path) {
    res.status(400).json({ error: "path required" });
    return;
  }

  await proxyGet(req, res, "http://busopen.jeju.go.kr/", path);
}
