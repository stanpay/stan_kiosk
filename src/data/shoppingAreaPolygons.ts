/** 원도심 상점가 구역 — (국문)26년 원도심 맛집지도 색·형태만 기준 (OSM 미사용) */
export type ShoppingAreaId = "chilsungro" | "jungangro" | "underground";

export type LatLngTuple = readonly [lat: number, lng: number];

export type ShoppingAreaPolygon = {
  id: ShoppingAreaId;
  /** 채우기 색 (맛집지도 범례) */
  fillColor: string;
  /** 폴리곤 경로 [lat, lng] */
  path: readonly LatLngTuple[];
};

export const SHOPPING_AREA_COLORS = {
  chilsungro: '#91D1D3',
  jungangro: '#F7D180',
  underground: '#6A9C6D',
} as const satisfies Record<ShoppingAreaId, string>;

/** 선택된 상점가 폴리곤들을 모두 담는 위경도 박스 (없으면 null) */
export function buildShoppingAreasBounds(
  areaIds: readonly ShoppingAreaId[],
): { sw: LatLngTuple; ne: LatLngTuple } | null {
  if (areaIds.length === 0) return null;
  const idSet = new Set(areaIds);
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const area of SHOPPING_AREA_POLYGONS) {
    if (!idSet.has(area.id)) continue;
    for (const [lat, lng] of area.path) {
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
    }
  }
  if (!Number.isFinite(minLat)) return null;
  return { sw: [minLat, minLng], ne: [maxLat, maxLng] };
}

export const SHOPPING_AREA_POLYGONS: readonly ShoppingAreaPolygon[] = [
  {
    id: 'chilsungro',
    fillColor: SHOPPING_AREA_COLORS.chilsungro,
    path: [
      [33.5157531, 126.5232749],
      [33.5161422, 126.5233446],
      [33.5167773, 126.5234304],
      [33.5170501, 126.5235377],
      [33.5165179, 126.5255923],
      [33.5163614, 126.5275664],
      [33.5165179, 126.5289611],
      [33.5166655, 126.5302432],
      [33.5154758, 126.5289987],
      [33.5146574, 126.5284301],
      [33.5140983, 126.5279526],
      [33.5133916, 126.5271319],
      [33.5132709, 126.5270192],
      [33.5133693, 126.5247554],
      [33.5134006, 126.5233231],
      [33.5143219, 126.5231193],
      [33.5157531, 126.5232749],
    ],
  },
  {
    id: 'jungangro',
    fillColor: SHOPPING_AREA_COLORS.jungangro,
    path: [
      [33.5129626, 126.5234530],
      [33.5125186, 126.5235254],
      [33.5120020, 126.5235254],
      [33.5114094, 126.5232572],
      [33.5107877, 126.5231579],
      [33.5103941, 126.5232893],
      [33.5104209, 126.5237695],
      [33.5105439, 126.5241289],
      [33.5108257, 126.5255746],
      [33.5113579, 126.5253654],
      [33.5116889, 126.5252688],
      [33.5124739, 126.5252983],
      [33.5129626, 126.5253654],
      [33.5129626, 126.5234530],
    ],
  },
  {
    id: 'underground',
    fillColor: SHOPPING_AREA_COLORS.underground,
    // 사용자 초안 + 칠성로 남단·중앙로 북단 사이 빈 구간을 맞댐
    path: [
      [33.5133200, 126.5223606],
      [33.5129414, 126.5223284],
      [33.5129626, 126.5234530],
      [33.5129626, 126.5253654],
      [33.5129414, 126.5269095],
      [33.5132709, 126.5270192],
      [33.5133693, 126.5247554],
      [33.5134006, 126.5233231],
      [33.5133200, 126.5223606],
    ],
  },
];
