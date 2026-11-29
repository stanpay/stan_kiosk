import type { VercelRequest, VercelResponse } from "@vercel/node";

/** catch-all path 쿼리를 `/a/b` 형태로 합친다 */
export function joinCatchAllPath(path: string | string[] | undefined): string {
  if (!path) return "";
  return (Array.isArray(path) ? path : [path]).join("/");
}

/** path 키를 제외한 쿼리를 URLSearchParams로 복사 */
export function copyQuery(
  req: VercelRequest,
  target: URL,
  omitKeys: string[] = ["path"],
): void {
  for (const [key, value] of Object.entries(req.query)) {
    if (omitKeys.includes(key)) continue;
    if (value == null) continue;
    if (Array.isArray(value)) {
      for (const item of value) target.searchParams.append(key, item);
    } else {
      target.searchParams.set(key, value);
    }
  }
}

export async function proxyGet(
  req: VercelRequest,
  res: VercelResponse,
  upstreamBase: string,
  upstreamPath: string,
  options?: { insecureTls?: boolean },
): Promise<void> {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  const url = new URL(upstreamPath.replace(/^\//, ""), ensureTrailingSlash(upstreamBase));
  copyQuery(req, url);

  try {
    const response = await fetch(url.toString(), {
      method: req.method,
      headers: {
        Accept: req.headers.accept ?? "*/*",
        "User-Agent": "stan-kiosk-vercel-proxy/1.0",
      },
      // Node fetch ignores this; kept for documentation
      ...(options?.insecureTls ? {} : {}),
    });

    const contentType =
      response.headers.get("content-type") ?? "application/octet-stream";
    const body = Buffer.from(await response.arrayBuffer());

    res.status(response.status);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
    res.send(body);
  } catch (err) {
    console.error("[proxy]", upstreamBase, upstreamPath, err);
    res.status(502).json({
      error: "Upstream request failed",
      detail: err instanceof Error ? err.message : String(err),
    });
  }
}

function ensureTrailingSlash(base: string): string {
  return base.endsWith("/") ? base : `${base}/`;
}
