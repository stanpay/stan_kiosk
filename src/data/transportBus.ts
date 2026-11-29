import type { LanguageCode } from "../lib/languages";

export type BusRouteType = "express" | "trunk" | "branch" | "tourist";

export type LocalizedText = Record<LanguageCode, string>;

export type BusCorridorRoute = {
  no: string;
  type: BusRouteType;
};

/** 주요경유 구간 단위 행 — 동일 구간 노선은 하나로 합침 */
export type BusCorridorRow = {
  id: string;
  /** 표에 보이는 노선들(세로 배치) */
  routes: BusCorridorRoute[];
  /** 도착 API 매칭용 노선번호 */
  matchRouteNos: string[];
  stops: LocalizedText;
};

export type BusStopSide = {
  id: string;
  name: LocalizedText;
  /** 지도 표시용 짧은 라벨 */
  mapLabel: LocalizedText;
  latitude: number;
  longitude: number;
};

export type BusStopGroup = {
  id: string;
  title: LocalizedText;
  /** 지도 핀 색 */
  pinColor: string;
  sideA: BusStopSide;
  sideB: BusStopSide;
  corridors: BusCorridorRow[];
};

export type BusMapStop = {
  id: string;
  groupId: string;
  pinColor: string;
  groupTitle: LocalizedText;
  sideName: LocalizedText;
  mapLabel: LocalizedText;
  latitude: number;
  longitude: number;
};

export const BUS_REFRESH_MS = 30_000;

export const BUS_LEGEND: {
  key: string;
  color: string;
  mark: string;
  label: LocalizedText;
}[] = [
  {
    key: "express",
    color: "#ef4444",
    mark: "B",
    label: { ko: "급행", en: "Express", ja: "急行", zh: "急行" },
  },
  {
    key: "trunk",
    color: "#3b82f6",
    mark: "B",
    label: { ko: "간선", en: "Trunk", ja: "幹線", zh: "干线" },
  },
  {
    key: "branch",
    color: "#22c55e",
    mark: "B",
    label: { ko: "지선", en: "Branch", ja: "支線", zh: "支线" },
  },
  {
    key: "tourist",
    color: "#eab308",
    mark: "B",
    label: { ko: "관광", en: "Tourist", ja: "観光", zh: "观光" },
  },
];

export const BUS_HEADERS = {
  route: {
    ko: "노선번호",
    en: "Route",
    ja: "路線番号",
    zh: "线路编号",
  },
  stops: {
    ko: "주요경유정류장",
    en: "Major stops",
    ja: "主な経由停留所",
    zh: "主要途经站",
  },
  live: {
    ko: "실시간",
    en: "Live",
    ja: "リアルタイム",
    zh: "实时",
  },
} as const satisfies Record<string, LocalizedText>;

function corridor(partial: BusCorridorRow): BusCorridorRow {
  return partial;
}

function r(no: string, type: BusRouteType): BusCorridorRoute {
  return { no, type };
}

const DONGMUN_CORRIDORS: BusCorridorRow[] = [
  corridor({
    id: "43-2",
    routes: [r("43-2", "trunk")],
    matchRouteNos: ["43-2"],
    stops: {
      ko: "동문로터리, 관덕정, 절물자연휴양림, 4·3평화공원, 버스터미널",
      en: "Dongmun Rotary, Gwandeokjeong, Jeolmul Forest, 4.3 Peace Park, Bus Terminal",
      ja: "東門ロータリー, 観徳亭, 節湖自然休養林, 4・3平和公園, バスターミナル",
      zh: "东门环岛, 观德亭, 节湖休养林, 4·3和平公园, 客运站",
    },
  }),
  corridor({
    id: "303",
    routes: [r("303", "trunk")],
    matchRouteNos: ["303"],
    stops: {
      ko: "동문로터리, 제주공항, 한라병원, 노형, 조천",
      en: "Dongmun Rotary, Jeju Airport, Halla Hospital, Nohyeong, Jocheon",
      ja: "東門ロータリー, 済州空港, 漢拏病院, 老衡, 朝天",
      zh: "东门环岛, 济州机场, 汉拿医院, 老衡, 朝天",
    },
  }),
  corridor({
    id: "312-316",
    routes: [r("312", "trunk"), r("316", "trunk")],
    matchRouteNos: ["312", "316"],
    stops: {
      ko: "동문로터리, 노형, 연동, 제주도청, 삼양",
      en: "Dongmun Rotary, Nohyeong, Yeon-dong, Provincial Office, Samyang",
      ja: "東門ロータリー, 老衡, 連洞, 済州道庁, 三陽",
      zh: "东门环岛, 老衡, 连洞, 济州道厅, 三阳",
    },
  }),
  corridor({
    id: "315",
    routes: [r("315", "trunk")],
    matchRouteNos: ["315"],
    stops: {
      ko: "동문로터리, 국제여객터미널, 노형, 하귀, 수산",
      en: "Dongmun Rotary, Intl Ferry Terminal, Nohyeong, Hagwi, Susan",
      ja: "東門ロータリー, 国際旅客ターミナル, 老衡, 下貴, 水山",
      zh: "东门环岛, 国际客运码头, 老衡, 下贵, 水山",
    },
  }),
  corridor({
    id: "325-326",
    routes: [r("325", "trunk"), r("326", "trunk")],
    matchRouteNos: ["325", "326", "326-1"],
    stops: {
      ko: "동문로터리, 사라봉공원, 화북, 삼양, 조천",
      en: "Dongmun Rotary, Sarabong Park, Hwabuk, Samyang, Jocheon",
      ja: "東門ロータリー, 沙羅峰公園, 禾北, 三陽, 朝天",
      zh: "东门环岛, 沙罗峰公园, 禾北, 三阳, 朝天",
    },
  }),
  corridor({
    id: "332-466",
    routes: [r("332", "trunk"), r("466", "branch")],
    matchRouteNos: ["332", "466"],
    stops: {
      ko: "동문로터리, 시청, 오라, 한라수목원, 노형",
      en: "Dongmun Rotary, City Hall, Ora, Halla Arboretum, Nohyeong",
      ja: "東門ロータリー, 市庁, 吾羅, 漢拏樹木園, 老衡",
      zh: "东门环岛, 市政府, 吾罗, 汉拿树木园, 老衡",
    },
  }),
  corridor({
    id: "351-421-422",
    routes: [r("351", "trunk"), r("421", "branch"), r("422", "branch")],
    matchRouteNos: ["351", "421", "422"],
    stops: {
      ko: "동문로터리, 중앙로, 제주대, 화북, 삼양",
      en: "Dongmun Rotary, Jungang-ro, Jeju Nat'l Univ, Hwabuk, Samyang",
      ja: "東門ロータリー, 中央路, 済州大学, 禾北, 三陽",
      zh: "东门环岛, 中央路, 济州大学, 禾北, 三阳",
    },
  }),
  corridor({
    id: "380",
    routes: [r("380", "trunk")],
    matchRouteNos: ["380"],
    stops: {
      ko: "동문로터리, 제주대병원, 함덕, 신사동",
      en: "Dongmun Rotary, Jeju Univ Hospital, Hamdeok, Sinsa-dong",
      ja: "東門ロータリー, 済州大学病院, 咸徳, 新沙洞",
      zh: "东门环岛, 济州大学医院, 咸德, 新沙洞",
    },
  }),
  corridor({
    id: "411-412",
    routes: [r("411", "branch"), r("412", "branch")],
    matchRouteNos: ["411", "412"],
    stops: {
      ko: "동문로터리, 관덕정, 탑동, 국제여객터미널",
      en: "Dongmun Rotary, Gwandeokjeong, Tapdong, Intl Ferry Terminal",
      ja: "東門ロータリー, 観徳亭, 塔洞, 国際旅客ターミナル",
      zh: "东门环岛, 观德亭, 塔洞, 国际客运码头",
    },
  }),
  corridor({
    id: "1111-1113",
    routes: [
      r("1111", "tourist"),
      r("1112", "tourist"),
      r("1113", "tourist"),
    ],
    matchRouteNos: ["1111", "1112", "1113"],
    stops: {
      ko: "동문로터리, 관덕정, 제주공항, 국제여객터미널",
      en: "Dongmun Rotary, Gwandeokjeong, Jeju Airport, Intl Ferry Terminal",
      ja: "東門ロータリー, 観徳亭, 済州空港, 国際旅客ターミナル",
      zh: "东门环岛, 观德亭, 济州机场, 国际客运码头",
    },
  }),
  corridor({
    id: "3002-3007",
    routes: [r("3002", "tourist"), r("3007", "tourist")],
    matchRouteNos: ["3002", "3007"],
    stops: {
      ko: "동문로터리, 관덕정, 시청, 박물관, 삼양",
      en: "Dongmun Rotary, Gwandeokjeong, City Hall, Museum, Samyang",
      ja: "東門ロータリー, 観徳亭, 市庁, 博物館, 三陽",
      zh: "东门环岛, 观德亭, 市政府, 博物馆, 三阳",
    },
  }),
];

const TAMNA_CORRIDORS: BusCorridorRow[] = [
  corridor({
    id: "315-tamna",
    routes: [r("315", "trunk")],
    matchRouteNos: ["315"],
    stops: {
      ko: "탐라광장, 국제여객터미널, 노형, 하귀, 수산",
      en: "Tamna Square, Intl Ferry Terminal, Nohyeong, Hagwi, Susan",
      ja: "耽羅広場, 国際旅客ターミナル, 老衡, 下貴, 水山",
      zh: "耽罗广场, 国际客运码头, 老衡, 下贵, 水山",
    },
  }),
  corridor({
    id: "426",
    routes: [r("426", "branch")],
    matchRouteNos: ["426"],
    stops: {
      ko: "탐라광장, 광양, 아라, 제주국제대, 여객터미널",
      en: "Tamna Square, Gwangyang, Ara, Jeju Int'l Univ, Ferry Terminal",
      ja: "耽羅広場, 広陽, 我羅, 済州国際大, 旅客ターミナル",
      zh: "耽罗广场, 广阳, 我罗, 济州国际大, 客运码头",
    },
  }),
  corridor({
    id: "431-432",
    routes: [r("431", "branch"), r("432", "branch")],
    matchRouteNos: ["431", "432"],
    stops: {
      ko: "탐라광장, 동광로, 광양, 제주고, 노형",
      en: "Tamna Square, Donggwang-ro, Gwangyang, Jeju HS, Nohyeong",
      ja: "耽羅広場, 東光路, 広陽, 済州高, 老衡",
      zh: "耽罗广场, 东光路, 广阳, 济州高, 老衡",
    },
  }),
  corridor({
    id: "465-466",
    routes: [r("465", "branch"), r("466", "branch")],
    matchRouteNos: ["465", "466"],
    stops: {
      ko: "탐라광장, 노형, 제주고, 연동, 신비마을",
      en: "Tamna Square, Nohyeong, Jeju HS, Yeon-dong, Sinbi Village",
      ja: "耽羅広場, 老衡, 済州高, 連洞, 神秘마을",
      zh: "耽罗广场, 老衡, 济州高, 连洞, 神秘村",
    },
  }),
];

/** 정류장 그룹별 구간. 441/442는 보류 */
export const BUS_STOP_GROUPS: BusStopGroup[] = [
  {
    id: "dongmun",
    title: {
      ko: "동문로터리 · 동문시장",
      en: "Dongmun Rotary · Market",
      ja: "東門ロータリー · 東門市場",
      zh: "东门环岛 · 东门市场",
    },
    pinColor: "#0d9488",
    sideA: {
      id: "405000289",
      name: {
        ko: "북 도착",
        en: "North",
        ja: "北到着",
        zh: "北到达",
      },
      mapLabel: {
        ko: "동문시장[북]",
        en: "Dongmun [N]",
        ja: "東門市場[北]",
        zh: "东门市场[北]",
      },
      latitude: 33.513152,
      longitude: 126.527055,
    },
    sideB: {
      id: "405000290",
      name: {
        ko: "남 도착",
        en: "South",
        ja: "南到着",
        zh: "南到达",
      },
      mapLabel: {
        ko: "동문시장[남]",
        en: "Dongmun [S]",
        ja: "東門市場[南]",
        zh: "东门市场[南]",
      },
      latitude: 33.51295,
      longitude: 126.52795,
    },
    corridors: DONGMUN_CORRIDORS,
  },
  {
    id: "tamna",
    title: {
      ko: "탐라광장",
      en: "Tamna Square",
      ja: "耽羅広場",
      zh: "耽罗广场",
    },
    pinColor: "#ea580c",
    sideA: {
      id: "405002096",
      name: {
        ko: "북 도착",
        en: "North",
        ja: "北到着",
        zh: "北到达",
      },
      mapLabel: {
        ko: "탐라광장[북]",
        en: "Tamna [N]",
        ja: "耽羅広場[北]",
        zh: "耽罗广场[北]",
      },
      latitude: 33.514398,
      longitude: 126.528611,
    },
    sideB: {
      id: "405002097",
      name: {
        ko: "남 도착",
        en: "South",
        ja: "南到着",
        zh: "南到达",
      },
      mapLabel: {
        ko: "탐라광장[남]",
        en: "Tamna [S]",
        ja: "耽羅広場[南]",
        zh: "耽罗广场[南]",
      },
      latitude: 33.513825,
      longitude: 126.528389,
    },
    corridors: TAMNA_CORRIDORS,
  },
];

/** 지도용 정류장 목록 */
export const BUS_MAP_STOPS: BusMapStop[] = BUS_STOP_GROUPS.flatMap((group) =>
  [group.sideA, group.sideB].map((side) => ({
    id: side.id,
    groupId: group.id,
    pinColor: group.pinColor,
    groupTitle: group.title,
    sideName: side.name,
    mapLabel: side.mapLabel,
    latitude: side.latitude,
    longitude: side.longitude,
  })),
);

/** 전체 구간(매칭용 flat) */
export const BUS_CORRIDORS: BusCorridorRow[] = BUS_STOP_GROUPS.flatMap(
  (group) => group.corridors,
);

/** 조회 대상 정류장 ID (중복 제거) */
export const BUS_STATION_IDS: string[] = [
  ...new Set(
    BUS_STOP_GROUPS.flatMap((group) => [group.sideA.id, group.sideB.id]),
  ),
];

export const BUS_TYPE_COLOR: Record<BusRouteType, string> = {
  express: "#ef4444",
  trunk: "#3b82f6",
  branch: "#22c55e",
  tourist: "#eab308",
};

export function routeTypeOf(
  corridor: BusCorridorRow,
  routeNo: string,
): BusRouteType {
  return (
    corridor.routes.find((item) => item.no === routeNo)?.type ??
    corridor.routes[0]?.type ??
    "trunk"
  );
}

export function formatBusEta(
  minutes: number | null | undefined,
  language: LanguageCode,
): string {
  if (minutes == null || !Number.isFinite(minutes)) return "—";
  if (minutes <= 1) {
    return (
      {
        ko: "곧 도착",
        en: "Arriving",
        ja: "まもなく",
        zh: "即将到达",
      } as const
    )[language];
  }
  const m = Math.round(minutes);
  return (
    {
      ko: `${m}분`,
      en: `${m} min`,
      ja: `${m}分`,
      zh: `${m}分钟`,
    } as const
  )[language];
}
