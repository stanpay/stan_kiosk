import { TAXI_DESTINATIONS } from "../data/transportTaxi";

export type TaxiEtaResult = {
  key: string;
  durationMin: number | null;
  fareWon: number | null;
};

export async function fetchTaxiEtas(): Promise<TaxiEtaResult[]> {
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
