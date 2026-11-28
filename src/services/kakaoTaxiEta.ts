import { TAXI_DESTINATIONS } from "../data/transportTaxi";

export type TaxiEtaResult = {
  key: string;
  durationMin: number | null;
  fareWon: number | null;
};

let taxiEtaPromise: Promise<TaxiEtaResult[]> | null = null;
let taxiEtaCache: TaxiEtaResult[] | null = null;

async function loadTaxiEtas(): Promise<TaxiEtaResult[]> {
  const destinations = TAXI_DESTINATIONS.map((d) => ({
    key: d.id,
    x: d.x,
    y: d.y,
  }));

  const response = await fetch("/api/kakao-mobility/taxi-etas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ destinations }),
  });

  if (!response.ok) {
    throw new Error(`택시 ETA API 실패 (${response.status})`);
  }

  const payload = (await response.json()) as { results?: TaxiEtaResult[] };
  if (!Array.isArray(payload.results)) {
    throw new Error("택시 ETA 응답 형식이 올바르지 않습니다.");
  }
  return payload.results;
}

/** 앱 시작 시 미리 호출 — 동일 Promise/캐시를 재사용 */
export function prefetchTaxiEtas(): Promise<TaxiEtaResult[]> {
  if (!taxiEtaPromise) {
    taxiEtaPromise = loadTaxiEtas()
      .then((results) => {
        taxiEtaCache = results;
        return results;
      })
      .catch((err) => {
        taxiEtaPromise = null;
        throw err;
      });
  }
  return taxiEtaPromise;
}

export function getCachedTaxiEtas(): TaxiEtaResult[] | null {
  return taxiEtaCache;
}

export async function fetchTaxiEtas(
  options?: { force?: boolean },
): Promise<TaxiEtaResult[]> {
  if (options?.force) {
    taxiEtaPromise = null;
  }
  return prefetchTaxiEtas();
}
