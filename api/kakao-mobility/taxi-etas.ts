import type { VercelRequest, VercelResponse } from "@vercel/node";

type DestinationInput = {
  key: string;
  x: number;
  y: number;
};

type DirectionsSummary = {
  duration?: number;
  fare?: { taxi?: number; toll?: number };
};

type DirectionsResponse = {
  routes?: Array<{
    result_code?: number;
    summary?: DirectionsSummary;
  }>;
};

/** 키오스크 고정 위치 (동문시장 택시승차대) — api에서 src import 대신 상수 복제 */
const ORIGIN = {
  latitude: 33.51317,
  longitude: 126.52738,
};

/**
 * 카카오 모빌리티 Directions 요약 (택시 ETA/요금)
 * POST /api/kakao-mobility/taxi-etas
 * body: { destinations: [{ key, x, y }] }
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  const apiKey = process.env.KAKAO_MOBILITY_REST_API_KEY?.trim() ?? "";
  if (!apiKey) {
    res.status(500).json({ error: "KAKAO_MOBILITY_REST_API_KEY 미설정" });
    return;
  }

  const destinations = Array.isArray(req.body?.destinations)
    ? (req.body.destinations as DestinationInput[])
    : [];

  if (destinations.length === 0) {
    res.status(400).json({ error: "destinations 필요" });
    return;
  }

  const origin = `${ORIGIN.longitude},${ORIGIN.latitude}`;

  try {
    const results = await Promise.all(
      destinations.map(async (dest) => {
        try {
          const eta = await fetchDirectionSummary(apiKey, origin, dest);
          return {
            key: dest.key,
            durationMin:
              eta.duration != null
                ? Math.max(1, Math.round(eta.duration / 60))
                : null,
            fareWon: eta.fare?.taxi != null ? Math.round(eta.fare.taxi) : null,
          };
        } catch (err) {
          console.error("[kakao-mobility]", dest.key, err);
          return { key: dest.key, durationMin: null, fareWon: null };
        }
      }),
    );

    res.status(200).json({ results });
  } catch (err) {
    console.error("[kakao-mobility]", err);
    res.status(502).json({
      error: "Kakao Mobility request failed",
      detail: err instanceof Error ? err.message : String(err),
    });
  }
}

async function fetchDirectionSummary(
  apiKey: string,
  origin: string,
  dest: DestinationInput,
): Promise<DirectionsSummary> {
  const url = new URL("https://apis-navi.kakaomobility.com/v1/directions");
  url.searchParams.set("origin", origin);
  url.searchParams.set("destination", `${dest.x},${dest.y}`);
  url.searchParams.set("priority", "TIME");
  url.searchParams.set("summary", "true");
  url.searchParams.set("alternatives", "false");
  url.searchParams.set("road_details", "false");

  const response = await fetch(url, {
    headers: {
      Authorization: `KakaoAK ${apiKey}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`directions ${response.status}`);
  }

  const payload = (await response.json()) as DirectionsResponse;
  const route = payload.routes?.[0];
  if (!route || route.result_code !== 0 || !route.summary) {
    throw new Error(`directions fail code=${route?.result_code ?? "none"}`);
  }
  return route.summary;
}
