import type { TourismRegionId } from "../data/tourism";
import type { LanguageCode } from "../lib/languages";

export type VisitJejuSpot = {
  rank: number;
  contentsid: string;
  title: string;
  address: string;
  region1: string;
  region2: string;
  regionId: TourismRegionId | null;
  markcnt: number;
  introduction: string;
  thumbnail: string;
  image: string;
  latitude: number | null;
  longitude: number | null;
};

/** 앱 언어 → VisitJEJU locale */
export const VISITJEJU_LOCALE: Record<LanguageCode, string> = {
  ko: "kr",
  en: "en",
  ja: "jp",
  zh: "cn",
};

/** 네이버 지도 앱/웹으로 여는 URL (QR용) */
export function getNaverMapUrl(spot: VisitJejuSpot): string {
  const title = encodeURIComponent(spot.title);
  if (
    spot.latitude != null &&
    spot.longitude != null &&
    Number.isFinite(spot.latitude) &&
    Number.isFinite(spot.longitude)
  ) {
    return `https://map.naver.com/v5/search/${title}?c=${spot.longitude},${spot.latitude},16,0,0,0,dh`;
  }
  const q = encodeURIComponent(
    [spot.title, spot.address].filter(Boolean).join(" "),
  );
  return `https://map.naver.com/v5/search/${q}`;
}

export type VisitJejuSpotsByRegion = Partial<
  Record<TourismRegionId, VisitJejuSpot[]>
>;

/** region2cd.value → 키오스크 권역 (locale 무관) */
const REGION_VALUE_MAP: Record<string, TourismRegionId> = {
  "11": "jeju-si",
  "12": "aewol",
  "13": "hallim",
  "14": "hangyeong",
  "15": "jocheon",
  "16": "gujwa",
  "17": "seongsan",
  "21": "seogwipo",
  "22": "daejeong",
  "23": "andeok",
  "24": "jungmun",
  "25": "namwon",
  "26": "pyoseon",
  "31": "udo",
  "35": "hangyeong", // 차귀도
  "36": "daejeong", // 가파도
};

/** 한국어 region2 라벨 폴백 (정적 JSON용) */
const REGION_LABEL_MAP: Record<string, TourismRegionId> = {
  한경: "hangyeong",
  한림: "hallim",
  애월: "aewol",
  제주시내: "jeju-si",
  조천: "jocheon",
  구좌: "gujwa",
  우도: "udo",
  대정: "daejeong",
  안덕: "andeok",
  중문: "jungmun",
  서귀포시내: "seogwipo",
  남원: "namwon",
  표선: "pyoseon",
  성산: "seongsan",
  마라도: "daejeong",
  가파도: "daejeong",
  비양도: "hallim",
  차귀도: "hangyeong",
};

type RawItem = {
  contentsid?: string;
  title?: string;
  address?: string;
  roadaddress?: string;
  introduction?: string;
  markcnt?: number;
  likecnt?: number;
  latitude?: number | null;
  longitude?: number | null;
  region1cd?: { label?: string; value?: string };
  region2cd?: { label?: string; value?: string };
  repPhoto?: {
    thumbnailpath?: string;
    imgpath?: string;
    photoid?: { thumbnailpath?: string; imgpath?: string };
  };
};

function resolveRegionId(
  region2Value?: string,
  region2Label?: string,
): TourismRegionId | null {
  if (region2Value && REGION_VALUE_MAP[region2Value]) {
    return REGION_VALUE_MAP[region2Value];
  }
  if (region2Label && REGION_LABEL_MAP[region2Label]) {
    return REGION_LABEL_MAP[region2Label];
  }
  return null;
}

function photoOf(it: RawItem): { thumbnail: string; image: string } {
  const thumbnail =
    it.repPhoto?.photoid?.thumbnailpath ||
    it.repPhoto?.thumbnailpath ||
    "";
  const image =
    it.repPhoto?.photoid?.imgpath || it.repPhoto?.imgpath || thumbnail;
  return { thumbnail, image };
}

function mapItems(rawItems: RawItem[]): VisitJejuSpot[] {
  return rawItems.map((it, idx) => {
    const region2 = it.region2cd?.label || "";
    const photos = photoOf(it);
    const latitude =
      typeof it.latitude === "number" && Number.isFinite(it.latitude)
        ? it.latitude
        : null;
    const longitude =
      typeof it.longitude === "number" && Number.isFinite(it.longitude)
        ? it.longitude
        : null;
    return {
      rank: idx + 1,
      contentsid: it.contentsid || `row-${idx}`,
      title: it.title || "",
      address: it.address || it.roadaddress || "",
      region1: it.region1cd?.label || "",
      region2,
      regionId: resolveRegionId(it.region2cd?.value, region2),
      markcnt: it.markcnt ?? it.likecnt ?? 0,
      introduction: it.introduction || "",
      thumbnail: photos.thumbnail,
      image: photos.image,
      latitude,
      longitude,
    };
  });
}

export function groupSpotsByRegion(
  spots: VisitJejuSpot[],
): VisitJejuSpotsByRegion {
  const byRegion: VisitJejuSpotsByRegion = {};
  for (const spot of spots) {
    if (!spot.regionId) continue;
    (byRegion[spot.regionId] ??= []).push(spot);
  }
  return byRegion;
}

async function fetchViaApi(language: LanguageCode): Promise<VisitJejuSpot[]> {
  const locale = VISITJEJU_LOCALE[language];
  const res = await fetch(`/api/visitjeju/top?locale=${locale}`);
  if (!res.ok) throw new Error(`visitjeju top ${res.status}`);
  const data = (await res.json()) as { items?: RawItem[] };
  return mapItems(data.items ?? []);
}

async function fetchViaStaticFallback(): Promise<VisitJejuSpot[]> {
  let res = await fetch("/data/visitjeju-top200.json");
  if (!res.ok) res = await fetch("/data/visitjeju-top100.json");
  if (!res.ok) throw new Error("static visitjeju json missing");
  const data = (await res.json()) as { items: VisitJejuSpot[] };
  return (data.items ?? []).map((it) => ({
    ...it,
    regionId:
      it.regionId ??
      resolveRegionId(undefined, it.region2) ??
      null,
    image: it.image || it.thumbnail || "",
  }));
}

export type VisitJejuTopResult = {
  spots: VisitJejuSpot[];
  byRegion: VisitJejuSpotsByRegion;
  source: "api" | "static";
  language: LanguageCode;
};

const spotsPromiseByLang = new Map<LanguageCode, Promise<VisitJejuTopResult>>();
const spotsCacheByLang = new Map<LanguageCode, VisitJejuTopResult>();

async function loadVisitJejuTopSpots(
  language: LanguageCode,
): Promise<VisitJejuTopResult> {
  try {
    const spots = await fetchViaApi(language);
    if (!spots.length) throw new Error("empty");
    return {
      spots,
      byRegion: groupSpotsByRegion(spots),
      source: "api",
      language,
    };
  } catch {
    // 정적 스냅샷은 한국어 전용 — 다른 언어 API 실패 시에만 폴백
    const spots = await fetchViaStaticFallback();
    return {
      spots,
      byRegion: groupSpotsByRegion(spots),
      source: "static",
      language,
    };
  }
}

/** 앱 시작 시 미리 호출 — 언어별 Promise를 재사용 */
export function prefetchVisitJejuTopSpots(
  language: LanguageCode = "ko",
): Promise<VisitJejuTopResult> {
  let promise = spotsPromiseByLang.get(language);
  if (!promise) {
    promise = loadVisitJejuTopSpots(language)
      .then((result) => {
        spotsCacheByLang.set(language, result);
        return result;
      })
      .catch((err) => {
        spotsPromiseByLang.delete(language);
        throw err;
      });
    spotsPromiseByLang.set(language, promise);
  }
  return promise;
}

/** 사용 언어를 백그라운드로 모두 미리 받아 둠 */
export function prefetchAllVisitJejuLocales(): void {
  (["ko", "en", "ja", "zh"] as const).forEach((lang) => {
    void prefetchVisitJejuTopSpots(lang);
  });
}

export function getCachedVisitJejuTopSpots(
  language: LanguageCode = "ko",
): VisitJejuTopResult | null {
  return spotsCacheByLang.get(language) ?? null;
}

/** 좋아요순 상위 관광지 (+사진). 언어별 API 우선, 실패 시 한국어 스냅샷. */
export function fetchVisitJejuTopSpots(
  language: LanguageCode = "ko",
): Promise<VisitJejuTopResult> {
  return prefetchVisitJejuTopSpots(language);
}
