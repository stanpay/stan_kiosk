import type { LanguageCode } from "../lib/languages";

export type LocalizedText = Record<LanguageCode, string>;

export const CITY_TOUR_PIN_COLOR = "#dc2626";

export const CITY_TOUR_SOURCE = {
  busline: "https://www.jejucitybus.com/coast/busline",
  information: "https://www.jejucitybus.com/coast/information",
  fee: "https://www.jejucitybus.com/coast/fee",
  timetable: "https://www.jejucitybus.com/coast/timetable",
  location: "https://www.jejucitybus.com/tour/location",
  leaflet: "https://www.jejucitybus.com/tour/leaflet",
  faq: "https://www.jejucitybus.com/util/faq",
} as const;

/** BIS 노선 — Jeju City Tour (routeNum 8888) */
export const CITY_TOUR_BIS_ROUTE_ID = "405788801";
export const CITY_TOUR_BIS_ROUTE_NUM = "8888";

/** 에스원노선버스 앱 전용 인증번호 */
export const CITY_TOUR_S1_AUTH_CODE = "618304";

export const CITY_TOUR_ROUTE_SRC: Record<LanguageCode, string> = {
  ko: "/banners/city-tour-route-ko.webp",
  en: "/banners/city-tour-route-en.webp",
  ja: "/banners/city-tour-route-ja.webp",
  zh: "/banners/city-tour-route-zh.webp",
};

export const CITY_TOUR_COPY = {
  tab: {
    ko: "시티투어",
    en: "City Tour",
    ja: "シティツアー",
    zh: "城市观光",
  },
  title: {
    ko: "제주 시티투어버스 (해안순환)",
    en: "Jeju City Tour Bus (Coast Loop)",
    ja: "済州シティツアーバス（海岸循環）",
    zh: "济州城市观光巴士（海岸循环）",
  },
  disclaimer: {
    ko: "교통체증·기상 등 사정에 따라 도착이 지연될 수 있습니다. (2026)",
    en: "Arrivals may be delayed by traffic or weather. (2026)",
    ja: "交通渋滞・天候などにより到着が遅れることがあります。(2026)",
    zh: "可能因交通拥堵或天气延误到达。(2026)",
  },
  sectionRoute: {
    ko: "노선도",
    en: "Route map",
    ja: "路線図",
    zh: "线路图",
  },
  sectionGuide: {
    ko: "이용안내",
    en: "How to ride",
    ja: "ご利用案内",
    zh: "使用指南",
  },
  sectionFare: {
    ko: "요금",
    en: "Fares",
    ja: "料金",
    zh: "票价",
  },
  sectionNotice: {
    ko: "주의사항",
    en: "Notices",
    ja: "注意事項",
    zh: "注意事项",
  },
  sectionTimetable: {
    ko: "시간표",
    en: "Timetable",
    ja: "時刻表",
    zh: "时刻表",
  },
  sectionLocation: {
    ko: "차량위치",
    en: "Bus location",
    ja: "車両位置",
    zh: "车辆位置",
  },
  downtownHint: {
    ko: "원도심 정류장(03·04·05)",
    en: "Downtown stops (03·04·05)",
    ja: "旧市街停留所(03·04·05)",
    zh: "原都心车站(03·04·05)",
  },
  extensionHint: {
    ko: "*10·11회 연장(항만~공항)",
    en: "*Trips 10–11: port–airport only",
    ja: "*10・11便延長（港〜空港）",
    zh: "*第10–11班延长（港口~机场）",
  },
  winterScheduleHint: {
    ko: "동절기(1·2월): 9회 공항(17:00) 종료 · 10·11회 연장 미운행",
    en: "Winter (Jan–Feb): trip 9 ends at airport (17:00); trips 10–11 cancelled",
    ja: "冬期(1・2月): 9便は空港(17:00)まで · 10・11便延長運休",
    zh: "冬季(1–2月): 第9班至机场(17:00)结束 · 第10–11班延长停开",
  },
  viewFullTimetable: {
    ko: "시간표 전체 보기",
    en: "View full timetable",
    ja: "時刻表をすべて見る",
    zh: "查看完整时刻表",
  },
  fullTimetableTitle: {
    ko: "시티투어 전체 시간표",
    en: "Full City Tour timetable",
    ja: "シティツアー全時刻表",
    zh: "城市观光完整时刻表",
  },
  viewFullRoute: {
    ko: "전체화면 보기",
    en: "Fullscreen",
    ja: "全画面表示",
    zh: "全屏查看",
  },
  viewMore: {
    ko: "더보기",
    en: "More",
    ja: "もっと見る",
    zh: "查看更多",
  },
  moreInfoTitle: {
    ko: "이용안내 · 주의사항 · 차량위치",
    en: "Guide · Notices · Location",
    ja: "ご利用案内・注意事項・車両位置",
    zh: "指南 · 注意事项 · 车辆位置",
  },
  fullRouteTitle: {
    ko: "시티투어 노선도",
    en: "City Tour route map",
    ja: "シティツアー路線図",
    zh: "城市观光线路图",
  },
  close: {
    ko: "닫기",
    en: "Close",
    ja: "閉じる",
    zh: "关闭",
  },
  stopColumn: {
    ko: "정류장",
    en: "Stop",
    ja: "停留所",
    zh: "车站",
  },
  liveLabel: {
    ko: "실시간(BIS)",
    en: "Live (BIS)",
    ja: "リアルタイム(BIS)",
    zh: "实时(BIS)",
  },
  liveNone: {
    ko: "운행 중인 차량 정보가 없습니다.",
    en: "No active City Tour buses reported.",
    ja: "運行中の車両情報がありません。",
    zh: "暂无运营中车辆信息。",
  },
  liveNext: {
    ko: "다음 정류장",
    en: "Next stop",
    ja: "次の停留所",
    zh: "下一站",
  },
  liveVehicle: {
    ko: "차량",
    en: "Vehicle",
    ja: "車両",
    zh: "车辆",
  },
  liveInBusInfo: {
    ko: "운행 중이면 「버스정보」 탭에 실시간 위치가 표시됩니다.",
    en: "When running, live position appears on the Bus Info tab.",
    ja: "運行中は「バス情報」タブにリアルタイムが表示されます。",
    zh: "运营中时，「巴士信息」页会显示实时位置。",
  },
  liveRunning: {
    ko: "운행 중",
    en: "In service",
    ja: "運行中",
    zh: "运营中",
  },
  liveEnded: {
    ko: "운행종료",
    en: "Service ended",
    ja: "運行終了",
    zh: "运营结束",
  },
  mondayClosed: {
    ko: "월요일 휴무",
    en: "Closed Mondays",
    ja: "月曜運休",
    zh: "周一停运",
  },
  /** 버스정보 배너 · 시간표 예정 시각 */
  bannerSched: {
    ko: "시간표 예정",
    en: "Scheduled",
    ja: "時刻表の予定",
    zh: "时刻表预定",
  },
  /** 버스정보 배너 · 시간표 기준 남은 시간 */
  bannerRemain: {
    ko: "남은 시간",
    en: "In",
    ja: "残り",
    zh: "剩余",
  },
  s1Title: {
    ko: "에스원노선버스 앱으로 위치 확인",
    en: "Track live location in the S1 Route Bus app",
    ja: "エスワン路線バスアプリで位置確認",
    zh: "用S1线路巴士App查看位置",
  },
  s1Auth: {
    ko: "인증번호",
    en: "Auth code",
    ja: "認証番号",
    zh: "认证编号",
  },
  s1Steps: {
    ko: "앱 설치 → 인증번호 입력 → 노선 즐겨찾기 → 노선보기로 지도 확인",
    en: "Install app → enter auth code → favorite the route → open route map",
    ja: "アプリ起動 → 認証番号入力 → 路線をお気に入り → 路線表示",
    zh: "安装App → 输入认证号 → 收藏线路 → 查看线路地图",
  },
  qrAlt: {
    ko: "시티투어 차량위치 안내 페이지 QR",
    en: "City Tour bus location page QR",
    ja: "シティツアー車両位置案内QR",
    zh: "城市观光车辆位置页面二维码",
  },
  qrSiteCaption: {
    ko: "공식 사이트",
    en: "Official site",
    ja: "公式サイト",
    zh: "官方网站",
  },
  qrTimetableSite: {
    ko: "원본 시간표 사이트",
    en: "Official timetable",
    ja: "公式時刻表サイト",
    zh: "官网时刻表",
  },
  qrTimetableDownload: {
    ko: "리플렛 다운로드 페이지",
    en: "Leaflet download page",
    ja: "リーフレットDLページ",
    zh: "手册下载页面",
  },
  qrTimetableSiteAlt: {
    ko: "원본 시간표 사이트 QR",
    en: "Official timetable page QR",
    ja: "公式時刻表サイトQR",
    zh: "官网时刻表二维码",
  },
  qrTimetableDownloadAlt: {
    ko: "리플렛 다운로드 페이지 QR — 휴대폰에서 ‘바로 다운로드’ 탭",
    en: "Leaflet download page QR — tap Download on your phone",
    ja: "リーフレットDLページQR — 端末でダウンロードをタップ",
    zh: "手册下载页二维码 — 手机上点‘立即下载’",
  },
  contact: {
    ko: "문의 064-741-8785 (시티투어운영부)",
    en: "Contact 064-741-8785 (City Tour Ops)",
    ja: "お問合せ 064-741-8785（シティツアー運営）",
    zh: "咨询 064-741-8785（城市观光运营）",
  },
} as const satisfies Record<string, LocalizedText>;

export const CITY_TOUR_GUIDE: {
  title: LocalizedText;
  body: LocalizedText;
}[] = [
  {
    title: {
      ko: "티켓 구입",
      en: "Tickets",
      ja: "チケット",
      zh: "购票",
    },
    body: {
      ko: "각 정류장 탑승 시 결제. 신용카드·교통카드만 가능(현금 불가). 예약 불필요. 공항은 1층 3번 정류장.",
      en: "Pay when boarding. Credit/transit card only (no cash). No reservation. Airport: 1F stop #3.",
      ja: "各停留所で乗車時決済。クレジット・交通カードのみ（現金不可）。予約不要。空港は1階3番。",
      zh: "各站上车时支付。仅信用卡/交通卡（不收现金）。无需预约。机场1层3号站。",
    },
  },
  {
    title: {
      ko: "운행시간",
      en: "Hours",
      ja: "運行時間",
      zh: "运营时间",
    },
    body: {
      ko: "08:30~19:00 (막차 16:30 출발). 1일 9회, 배차 약 1시간, 1바퀴 약 2시간.",
      en: "08:30–19:00 (last departure 16:30). 9 trips/day, ~1 hour headway, ~2 hour loop.",
      ja: "08:30〜19:00（最終出発16:30）。1日9便、約1時間間隔、一周約2時間。",
      zh: "08:30–19:00（末班16:30发）。每日9班，约1小时间隔，一圈约2小时。",
    },
  },
  {
    title: {
      ko: "휴차·동절기",
      en: "Closed / Winter",
      ja: "運休・冬期",
      zh: "停运/冬季",
    },
    body: {
      ko: "매주 월요일 휴차. 동절기(1·2월)에는 9회차를 공항(17:00)까지만 운행하고 10·11회 연장은 운행하지 않습니다.",
      en: "Closed Mondays. In Jan–Feb, trip 9 ends at the airport (17:00); extension trips 10–11 do not run.",
      ja: "毎週月曜運休。1・2月は9便を空港(17:00)までとし、10・11便延長は運休。",
      zh: "每周一停运。1–2月第9班仅到机场(17:00)，第10–11班延长停开。",
    },
  },
  {
    title: {
      ko: "승하차",
      en: "Hop on/off",
      ja: "乗降",
      zh: "上下车",
    },
    body: {
      ko: "1일 이용권 구매 시 당일 자유 승하차·재탑승 가능. 노선 내 아무 정류장에서나 탑승 가능.",
      en: "Day pass allows unlimited same-day hop-on/hop-off. Board at any stop on the loop.",
      ja: "1日券は当日乗り降り自由。路線内のどの停留所からも乗車可。",
      zh: "日票当日可自由上下车再乘。线路内任一站均可上车。",
    },
  },
];

/** 공식 coast/information 주의사항·금지사항 */
export const CITY_TOUR_NOTICES: LocalizedText[] = [
  {
    ko: "운행 중 좌석 이동 금지. 반드시 착석 및 안전벨트 착용.",
    en: "No moving seats while moving. Stay seated and wear a seatbelt.",
    ja: "運行中の座席移動禁止。必ず着席しシートベルト着用。",
    zh: "行驶中禁止换座。必须就座并系好安全带。",
  },
  {
    ko: "차내 음식물 반입·흡연 금지.",
    en: "No food/drinks or smoking on board.",
    ja: "車内への飲食物持込・喫煙禁止。",
    zh: "车内禁止携带食物饮料及吸烟。",
  },
  {
    ko: "반려동물 동반 탑승 불가(가방·케이지 이용 시 가능).",
    en: "No pets unless in a bag/carrier.",
    ja: "ペット同乗不可（バッグ・ケージ使用時のみ可）。",
    zh: "不可携宠物（箱包/笼具携带除外）。",
  },
  {
    ko: "태풍·폭우·폭설 등 악천후·재난 경보 시 운행이 중단될 수 있습니다. (064-741-8785)",
    en: "Service may stop in severe weather or disaster alerts. (064-741-8785)",
    ja: "台風・豪雨・大雪など悪天候・災害警報時は運休の場合あり。(064-741-8785)",
    zh: "台风、暴雨、暴雪等恶劣天气或灾害警报时可能停运。(064-741-8785)",
  },
  {
    ko: "개인 사유로 도중 하차 시 환불 불가.",
    en: "No refund for mid-trip exit for personal reasons.",
    ja: "個人都合の途中下車は返金不可。",
    zh: "因个人原因中途下车不予退款。",
  },
  {
    ko: "교통통제·행사 시 임시 노선으로 운행할 수 있습니다.",
    en: "Detours may apply during events or traffic control.",
    ja: "交通規制・行事時は臨時ルートで運行する場合あり。",
    zh: "交通管制或活动期间可能改为临时线路。",
  },
  {
    ko: "어린이 동반 시 함께 승차·착석. 승하차 시 계단·미끄럼 주의.",
    en: "Keep children seated with you. Watch stairs when boarding.",
    ja: "お子様同伴時は同乗・着席を。乗降時は階段・滑りに注意。",
    zh: "携儿童须同乘就座。上下车注意台阶防滑。",
  },
  {
    ko: "만차 시 다음 회차를 이용해 주세요. 긴급 시 안내사 지시에 따라 주세요.",
    en: "If full, take the next bus. Follow staff instructions in emergencies.",
    ja: "満車時は次便をご利用ください。緊急時は案内員の指示に従ってください。",
    zh: "满员请改乘下一班。紧急情况请听从导游指示。",
  },
];

export const CITY_TOUR_FARES: {
  group: LocalizedText;
  rows: { label: LocalizedText; price: LocalizedText }[];
}[] = [
  {
    group: {
      ko: "1일 이용권",
      en: "Day pass",
      ja: "1日券",
      zh: "一日票",
    },
    rows: [
      {
        label: { ko: "성인", en: "Adult", ja: "大人", zh: "成人" },
        price: {
          ko: "12,000원",
          en: "₩12,000",
          ja: "12,000ウォン",
          zh: "12,000韩元",
        },
      },
      {
        label: {
          ko: "소인·청소년(초~고)",
          en: "Child / Student",
          ja: "小人・学生",
          zh: "儿童/学生",
        },
        price: {
          ko: "8,000원",
          en: "₩8,000",
          ja: "8,000ウォン",
          zh: "8,000韩元",
        },
      },
      {
        label: {
          ko: "장애인·국가유공자",
          en: "Disabled / Merit",
          ja: "障害者・国家功労者",
          zh: "残疾人/国家功勋",
        },
        price: {
          ko: "6,000원",
          en: "₩6,000",
          ja: "6,000ウォン",
          zh: "6,000韩元",
        },
      },
      {
        label: {
          ko: "미취학",
          en: "Preschool",
          ja: "未就学",
          zh: "学龄前",
        },
        price: { ko: "무료", en: "Free", ja: "無料", zh: "免费" },
      },
    ],
  },
  {
    group: {
      ko: "1회 이용권",
      en: "Single ride",
      ja: "1回券",
      zh: "单程票",
    },
    rows: [
      {
        label: {
          ko: "성인·청소년·소인",
          en: "Adult / Youth / Child",
          ja: "大人・学生・小人",
          zh: "成人/学生/儿童",
        },
        price: {
          ko: "5,000원",
          en: "₩5,000",
          ja: "5,000ウォン",
          zh: "5,000韩元",
        },
      },
      {
        label: {
          ko: "미취학",
          en: "Preschool",
          ja: "未就学",
          zh: "学龄前",
        },
        price: { ko: "무료", en: "Free", ja: "無料", zh: "免费" },
      },
    ],
  },
];

export type CityTourStop = {
  no: number;
  /** 원도심 강조 (03·04·05) */
  downtown: boolean;
  name: LocalizedText;
  /** 지도 핀용 짧은 라벨 (번호 제외 — 뱃지에 표시) */
  mapLabel: LocalizedText;
  /** 가로 핀 말풍선 방향 */
  labelSide?: "left" | "right";
  latitude: number;
  longitude: number;
  /** BIS stationId (있을 때만) */
  stationId?: string;
  /** 회차별 시각 — null 은 해당 회차 미운행 */
  times: (string | null)[];
};

/** 회차 헤더: 1~9 + 10(8연장) + 11(9연장) */
export const CITY_TOUR_TRIP_HEADERS: LocalizedText[] = [
  { ko: "1회", en: "1", ja: "1便", zh: "1班" },
  { ko: "2회", en: "2", ja: "2便", zh: "2班" },
  { ko: "3회", en: "3", ja: "3便", zh: "3班" },
  { ko: "4회", en: "4", ja: "4便", zh: "4班" },
  { ko: "5회", en: "5", ja: "5便", zh: "5班" },
  { ko: "6회", en: "6", ja: "6便", zh: "6班" },
  { ko: "7회", en: "7", ja: "7便", zh: "7班" },
  { ko: "8회", en: "8", ja: "8便", zh: "8班" },
  { ko: "9회", en: "9", ja: "9便", zh: "9班" },
  { ko: "10회*", en: "10*", ja: "10便*", zh: "10班*" },
  { ko: "11회*", en: "11*", ja: "11便*", zh: "11班*" },
];

function hourly(
  baseH: number,
  baseM: number,
  includeExt: boolean,
): (string | null)[] {
  const pad = (n: number) => String(n).padStart(2, "0");
  const fmt = (h: number, m: number) => `${pad(h)}:${pad(m)}`;
  const times: (string | null)[] = [];
  for (let i = 0; i < 9; i++) {
    let h = baseH + i;
    let m = baseM;
    if (m >= 60) {
      h += Math.floor(m / 60);
      m = m % 60;
    }
    times.push(fmt(h, m));
  }
  if (includeExt) {
    // 10회 = base+9h, 11회 = base+10h
    times.push(fmt(baseH + 9, baseM));
    times.push(fmt(baseH + 10, baseM));
  } else {
    times.push(null, null);
  }
  return times;
}

/**
 * 공식 coast/timetable (2026) 기준.
 * 10·11회는 항만~공항 구간만 연장 운행.
 */
export const CITY_TOUR_STOPS: CityTourStop[] = [
  {
    no: 1,
    downtown: false,
    name: {
      ko: "제주항국제여객터미널",
      en: "Jeju Port Intl. Terminal",
      ja: "済州港国際旅客ターミナル",
      zh: "济州港国际客运码头",
    },
    mapLabel: {
      ko: "01 국제여객",
      en: "01 Intl Port",
      ja: "01 国際",
      zh: "01 国际港",
    },
    /** coast/timetable Google Maps Plus Code */
    latitude: 33.524388,
    longitude: 126.544234,
    stationId: "405000001",
    times: hourly(8, 30, true),
  },
  {
    no: 2,
    downtown: false,
    name: {
      ko: "제주항연안여객터미널",
      en: "Jeju Port Coastal Terminal",
      ja: "済州港沿岸旅客ターミナル",
      zh: "济州港沿岸客运码头",
    },
    mapLabel: {
      ko: "02 연안여객",
      en: "02 Coastal",
      ja: "02 沿岸",
      zh: "02 沿岸港",
    },
    latitude: 33.519262,
    longitude: 126.535516,
    times: hourly(8, 33, true),
  },
  {
    no: 3,
    downtown: true,
    name: {
      ko: "김만덕기념관 · 김만덕객주",
      en: "Kim Mandeok Memorial",
      ja: "金万徳記念館",
      zh: "金万德纪念馆",
    },
    mapLabel: {
      ko: "김만덕",
      en: "Mandeok",
      ja: "万徳",
      zh: "万德",
    },
    /** 핀 말풍선 방향 — 우측 개방 */
    labelSide: "right" as const,
    latitude: 33.516113,
    longitude: 126.530109,
    stationId: "405002327",
    times: hourly(8, 35, true),
  },
  {
    no: 4,
    downtown: true,
    name: {
      ko: "동문시장(탑동문화광장 앞)",
      en: "Dongmun Market (Tapdong Plaza)",
      ja: "東門市場（塔洞文化広場前）",
      zh: "东门市场（塔洞文化广场前）",
    },
    mapLabel: {
      ko: "동문시장",
      en: "Dongmun",
      ja: "東門",
      zh: "东门",
    },
    /** 버스 핀과 겹침 피하려고 좌측 */
    labelSide: "left" as const,
    latitude: 33.513162,
    longitude: 126.527109,
    stationId: "405001916",
    times: hourly(8, 38, true),
  },
  {
    no: 5,
    downtown: true,
    name: {
      ko: "제주여행자센터 · 관덕정",
      en: "Traveler Center · Gwandeokjeong",
      ja: "済州トラベラーセンター · 観徳亭",
      zh: "济州旅行者中心 · 观德亭",
    },
    mapLabel: {
      ko: "관덕정",
      en: "Gwandeok",
      ja: "観徳亭",
      zh: "观德亭",
    },
    /** 좌우 반전 — 말풍선 왼쪽 */
    labelSide: "left" as const,
    latitude: 33.514263,
    longitude: 126.524766,
    stationId: "405000335",
    times: hourly(8, 41, true),
  },
  {
    no: 6,
    downtown: false,
    name: {
      ko: "쉐라톤 제주 호텔",
      en: "Sheraton Jeju",
      ja: "シェラトン済州",
      zh: "济州喜来登酒店",
    },
    mapLabel: {
      ko: "06 쉐라톤",
      en: "06 Sheraton",
      ja: "06 シェラトン",
      zh: "06 喜来登",
    },
    latitude: 33.518388,
    longitude: 126.518672,
    times: hourly(8, 46, true),
  },
  {
    no: 7,
    downtown: false,
    name: {
      ko: "용연구름다리 · 용두암",
      en: "Yongyeon Bridge · Yongduam",
      ja: "龍淵雲橋 · 龍頭岩",
      zh: "龙渊云桥 · 龙头岩",
    },
    mapLabel: {
      ko: "07 용연",
      en: "07 Yongyeon",
      ja: "07 龍淵",
      zh: "07 龙渊",
    },
    latitude: 33.514512,
    longitude: 126.517578,
    stationId: "405001918",
    times: hourly(8, 49, true),
  },
  {
    no: 8,
    downtown: false,
    name: {
      ko: "제주국제공항",
      en: "Jeju International Airport",
      ja: "済州国際空港",
      zh: "济州国际机场",
    },
    mapLabel: {
      ko: "08 공항",
      en: "08 Airport",
      ja: "08 空港",
      zh: "08 机场",
    },
    latitude: 33.506588,
    longitude: 126.493453,
    times: hourly(9, 0, true),
  },
  {
    no: 9,
    downtown: false,
    name: {
      ko: "용담레포츠공원",
      en: "Yongdam Sports Park",
      ja: "龍潭レポーツ公園",
      zh: "龙潭休闲运动公园",
    },
    mapLabel: {
      ko: "09 용담",
      en: "09 Yongdam",
      ja: "09 龍潭",
      zh: "09 龙潭",
    },
    latitude: 33.518812,
    longitude: 126.499734,
    times: hourly(9, 11, false),
  },
  {
    no: 10,
    downtown: false,
    name: {
      ko: "어영공원",
      en: "Eoyeong Park",
      ja: "御営公園",
      zh: "御营公园",
    },
    mapLabel: {
      ko: "10 어영",
      en: "10 Eoyeong",
      ja: "10 御営",
      zh: "10 御营",
    },
    latitude: 33.518988,
    longitude: 126.489484,
    times: hourly(9, 14, false),
  },
  {
    no: 11,
    downtown: false,
    name: {
      ko: "도두봉 · 무지개해안도로",
      en: "Dodubong · Rainbow Coast",
      ja: "道頭峰 · 虹の海岸道路",
      zh: "道头峰 · 彩虹海岸路",
    },
    mapLabel: {
      ko: "11 도두봉",
      en: "11 Dodubong",
      ja: "11 道頭峰",
      zh: "11 道头峰",
    },
    latitude: 33.509113,
    longitude: 126.471609,
    times: hourly(9, 19, false),
  },
  {
    no: 12,
    downtown: false,
    name: {
      ko: "오래물광장",
      en: "Oraemul Plaza",
      ja: "オレムル広場",
      zh: "五来水广场",
    },
    mapLabel: {
      ko: "12 오래물",
      en: "12 Oraemul",
      ja: "12 オレムル",
      zh: "12 五来水",
    },
    latitude: 33.504863,
    longitude: 126.467047,
    times: hourly(9, 21, false),
  },
  {
    no: 13,
    downtown: false,
    name: {
      ko: "이호목마등대 · 이호테우",
      en: "Iho Horse Lighthouse",
      ja: "梨湖木馬灯台",
      zh: "梨湖木马灯塔",
    },
    mapLabel: {
      ko: "13 이호",
      en: "13 Iho",
      ja: "13 梨湖",
      zh: "13 梨湖",
    },
    latitude: 33.502038,
    longitude: 126.453391,
    stationId: "405002629",
    times: hourly(9, 25, false),
  },
  {
    no: 14,
    downtown: false,
    name: {
      ko: "제주시민속오일시장",
      en: "Jeju Folk 5-day Market",
      ja: "済州市民俗五日市場",
      zh: "济州市民俗五日市场",
    },
    mapLabel: {
      ko: "14 오일시장",
      en: "14 5-day Mkt",
      ja: "14 五日市",
      zh: "14 五日市",
    },
    latitude: 33.493437,
    longitude: 126.477734,
    stationId: "405002238",
    times: hourly(9, 35, false),
  },
  {
    no: 15,
    downtown: false,
    name: {
      ko: "연동한일시티파크",
      en: "Yeondong Hanil City Park",
      ja: "連洞ハンイルシティパーク",
      zh: "莲洞韩一城市公园",
    },
    mapLabel: {
      ko: "15 연동",
      en: "15 Yeondong",
      ja: "15 連洞",
      zh: "15 莲洞",
    },
    latitude: 33.491563,
    longitude: 126.488828,
    times: hourly(9, 42, false),
  },
  {
    no: 16,
    downtown: false,
    name: {
      ko: "월랑마을",
      en: "Wallang Village",
      ja: "月朗村",
      zh: "月朗村",
    },
    mapLabel: {
      ko: "16 월랑",
      en: "16 Wallang",
      ja: "16 月朗",
      zh: "16 月朗",
    },
    latitude: 33.487687,
    longitude: 126.482109,
    times: hourly(9, 45, false),
  },
  {
    no: 17,
    downtown: false,
    name: {
      ko: "원노형",
      en: "Won Nohyeong",
      ja: "原老衡",
      zh: "原老衡",
    },
    mapLabel: {
      ko: "17 원노형",
      en: "17 Nohyeong",
      ja: "17 老衡",
      zh: "17 老衡",
    },
    latitude: 33.485938,
    longitude: 126.483609,
    times: hourly(9, 51, false),
  },
  {
    no: 18,
    downtown: false,
    name: {
      ko: "메종글래드호텔",
      en: "Maison Glad Hotel",
      ja: "メゾングラッドホテル",
      zh: "美爵格兰德酒店",
    },
    mapLabel: {
      ko: "18 메종글래드",
      en: "18 Maison Glad",
      ja: "18 グラッド",
      zh: "18 美爵",
    },
    latitude: 33.485863,
    longitude: 126.487516,
    times: hourly(9, 54, false),
  },
  {
    no: 19,
    downtown: false,
    name: {
      ko: "삼무공원",
      en: "Sammu Park",
      ja: "三無公園",
      zh: "三无公园",
    },
    mapLabel: {
      ko: "19 삼무",
      en: "19 Sammu",
      ja: "19 三無",
      zh: "19 三无",
    },
    latitude: 33.489712,
    longitude: 126.492734,
    times: hourly(9, 59, false),
  },
  {
    no: 20,
    downtown: false,
    name: {
      ko: "제주시버스터미널",
      en: "Jeju Bus Terminal",
      ja: "済州市バスターミナル",
      zh: "济州市客运站",
    },
    mapLabel: {
      ko: "20 버스터미널",
      en: "20 Bus Terminal",
      ja: "20 バスターミナル",
      zh: "20 客运站",
    },
    latitude: 33.499863,
    longitude: 126.514766,
    times: hourly(10, 8, false),
  },
  {
    no: 21,
    downtown: false,
    name: {
      ko: "제주민속자연사박물관 · 삼성혈",
      en: "Folklore Museum · Samseonghyeol",
      ja: "民俗自然史博物館 · 三姓穴",
      zh: "民俗自然史博物馆 · 三姓穴",
    },
    mapLabel: {
      ko: "21 박물관",
      en: "21 Museum",
      ja: "21 博物館",
      zh: "21 博物馆",
    },
    latitude: 33.506637,
    longitude: 126.530328,
    stationId: "405001915",
    times: hourly(10, 16, false),
  },
  {
    no: 22,
    downtown: false,
    name: {
      ko: "사라봉 · 산지등대",
      en: "Sarabong · Sanji Lighthouse",
      ja: "沙羅峰 · 山地灯台",
      zh: "沙罗峰 · 山地灯塔",
    },
    mapLabel: {
      ko: "22 사라봉",
      en: "22 Sarabong",
      ja: "22 沙羅峰",
      zh: "22 沙罗峰",
    },
    latitude: 33.518113,
    longitude: 126.539828,
    stationId: "405001914",
    times: hourly(10, 23, false),
  },
];

export const CITY_TOUR_DOWNTOWN_STOPS = CITY_TOUR_STOPS.filter(
  (s) => s.downtown,
);

/**
 * TODO: 시티투어 가상 시계 미리보기 — 확인 후 null
 * month 0=1월(동절기), weekday 0=일 … 2=화
 */
export const FORCE_CITY_TOUR_CLOCK_PREVIEW: {
  month: number;
  weekday: number;
  hours: number;
  minutes: number;
} | null = {
  month: 11, // 12월 — 비동절기
  weekday: 2, // 화요일
  hours: 14,
  minutes: 0,
};

/** 미리보기 시계 반영한 “지금” */
export function getCityTourNow(): Date {
  if (!FORCE_CITY_TOUR_CLOCK_PREVIEW) return new Date();
  const { month, weekday, hours, minutes } = FORCE_CITY_TOUR_CLOCK_PREVIEW;
  const d = new Date();
  d.setMonth(month, 1);
  d.setDate(1 + ((weekday - d.getDay() + 7) % 7));
  d.setHours(hours, minutes, 0, 0);
  return d;
}

/** @deprecated 시계 미리보기 사용 — 필요 시 true */
export const FORCE_CITY_TOUR_WINTER_PREVIEW = false;

/** @deprecated 시계 미리보기 사용 — 필요 시 true */
export const FORCE_CITY_TOUR_MONDAY_PREVIEW = false;

/** 공식: 매주 월요일 휴차 */
export function isCityTourMonday(now = getCityTourNow()): boolean {
  if (FORCE_CITY_TOUR_MONDAY_PREVIEW) return true;
  return now.getDay() === 1;
}

/** 공식: 동절기 = 1·2월 */
export function isCityTourWinterSeason(now = getCityTourNow()): boolean {
  if (FORCE_CITY_TOUR_WINTER_PREVIEW) return true;
  const month = now.getMonth();
  return month === 0 || month === 1;
}

/**
 * 동절기 규칙
 * - 9회: 공항(08)까지, 이후 정류장 미운행
 * - 10·11회 연장: 미운행 (공식은 11회만 명시, 9회 공항 종료에 맞춰 연장 열 제외)
 */
export function withCityTourSeason(
  stop: CityTourStop,
  now = getCityTourNow(),
): CityTourStop {
  if (!isCityTourWinterSeason(now)) return stop;
  return {
    ...stop,
    times: stop.times.map((t, i) => {
      if (i >= 9) return null; // 10·11회
      if (i === 8 && stop.no > 8) return null; // 9회 공항 이후
      return t;
    }),
  };
}

export function getCityTourStops(now = getCityTourNow()): CityTourStop[] {
  return CITY_TOUR_STOPS.map((s) => withCityTourSeason(s, now));
}

export function getCityTourDowntownStops(now = getCityTourNow()): CityTourStop[] {
  return getCityTourStops(now).filter((s) => s.downtown);
}

/** BusPosition arrvStationId → 표시명 */
export const CITY_TOUR_STATION_NAME_BY_ID: Record<string, LocalizedText> =
  Object.fromEntries(
    CITY_TOUR_STOPS.filter((s) => s.stationId).map((s) => [
      s.stationId!,
      s.name,
    ]),
  );

// 국제여객선터미널 등 시간표 밖 BIS ID
CITY_TOUR_STATION_NAME_BY_ID["405000001"] = {
  ko: "국제여객선터미널",
  en: "Intl. Ferry Terminal",
  ja: "国際旅客ターミナル",
  zh: "国际客运码头",
};
CITY_TOUR_STATION_NAME_BY_ID["405001918"] = {
  ko: "용연구름다리(시티투어)",
  en: "Yongyeon Bridge (City Tour)",
  ja: "龍淵雲橋(シティツアー)",
  zh: "龙渊云桥(城市观光)",
};
CITY_TOUR_STATION_NAME_BY_ID["405001920"] = {
  ko: "김만덕객주(시티투어)",
  en: "Kim Mandeok Guest House",
  ja: "金万徳客主",
  zh: "金万德客栈",
};
