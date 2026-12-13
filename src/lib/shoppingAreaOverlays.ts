import {
  SHOPPING_AREA_POLYGONS,
  type ShoppingAreaId,
} from "../data/shoppingAreaPolygons";

const FILL_OPACITY = 0.42;
const STROKE_OPACITY = 0.85;
const STROKE_WEIGHT = 2;

/** 지도에 올린 상점가 구역 오버레이 — setMap(null)로 일괄 제거 */
export type ShoppingAreaOverlayHandle = {
  clear: () => void;
};

/**
 * 맛집지도 범례와 같은 색으로 칠성로·중앙로·지하상가 구역을 칠한다.
 * 반환된 handle.clear()를 언마운트 시 호출한다.
 */
export function attachShoppingAreaOverlays(
  map: naver.maps.Map,
): ShoppingAreaOverlayHandle {
  const naverMaps = window.naver?.maps;
  if (!naverMaps) {
    return { clear: () => undefined };
  }

  const polygons: naver.maps.Polygon[] = SHOPPING_AREA_POLYGONS.map((area) => {
    const path = area.path.map(
      ([lat, lng]) => new naverMaps.LatLng(lat, lng),
    );
    return new naverMaps.Polygon({
      map,
      paths: [path],
      fillColor: area.fillColor,
      fillOpacity: FILL_OPACITY,
      strokeColor: area.fillColor,
      strokeOpacity: STROKE_OPACITY,
      strokeWeight: STROKE_WEIGHT,
      clickable: false,
      zIndex: 0,
    });
  });

  return {
    clear: () => {
      for (const polygon of polygons) {
        try {
          polygon.setMap(null);
        } catch {
          /* ignore */
        }
      }
      polygons.length = 0;
    },
  };
}

export type { ShoppingAreaId };
