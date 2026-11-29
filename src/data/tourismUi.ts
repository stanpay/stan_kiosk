import type { LocalizedText } from "../lib/i18n";

export const TOURISM_UI_COPY = {
  spots: {
    ko: "관광지",
    en: "Attractions",
    ja: "観光地",
    zh: "景点",
  },
  byLikes: {
    ko: "좋아요순",
    en: "By likes",
    ja: "いいね順",
    zh: "按点赞",
  },
  countSuffix: {
    ko: "곳",
    en: "",
    ja: "件",
    zh: "处",
  },
  loading: {
    ko: "불러오는 중…",
    en: "Loading…",
    ja: "読み込み中…",
    zh: "加载中…",
  },
  loadingList: {
    ko: "관광지 불러오는 중…",
    en: "Loading attractions…",
    ja: "観光地を読み込み中…",
    zh: "正在加载景点…",
  },
  loadError: {
    ko: "관광지 목록을 불러오지 못했습니다",
    en: "Failed to load attractions",
    ja: "観光地一覧を読み込めませんでした",
    zh: "无法加载景点列表",
  },
  pickRegion: {
    ko: "위에서 구역을 선택하세요",
    en: "Select a region above",
    ja: "上でエリアを選択してください",
    zh: "请在上方选择区域",
  },
  emptyInTop: {
    ko: "좋아요 상위 200위 내 관광지가 없습니다",
    en: "No attractions in the top 200 by likes",
    ja: "いいね上位200位内の観光地がありません",
    zh: "点赞前200名中暂无景点",
  },
  close: {
    ko: "닫기",
    en: "Close",
    ja: "閉じる",
    zh: "关闭",
  },
  qrHint: {
    ko: "QR을 스캔해 네이버 지도 보기",
    en: "Scan QR to open Naver Map",
    ja: "QRをスキャンしてNaver地図を開く",
    zh: "扫描二维码打开Naver地图",
  },
  qrAlt: {
    ko: "네이버 지도 QR 코드",
    en: "Naver Map QR code",
    ja: "Naver地図QRコード",
    zh: "Naver地图二维码",
  },
  qrPending: {
    ko: "QR 생성 중…",
    en: "Generating QR…",
    ja: "QR生成中…",
    zh: "正在生成二维码…",
  },
} as const satisfies Record<string, LocalizedText>;
