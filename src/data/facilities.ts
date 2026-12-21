import type { LocalizedText } from "../lib/i18n";

export type FacilityKind = "toilet" | "parking";

export type Facility = {
  id: string;
  kind: FacilityKind;
  name: LocalizedText;
  latitude: number;
  longitude: number;
  address?: LocalizedText;
};

/** 키오스크 주변 공중화장실·공영주차장 (카카오 로컬 검색 기준 좌표) */
export const FACILITIES: Facility[] = [
  {
    id: "toilet-sanji",
    kind: "toilet",
    name: {
      ko: "산지천 공중화장실",
      en: "Sanji Stream Restroom",
      ja: "山地川公衆トイレ",
      zh: "山地川公厕",
    },
    latitude: 33.5140197521774,
    longitude: 126.527753137357,
    address: {
      ko: "제주 제주시 일도일동 1210-2",
      en: "1210-2 Ildo 1-dong, Jeju-si",
      ja: "済州市一徒一洞1210-2",
      zh: "济州市一徒一洞1210-2",
    },
  },
  {
    id: "toilet-chilsungro",
    kind: "toilet",
    name: {
      ko: "칠성로 상점가 공영화장실",
      en: "Chilsung-ro Market Restroom",
      ja: "七星路商店街公営トイレ",
      zh: "七星路商店街公厕",
    },
    latitude: 33.5140107794414,
    longitude: 126.526111791843,
  },
  {
    id: "toilet-ildo1",
    kind: "toilet",
    name: {
      ko: "일도1동주민센터 화장실",
      en: "Ildo 1-dong Center Restroom",
      ja: "一徒1洞住民センタートイレ",
      zh: "一徒1洞居民中心公厕",
    },
    latitude: 33.5150033312437,
    longitude: 126.526321647698,
  },
  {
    id: "toilet-sanjitmul",
    kind: "toilet",
    name: {
      ko: "산짓물공원 공중화장실",
      en: "Sanjitmul Park Restroom",
      ja: "サンジッムル公園公衆トイレ",
      zh: "山地水公园公厕",
    },
    latitude: 33.51597865308405,
    longitude: 126.52910730410504,
  },
  {
    id: "toilet-chilsunggol-parking",
    kind: "toilet",
    name: {
      ko: "칠성골 공영주차 화장실",
      en: "Chilsunggol Parking Restroom",
      ja: "七星ゴル公営駐車場トイレ",
      zh: "七星谷公营停车场公厕",
    },
    latitude: 33.5165057832003,
    longitude: 126.525484666204,
  },
  {
    id: "toilet-tapdong2",
    kind: "toilet",
    name: {
      ko: "탑동제2공원 화장실",
      en: "Tapdong 2nd Park Restroom",
      ja: "塔洞第2公園トイレ",
      zh: "塔洞第2公园公厕",
    },
    latitude: 33.5174097562859,
    longitude: 126.524460412063,
  },
  {
    id: "toilet-jungangro",
    kind: "toilet",
    name: {
      ko: "중앙로 공영화장실",
      en: "Jungang-ro Public Restroom",
      ja: "中央路公営トイレ",
      zh: "中央路公营公厕",
    },
    latitude: 33.5106281091485,
    longitude: 126.524161389377,
    address: {
      ko: "제주 제주시 중앙로 85",
      en: "85 Jungang-ro, Jeju-si",
      ja: "済州市中央路85",
      zh: "济州市中央路85",
    },
  },
  {
    id: "toilet-underground-jungangro",
    kind: "toilet",
    name: {
      ko: "지하상가 공영화장실 (중앙로)",
      en: "Underground Mall Public Restroom (Jungang-ro)",
      ja: "地下商店街公営トイレ（中央路）",
      zh: "地下商场公营公厕（中央路）",
    },
    latitude: 33.513145,
    longitude: 126.524633,
    address: {
      ko: "제주 제주시 중앙로 지하 60, 5번·7번 출입구",
      en: "Exits 5 and 7, B60 Jungang-ro, Jeju-si",
      ja: "済州市中央路地下60、5番・7番出入口",
      zh: "济州市中央路地下60，5号、7号出入口",
    },
  },
  {
    id: "toilet-underground-dongmunro",
    kind: "toilet",
    name: {
      ko: "지하상가 공영화장실 (동문로)",
      en: "Underground Mall Public Restroom (Dongmun-ro)",
      ja: "地下商店街公営トイレ（東門路）",
      zh: "地下商场公营公厕（东门路）",
    },
    latitude: 33.5131099501787,
    longitude: 126.525863016008,
    address: {
      ko: "제주 제주시 관덕로 지하 58, 2번 출입구",
      en: "Exit 2, B58 Gwandeok-ro, Jeju-si",
      ja: "済州市観徳路地下58、2番出入口",
      zh: "济州市观德路地下58，2号出入口",
    },
  },
  {
    id: "toilet-underground-gwandeokro",
    kind: "toilet",
    name: {
      ko: "지하상가 공영화장실 (관덕로)",
      en: "Underground Mall Public Restroom (Gwandeok-ro)",
      ja: "地下商店街公営トイレ（観徳路）",
      zh: "地下商场公营公厕（观德路）",
    },
    latitude: 33.513192,
    longitude: 126.52343,
    address: {
      ko: "제주 제주시 관덕로 지하 38, 9번 출입구",
      en: "Exit 9, B38 Gwandeok-ro, Jeju-si",
      ja: "済州市観徳路地下38、9番出入口",
      zh: "济州市观德路地下38，9号出入口",
    },
  },
  {
    id: "toilet-jeil-parking",
    kind: "toilet",
    name: {
      ko: "제일주차빌딩 화장실",
      en: "Jeil Parking Building Restroom",
      ja: "第一駐車ビル トイレ",
      zh: "第一停车楼洗手间",
    },
    latitude: 33.513484,
    longitude: 126.526596,
    address: {
      ko: "제주 제주시 관덕로15길 3",
      en: "3 Gwandeok-ro 15-gil, Jeju-si",
      ja: "済州市観徳路15ギル3",
      zh: "济州市观德路15街3",
    },
  },
  {
    id: "toilet-dongmun-info",
    kind: "toilet",
    name: {
      ko: "동문공설시장 화장실 (종합안내센터 옆)",
      en: "Dongmun Public Market Restroom (Information Center)",
      ja: "東門公設市場トイレ（総合案内センター横）",
      zh: "东门公设市场洗手间（综合问讯处旁）",
    },
    latitude: 33.51221122,
    longitude: 126.5281952,
    address: {
      ko: "제주 제주시 동문로4길 9",
      en: "9 Dongmun-ro 4-gil, Jeju-si",
      ja: "済州市東門路4ギル9",
      zh: "济州市东门路4街9",
    },
  },
  {
    id: "toilet-dongmun-gate10",
    kind: "toilet",
    name: {
      ko: "동문공설시장 화장실 (10번 게이트)",
      en: "Dongmun Public Market Restroom (Gate 10)",
      ja: "東門公設市場トイレ（10番ゲート）",
      zh: "东门公设市场洗手间（10号门）",
    },
    // 종합안내센터 옆 화장실과 좌표가 같아, 최대 확대에서 핀이 간신히 떨어지도록 북쪽으로 약 2m 띄움
    latitude: 33.51222919,
    longitude: 126.5281952,
    address: {
      ko: "제주 제주시 동문로4길 9",
      en: "9 Dongmun-ro 4-gil, Jeju-si",
      ja: "済州市東門路4ギル9",
      zh: "济州市东门路4街9",
    },
  },
  {
    id: "toilet-dongmun-youth-inside",
    kind: "toilet",
    name: {
      ko: "동문공설시장 청년몰 화장실 (안쪽)",
      en: "Dongmun Market Youth Mall Restroom (Inside)",
      ja: "東門公設市場青年モールトイレ（内側）",
      zh: "东门公设市场青年商城洗手间（内侧）",
    },
    latitude: 33.51208743,
    longitude: 126.5282423,
    address: {
      ko: "제주 제주시 동문로4길 9",
      en: "9 Dongmun-ro 4-gil, Jeju-si",
      ja: "済州市東門路4ギル9",
      zh: "济州市东门路4街9",
    },
  },
  {
    id: "toilet-dongmun-youth-outside",
    kind: "toilet",
    name: {
      ko: "동문공설시장 청년몰 화장실 (입구 밖)",
      en: "Dongmun Market Youth Mall Restroom (Outside Entrance)",
      ja: "東門公設市場青年モールトイレ（入口外）",
      zh: "东门公设市场青年商城洗手间（入口外）",
    },
    // 안쪽 화장실과 좌표가 같아, 최대 확대에서 핀이 간신히 떨어지도록 남쪽으로 약 2m 띄움
    latitude: 33.51206946,
    longitude: 126.5282423,
    address: {
      ko: "제주 제주시 동문로4길 9",
      en: "9 Dongmun-ro 4-gil, Jeju-si",
      ja: "済州市東門路4ギル9",
      zh: "济州市东门路4街9",
    },
  },
  {
    id: "toilet-dongmun-new-parking-extension",
    kind: "toilet",
    name: {
      ko: "동문공설시장 신주차장 화장실 (증축부)",
      en: "Dongmun Market New Parking Restroom (Extension)",
      ja: "東門公設市場新駐車場トイレ（増築部）",
      zh: "东门公设市场新停车场洗手间（扩建部）",
    },
    // 동문공영주차장 핀과 겹쳐, 최대 확대에서 간신히 떨어지도록 주차장 북쪽으로 약 2m 띄움
    latitude: 33.51208178,
    longitude: 126.528599,
    address: {
      ko: "제주 제주시 일도1동 1104",
      en: "1104 Ildo 1-dong, Jeju-si",
      ja: "済州市一徒1洞1104",
      zh: "济州市一徒1洞1104",
    },
  },
  {
    id: "toilet-dongmun-new-parking-luggage",
    kind: "toilet",
    name: {
      ko: "동문공설시장 신주차장 화장실 (캐리어보관실)",
      en: "Dongmun Market New Parking Restroom (Luggage Storage)",
      ja: "東門公設市場新駐車場トイレ（キャリー保管室）",
      zh: "东门公设市场新停车场洗手间（行李寄存室）",
    },
    // 동문공영주차장·증축부 화장실 핀과 겹쳐, 최대 확대에서 간신히 떨어지도록 주차장 남쪽으로 약 2m 띄움
    latitude: 33.51204585,
    longitude: 126.528604,
    address: {
      ko: "제주 제주시 일도1동 1104",
      en: "1104 Ildo 1-dong, Jeju-si",
      ja: "済州市一徒1洞1104",
      zh: "济州市一徒1洞1104",
    },
  },
  {
    id: "toilet-dongmun-seafood",
    kind: "toilet",
    name: {
      ko: "동문수산시장 화장실",
      en: "Dongmun Seafood Market Restroom",
      ja: "東門水産市場トイレ",
      zh: "东门水产市场洗手间",
    },
    latitude: 33.51159028,
    longitude: 126.5260182,
    address: {
      ko: "제주 제주시 관덕로14길 20",
      en: "20 Gwandeok-ro 14-gil, Jeju-si",
      ja: "済州市観徳路14ギル20",
      zh: "济州市观德路14街20",
    },
  },
  {
    id: "toilet-dongmun-traditional-parking",
    kind: "toilet",
    name: {
      ko: "동문재래 공영주차장 화장실",
      en: "Dongmun Traditional Market Parking Restroom",
      ja: "東門在来公営駐車場トイレ",
      zh: "东门传统市场公营停车场洗手间",
    },
    // 제주동문재래시장 공영주차장 핀의 꼬리와 겹쳐, 최대 확대에서 간신히 떨어지도록 남쪽으로 약 0.4m 띄움
    latitude: 33.51081006,
    longitude: 126.526058,
    address: {
      ko: "제주 제주시 중앙로13길 16-8",
      en: "16-8 Jungang-ro 13-gil, Jeju-si",
      ja: "済州市中央路13ギル16-8",
      zh: "济州市中央路13街16-8",
    },
  },
  {
    id: "toilet-communication-center",
    kind: "toilet",
    name: {
      ko: "소통협력센터 화장실",
      en: "Communication and Cooperation Center Restroom",
      ja: "疎通協力センター トイレ",
      zh: "沟通协作中心洗手间",
    },
    latitude: 33.512828,
    longitude: 126.5239291,
    address: {
      ko: "제주 제주시 관덕로 44",
      en: "44 Gwandeok-ro, Jeju-si",
      ja: "済州市観徳路44",
      zh: "济州市观德路44",
    },
  },
  {
    id: "toilet-samdo2",
    kind: "toilet",
    name: {
      ko: "삼도2동주민센터 화장실",
      en: "Samdo 2-dong Center Restroom",
      ja: "三徒2洞住民センター トイレ",
      zh: "三徒2洞居民中心洗手间",
    },
    latitude: 33.51173931,
    longitude: 126.5222136,
    address: {
      ko: "제주 제주시 관덕로6길 15",
      en: "15 Gwandeok-ro 6-gil, Jeju-si",
      ja: "済州市観徳路6ギル15",
      zh: "济州市观德路6街15",
    },
  },
  {
    id: "toilet-dongmun-market-2f",
    kind: "toilet",
    name: {
      ko: "동문시장 2층 화장실 (관리사무소 옆)",
      en: "Dongmun Market 2F Restroom (Management Office)",
      ja: "東門市場2階トイレ（管理事務所横）",
      zh: "东门市场2楼洗手间（管理办公室旁）",
    },
    latitude: 33.512839,
    longitude: 126.52836,
    address: {
      ko: "제주 제주시 동문로 16",
      en: "16 Dongmun-ro, Jeju-si",
      ja: "済州市東門路16",
      zh: "济州市东门路16",
    },
  },
  {
    id: "toilet-dongmun-night-market",
    kind: "toilet",
    name: {
      ko: "동문재래시장 야시장 공동작업장 화장실",
      en: "Dongmun Night Market Workshop Restroom",
      ja: "東門在来市場夜市共同作業場トイレ",
      zh: "东门传统市场夜市共同作业场洗手间",
    },
    latitude: 33.5103,
    longitude: 126.5263,
    address: {
      ko: "제주 제주시 중앙로13길 16-12",
      en: "16-12 Jungang-ro 13-gil, Jeju-si",
      ja: "済州市中央路13ギル16-12",
      zh: "济州市中央路13街16-12",
    },
  },
  {
    id: "toilet-dongmun-customer-center",
    kind: "toilet",
    name: {
      ko: "동문재래시장 고객지원센터 화장실",
      en: "Dongmun Traditional Market Customer Center Restroom",
      ja: "東門在来市場顧客支援センター トイレ",
      zh: "东门传统市场客户支援中心洗手间",
    },
    // 동문수산시장 화장실과 좌표가 같아, 최대 확대에서 핀이 간신히 떨어지도록 남쪽으로 약 2m 띄움
    latitude: 33.51157232,
    longitude: 126.526018218964,
    address: {
      ko: "제주 제주시 관덕로14길 20",
      en: "20 Gwandeok-ro 14-gil, Jeju-si",
      ja: "済州市観徳路14ギル20",
      zh: "济州市观德路14街20",
    },
  },
  {
    id: "toilet-weather-office",
    kind: "toilet",
    name: {
      ko: "기상청 인근 화장실",
      en: "Restroom near the Weather Office",
      ja: "気象庁付近トイレ",
      zh: "气象厅附近洗手间",
    },
    latitude: 33.5136012,
    longitude: 126.5295443,
    address: {
      ko: "제주 제주시 만덕로6길 24-6",
      en: "24-6 Mandeok-ro 6-gil, Jeju-si",
      ja: "済州市晩徳路6ギル24-6",
      zh: "济州市晚德路6街24-6",
    },
  },
  {
    id: "toilet-geonip",
    kind: "toilet",
    name: {
      ko: "건입동주민센터 화장실",
      en: "Geonip-dong Center Restroom",
      ja: "健入洞住民センター トイレ",
      zh: "健入洞居民中心洗手间",
    },
    latitude: 33.51504972,
    longitude: 126.5315034,
    address: {
      ko: "제주 제주시 만덕로 18",
      en: "18 Mandeok-ro, Jeju-si",
      ja: "済州市晩徳路18",
      zh: "济州市晚德路18",
    },
  },
  {
    id: "toilet-suhyup",
    kind: "toilet",
    name: {
      ko: "수협어시장 화장실",
      en: "Suhyup Fish Market Restroom",
      ja: "水協魚市場トイレ",
      zh: "水协鱼市场洗手间",
    },
    latitude: 33.516612,
    longitude: 126.528632,
    address: {
      ko: "제주 제주시 임항로 37",
      en: "37 Imhang-ro, Jeju-si",
      ja: "済州市臨港路37",
      zh: "济州市临港路37",
    },
  },
  {
    id: "parking-dongmun",
    kind: "parking",
    name: {
      ko: "동문공영주차장",
      en: "Dongmun Public Parking",
      ja: "東門公営駐車場",
      zh: "东门公营停车场",
    },
    latitude: 33.51206381349811,
    longitude: 126.52859789602843,
    address: {
      ko: "제주 제주시 일도일동 1103",
      en: "1103 Ildo 1-dong, Jeju-si",
      ja: "済州市一徒一洞1103",
      zh: "济州市一徒一洞1103",
    },
  },
  {
    id: "parking-underground-east",
    kind: "parking",
    name: {
      ko: "중앙지하상가 동쪽 공영주차장",
      en: "Jungang Underground East Parking",
      ja: "中央地下商店街東側駐車場",
      zh: "中央地下商场东侧停车场",
    },
    latitude: 33.5135762993827,
    longitude: 126.526606038199,
    address: {
      ko: "제주 제주시 일도일동 1476-33",
      en: "1476-33 Ildo 1-dong, Jeju-si",
      ja: "済州市一徒一洞1476-33",
      zh: "济州市一徒一洞1476-33",
    },
  },
  {
    id: "parking-buksu",
    kind: "parking",
    name: {
      ko: "북수구공영주차장",
      en: "Buksu Public Parking",
      ja: "北水口公営駐車場",
      zh: "北水口公营停车场",
    },
    latitude: 33.514651521544884,
    longitude: 126.52816194009158,
    address: {
      ko: "제주 제주시 일도일동 1230-5",
      en: "1230-5 Ildo 1-dong, Jeju-si",
      ja: "済州市一徒一洞1230-5",
      zh: "济州市一徒一洞1230-5",
    },
  },
  {
    id: "parking-chilsung-1",
    kind: "parking",
    name: {
      ko: "칠성상가 제1공영주차장",
      en: "Chilsung Market Parking 1",
      ja: "七星商店街第1公営駐車場",
      zh: "七星商场第1公营停车场",
    },
    latitude: 33.5141142336993,
    longitude: 126.526287745176,
    address: {
      ko: "제주 제주시 일도일동 1476-1",
      en: "1476-1 Ildo 1-dong, Jeju-si",
      ja: "済州市一徒一洞1476-1",
      zh: "济州市一徒一洞1476-1",
    },
  },
  {
    id: "parking-namsugak",
    kind: "parking",
    name: {
      ko: "남수각 공영유료주차장",
      en: "Namsugak Paid Public Parking",
      ja: "南水閣公営有料駐車場",
      zh: "南水阁公营收费停车场",
    },
    latitude: 33.5109992413369,
    longitude: 126.526524282725,
  },
  {
    id: "parking-dongmun-market",
    kind: "parking",
    name: {
      ko: "제주동문재래시장 공영주차장",
      en: "Dongmun Market Public Parking",
      ja: "済州東門在来市場公営駐車場",
      zh: "济州东门传统市场公营停车场",
    },
    latitude: 33.51082802560564,
    longitude: 126.52607532826407,
  },
  {
    id: "parking-chilsung-2",
    kind: "parking",
    name: {
      ko: "칠성상가 제2공영주차장",
      en: "Chilsung Market Parking 2",
      ja: "七星商店街第2公営駐車場",
      zh: "七星商场第2公营停车场",
    },
    latitude: 33.5139458675308,
    longitude: 126.523761455907,
    address: {
      ko: "제주 제주시 일도일동 1401-13",
      en: "1401-13 Ildo 1-dong, Jeju-si",
      ja: "済州市一徒一洞1401-13",
      zh: "济州市一徒一洞1401-13",
    },
  },
  {
    id: "parking-underground-west",
    kind: "parking",
    name: {
      ko: "제주중앙지하상가 서쪽 공영주차장",
      en: "Jungang Underground West Parking",
      ja: "中央地下商店街西側駐車場",
      zh: "中央地下商场西侧停车场",
    },
    latitude: 33.5127477397158,
    longitude: 126.52331489438,
    address: {
      ko: "제주 제주시 삼도이동 102-2",
      en: "102-2 Samdo 2-dong, Jeju-si",
      ja: "済州市三徒二洞102-2",
      zh: "济州市三徒二洞102-2",
    },
  },
  {
    id: "parking-chilsunggol",
    kind: "parking",
    name: {
      ko: "칠성골 공영주차장",
      en: "Chilsunggol Public Parking",
      ja: "七星ゴル公営駐車場",
      zh: "七星谷公营停车场",
    },
    latitude: 33.516516418943496,
    longitude: 126.5252015267615,
  },
  {
    id: "parking-tapdong1",
    kind: "parking",
    name: {
      ko: "탑동제1공영주차장",
      en: "Tapdong Public Parking 1",
      ja: "塔洞第1公営駐車場",
      zh: "塔洞第1公营停车场",
    },
    latitude: 33.5173033464907,
    longitude: 126.52375059358309,
  },
  {
    id: "parking-gwandeok",
    kind: "parking",
    name: {
      ko: "관덕정 서측 노외공영주차장",
      en: "Gwandeokjeong West Parking",
      ja: "観徳亭西側公営駐車場",
      zh: "观德亭西侧公营停车场",
    },
    latitude: 33.5135121185197,
    longitude: 126.5207006323449,
  },
];

export function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}
