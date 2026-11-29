import type { VercelRequest, VercelResponse } from "@vercel/node";

const TOP_LIMIT = 200;
const ALLOWED_LOCALES = new Set(["kr", "en", "jp", "cn"]);

/**
 * VisitJEJU 좋아요순 상위 관광지 (+대표사진)
 * GET /api/visitjeju/top?locale=kr|en|jp|cn
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  const rawLocale =
    typeof req.query.locale === "string" ? req.query.locale : "kr";
  const locale = ALLOWED_LOCALES.has(rawLocale) ? rawLocale : "kr";

  try {
    const payload = await fetchMarkcntTop(TOP_LIMIT, locale);
    res.status(200);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600",
    );
    res.send(JSON.stringify(payload));
  } catch (err) {
    console.error("[visitjeju]", err);
    res.status(502).json({
      error: "VisitJEJU fetch failed",
      detail: err instanceof Error ? err.message : String(err),
    });
  }
}

async function fetchMarkcntTop(limit: number, locale: string) {
  const tokenRes = await fetch("https://api.visitjeju.net/api/auth/token", {
    headers: {
      Origin: "https://visitjeju.net",
      Referer: "https://visitjeju.net/",
      Accept: "application/json",
    },
  });
  if (!tokenRes.ok) {
    throw new Error(`token ${tokenRes.status}`);
  }

  const setCookie =
    typeof tokenRes.headers.getSetCookie === "function"
      ? tokenRes.headers.getSetCookie()
      : [];
  const cookie = setCookie.map((c) => c.split(";")[0]).join("; ");

  const qs = new URLSearchParams({
    locale,
    cate1cd: "cate0000000002",
    sorting: "markcnt desc, title_kr asc",
    pageSize: String(limit),
    page: "1",
    q: "",
    tag: "",
    region1cd: "",
    region2cd: "",
  });

  const listRes = await fetch(
    `https://api.visitjeju.net/api/contents/list?${qs}`,
    {
      headers: {
        Origin: "https://visitjeju.net",
        Referer: "https://visitjeju.net/",
        Accept: "application/json",
        Cookie: cookie,
      },
    },
  );
  if (!listRes.ok) {
    throw new Error(`contents/list ${listRes.status}`);
  }

  const data = (await listRes.json()) as {
    result?: string;
    items?: unknown[];
    totalCount?: number;
  };
  if (data.result && data.result !== "200") {
    throw new Error(`contents/list result ${data.result}`);
  }

  return {
    result: "200",
    locale,
    items: data.items ?? [],
    totalCount: data.totalCount ?? 0,
  };
}
