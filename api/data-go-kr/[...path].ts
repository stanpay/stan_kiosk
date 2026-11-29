import type { VercelRequest, VercelResponse } from "@vercel/node";
import { joinCatchAllPath, proxyGet } from "../_lib/proxy";

/**
 * data.go.kr CORS 우회 프록시
 * GET /api/data-go-kr/...
 * → https://apis.data.go.kr/...
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const path = joinCatchAllPath(req.query.path as string | string[] | undefined);
  if (!path) {
    res.status(400).json({ error: "path required" });
    return;
  }

  await proxyGet(req, res, "https://apis.data.go.kr/", path);
}
