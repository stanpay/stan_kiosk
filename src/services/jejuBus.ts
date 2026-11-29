import { env } from "../lib/env";
import {
  BUS_CORRIDORS,
  BUS_STATION_IDS,
  type BusCorridorRow,
} from "../data/transportBus";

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

export type BusArrivalsByStation = Record<string, StopArrivals>;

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

function matchesRouteNo(arrivalNum: string, matchNos: string[]): string | null {
  let best: string | null = null;
  for (const no of matchNos) {
    if (
      arrivalNum === no ||
      arrivalNum.startsWith(`${no}-`) ||
      arrivalNum.startsWith(`${no}(`)
    ) {
      if (!best || no.length > best.length) best = no;
    }
  }
  return best;
}

export type CorridorSoonest = {
  routeNo: string;
  minutes: number;
};

/** 구간 row → 해당 정류장에서 가장 빠른 노선번호·도착(분) */
export function mapArrivalsToCorridors(
  arrivals: BusArrival[],
  corridors: BusCorridorRow[] = BUS_CORRIDORS,
): Record<string, CorridorSoonest> {
  const byCorridor: Record<string, CorridorSoonest> = {};

  for (const row of corridors) {
    let soonest: CorridorSoonest | null = null;
    for (const arrival of arrivals) {
      const matchedNo = matchesRouteNo(arrival.routeNum, row.matchRouteNos);
      if (!matchedNo) continue;
      // 표시는 구간 routes에 있는 대표 번호 우선
      const displayNo =
        row.routes.find(
          (item) =>
            matchedNo === item.no ||
            matchedNo.startsWith(`${item.no}-`) ||
            arrival.routeNum === item.no ||
            arrival.routeNum.startsWith(`${item.no}-`),
        )?.no ?? matchedNo;
      if (!soonest || arrival.predictMinutes < soonest.minutes) {
        soonest = { routeNo: displayNo, minutes: arrival.predictMinutes };
      }
    }
    if (soonest) byCorridor[row.id] = soonest;
  }

  return byCorridor;
}

async function loadBusArrivals(): Promise<BusArrivalsByStation> {
  const routeNumById = await getRouteNumById();
  const results = await Promise.all(
    BUS_STATION_IDS.map((stationId) =>
      fetchArrivalsForStation(stationId, routeNumById),
    ),
  );

  const byStation: BusArrivalsByStation = {};
  for (const stop of results) {
    byStation[stop.stationId] = stop;
  }
  return byStation;
}

let busArrivalsPromise: Promise<BusArrivalsByStation> | null = null;
let busArrivalsCache: BusArrivalsByStation | null = null;

/** 앱 시작 시 미리 호출 — 동일 Promise/캐시를 재사용 */
export function prefetchBusArrivals(): Promise<BusArrivalsByStation> {
  if (!busArrivalsPromise) {
    busArrivalsPromise = loadBusArrivals()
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

export function getCachedBusArrivals(): BusArrivalsByStation | null {
  return busArrivalsCache;
}

export async function fetchBusArrivals(
  options?: { force?: boolean },
): Promise<BusArrivalsByStation> {
  if (options?.force) {
    busArrivalsPromise = null;
  }
  return prefetchBusArrivals();
}
