import type { LanguageCode } from "../lib/languages";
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

/** 크루즈셔틀버스 탭 · 노선도 원본의 주황 강조색 */
export const CRUISE_ACCENT_COLOR = "#ea5516";

/** 노선도 원본 「이 중 한곳만 주정차」 빨간색 */
export const CRUISE_NOTE_COLOR = "#e60013";

export const CRUISE_DIAGRAM_SRC = "/images/transport/cruise/route-diagram.webp";
export const CRUISE_BUS_ICON_SRC = "/images/transport/cruise/bus-icon.webp";

export const CRUISE_SHUTTLE_COPY = {
  tab: {
    ko: "크루즈\n셔틀버스",
    en: "Cruise\nShuttle",
    ja: "クルーズ\nシャトル",
    zh: "邮轮\n接驳巴士",
  },
  diagramTitle: {
    ko: "무료셔틀버스 노선도",
    en: "Free Shuttle Bus Route Map",
    ja: "無料シャトルバス路線図",
    zh: "免费接驳巴士线路图",
  },
  diagramAlt: {
    ko: "무료셔틀버스 노선도: 제주항국제여객터미널에서 스타벅스&금강제화 또는 관덕정",
    en: "Free shuttle bus route map: Jeju Port International Passenger Terminal to Starbucks & Kumkang Shoes or Gwandeokjeong",
    ja: "無料シャトルバス路線図：済州港国際旅客ターミナルからスターバックス＆金剛製靴または観徳亭",
    zh: "免费接驳巴士线路图：从济州港国际客运码头到星巴克&金刚制鞋或观德亭",
  },
  stopArea: {
    ko: "주정차구역 :",
    en: "Stop area:",
    ja: "停車エリア：",
    zh: "停靠区域：",
  },
  stop1: {
    ko: "제주항국제여객터미널",
    en: "Jeju Port International\nPassenger Terminal",
    ja: "済州港国際旅客ターミナル",
    zh: "济州港国际客运码头",
  },
  stop2: {
    ko: "스타벅스&금강제화",
    en: "Starbucks &\nKumkang Shoes",
    ja: "スターバックス＆\n金剛製靴",
    zh: "星巴克&金刚制鞋",
  },
  stop3: {
    ko: "관덕정",
    en: "Gwandeokjeong",
    ja: "観徳亭",
    zh: "观德亭",
  },
  categoriesStop2: {
    ko: "K패션, K뷰티, K푸드",
    en: "K-Fashion, K-Beauty, K-Food",
    ja: "Kファッション, Kビューティー, Kフード",
    zh: "K时尚, K美妆, K美食",
  },
  categoriesStop3: {
    ko: "K패션, K뷰티",
    en: "K-Fashion, K-Beauty",
    ja: "Kファッション,\nKビューティー",
    zh: "K时尚, K美妆",
  },
  alternativeStop: {
    ko: "이 중 한곳만 주정차",
    en: "Stops at only\none of these",
    ja: "このうち\n1か所のみ停車",
    zh: "两处中\n仅停靠一处",
  },
  routesTitle: {
    ko: "버스노선",
    en: "Bus Routes",
    ja: "バス路線",
    zh: "公交线路",
  },
  freeShuttle: {
    ko: "무료셔틀버스",
    en: "Free Shuttle Bus",
    ja: "無料シャトルバス",
    zh: "免费接驳巴士",
  },
  freeShuttleRoute: {
    ko: "제주국제크루즈터미널 →\n칠성로상점가 입구, 관덕정",
    en: "Jeju International Cruise Terminal → Chilseong-ro Shopping Street entrance, Gwandeokjeong",
    ja: "済州国際クルーズターミナル → 七星路商店街入口、観徳亭",
    zh: "济州国际邮轮码头 → 七星路商业街入口、观德亭",
  },
  paidBus: {
    ko: "유료일반버스",
    en: "Paid Regular Bus",
    ja: "有料一般バス",
    zh: "收费普通巴士",
  },
} as const satisfies Record<string, LocalizedText>;

export type CruiseTextSegment = {
  text: string;
  accent?: boolean;
};

export type CruiseRouteLine = {
  id: string;
  segments: Record<LanguageCode, CruiseTextSegment[]>;
};

export type CruiseRouteGroup = {
  id: string;
  heading: LocalizedText;
  lines: CruiseRouteLine[];
};

/** 노선도 원본 「유료일반버스」 안내 */
export const CRUISE_PAID_ROUTE_GROUPS: CruiseRouteGroup[] = [
  {
    id: "airport",
    heading: {
      ko: "제주공항 출발 → 제주여행자센터 도착",
      en: "From Jeju Airport → To Jeju Traveler Center",
      ja: "済州空港出発 → 済州旅行者センター到着",
      zh: "济州机场出发 → 抵达济州旅行者中心",
    },
    lines: [
      {
        id: "airport-302",
        segments: {
          ko: [
            { text: "1) " },
            { text: "302번", accent: true },
            {
              text: " - 제주공항 3번 정류장에서 승차 → 중앙로 제민신협본점 하차 (3개 정류장 경유) → 도보7분 도착",
            },
          ],
          en: [
            { text: "1) " },
            { text: "Bus 302", accent: true },
            {
              text: " - Board at Jeju Airport stop 3 → Get off at Jungang-ro Jemin Shinhyup headquarters (via 3 stops) → 7 min walk",
            },
          ],
          ja: [
            { text: "1) " },
            { text: "302番", accent: true },
            {
              text: " - 済州空港3番停留所で乗車 → 中央路済民信協本店で下車（3停留所経由）→ 徒歩7分で到着",
            },
          ],
          zh: [
            { text: "1) " },
            { text: "302路", accent: true },
            {
              text: " - 在济州机场3号站上车 → 在中央路济民新协总店下车（途经3站）→ 步行7分钟到达",
            },
          ],
        },
      },
      {
        id: "airport-365",
        segments: {
          ko: [
            { text: "2) " },
            { text: "365, 316, 325번", accent: true },
            {
              text: " - 제주공항 3번 정류장에서 승차(8개 정류장 경유) → 관덕정 하차 → 도보6분 도착",
            },
          ],
          en: [
            { text: "2) " },
            { text: "Buses 365, 316, 325", accent: true },
            {
              text: " - Board at Jeju Airport stop 3 (via 8 stops) → Get off at Gwandeokjeong → 6 min walk",
            },
          ],
          ja: [
            { text: "2) " },
            { text: "365, 316, 325番", accent: true },
            {
              text: " - 済州空港3番停留所で乗車（8停留所経由）→ 観徳亭で下車 → 徒歩6分で到着",
            },
          ],
          zh: [
            { text: "2) " },
            { text: "365、316、325路", accent: true },
            {
              text: " - 在济州机场3号站上车（途经8站）→ 在观德亭下车 → 步行6分钟到达",
            },
          ],
        },
      },
    ],
  },
  {
    id: "port",
    heading: {
      ko: "제주항 출발 → 제주여행자센터 도착",
      en: "From Jeju Port → To Jeju Traveler Center",
      ja: "済州港出発 → 済州旅行者センター到着",
      zh: "济州港出发 → 抵达济州旅行者中心",
    },
    lines: [
      {
        id: "port-415",
        segments: {
          ko: [
            { text: "1) " },
            { text: "415번", accent: true },
            {
              text: " - 국제여객선터미널 정류장 승차 → 탑동입구 정류장 도착 → 도보2분 도착",
            },
          ],
          en: [
            { text: "1) " },
            { text: "Bus 415", accent: true },
            {
              text: " - Board at International Passenger Terminal stop → Arrive at Tapdong Entrance stop → 2 min walk",
            },
          ],
          ja: [
            { text: "1) " },
            { text: "415番", accent: true },
            {
              text: " - 国際旅客船ターミナル停留所で乗車 → 塔洞入口停留所に到着 → 徒歩2分で到着",
            },
          ],
          zh: [
            { text: "1) " },
            { text: "415路", accent: true },
            {
              text: " - 在国际客轮码头站上车 → 到达塔洞入口站 → 步行2分钟到达",
            },
          ],
        },
      },
      {
        id: "port-315",
        segments: {
          ko: [
            { text: "2) " },
            { text: "315번", accent: true },
            {
              text: " - 국제여객선터미널 정류장에서 승차 → 동문시장정류장 도착 → 도보6분 도착",
            },
          ],
          en: [
            { text: "2) " },
            { text: "Bus 315", accent: true },
            {
              text: " - Board at International Passenger Terminal stop → Arrive at Dongmun Market stop → 6 min walk",
            },
          ],
          ja: [
            { text: "2) " },
            { text: "315番", accent: true },
            {
              text: " - 国際旅客船ターミナル停留所で乗車 → 東門市場停留所に到着 → 徒歩6分で到着",
            },
          ],
          zh: [
            { text: "2) " },
            { text: "315路", accent: true },
            {
              text: " - 在国际客轮码头站上车 → 到达东门市场站 → 步行6分钟到达",
            },
          ],
        },
      },
    ],
  },
];
