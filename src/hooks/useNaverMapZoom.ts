import { useCallback, useEffect, useState, type RefObject } from "react";

type NaverMapZoom = {
  canZoomIn: boolean;
  canZoomOut: boolean;
  zoomIn: () => void;
  zoomOut: () => void;
};

/** 네이버 지도 인스턴스의 줌 한계·확대/축소 핸들러 */
export function useNaverMapZoom(
  mapRef: RefObject<naver.maps.Map | null>,
  mapReady: boolean,
): NaverMapZoom {
  const [canZoomIn, setCanZoomIn] = useState(true);
  const [canZoomOut, setCanZoomOut] = useState(true);

  const sync = useCallback(() => {
    const map = mapRef.current;
    if (!map) {
      setCanZoomIn(false);
      setCanZoomOut(false);
      return;
    }
    const zoom = map.getZoom();
    setCanZoomIn(zoom < map.getMaxZoom());
    setCanZoomOut(zoom > map.getMinZoom());
  }, [mapRef]);

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    if (!map || !window.naver?.maps) return;

    sync();
    const listener = window.naver.maps.Event.addListener(map, "zoom_changed", sync);
    return () => {
      window.naver?.maps.Event.removeListener(listener);
    };
  }, [mapReady, mapRef, sync]);

  const zoomIn = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const next = Math.min(map.getZoom() + 1, map.getMaxZoom());
    map.setZoom(next, true);
  }, [mapRef]);

  const zoomOut = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const next = Math.max(map.getZoom() - 1, map.getMinZoom());
    map.setZoom(next, true);
  }, [mapRef]);

  return { canZoomIn, canZoomOut, zoomIn, zoomOut };
}
