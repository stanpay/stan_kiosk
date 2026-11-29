import type { LanguageCode } from "./languages";
import type { LocalizedText } from "./i18n";
import type {
  CategoryFilterChipId,
  StoreAreaFilterChipId,
} from "./storeFilters";

export const STORE_AREA_LABELS: Record<
  StoreAreaFilterChipId,
  LocalizedText
> = {
  all: { ko: "전체", en: "All", ja: "すべて", zh: "全部" },
  areaChilsungro: {
    ko: "칠성로상점가",
    en: "Chilsung-ro",
    ja: "七星路商店街",
    zh: "七星路商店街",
  },
  areaJungangro: {
    ko: "중앙로상점가",
    en: "Jungang-ro",
    ja: "中央路商店街",
    zh: "中央路商店街",
  },
  areaUndergroundMall: {
    ko: "중앙지하상가",
    en: "Underground Mall",
    ja: "中央地下商店街",
    zh: "中央地下商场",
  },
};

export const STORE_CATEGORY_LABELS: Record<
  CategoryFilterChipId,
  LocalizedText
> = {
  all: { ko: "전체", en: "All", ja: "すべて", zh: "全部" },
  restaurant: { ko: "음식점", en: "Restaurant", ja: "飲食店", zh: "餐饮" },
  cafe: {
    ko: "카페, 디저트",
    en: "Cafe & Dessert",
    ja: "カフェ・デザート",
    zh: "咖啡甜点",
  },
  shopping: { ko: "쇼핑", en: "Shopping", ja: "ショッピング", zh: "购物" },
  other: { ko: "기타", en: "Other", ja: "その他", zh: "其他" },
};

const AREA_API_LABELS: Record<string, LocalizedText> = {
  칠성로: STORE_AREA_LABELS.areaChilsungro,
  중앙로: STORE_AREA_LABELS.areaJungangro,
  지하상가: STORE_AREA_LABELS.areaUndergroundMall,
};

function categoryChipFromApi(category?: string | null): CategoryFilterChipId {
  if (!category) return "other";
  if (category.includes("카페") || category.includes("디저트")) return "cafe";
  if (category.includes("쇼핑")) return "shopping";
  if (category.includes("음식")) return "restaurant";
  return "other";
}

export function localizedStoreCategory(
  category: string | null | undefined,
  language: LanguageCode,
): string {
  if (!category) return "";
  return STORE_CATEGORY_LABELS[categoryChipFromApi(category)][language];
}

export function localizedStoreArea(
  area: string | null | undefined,
  language: LanguageCode,
): string {
  if (!area) return "";
  return AREA_API_LABELS[area]?.[language] ?? area;
}

export const STORE_UI_COPY = {
  nearby: {
    ko: "주변 매장",
    en: "Nearby Stores",
    ja: "周辺店舗",
    zh: "附近店铺",
  },
  countSuffix: {
    ko: "곳",
    en: "",
    ja: "件",
    zh: "家",
  },
  radiusHint: {
    ko: "현재 위치 기준 2km",
    en: "Within 2km of here",
    ja: "現在地から2km",
    zh: "距当前位置2公里内",
  },
  areaFilterAria: {
    ko: "구역 필터",
    en: "Area filter",
    ja: "エリアフィルター",
    zh: "区域筛选",
  },
  categoryFilterAria: {
    ko: "카테고리 필터",
    en: "Category filter",
    ja: "カテゴリーフィルター",
    zh: "分类筛选",
  },
  here: {
    ko: "현재 위치",
    en: "You are here",
    ja: "現在地",
    zh: "当前位置",
  },
  loading: {
    ko: "지도를 불러오는 중…",
    en: "Loading map…",
    ja: "地図を読み込み中…",
    zh: "正在加载地图…",
  },
  loadError: {
    ko: "지도를 불러오지 못했습니다.",
    en: "Failed to load the map.",
    ja: "地図を読み込めませんでした。",
    zh: "无法加载地图。",
  },
  close: {
    ko: "닫기",
    en: "Close",
    ja: "閉じる",
    zh: "关闭",
  },
  qrHint: {
    ko: "QR을 스캔해 상세보기",
    en: "Scan QR for details",
    ja: "QRをスキャンして詳細を見る",
    zh: "扫描二维码查看详情",
  },
  qrAlt: {
    ko: "상세보기 QR 코드",
    en: "Details QR code",
    ja: "詳細QRコード",
    zh: "详情二维码",
  },
  qrPending: {
    ko: "QR 생성 중…",
    en: "Generating QR…",
    ja: "QR生成中…",
    zh: "正在生成二维码…",
  },
} as const satisfies Record<string, LocalizedText>;
