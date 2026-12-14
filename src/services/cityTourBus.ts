import {
  CITY_TOUR_BIS_ROUTE_ID,
  CITY_TOUR_DOWNTOWN_STOPS,
  CITY_TOUR_STOPS,
  getCityTourNow,
  isCityTourMonday,
  withCityTourSeason,
  type CityTourStop,
} from "../data/cityTour";
import { env } from "../lib/env";

export type CityTourLiveArrival = {
  /** 원도심(03·04·05) 기준 가장 빠른 도착까지 분 — 산출 불가면 null */
  minutes: number | null;
  /** 운행시간 종료·월요일 휴차 */
  ended: boolean;
};

/** 버스정보 · 동문시장(04) 시티투어 배너 */
export type CityTourDongmunBanner = {
  ended: boolean;
  /** 월요일 휴차 */
  mondayClosed: boolean;
  /** 가장 가까운 시간표 시각 HH:MM */
  scheduled: string | null;
  /** 그 시각까지 남은 분 */
  minutes: number | null;
};

/** 동문시장(정류장 04) 기준 다음 시간표·남은 분 (BIS 미사용) */
export function getDongmunCityTourBanner(
  now = getCityTourNow(),
): CityTourDongmunBanner {
  if (isCityTourMonday(now)) {
    return {
      ended: true,
      mondayClosed: true,
      scheduled: null,
      minutes: null,
    };
  }
  if (!isCityTourInService(now)) {
    return {
      ended: true,
      mondayClosed: false,
      scheduled: null,
      minutes: null,
    };
  }
  const base = CITY_TOUR_STOPS.find((s) => s.no === 4);
  if (!base) {
    return {
      ended: true,
      mondayClosed: false,
      scheduled: null,
      minutes: null,
    };
  }
  const stop = withCityTourSeason(base, now);

  const nowMin = nowMinutes(now);
  for (const t of stop.times) {
    if (!t) continue;
    const mins = parseHm(t);
    if (mins == null || mins < nowMin) continue;
    return {
      ended: false,
      mondayClosed: false,
      scheduled: t,
      minutes: Math.max(0, mins - nowMin),
    };
  }
  return {
    ended: true,
    mondayClosed: false,
    scheduled: null,
    minutes: null,
  };
}

export type CityTourStopEta = {
  stopNo: number;
  /** 다음 시간표 예정 시각 HH:MM */
  scheduled: string | null;
  /** 운행 중일 때 이 정류장까지 남은 분 */
  liveMinutes: number | null;
};

const REFRESH_MS = 30_000;
let cache: {
  at: number;
  nextStationId: string | null;
  arrival: CityTourLiveArrival | null;
} | null = null;

function textOf(el: Element | null, tag: string): string {
  const node = el?.getElementsByTagName(tag)?.item(0);
  return node?.textContent?.trim() ?? "";
}

async function fetchBisXml(path: string, params: Record<string, string>) {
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

function parseHm(t: string): number | null {
  const m = t.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function nowMinutes(now: Date): number {
  return now.getHours() * 60 + now.getMinutes();
}

/** 공식: 월 휴차, 08:30~19:00 */
export function isCityTourInService(now = getCityTourNow()): boolean {
  if (isCityTourMonday(now)) return false;
  const mins = nowMinutes(now);
  const start = 8 * 60 + 30;
  const end = 19 * 60;
  return mins >= start && mins < end;
}

function nextScheduledTime(stop: CityTourStop, now: Date): string | null {
  // 공식: 매주 월요일 휴차
  if (isCityTourMonday(now)) return null;
  const seasonal = withCityTourSeason(stop, now);
  const nowMin = nowMinutes(now);
  for (const t of seasonal.times) {
    if (!t) continue;
    const mins = parseHm(t);
    if (mins == null) continue;
    if (mins >= nowMin) return t;
  }
  return null;
}

function findTripIndex(stop: CityTourStop, nowMin: number): number {
  let tripIdx = -1;
  let bestTripScore = Number.POSITIVE_INFINITY;
  for (let i = 0; i < stop.times.length; i++) {
    const t = stop.times[i];
    if (!t) continue;
    const mins = parseHm(t);
    if (mins == null) continue;
    const score = Math.abs(mins - nowMin);
    if (score > 90) continue;
    if (score < bestTripScore) {
      bestTripScore = score;
      tripIdx = i;
    }
  }
  if (tripIdx >= 0) return tripIdx;
  for (let i = 0; i < stop.times.length; i++) {
    const t = stop.times[i];
    if (!t) continue;
    const mins = parseHm(t);
    if (mins == null || mins < nowMin - 5) continue;
    return i;
  }
  return -1;
}

/** 특정 원도심 정류장까지 남은 분 (다음 정류장·시간표 기준) */
export function estimateStopEtaMinutes(
  nextStationId: string,
  destStopNo: number,
  now = getCityTourNow(),
): number | null {
  const nowMin = nowMinutes(now);
  const nextIdx = CITY_TOUR_STOPS.findIndex(
    (s) => s.stationId === nextStationId,
  );
  const destIdx = CITY_TOUR_STOPS.findIndex((s) => s.no === destStopNo);
  if (destIdx < 0) return null;

  const dest = withCityTourSeason(CITY_TOUR_STOPS[destIdx], now);

  if (nextIdx < 0) {
    const scheduled = nextScheduledTime(dest, now);
    if (!scheduled) return null;
    const mins = parseHm(scheduled);
    if (mins == null) return null;
    return Math.max(0, mins - nowMin);
  }

  const nextStop = withCityTourSeason(CITY_TOUR_STOPS[nextIdx], now);
  const tripIdx = findTripIndex(nextStop, nowMin);
  if (tripIdx < 0) return null;

  const readDelta = (trip: number): number | null => {
    const t = dest.times[trip];
    if (!t) return null;
    const mins = parseHm(t);
    if (mins == null) return null;
    let delta = mins - nowMin;
    if (delta < -5) return null;
    if (delta < 0) delta = 0;
    return delta;
  };

  if (destIdx >= nextIdx) {
    const same = readDelta(tripIdx);
    if (same != null) return same;
  }
  if (tripIdx + 1 < nextStop.times.length) {
    return readDelta(tripIdx + 1);
  }
  return null;
}

/**
 * 다음 정류장(BIS arrvStationId) 기준 원도심 중 가장 빠른 도착(분).
 */
export function estimateDowntownEtaMinutes(
  nextStationId: string,
  now = getCityTourNow(),
): number | null {
  let best: number | null = null;
  for (const stop of CITY_TOUR_DOWNTOWN_STOPS) {
    const m = estimateStopEtaMinutes(nextStationId, stop.no, now);
    if (m == null) continue;
    if (best == null || m < best) best = m;
  }
  return best;
}

async function fetchLiveNextStationId(): Promise<string | null> {
  const xml = await fetchBisXml("/OpenAPI/service/bis/BusPosition", {
    route: CITY_TOUR_BIS_ROUTE_ID,
  });
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) {
    throw new Error("시티투어 위치 XML 파싱 실패");
  }
  for (const item of Array.from(doc.getElementsByTagName("item"))) {
    if (!textOf(item, "plateNo")) continue;
    return textOf(item, "arrvStationId") || null;
  }
  return null;
}

async function loadLiveNextStationId(force?: boolean): Promise<string | null> {
  const now = Date.now();
  if (!force && cache && now - cache.at < REFRESH_MS) {
    return cache.nextStationId;
  }

  const clock = getCityTourNow();
  if (!isCityTourInService(clock)) {
    cache = {
      at: now,
      nextStationId: null,
      arrival: { minutes: null, ended: true },
    };
    return null;
  }

  const nextStationId = await fetchLiveNextStationId();
  // BIS에 차량이 있으면 배너 표시. 분은 시간표로 산출
  const arrival = nextStationId
    ? {
        minutes: estimateDowntownEtaMinutes(nextStationId, clock),
        ended: false,
      }
    : null;
  cache = {
    at: now,
    nextStationId,
    arrival,
  };
  return nextStationId;
}

/** 운행시간 외면 운행종료. 운행시간 중엔 BIS 차량 있을 때만 도착(분) */
export async function fetchCityTourLiveArrival(options?: {
  force?: boolean;
}): Promise<CityTourLiveArrival | null> {
  await loadLiveNextStationId(options?.force);
  return cache?.arrival ?? null;
}

/** 원도심 정류장별 예정 시각 + (운행 중이면) 남은 분 */
export async function fetchCityTourDowntownEtas(options?: {
  force?: boolean;
}): Promise<CityTourStopEta[]> {
  let nextStationId: string | null = null;
  try {
    nextStationId = await loadLiveNextStationId(options?.force);
  } catch {
    nextStationId = null;
  }
  const now = getCityTourNow();
  return CITY_TOUR_DOWNTOWN_STOPS.map((stop) => ({
    stopNo: stop.no,
    scheduled: nextScheduledTime(stop, now),
    liveMinutes: nextStationId
      ? estimateStopEtaMinutes(nextStationId, stop.no, now)
      : null,
  }));
}
