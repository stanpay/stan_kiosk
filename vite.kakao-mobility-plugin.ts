import { loadEnv, type Plugin, type Connect } from "vite";
import { KIOSK_FIXED_LOCATION } from "./src/data/kioskLocation.ts";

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

/**
 * 개발/프리뷰에서 카카오 모빌리티 Directions를 프록시.
 * REST API 키는 서버에만 두고 브라우저는 `/api/kakao-mobility/taxi-etas` 만 호출한다.
 */
export function kakaoMobilityDevApiPlugin(): Plugin {
  let apiKey = "";

  const handler: Connect.NextHandleFunction = async (req, res, next) => {
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.end();
      return;
    }

    if (req.method !== "POST") {
      res.statusCode = 405;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: "Method Not Allowed" }));
      return;
    }

    try {
      if (!apiKey) {
        res.statusCode = 500;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(
          JSON.stringify({ error: "KAKAO_MOBILITY_REST_API_KEY 미설정" }),
        );
        return;
      }

      const body = await readJsonBody(req);
      const destinations = Array.isArray(body?.destinations)
        ? (body.destinations as DestinationInput[])
        : [];

      if (destinations.length === 0) {
        res.statusCode = 400;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify({ error: "destinations 필요" }));
        return;
      }

      const origin = `${KIOSK_FIXED_LOCATION.longitude},${KIOSK_FIXED_LOCATION.latitude}`;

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
              fareWon:
                eta.fare?.taxi != null ? Math.round(eta.fare.taxi) : null,
            };
          } catch (err) {
            console.error("[kakao-mobility]", dest.key, err);
            return { key: dest.key, durationMin: null, fareWon: null };
          }
        }),
      );

      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ results }));
    } catch (err) {
      console.error("[kakao-mobility]", err);
      next(err);
    }
  };

  return {
    name: "kakao-mobility-dev-api",
    configResolved(config) {
      const env = loadEnv(config.mode, config.envDir || process.cwd(), "");
      apiKey = env.KAKAO_MOBILITY_REST_API_KEY?.trim() ?? "";
    },
    configureServer(server) {
      server.middlewares.use("/api/kakao-mobility/taxi-etas", handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use("/api/kakao-mobility/taxi-etas", handler);
    },
  };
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
    throw new Error(
      `directions fail code=${route?.result_code ?? "none"}`,
    );
  }
  return route.summary;
}

function readJsonBody(
  req: Connect.IncomingMessage,
): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}
