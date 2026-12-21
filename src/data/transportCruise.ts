import type { LocalizedText } from "./transportBus";

/** 크루즈 순환버스 핀·범례 공통 색 (맛집지도 파란 아이콘) */
export const CRUISE_PIN_COLOR = "#2563eb";

/** 최신 노선도: 2번과 3번 중 한곳만 주정차 */
const ALTERNATIVE_STOP_NOTE: LocalizedText = {
  ko: "2·3번 중 한곳만 주정차",
  en: "Stops at only one of stops 2 and 3",
  ja: "2・3番のうち1か所のみ停車",
  zh: "2、3号中仅停靠一处",
};

export type CruiseMapStop = {
  id: string;
  /** 운행 순서 ①·②·③ */
  no: 1 | 2 | 3;
  pinColor: string;
  /** left: 라벨을 점 왼쪽 / right: 오른쪽 */
  labelSide: "left" | "right";
  mapLabel: LocalizedText;
  name: LocalizedText;
  /** 팝업에 표시할 주정차 안내 */
  note?: LocalizedText;
  latitude: number;
  longitude: number;
};

/**
 * 최신 무료셔틀버스 노선도(261216) 「크루즈 순환버스 주·정차 구역」.
 * ① 제주항국제여객터미널 → ② 스타벅스&금강제화 → ③ 관덕정
 * 2번과 3번은 둘 중 한곳만 주정차.
 * ④ 중앙로상점가(제민신협)는 현재 미운행이라 표시하지 않음.
 */
export const CRUISE_MAP_STOPS: CruiseMapStop[] = [
  {
    id: "cruise-mokgwana",
    no: 3,
    pinColor: CRUISE_PIN_COLOR,
    labelSide: "left",
    mapLabel: {
      ko: "관덕정",
      en: "Gwandeokjeong",
      ja: "観徳亭",
      zh: "观德亭",
    },
    name: {
      ko: "관덕정",
      en: "Gwandeokjeong",
      ja: "観徳亭",
      zh: "观德亭",
    },
    note: ALTERNATIVE_STOP_NOTE,
    // 제주우체국(관덕로 33) 남측 · 직전 이동량의 2배 동쪽
    latitude: 33.51332,
    longitude: 126.5231,
  },
  {
    id: "cruise-intl-terminal",
    no: 1,
    pinColor: CRUISE_PIN_COLOR,
    labelSide: "left",
    mapLabel: {
      ko: "제주항국제여객터미널",
      en: "Jeju Port Intl. Passenger Terminal",
      ja: "済州港国際旅客ターミナル",
      zh: "济州港国际客运码头",
    },
    name: {
      ko: "제주항국제여객터미널",
      en: "Jeju Port Intl. Passenger Terminal",
      ja: "済州港国際旅客ターミナル",
      zh: "济州港国际客运码头",
    },
    // 사용자가 지정한 승차 위치 (구글 지도 8Q58GGGW+J3, 관제탑 남쪽 주차 구역)
    latitude: 33.5265625,
    longitude: 126.5451875,
  },
  {
    id: "cruise-jungang",
    no: 2,
    pinColor: CRUISE_PIN_COLOR,
    labelSide: "left",
    mapLabel: {
      ko: "스타벅스&금강제화",
      en: "Starbucks & Kumkang Shoes",
      ja: "スターバックス＆金剛製靴",
      zh: "星巴克&金刚制鞋",
    },
    name: {
      ko: "스타벅스&금강제화",
      en: "Starbucks & Kumkang Shoes",
      ja: "スターバックス＆金剛製靴",
      zh: "星巴克&金刚制鞋",
    },
    note: ALTERNATIVE_STOP_NOTE,
    // 이디야커피 제주중앙점 기준 · 남쪽으로 약간 이동
    latitude: 33.5132,
    longitude: 126.5259,
  },
];
