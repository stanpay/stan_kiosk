import type { LanguageCode } from "../lib/languages";

export type BusRouteType = "express" | "trunk" | "branch" | "tourist";

export type LocalizedText = Record<LanguageCode, string>;

export type BusRouteRow = {
  id: string;
  type: BusRouteType;
  /** 표에 보이는 노선 표기 */
  label: LocalizedText;
  /** 도착 API 매칭용 노선번호 (단일 노선) */
  matchRouteNos: string[];
  stops: LocalizedText;
  /**
   * 동일 구간 노선끼리 주요경유 셀 병합용.
   * 그룹 첫 행만 stopsRowSpan > 1, 나머지는 0(셀 생략).
   */
  stopsGroup: string;
  stopsRowSpan: number;
  first: string;
  last: string;
  interval: LocalizedText;
};

export const BUS_STOPS = {
  north: {
    id: "405000289",
    name: {
      ko: "동문시장[북]",
      en: "Dongmun Market [N]",
      ja: "東門市場[北]",
      zh: "东门市场[北]",
    } satisfies LocalizedText,
  },
  south: {
    id: "405000290",
    name: {
      ko: "동문시장[남]",
      en: "Dongmun Market [S]",
      ja: "東門市場[南]",
      zh: "东门市场[南]",
    } satisfies LocalizedText,
  },
} as const;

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
  first: {
    ko: "첫차",
    en: "First",
    ja: "始発",
    zh: "首班",
  },
  last: {
    ko: "막차",
    en: "Last",
    ja: "終電",
    zh: "末班",
  },
  interval: {
    ko: "배차",
    en: "Int.",
    ja: "間隔",
    zh: "间隔",
  },
  northEta: {
    ko: "북 도착",
    en: "North",
    ja: "北到着",
    zh: "北到达",
  },
  southEta: {
    ko: "남 도착",
    en: "South",
    ja: "南到着",
    zh: "南到达",
  },
  live: {
    ko: "실시간",
    en: "Live",
    ja: "リアルタイム",
    zh: "实时",
  },
} as const satisfies Record<string, LocalizedText>;

const STOPS = {
  "201": {
    ko: "동문시장, 함덕, 김녕, 세화, 성산 (해안도로)",
    en: "Dongmun Market, Hamdeok, Gimnyeong, Sehwa, Seongsan (coastal)",
    ja: "東門市場, 咸徳, 金寧, 細花, 城山 (海岸道路)",
    zh: "东门市场, 咸德, 金宁, 细花, 城山 (海岸道路)",
  },
  "300": {
    ko: "동문시장, 중앙로, 제주국제공항, 시외버스터미널, 한라병원",
    en: "Dongmun Market, Jungang-ro, Jeju Airport, Bus Terminal, Halla Hospital",
    ja: "東門市場, 中央路, 済州国際空港, 市外バスターミナル, 漢拏病院",
    zh: "东门市场, 中央路, 济州国际机场, 市外客运站, 汉拿医院",
  },
  "500": {
    ko: "동문시장, 중앙로, 시외버스터미널, 제주대학교",
    en: "Dongmun Market, Jungang-ro, Bus Terminal, Jeju National University",
    ja: "東門市場, 中央路, 市外バスターミナル, 済州大学",
    zh: "东门市场, 中央路, 市外客运站, 济州大学",
  },
  "101": {
    ko: "동문시장, 함덕, 김녕, 세화, 성산일출봉 (주요거점 급행)",
    en: "Dongmun Market, Hamdeok, Gimnyeong, Sehwa, Seongsan Ilchulbong",
    ja: "東門市場, 咸徳, 金寧, 細花, 城山日出峰 (主要拠点急行)",
    zh: "东门市场, 咸德, 金宁, 细花, 城山日出峰 (主要据点急行)",
  },
  "102": {
    ko: "동문시장, 제주국제공항, 애월, 한림, 고산 (서부 급행)",
    en: "Dongmun Market, Jeju Airport, Aewol, Hallim, Gosan (west express)",
    ja: "東門市場, 済州国際空港, 涯月, 翰林, 高山 (西部急行)",
    zh: "东门市场, 济州国际机场, 涯月, 翰林, 高山 (西部急行)",
  },
  "311-312": {
    ko: "동문시장, 제주여고, 노형, 연동, 제주도청",
    en: "Dongmun Market, Jeju Girls' HS, Nohyeong, Yeon-dong, Provincial Office",
    ja: "東門市場, 済州女子高, 老衡, 連洞, 済州道庁",
    zh: "东门市场, 济州女高, 老衡, 连洞, 济州道厅",
  },
  "325-326": {
    ko: "동문시장, 사라봉공원, 화북, 삼양, 조천",
    en: "Dongmun Market, Sarabong Park, Hwabuk, Samyang, Jocheon",
    ja: "東門市場, 沙羅峰公園, 禾北, 三陽, 朝天",
    zh: "东门市场, 沙罗峰公园, 禾北, 三阳, 朝天",
  },
  "331-332": {
    ko: "동문시장, 시청, 법원, 오라, 한라수목원",
    en: "Dongmun Market, City Hall, Court, Ora, Halla Arboretum",
    ja: "東門市場, 市庁, 法院, 吾羅, 漢拏樹木園",
    zh: "东门市场, 市政府, 法院, 吾罗, 汉拿树木园",
  },
  "431-432": {
    ko: "동문시장, 동광로, 광양, 제주고, 노형",
    en: "Dongmun Market, Donggwang-ro, Gwangyang, Jeju HS, Nohyeong",
    ja: "東門市場, 東光路, 広陽, 済州高, 老衡",
    zh: "东门市场, 东光路, 广阳, 济州高, 老衡",
  },
  "441-442": {
    ko: "동문시장, 산지천, 건입동, 봉개동, 제주4.3평화공원",
    en: "Dongmun Market, Sanjicheon, Geonip-dong, Bonggae-dong, 4.3 Peace Park",
    ja: "東門市場, 山地川, 健入洞, 奉蓋洞, 済州4.3平和公園",
    zh: "东门市场, 山地川, 健入洞, 奉盖洞, 济州4.3和平公园",
  },
} as const satisfies Record<string, LocalizedText>;

function interval(
  ko: string,
  en: string,
  ja: string,
  zh: string,
): LocalizedText {
  return { ko, en, ja, zh };
}

function route(
  partial: Omit<BusRouteRow, "label"> & { no: string },
): BusRouteRow {
  const { no, ...rest } = partial;
  return {
    ...rest,
    label: { ko: no, en: no, ja: no, zh: no },
  };
}

/** 노선번호별 행(번호 오름차순). 쌍 노선은 주요경유(stops)만 rowSpan 병합 */
export const BUS_ROUTES: BusRouteRow[] = [
  route({
    id: "101",
    no: "101",
    type: "express",
    matchRouteNos: ["101"],
    stops: STOPS["101"],
    stopsGroup: "101",
    stopsRowSpan: 1,
    first: "05:30",
    last: "21:30",
    interval: interval("30~40분", "30~40m", "30~40分", "30~40分"),
  }),
  route({
    id: "102",
    no: "102",
    type: "express",
    matchRouteNos: ["102"],
    stops: STOPS["102"],
    stopsGroup: "102",
    stopsRowSpan: 1,
    first: "05:50",
    last: "21:00",
    interval: interval("30~40분", "30~40m", "30~40分", "30~40分"),
  }),
  route({
    id: "201",
    no: "201",
    type: "trunk",
    matchRouteNos: ["201"],
    stops: STOPS["201"],
    stopsGroup: "201",
    stopsRowSpan: 1,
    first: "05:40",
    last: "22:50",
    interval: interval("20~30분", "20~30m", "20~30分", "20~30分"),
  }),
  route({
    id: "300",
    no: "300",
    type: "trunk",
    matchRouteNos: ["300"],
    stops: STOPS["300"],
    stopsGroup: "300",
    stopsRowSpan: 1,
    first: "06:00",
    last: "22:30",
    interval: interval("10~15분", "10~15m", "10~15分", "10~15分"),
  }),
  route({
    id: "311",
    no: "311",
    type: "trunk",
    matchRouteNos: ["311"],
    stops: STOPS["311-312"],
    stopsGroup: "311-312",
    stopsRowSpan: 2,
    first: "06:00",
    last: "22:40",
    interval: interval("15~20분", "15~20m", "15~20分", "15~20分"),
  }),
  route({
    id: "312",
    no: "312",
    type: "trunk",
    matchRouteNos: ["312"],
    stops: STOPS["311-312"],
    stopsGroup: "311-312",
    stopsRowSpan: 0,
    first: "06:00",
    last: "22:40",
    interval: interval("15~20분", "15~20m", "15~20分", "15~20分"),
  }),
  route({
    id: "325",
    no: "325",
    type: "trunk",
    matchRouteNos: ["325"],
    stops: STOPS["325-326"],
    stopsGroup: "325-326",
    stopsRowSpan: 2,
    first: "05:50",
    last: "22:30",
    interval: interval("20~25분", "20~25m", "20~25分", "20~25分"),
  }),
  route({
    id: "326",
    no: "326",
    type: "trunk",
    matchRouteNos: ["326", "326-1"],
    stops: STOPS["325-326"],
    stopsGroup: "325-326",
    stopsRowSpan: 0,
    first: "05:50",
    last: "22:30",
    interval: interval("20~25분", "20~25m", "20~25分", "20~25分"),
  }),
  route({
    id: "331",
    no: "331",
    type: "trunk",
    matchRouteNos: ["331"],
    stops: STOPS["331-332"],
    stopsGroup: "331-332",
    stopsRowSpan: 2,
    first: "06:15",
    last: "22:50",
    interval: interval("15~20분", "15~20m", "15~20分", "15~20分"),
  }),
  route({
    id: "332",
    no: "332",
    type: "trunk",
    matchRouteNos: ["332"],
    stops: STOPS["331-332"],
    stopsGroup: "331-332",
    stopsRowSpan: 0,
    first: "06:15",
    last: "22:50",
    interval: interval("15~20분", "15~20m", "15~20分", "15~20分"),
  }),
  route({
    id: "431",
    no: "431",
    type: "branch",
    matchRouteNos: ["431"],
    stops: STOPS["431-432"],
    stopsGroup: "431-432",
    stopsRowSpan: 2,
    first: "06:20",
    last: "22:00",
    interval: interval("25~30분", "25~30m", "25~30分", "25~30分"),
  }),
  route({
    id: "432",
    no: "432",
    type: "branch",
    matchRouteNos: ["432"],
    stops: STOPS["431-432"],
    stopsGroup: "431-432",
    stopsRowSpan: 0,
    first: "06:20",
    last: "22:00",
    interval: interval("25~30분", "25~30m", "25~30分", "25~30分"),
  }),
  route({
    id: "441",
    no: "441",
    type: "branch",
    matchRouteNos: ["441"],
    stops: STOPS["441-442"],
    stopsGroup: "441-442",
    stopsRowSpan: 2,
    first: "06:30",
    last: "21:50",
    interval: interval("30~40분", "30~40m", "30~40分", "30~40分"),
  }),
  route({
    id: "442",
    no: "442",
    type: "branch",
    matchRouteNos: ["442"],
    stops: STOPS["441-442"],
    stopsGroup: "441-442",
    stopsRowSpan: 0,
    first: "06:30",
    last: "21:50",
    interval: interval("30~40분", "30~40m", "30~40分", "30~40分"),
  }),
  route({
    id: "500",
    no: "500",
    type: "trunk",
    matchRouteNos: ["500"],
    stops: STOPS["500"],
    stopsGroup: "500",
    stopsRowSpan: 1,
    first: "06:10",
    last: "23:00",
    interval: interval("15~20분", "15~20m", "15~20分", "15~20分"),
  }),
];

export const BUS_TYPE_COLOR: Record<BusRouteType, string> = {
  express: "#ef4444",
  trunk: "#3b82f6",
  branch: "#22c55e",
  tourist: "#eab308",
};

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
