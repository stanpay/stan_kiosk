import { env } from "../lib/env";
import { BUS_ROUTES, BUS_STOPS } from "../data/transportBus";

export type BusArrival = {
  routeId: string;
  routeNum: string;
  /** 예상 도착까지 분 */
  predictMinutes: number;
  leftStation: number | null;
};

export type StopArrivals = {
  stationId: string;
  arrivals: BusArrival[];
};

export type BusArrivalsByStop = {
  north: StopArrivals;
  south: StopArrivals;
};

let routeNumByIdPromise: Promise<Map<string, string>> | null = null;

function textOf(el: Element | null, tag: string): string {
  const node = el?.getElementsByTagName(tag)?.item(0);
  return node?.textContent?.trim() ?? "";
}

function parseXmlItems(xmlText: string): Element[] {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  if (doc.querySelector("parsererror")) {
    throw new Error("제주버스 XML 파싱 실패");
  }
  return Array.from(doc.getElementsByTagName("item"));
}

async function fetchJejuBis(path: string, params: Record<string, string>) {
  if (!env.dataGoKrServiceKey) {
    throw new Error("VITE_DATA_GO_KR_SERVICE_KEY 가 설정되지 않았습니다.");
  }

  const search = new URLSearchParams(params);
  const url = `/api/jeju-bus${path}?serviceKey=${env.dataGoKrServiceKey}&${search.toString()}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`제주버스 API 실패 (${response.status})`);
  }
  return response.text();
}

async function loadRouteNumById(): Promise<Map<string, string>> {
  const xml = await fetchJejuBis("/OpenAPI/service/bis/Bus", {});
  const map = new Map<string, string>();
  for (const item of parseXmlItems(xml)) {
    const routeId = textOf(item, "routeId");
    const routeNum = textOf(item, "routeNum");
    if (routeId && routeNum) map.set(routeId, routeNum);
  }
  return map;
}

function getRouteNumById(): Promise<Map<string, string>> {
  if (!routeNumByIdPromise) {
    routeNumByIdPromise = loadRouteNumById().catch((err) => {
      routeNumByIdPromise = null;
      throw err;
    });
  }
  return routeNumByIdPromise;
}

function parsePredictMinutes(raw: string): number | null {
  if (!raw) return null;
  const n = Number(raw);
  if (Number.isFinite(n)) return n;
  const match = raw.match(/(\d+)/);
  return match ? Number(match[1]) : null;
}

async function fetchArrivalsForStation(
  stationId: string,
  routeNumById: Map<string, string>,
): Promise<StopArrivals> {
  const xml = await fetchJejuBis("/OpenAPI/service/bis/BusArrives", {
    station: stationId,
  });

  const arrivals: BusArrival[] = [];
  for (const item of parseXmlItems(xml)) {
    const routeId = textOf(item, "routeId");
    const routeNum =
      routeNumById.get(routeId) ||
      textOf(item, "routeNum") ||
      textOf(item, "routeno") ||
      "";
    const predictMinutes = parsePredictMinutes(textOf(item, "predictTravTm"));
    if (!routeNum || predictMinutes == null) continue;

    const leftRaw = textOf(item, "leftStation");
    const leftStation = leftRaw ? Number(leftRaw) : null;
    const arrvVhId = textOf(item, "arrvVhId");
    // 운행 종료·플레이스홀더(차량 없음 + 0분 + 0정류장)는 제외
    const noVehicle = !arrvVhId || arrvVhId === "0";
    if (
      noVehicle &&
      predictMinutes <= 0 &&
      (leftStation == null || leftStation <= 0)
    ) {
      continue;
    }

    arrivals.push({
      routeId,
      routeNum: routeNum.replace(/\s+/g, ""),
      predictMinutes,
      leftStation,
    });
  }

  arrivals.sort((a, b) => a.predictMinutes - b.predictMinutes);
  return { stationId, arrivals };
}

/** 노선 row id → 해당 정류장 최단 도착(분) */
export function mapArrivalsToRoutes(
  arrivals: BusArrival[],
): Record<string, number> {
  const byRoute: Record<string, number> = {};

  for (const row of BUS_ROUTES) {
    const matched = arrivals.filter((a) =>
      row.matchRouteNos.some(
        (no) =>
          a.routeNum === no ||
          a.routeNum.startsWith(`${no}-`) ||
          a.routeNum.startsWith(`${no}(`),
      ),
    );
    if (matched.length === 0) continue;
    byRoute[row.id] = Math.min(...matched.map((m) => m.predictMinutes));
  }

  return byRoute;
}

async function loadDongmunBusArrivals(): Promise<BusArrivalsByStop> {
  const routeNumById = await getRouteNumById();
  const [north, south] = await Promise.all([
    fetchArrivalsForStation(BUS_STOPS.north.id, routeNumById),
    fetchArrivalsForStation(BUS_STOPS.south.id, routeNumById),
  ]);
  return { north, south };
}

let busArrivalsPromise: Promise<BusArrivalsByStop> | null = null;
let busArrivalsCache: BusArrivalsByStop | null = null;

/** 앱 시작 시 미리 호출 — 동일 Promise/캐시를 재사용 */
export function prefetchDongmunBusArrivals(): Promise<BusArrivalsByStop> {
  if (!busArrivalsPromise) {
    busArrivalsPromise = loadDongmunBusArrivals()
      .then((data) => {
        busArrivalsCache = data;
        return data;
      })
      .catch((err) => {
        busArrivalsPromise = null;
        throw err;
      });
  }
  return busArrivalsPromise;
}

export function getCachedDongmunBusArrivals(): BusArrivalsByStop | null {
  return busArrivalsCache;
}

export async function fetchDongmunBusArrivals(
  options?: { force?: boolean },
): Promise<BusArrivalsByStop> {
  if (options?.force) {
    busArrivalsPromise = null;
  }
  return prefetchDongmunBusArrivals();
}
