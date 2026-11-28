export type NearbyStore = {
  area: string | null;
  business_hours_today: string | null;
  category: string | null;
  distance: string;
  distance_m: number;
  downtown_coupon: boolean;
  id: number;
  image_url: string | null;
  latitude: number;
  localpay: boolean;
  longitude: number;
  name: string;
  oil_subsidy: boolean;
};

const STORE_API_BASE_URL =
  import.meta.env.VITE_STORE_API_BASE_URL?.trim() || "https://mac.kurl.kr:5001";

export { KIOSK_FIXED_LOCATION } from "../data/kioskLocation";

function normalizeNearbyResponse(payload: unknown): NearbyStore[] {
  if (Array.isArray(payload)) return payload as NearbyStore[];
  if (
    payload &&
    typeof payload === "object" &&
    "value" in payload &&
    Array.isArray((payload as { value: unknown }).value)
  ) {
    return (payload as { value: NearbyStore[] }).value;
  }
  return [];
}

function nearbyCacheKey(
  latitude: number,
  longitude: number,
  radius: number,
): string {
  return `${latitude},${longitude},${radius}`;
}

let nearbyPromise: Promise<NearbyStore[]> | null = null;
let nearbyCache: NearbyStore[] | null = null;
let nearbyCacheKeyValue: string | null = null;

async function fetchNearbyStores(
  latitude: number,
  longitude: number,
  radius: number,
): Promise<NearbyStore[]> {
  const response = await fetch(
    `${STORE_API_BASE_URL}/nearby/${latitude}/${longitude}?radius=${radius}`,
  );
  if (!response.ok) {
    throw new Error(`매장 API 실패: ${response.status}`);
  }
  return normalizeNearbyResponse(await response.json());
}

/** 앱 시작 시 미리 호출 — 동일 Promise/캐시를 재사용 */
export function prefetchNearbyStores(
  latitude: number,
  longitude: number,
  radius = 2000,
): Promise<NearbyStore[]> {
  const key = nearbyCacheKey(latitude, longitude, radius);
  if (nearbyPromise && nearbyCacheKeyValue === key) return nearbyPromise;

  nearbyCacheKeyValue = key;
  nearbyPromise = fetchNearbyStores(latitude, longitude, radius)
    .then((stores) => {
      nearbyCache = stores;
      return stores;
    })
    .catch((err) => {
      nearbyPromise = null;
      nearbyCacheKeyValue = null;
      throw err;
    });
  return nearbyPromise;
}

export function getCachedNearbyStores(
  latitude: number,
  longitude: number,
  radius = 2000,
): NearbyStore[] | null {
  if (nearbyCacheKeyValue !== nearbyCacheKey(latitude, longitude, radius)) {
    return null;
  }
  return nearbyCache;
}

export async function getNearbyStores(
  latitude: number,
  longitude: number,
  radius = 2000,
): Promise<NearbyStore[]> {
  return prefetchNearbyStores(latitude, longitude, radius);
}

export function getStoreRedirectUrl(storeId: string | number): string {
  return `${STORE_API_BASE_URL}/redirect/${storeId}`;
}
