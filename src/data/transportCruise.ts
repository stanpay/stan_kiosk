import type { LocalizedText } from "./transportBus";

/** 크루즈 순환버스 핀·범례 공통 색 (맛집지도 파란 아이콘) */
export const CRUISE_PIN_COLOR = "#2563eb";

export type CruiseMapStop = {
  id: string;
  /** 맛집지도 ①·② */
  no: 1 | 2;
  pinColor: string;
  /** left: 라벨을 점 왼쪽 / right: 오른쪽 */
  labelSide: "left" | "right";
  mapLabel: LocalizedText;
  name: LocalizedText;
  latitude: number;
  longitude: number;
};

/**
 * 원도심 맛집지도 「크루즈 순환버스 주·정차 구역」 2곳.
 * ① 제주목관아 남측 관덕로 / ② 중앙사거리(지하상가 입구 인근)
 */
export const CRUISE_MAP_STOPS: CruiseMapStop[] = [
  {
    id: "cruise-mokgwana",
    no: 1,
    pinColor: CRUISE_PIN_COLOR,
    labelSide: "left",
    mapLabel: {
      ko: "크루즈①",
      en: "Cruise ①",
      ja: "クルーズ①",
      zh: "邮轮①",
    },
    name: {
      ko: "크루즈 순환버스 주·정차 구역 ① (제주우체국)",
      en: "Cruise shuttle stop ① (Jeju Post Office)",
      ja: "クルーズ循環バス停留・駐車区域①（済州郵便局）",
      zh: "邮轮循环巴士停靠区①（济州邮局）",
    },
    // 제주우체국(관덕로 33) 남측 · 직전 이동량의 2배 동쪽
    latitude: 33.51332,
    longitude: 126.5231,
  },
  {
    id: "cruise-jungang",
    no: 2,
    pinColor: CRUISE_PIN_COLOR,
    labelSide: "left",
    mapLabel: {
      ko: "크루즈②",
      en: "Cruise ②",
      ja: "クルーズ②",
      zh: "邮轮②",
    },
    name: {
      ko: "크루즈 순환버스 주·정차 구역 ② (이디야커피)",
      en: "Cruise shuttle stop ② (Ediya Coffee)",
      ja: "クルーズ循環バス停留・駐車区域②（イーディヤ）",
      zh: "邮轮循环巴士停靠区②（Ediya咖啡）",
    },
    // 이디야커피 제주중앙점 기준 · 남쪽으로 약간 이동
    latitude: 33.5132,
    longitude: 126.5259,
  },
];
