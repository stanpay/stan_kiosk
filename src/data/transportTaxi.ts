import type { LanguageCode } from "../lib/languages";
import { KIOSK_FIXED_LOCATION } from "./kioskLocation";
import type { LocalizedText } from "./transportBus";

export type TaxiDestination = {
  id: string;
  /** 카카오 API용 경도(x), 위도(y) */
  x: number;
  y: number;
  name: LocalizedText;
  /** 폴백 요금 표시 (이미지 기준) */
  fallbackFare: LocalizedText;
  /** 폴백 소요시간 표시 */
  fallbackDuration: LocalizedText;
};

export const TAXI_REFRESH_MS = 600_000;

/** 택시 핀·택시정보 UI 공통 색 */
export const TAXI_PIN_COLOR = "#ca8a04";

/** 지도용 택시승차대 — 버스 핀과 구분되는 색·가로 라벨 */
export type TaxiMapStop = {
  id: string;
  pinColor: string;
  /** left: 라벨을 점 왼쪽 / right: 오른쪽 */
  labelSide: "left" | "right";
  mapLabel: LocalizedText;
  latitude: number;
  longitude: number;
};

/** 키오스크(=택시승차대) 위치 — 현재 위치와 동일 좌표 */
export const TAXI_MAP_STOPS: TaxiMapStop[] = [
  {
    id: "taxi-dongmun",
    pinColor: TAXI_PIN_COLOR,
    labelSide: "right",
    mapLabel: {
      ko: "택시승차대",
      en: "Taxi stand",
      ja: "タクシー乗場",
      zh: "出租车候车处",
    },
    latitude: KIOSK_FIXED_LOCATION.latitude,
    longitude: KIOSK_FIXED_LOCATION.longitude,
  },
];

export const TAXI_COPY = {
  title: {
    ko: "주요 목적지별 택시요금",
    en: "Taxi fare by major destination",
    ja: "主な目的地別タクシー料金",
    zh: "按主要目的地计程车费",
  },
  disclaimer: {
    ko: "택시요금은 당일 교통상황에 따라 차이가 발생할 수 있습니다.",
    en: "Taxi fares may vary depending on the day's traffic conditions.",
    ja: "タクシー料金は当日の交通状況によって差が生じることがあります。",
    zh: "出租车费用根据当天的交通情况可能会有所差异。",
  },
  destination: {
    ko: "목적지",
    en: "Destination",
    ja: "目的地",
    zh: "目的地",
  },
  fare: {
    ko: "예상 요금 (원)",
    en: "Est. fare (KRW)",
    ja: "予想料金 (ウォン)",
    zh: "预计费用 (韩元)",
  },
  duration: {
    ko: "예상 시간 (분)",
    en: "Est. time (min)",
    ja: "予想時間 (分)",
    zh: "预计时间 (分钟)",
  },
  live: {
    ko: "실시간",
    en: "Live",
    ja: "リアルタイム",
    zh: "实时",
  },
} as const satisfies Record<string, LocalizedText>;

export const TAXI_DESTINATIONS: TaxiDestination[] = [
  {
    id: "airport",
    x: 126.492778,
    y: 33.507078,
    name: {
      ko: "제주국제공항",
      en: "Jeju International Airport",
      ja: "済州国際空港",
      zh: "济州国际机场",
    },
    fallbackFare: {
      ko: "10,000 ~ 12,000",
      en: "10,000 ~ 12,000",
      ja: "10,000 ~ 12,000",
      zh: "10,000 ~ 12,000",
    },
    fallbackDuration: {
      ko: "15 ~ 20",
      en: "15 ~ 20",
      ja: "15 ~ 20",
      zh: "15 ~ 20",
    },
  },
  {
    id: "intercity-terminal",
    x: 126.51495,
    y: 33.49972,
    name: {
      ko: "제주시외버스터미널",
      en: "Jeju Intercity Bus Terminal",
      ja: "済州市外バスターミナル",
      zh: "济州市外长途汽车站",
    },
    fallbackFare: {
      ko: "5,000 ~ 7,000",
      en: "5,000 ~ 7,000",
      ja: "5,000 ~ 7,000",
      zh: "5,000 ~ 7,000",
    },
    fallbackDuration: {
      ko: "5 ~ 10",
      en: "5 ~ 10",
      ja: "5 ~ 10",
      zh: "5 ~ 10",
    },
  },
  {
    id: "city-hall",
    x: 126.53119,
    y: 33.49962,
    name: {
      ko: "제주 시청/중앙로",
      en: "Jeju City Hall / Jungang-ro",
      ja: "済州市庁/中央路",
      zh: "济州市政府 / 中央路",
    },
    fallbackFare: {
      ko: "4,000 ~ 6,000",
      en: "4,000 ~ 6,000",
      ja: "4,000 ~ 6,000",
      zh: "4,000 ~ 6,000",
    },
    fallbackDuration: {
      ko: "5 ~ 10",
      en: "5 ~ 10",
      ja: "5 ~ 10",
      zh: "5 ~ 10",
    },
  },
  {
    id: "yongduam",
    x: 126.51198,
    y: 33.51631,
    name: {
      ko: "용두암",
      en: "Yongduam Rock",
      ja: "龍頭岩",
      zh: "龙头岩",
    },
    fallbackFare: {
      ko: "5,000 ~ 7,000",
      en: "5,000 ~ 7,000",
      ja: "5,000 ~ 7,000",
      zh: "5,000 ~ 7,000",
    },
    fallbackDuration: {
      ko: "10 ~ 15",
      en: "10 ~ 15",
      ja: "10 ~ 15",
      zh: "10 ~ 15",
    },
  },
  {
    id: "sarabong",
    x: 126.54505,
    y: 33.51795,
    name: {
      ko: "사라봉 공원",
      en: "Sarabong Park",
      ja: "沙羅峰公園",
      zh: "沙罗峰公园",
    },
    fallbackFare: {
      ko: "4,000 ~ 6,000",
      en: "4,000 ~ 6,000",
      ja: "4,000 ~ 6,000",
      zh: "4,000 ~ 6,000",
    },
    fallbackDuration: {
      ko: "5 ~ 10",
      en: "5 ~ 10",
      ja: "5 ~ 10",
      zh: "5 ~ 10",
    },
  },
  {
    id: "halla-arboretum",
    x: 126.4912,
    y: 33.4691,
    name: {
      ko: "한라수목원",
      en: "Halla Arboretum",
      ja: "漢拏樹木園",
      zh: "汉拿树木园",
    },
    fallbackFare: {
      ko: "9,000 ~ 11,000",
      en: "9,000 ~ 11,000",
      ja: "9,000 ~ 11,000",
      zh: "9,000 ~ 11,000",
    },
    fallbackDuration: {
      ko: "15 ~ 20",
      en: "15 ~ 20",
      ja: "15 ~ 20",
      zh: "15 ~ 20",
    },
  },
  {
    id: "iho-tewoo",
    x: 126.4528,
    y: 33.4977,
    name: {
      ko: "이호테우 해변",
      en: "Iho Tewoo Beach",
      ja: "イホテウビーチ",
      zh: "梨湖头海边",
    },
    fallbackFare: {
      ko: "12,000 ~ 15,000",
      en: "12,000 ~ 15,000",
      ja: "12,000 ~ 15,000",
      zh: "12,000 ~ 15,000",
    },
    fallbackDuration: {
      ko: "20 ~ 25",
      en: "20 ~ 25",
      ja: "20 ~ 25",
      zh: "20 ~ 25",
    },
  },
  {
    id: "hamdeok",
    x: 126.6694,
    y: 33.5435,
    name: {
      ko: "함덕 해수욕장",
      en: "Hamdeok Beach",
      ja: "咸徳海水浴場",
      zh: "咸德海水浴场",
    },
    fallbackFare: {
      ko: "20,000 ~ 25,000",
      en: "20,000 ~ 25,000",
      ja: "20,000 ~ 25,000",
      zh: "20,000 ~ 25,000",
    },
    fallbackDuration: {
      ko: "30 ~ 40",
      en: "30 ~ 40",
      ja: "30 ~ 40",
      zh: "30 ~ 40",
    },
  },
];

export function formatTaxiFare(
  fareWon: number | null | undefined,
  language: LanguageCode,
  fallback: string,
): string {
  if (fareWon == null || !Number.isFinite(fareWon)) return fallback;
  const formatted = Math.round(fareWon).toLocaleString("ko-KR");
  return language === "en" ? `${formatted} KRW` : `${formatted}`;
}

export function formatTaxiDuration(
  durationMin: number | null | undefined,
  fallback: string,
): string {
  if (durationMin == null || !Number.isFinite(durationMin)) return fallback;
  return String(Math.max(1, Math.round(durationMin)));
}
