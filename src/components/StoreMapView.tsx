import { useEffect, useMemo, useRef, useState } from "react";
import { useCloseOnIdle } from "../contexts/IdleContext";
import { useLanguage } from "../contexts/LanguageContext";
import { loadNaverMaps } from "../lib/naverMaps";
import { buildShoppingAreasBounds } from "../data/shoppingAreaPolygons";
import {
  attachShoppingAreaOverlays,
  type ShoppingAreaOverlayHandle,
} from "../lib/shoppingAreaOverlays";
import {
  AREA_CHIP_TO_SHOPPING_AREA,
  storeMatchesAllChipFilters,
  toggleChipSelection,
  type CategoryFilterChipId,
  type StoreAreaFilterChipId,
  type StoreAreaFilterChipIdConcrete,
  type StoreChipSelection,
} from "../lib/storeFilters";
import {
  KIOSK_FIXED_LOCATION,
  getNearbyStores,
  type NearbyStore,
} from "../services/stores";
import { useNaverMapZoom } from "../hooks/useNaverMapZoom";
import { useTranslatedKoreanText } from "../hooks/useTranslatedKoreanText";
import type { LanguageCode } from "../lib/languages";
import { translateKoText } from "../lib/koTranslate";
import {
  STORE_UI_COPY,
  localizedStoreCategory,
} from "../lib/storeLabels";
import {
  MAP_SPIDERFY_MAX_RADIUS_PX,
  MAP_SPIDERFY_RADIUS_PX,
  PIN_LABEL_FONT_SIZE_PX,
  PIN_LABEL_LINE_HEIGHT,
  buildClusterPinElement,
  getMapMaxZoom,
  getPinLabelText,
  groupPinsForClustering,
  isMapAtMaxZoom,
  measurePinLabelRect,
  pinLabelRectsOverlap,
  type ClusterPinItem,
} from "../lib/mapPins";
import FitMarqueeText from "./FitMarqueeText";
import MapZoomControls from "./MapZoomControls";
import ScrollArrowControls from "./ScrollArrowControls";
import StoreFilterBar from "./StoreFilterBar";
import StorePinPopup from "./StorePinPopup";

const NEARBY_RADIUS_M = 2000;
/** 네이버 지도 축척 약 30m */
const STORE_MAP_ZOOM = 18;
const MAP_CLUSTER_ZOOM_ANIM_MS = 420;
const MAP_CLUSTER_ZOOM_FALLBACK_PAD_MS = 80;

/** 현재 위치를 지도 화면 우측 하단에 두도록 중심을 보정 */
function frameCurrentLocationBottomRight(
  map: naver.maps.Map,
  location: naver.maps.LatLng,
) {
  map.setZoom(STORE_MAP_ZOOM, false);
  map.setCenter(location);
  const size = map.getSize();
  // 중심을 좌·상으로 이동해야 고정 마커가 화면 우하단에 보임
  const offsetX = Math.round(size.width * 0.36);
  const offsetY = Math.round(size.height * 0.34);
  map.panBy(new window.naver!.maps.Point(-offsetX, -offsetY));
}

/** 네이버 축척: 줌 18≈30m, 17≈50m, 16≈100m, 15≈300m */
const AREA_FOCUS_ZOOM_50M = 17;
const AREA_FOCUS_ZOOM_100M = 16;
/** 칠성로+지하상가: 서쪽(왼쪽)이 더 보이도록 중심을 서쪽으로 보정 (~140m) */
const CHILSUNGRO_UNDERGROUND_LNG_BIAS = -0.0015;

/**
 * 상점가 선택 조합 → 고정 축척.
 * - 중앙로 단독 → fitBounds
 * - 지하상가 단독 / 중앙로+지하상가 → 50m
 * - 그 외 → 100m
 */
function resolveAreaFocusZoom(
  areaIds: readonly ("chilsungro" | "jungangro" | "underground")[],
): number | null {
  const set = new Set(areaIds);
  if (areaIds.length === 1 && set.has("jungangro")) return null;
  if (
    (areaIds.length === 1 && set.has("underground")) ||
    (set.has("jungangro") && set.has("underground") && !set.has("chilsungro"))
  ) {
    return AREA_FOCUS_ZOOM_50M;
  }
  return AREA_FOCUS_ZOOM_100M;
}

/** 선택된 상점가(들)가 화면에 들어오도록 초점·줌 조절. 전체면 기본 프레이밍. */
function focusMapOnAreaSelection(
  map: naver.maps.Map,
  areaChips: ReadonlySet<StoreAreaFilterChipId>,
  defaultCenter: naver.maps.LatLng | null,
) {
  const naverMaps = window.naver?.maps;
  if (!naverMaps) return;

  if (areaChips.has("all") || areaChips.size === 0) {
    if (defaultCenter) frameCurrentLocationBottomRight(map, defaultCenter);
    return;
  }

  const areaIds = [...areaChips]
    .filter((id): id is StoreAreaFilterChipIdConcrete => id !== "all")
    .map((id) => AREA_CHIP_TO_SHOPPING_AREA[id]);
  const box = buildShoppingAreasBounds(areaIds);
  if (!box) return;

  const idSet = new Set(areaIds);
  const lngBias =
    idSet.has("chilsungro") &&
    idSet.has("underground") &&
    !idSet.has("jungangro")
      ? CHILSUNGRO_UNDERGROUND_LNG_BIAS
      : 0;

  const centerLat = (box.sw[0] + box.ne[0]) / 2;
  const centerLng = (box.sw[1] + box.ne[1]) / 2 + lngBias;
  const center = new naverMaps.LatLng(centerLat, centerLng);
  const zoom = resolveAreaFocusZoom(areaIds);

  if (zoom != null) {
    map.morph(center, zoom);
    return;
  }

  const bounds = new naverMaps.LatLngBounds(
    new naverMaps.LatLng(box.sw[0], box.sw[1]),
    new naverMaps.LatLng(box.ne[0], box.ne[1]),
  );
  map.fitBounds(bounds, {
    top: 48,
    right: 48,
    bottom: 48,
    left: 48,
    maxZoom: 18,
  });
}

function buildMyLocationPin(title: string) {
  const root = document.createElement("div");
  root.style.cssText = "position:absolute;width:0;height:0;pointer-events:none;";
  root.title = title;
  const pulse = document.createElement("div");
  pulse.style.cssText =
    "position:absolute;width:28px;height:28px;transform:translate(-50%,-50%);border-radius:9999px;background:rgba(34,197,94,.25);";
  const dot = document.createElement("div");
  dot.style.cssText =
    "position:absolute;width:14px;height:14px;transform:translate(-50%,-50%);border-radius:9999px;background:#22c55e;border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);";
  root.appendChild(pulse);
  root.appendChild(dot);
  return root;
}

type MarkerEntry = {
  id: number;
  marker: naver.maps.Marker;
  store: NearbyStore;
};

function getMarkerPinContent(marker: naver.maps.Marker): HTMLElement | null {
  const content = marker.getIcon()?.content;
  return content instanceof HTMLElement ? content : null;
}

function setPinLabelText(content: HTMLElement, text: string) {
  const label = content.querySelector(
    "[data-store-label]",
  ) as HTMLElement | null;
  if (label) label.textContent = text;
}

function buildStorePin(
  store: NearbyStore,
  displayName: string,
  selected: boolean,
  onSelect: (id: number) => void,
) {
  const root = document.createElement("div");
  root.style.cssText = "position:absolute;width:0;height:0;user-select:none;";

  const wrapper = document.createElement("div");
  wrapper.setAttribute("data-pin-wrapper", "1");
  wrapper.style.cssText =
    "position:absolute;bottom:0;left:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;cursor:pointer;";

  const balloon = document.createElement("div");
  balloon.dataset.pinBalloon = "1";
  balloon.style.cssText = selected
    ? "display:flex;align-items:center;background:#ea580c;border-radius:8px;padding:4px 8px;box-shadow:0 2px 8px rgba(234,88,12,.45);white-space:nowrap;transform:scale(1.1);"
    : "display:flex;align-items:center;background:#2D8CFF;border-radius:8px;padding:4px 8px;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap;";

  const label = document.createElement("span");
  label.setAttribute("data-store-label", "1");
  label.style.cssText = `font-size:${PIN_LABEL_FONT_SIZE_PX}px;font-weight:700;color:#fff;line-height:${PIN_LABEL_LINE_HEIGHT};`;
  label.textContent = displayName;
  balloon.appendChild(label);

  const tail = document.createElement("div");
  tail.dataset.pinTail = "1";
  tail.style.cssText = selected
    ? "width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid #ea580c;"
    : "width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid #2D8CFF;";

  wrapper.appendChild(balloon);
  wrapper.appendChild(tail);
  root.appendChild(wrapper);
  wrapper.addEventListener("click", (ev) => {
    ev.stopPropagation();
    onSelect(store.id);
  });
  return root;
}

function styleMarkers(entries: MarkerEntry[], selectedId: number | null) {
  entries.forEach(({ id, marker }) => {
    const selected = id === selectedId;
    marker.setZIndex(selected ? 45 : 10);
    const content = getMarkerPinContent(marker);
    if (!content) return;
    const balloon = content.querySelector(
      "[data-pin-balloon]",
    ) as HTMLElement | null;
    const tail = content.querySelector("[data-pin-tail]") as HTMLElement | null;
    if (balloon) {
      balloon.style.background = selected ? "#ea580c" : "#2D8CFF";
      balloon.style.transform = selected ? "scale(1.1)" : "scale(1)";
      balloon.style.boxShadow = selected
        ? "0 2px 8px rgba(234,88,12,.45)"
        : "0 2px 6px rgba(0,0,0,.3)";
    }
    if (tail) {
      tail.style.borderTopColor = selected ? "#ea580c" : "#2D8CFF";
    }
  });
}

function resetMarkerSpiderfy(marker: naver.maps.Marker) {
  const root = getMarkerPinContent(marker);
  const wrapper = root?.querySelector(
    "[data-pin-wrapper]",
  ) as HTMLElement | null;
  if (wrapper) {
    wrapper.style.transform = "translateX(-50%)";
    delete wrapper.dataset.spiderfyX;
    delete wrapper.dataset.spiderfyY;
  }
}

function getMarkerSpiderfyOffset(marker: naver.maps.Marker) {
  const root = getMarkerPinContent(marker);
  const wrapper = root?.querySelector(
    "[data-pin-wrapper]",
  ) as HTMLElement | null;
  return {
    x: Number(wrapper?.dataset.spiderfyX ?? 0),
    y: Number(wrapper?.dataset.spiderfyY ?? 0),
  };
}

export default function StoreMapView({ active = true }: { active?: boolean }) {
  const { language } = useLanguage();
  const languageRef = useRef(language);
  languageRef.current = language;

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<naver.maps.Map | null>(null);
  const areaOverlaysRef = useRef<ShoppingAreaOverlayHandle | null>(null);
  const markersRef = useRef<MarkerEntry[]>([]);
  const clusterMarkersRef = useRef<naver.maps.Marker[]>([]);
  const myLocationMarkerRef = useRef<naver.maps.Marker | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<(id: number) => void>(() => {});
  const visibleIdsRef = useRef<Set<number>>(new Set());
  const centerRef = useRef<naver.maps.LatLng | null>(null);
  const updateClustersRef = useRef<() => void>(() => {});
  const lastClusterLayoutZoomRef = useRef<number | null>(null);
  const mapClusteringEnabledRef = useRef(false);
  const activeClusterExpansionRef = useRef<{
    memberIds: string[];
    centroid: naver.maps.LatLng;
  } | null>(null);
  const clusterExpansionSessionRef = useRef(0);
  const selectedIdRef = useRef<number | null>(null);

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [stores, setStores] = useState<NearbyStore[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [areaChips, setAreaChips] = useState<Set<StoreAreaFilterChipId>>(
    () => new Set(["all"]),
  );
  const [categoryChips, setCategoryChips] = useState<Set<CategoryFilterChipId>>(
    () => new Set(["all"]),
  );
  const areaChipsRef = useRef(areaChips);
  areaChipsRef.current = areaChips;
  /** 상점가 칩 최초 동기화 스킵용 (맵 초기 프레이밍과 중복 방지) */
  const areaFocusSyncedRef = useRef(false);

  selectedIdRef.current = selectedId;

  const chipSelection = useMemo<StoreChipSelection>(
    () => ({
      area: areaChips,
      category: categoryChips,
    }),
    [areaChips, categoryChips],
  );

  const filteredStores = useMemo(
    () =>
      stores
        .filter((store) => storeMatchesAllChipFilters(store, chipSelection))
        .sort((a, b) => a.distance_m - b.distance_m),
    [stores, chipSelection],
  );

  const selectedStore = useMemo(
    () => stores.find((store) => store.id === selectedId) ?? null,
    [stores, selectedId],
  );

  visibleIdsRef.current = new Set(filteredStores.map((s) => s.id));

  const closePopup = () => {
    setSelectedId(null);
    styleMarkers(markersRef.current, null);
  };
  const isIdle = useCloseOnIdle(closePopup);
  const { canZoomIn, canZoomOut, zoomIn, zoomOut } = useNaverMapZoom(
    mapRef,
    status === "ready",
  );

  selectRef.current = (id: number) => {
    setSelectedId(id);
    styleMarkers(markersRef.current, id);
    const entry = markersRef.current.find((m) => m.id === id);
    const map = mapRef.current;
    if (entry && map && window.naver?.maps) {
      map.setCenter(
        new window.naver.maps.LatLng(entry.store.latitude, entry.store.longitude),
      );
    }
    requestAnimationFrame(() => {
      listRef.current
        ?.querySelector(`[data-store-card="${id}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    });
  };

  useEffect(() => {
    if (status !== "ready") return;
    lastClusterLayoutZoomRef.current = null;
    updateClustersRef.current();
    if (selectedId != null && !visibleIdsRef.current.has(selectedId)) {
      setSelectedId(null);
      styleMarkers(markersRef.current, null);
    }
    // selectedId는 필터로 숨겨진 경우만 정리 — 재클러스터 트리거는 filteredStores
    // eslint-disable-next-line react-hooks/exhaustive-deps -- selectedId 변경만으로 재클러스터하지 않음
  }, [filteredStores, status]);

  // 상점가 필터 변경 시 선택된 구역이 모두 보이도록 초점·줌
  useEffect(() => {
    if (status !== "ready") {
      areaFocusSyncedRef.current = false;
      return;
    }
    // 맵 ready 직후 첫 값은 초기 프레이밍이 담당
    if (!areaFocusSyncedRef.current) {
      areaFocusSyncedRef.current = true;
      return;
    }
    const map = mapRef.current;
    if (!map || !window.naver?.maps) return;
    try {
      focusMapOnAreaSelection(map, areaChips, centerRef.current);
      lastClusterLayoutZoomRef.current = null;
      window.setTimeout(() => updateClustersRef.current(), 450);
    } catch {
      /* ignore */
    }
  }, [areaChips, status]);

  // keep-alive로 다시 보일 때 타일·중심 보정 (상점가 선택 유지)
  useEffect(() => {
    if (!active || status !== "ready") return;
    const map = mapRef.current;
    const center = centerRef.current;
    if (!map || !center || !window.naver?.maps) return;
    const id = window.setTimeout(() => {
      try {
        window.naver!.maps.Event.trigger(map, "resize");
        focusMapOnAreaSelection(map, areaChipsRef.current, center);
        lastClusterLayoutZoomRef.current = null;
        updateClustersRef.current();
      } catch {
        /* ignore */
      }
    }, 80);
    return () => window.clearTimeout(id);
  }, [active, status]);

  useEffect(() => {
    let cancelled = false;
    let clusterRetryCount = 0;

    const run = async () => {
      setStatus("loading");
      setErrorMessage(null);
      try {
        await loadNaverMaps(languageRef.current);
        if (cancelled || !mapContainerRef.current || !window.naver?.maps) return;

        const naver = window.naver;
        // StrictMode 재마운트 시 이전 Map DOM이 남지 않도록 비움
        clusterMarkersRef.current.forEach((marker) => {
          try {
            marker.setMap(null);
          } catch {
            /* ignore */
          }
        });
        clusterMarkersRef.current = [];
        markersRef.current.forEach(({ marker }) => {
          try {
            marker.setMap(null);
          } catch {
            /* ignore */
          }
        });
        markersRef.current = [];
        areaOverlaysRef.current?.clear();
        areaOverlaysRef.current = null;
        myLocationMarkerRef.current = null;
        mapRef.current = null;
        mapContainerRef.current.replaceChildren();

        const center = new naver.maps.LatLng(
          KIOSK_FIXED_LOCATION.latitude,
          KIOSK_FIXED_LOCATION.longitude,
        );
        centerRef.current = center;
        const map = new naver.maps.Map(mapContainerRef.current, {
          center,
          zoom: STORE_MAP_ZOOM,
          maxZoom: 21,
          minZoom: 12,
          tileDuration: MAP_CLUSTER_ZOOM_ANIM_MS,
        });
        mapRef.current = map;
        areaOverlaysRef.current?.clear();
        areaOverlaysRef.current = attachShoppingAreaOverlays(map);

        naver.maps.Event.addListener(map, "click", () => {
          setSelectedId(null);
          styleMarkers(markersRef.current, null);
        });

        const hereMarker = new naver.maps.Marker({
          position: center,
          map,
          zIndex: 100,
          clickable: false,
          icon: {
            content: buildMyLocationPin(
              STORE_UI_COPY.here[languageRef.current],
            ),
            anchor: new naver.maps.Point(0, 0),
          },
        });
        myLocationMarkerRef.current = hereMarker;

        const nearby = await getNearbyStores(
          KIOSK_FIXED_LOCATION.latitude,
          KIOSK_FIXED_LOCATION.longitude,
          NEARBY_RADIUS_M,
        );
        if (cancelled) return;

        const withCoords = nearby.filter(
          (s) => Number.isFinite(s.latitude) && Number.isFinite(s.longitude),
        );
        setStores(withCoords);

        markersRef.current.forEach(({ marker }) => {
          try {
            marker.setMap(null);
          } catch {
            /* ignore */
          }
        });
        clusterMarkersRef.current.forEach((marker) => {
          try {
            marker.setMap(null);
          } catch {
            /* ignore */
          }
        });
        clusterMarkersRef.current = [];

        markersRef.current = withCoords.map((store) => {
          const content = buildStorePin(store, store.name, false, (id) =>
            selectRef.current(id),
          );
          const marker = new naver.maps.Marker({
            position: new naver.maps.LatLng(store.latitude, store.longitude),
            map: null,
            zIndex: 10,
            clickable: true,
            icon: {
              content,
              anchor: new naver.maps.Point(0, 0),
            },
          });
          naver.maps.Event.addListener(marker, "click", () =>
            selectRef.current(store.id),
          );
          return { id: store.id, marker, store };
        });

        const clearClusterMarkers = () => {
          clusterMarkersRef.current.forEach((marker) => {
            try {
              marker.setMap(null);
            } catch {
              /* ignore */
            }
          });
          clusterMarkersRef.current = [];
        };

        const hideAllStoreMarkers = () => {
          markersRef.current.forEach(({ marker }) => {
            try {
              marker.setMap(null);
            } catch {
              /* ignore */
            }
          });
        };

        const buildMarkerLabelRect = (
          marker: naver.maps.Marker,
          proj: naver.maps.Projection,
        ) => {
          const pos = marker.getPosition();
          const pt = proj.fromCoordToOffset(pos);
          const root = getMarkerPinContent(marker);
          const text = getPinLabelText(root);
          const offset = getMarkerSpiderfyOffset(marker);
          return measurePinLabelRect(pt.x, pt.y, text, offset);
        };

        const morphMapView = (
          coord: naver.maps.LatLng,
          zoom: number,
          onComplete?: () => void,
        ) => {
          const prevZoom = map.getZoom();
          if (typeof map.morph === "function") {
            map.morph(coord, zoom);
          } else {
            map.setCenter(coord);
            map.setZoom(zoom, true);
          }

          if (!onComplete) return;

          if (Math.abs(zoom - prevZoom) < 1e-6) {
            onComplete();
            return;
          }

          let finished = false;
          const finish = () => {
            if (finished) return;
            finished = true;
            onComplete();
          };

          const fallbackTimer = window.setTimeout(
            finish,
            MAP_CLUSTER_ZOOM_ANIM_MS + MAP_CLUSTER_ZOOM_FALLBACK_PAD_MS,
          );

          naver.maps.Event.once(map, "zoomend", () => {
            window.clearTimeout(fallbackTimer);
            finish();
          });
        };

        const spreadClusterMarkers = (
          cluster: { id: string; marker: naver.maps.Marker }[],
        ) => {
          const count = cluster.length;
          if (count <= 1) {
            resetMarkerSpiderfy(cluster[0]?.marker);
            cluster[0]?.marker.setMap(map);
            return;
          }

          const applyPositions = (radiusPx: number) => {
            cluster.forEach(({ marker }, index) => {
              resetMarkerSpiderfy(marker);
              marker.setMap(map);
              const root = getMarkerPinContent(marker);
              const wrapper = root?.querySelector(
                "[data-pin-wrapper]",
              ) as HTMLElement | null;
              if (!wrapper) return;
              const angle = (2 * Math.PI * index) / count - Math.PI / 2;
              const offsetX = Math.round(Math.cos(angle) * radiusPx);
              const offsetY = Math.round(Math.sin(angle) * radiusPx);
              wrapper.style.transform = `translate(calc(-50% + ${offsetX}px), ${offsetY}px)`;
              wrapper.dataset.spiderfyX = String(offsetX);
              wrapper.dataset.spiderfyY = String(offsetY);
            });
          };

          const clusterLabelsOverlapAtRadius = (radiusPx: number) => {
            applyPositions(radiusPx);
            const proj = map.getProjection();
            if (!proj) return true;
            const rects = cluster.map(({ marker }) =>
              buildMarkerLabelRect(marker, proj),
            );
            return pinLabelRectsOverlap(rects);
          };

          let radius = MAP_SPIDERFY_RADIUS_PX;
          while (radius <= MAP_SPIDERFY_MAX_RADIUS_PX) {
            if (!clusterLabelsOverlapAtRadius(radius)) return;
            radius += 16;
          }
          applyPositions(MAP_SPIDERFY_MAX_RADIUS_PX);
        };

        const getVisibleEntries = () =>
          markersRef.current.filter(({ id }) => visibleIdsRef.current.has(id));

        const getMemberClusterGroups = (memberIds: string[]) => {
          const proj = map.getProjection();
          if (!proj) return null;
          const idSet = new Set(memberIds);
          const memberPins = getVisibleEntries()
            .filter(({ id }) => idSet.has(String(id)))
            .map(({ id, marker }) => {
              const pos = marker.getPosition();
              return {
                id: String(id),
                marker,
                pos,
                bounds: buildMarkerLabelRect(marker, proj),
              };
            });
          return groupPinsForClustering(memberPins, map.getZoom());
        };

        const isTargetClusterFullySplit = (memberIds: string[]) => {
          const groups = getMemberClusterGroups(memberIds);
          if (!groups?.length) return false;
          if (groups.length === 1 && groups[0].length === memberIds.length) {
            return false;
          }
          const represented = new Set<string>();
          groups.forEach((group) =>
            group.forEach((pin) => represented.add(pin.id)),
          );
          return represented.size === memberIds.length;
        };

        const addClusterBubble = (cluster: ClusterPinItem[]) => {
          cluster.forEach(({ marker }) => marker.setMap(null));
          const avgLat =
            cluster.reduce((s, p) => s + p.pos.lat(), 0) / cluster.length;
          const avgLng =
            cluster.reduce((s, p) => s + p.pos.lng(), 0) / cluster.length;
          const centroid = new naver.maps.LatLng(avgLat, avgLng);
          const { root: clusterRoot, el: clusterEl } = buildClusterPinElement(
            cluster.length,
          );
          const clusterMarker = new naver.maps.Marker({
            position: centroid,
            map,
            zIndex: 20,
            clickable: true,
            icon: {
              content: clusterRoot,
              anchor: new naver.maps.Point(0, 0),
            },
          });
          clusterMarkersRef.current.push(clusterMarker);
          clusterEl.addEventListener("click", (ev) => {
            ev.stopPropagation();
            expandCluster(
              cluster.map((member) => member.id),
              centroid,
            );
          });
        };

        const renderExternalClustersWhileExpanding = (
          externalPins: ClusterPinItem[],
          zoom: number,
        ) => {
          groupPinsForClustering(externalPins, zoom).forEach((cluster) => {
            if (cluster.length === 1) {
              cluster[0].marker.setMap(null);
              return;
            }
            addClusterBubble(cluster);
          });
        };

        const renderMemberClustersWhileExpanding = (
          memberPins: ClusterPinItem[],
          memberIds: string[],
        ) => {
          const memberGroups = groupPinsForClustering(
            memberPins,
            map.getZoom(),
          );
          const stillUnified =
            memberGroups.length === 1 &&
            memberGroups[0].length === memberIds.length;

          memberGroups.forEach((cluster) => {
            if (stillUnified) {
              addClusterBubble(cluster);
              return;
            }
            if (cluster.length === 1) {
              resetMarkerSpiderfy(cluster[0].marker);
              cluster[0].marker.setMap(map);
              return;
            }
            addClusterBubble(cluster);
          });
        };

        const expandCluster = (
          memberIds: string[],
          centroid: naver.maps.LatLng,
        ) => {
          const sessionId = ++clusterExpansionSessionRef.current;
          activeClusterExpansionRef.current = { memberIds, centroid };

          const isActive = () =>
            !cancelled && clusterExpansionSessionRef.current === sessionId;

          const finishExpansion = () => {
            if (!isActive()) return;
            activeClusterExpansionRef.current = null;
            updateClusters();
          };

          const zoomStep = () => {
            if (!isActive()) return;

            if (isTargetClusterFullySplit(memberIds)) {
              finishExpansion();
              return;
            }

            if (isMapAtMaxZoom(map)) {
              finishExpansion();
              return;
            }

            const prevZoom = map.getZoom();
            const nextZoom = Math.min(getMapMaxZoom(map), prevZoom + 1);
            morphMapView(centroid, nextZoom, () => {
              if (!isActive()) return;
              updateClusters();
              if (map.getZoom() <= prevZoom) {
                finishExpansion();
                return;
              }
              zoomStep();
            });
          };

          updateClusters();
          zoomStep();
        };

        const updateClusters = () => {
          if (cancelled) return;

          const allPins = getVisibleEntries();
          if (!allPins.length) {
            clearClusterMarkers();
            hideAllStoreMarkers();
            lastClusterLayoutZoomRef.current = map.getZoom();
            return;
          }

          const commitClusterLayout = () => {
            lastClusterLayoutZoomRef.current = map.getZoom();
            styleMarkers(markersRef.current, selectedIdRef.current);
          };

          if (!mapClusteringEnabledRef.current) {
            clearClusterMarkers();
            allPins.forEach(({ marker }) => {
              resetMarkerSpiderfy(marker);
              marker.setMap(map);
            });
            markersRef.current.forEach(({ id, marker }) => {
              if (!visibleIdsRef.current.has(id)) {
                try {
                  marker.setMap(null);
                } catch {
                  /* ignore */
                }
              }
            });
            commitClusterLayout();
            return;
          }

          clearClusterMarkers();

          const proj = map.getProjection();
          if (!proj) {
            hideAllStoreMarkers();
            clearClusterMarkers();
            if (clusterRetryCount < 12) {
              clusterRetryCount += 1;
              window.setTimeout(() => {
                if (!cancelled) updateClusters();
              }, 80);
            } else {
              allPins.forEach(({ marker }) => {
                resetMarkerSpiderfy(marker);
                marker.setMap(map);
              });
              commitClusterLayout();
            }
            return;
          }

          const currentZoom = map.getZoom();

          const pins = allPins.map(({ id, marker }) => {
            const pos = marker.getPosition();
            let px = 0;
            let py = 0;
            try {
              const pt = proj.fromCoordToOffset(pos);
              px = pt.x;
              py = pt.y;
            } catch {
              /* ignore */
            }
            const bounds = buildMarkerLabelRect(marker, proj);
            return {
              id: String(id),
              marker,
              pos,
              px,
              py,
              bounds,
            };
          });

          const allStackedAtOrigin =
            pins.length > 1 && pins.every((p) => p.px === 0 && p.py === 0);
          const projectionReady = pins.length > 0 && !allStackedAtOrigin;
          if (!projectionReady) {
            hideAllStoreMarkers();
            clearClusterMarkers();
            if (clusterRetryCount < 12) {
              clusterRetryCount += 1;
              window.setTimeout(() => {
                if (!cancelled) updateClusters();
              }, 80);
            } else {
              allPins.forEach(({ marker }) => {
                resetMarkerSpiderfy(marker);
                marker.setMap(map);
              });
              commitClusterLayout();
            }
            return;
          }
          clusterRetryCount = 0;

          // 필터로 숨긴 핀은 항상 제거
          markersRef.current.forEach(({ id, marker }) => {
            if (!visibleIdsRef.current.has(id)) {
              try {
                marker.setMap(null);
              } catch {
                /* ignore */
              }
            }
          });

          const activeExpansion = activeClusterExpansionRef.current;
          if (activeExpansion) {
            hideAllStoreMarkers();
            clearClusterMarkers();

            const expandingIdSet = new Set(activeExpansion.memberIds);
            const externalPins = pins.filter(
              (pin) => !expandingIdSet.has(pin.id),
            );
            const memberPins = pins.filter((pin) =>
              expandingIdSet.has(pin.id),
            );

            renderExternalClustersWhileExpanding(externalPins, currentZoom);
            renderMemberClustersWhileExpanding(
              memberPins,
              activeExpansion.memberIds,
            );
            return;
          }

          markersRef.current.forEach(({ marker }) =>
            resetMarkerSpiderfy(marker),
          );

          if (isMapAtMaxZoom(map)) {
            clearClusterMarkers();
            const maxZoomClusters = groupPinsForClustering(pins, currentZoom);
            maxZoomClusters.forEach((cluster) => {
              if (cluster.length === 1) {
                resetMarkerSpiderfy(cluster[0].marker);
                cluster[0].marker.setMap(map);
              } else {
                spreadClusterMarkers(cluster);
              }
            });
            commitClusterLayout();
            return;
          }

          const clusters = groupPinsForClustering(pins, currentZoom);
          clusters.forEach((cluster) => {
            if (cluster.length === 1) {
              resetMarkerSpiderfy(cluster[0].marker);
              cluster[0].marker.setMap(map);
            } else {
              addClusterBubble(cluster);
            }
          });
          commitClusterLayout();
        };

        updateClustersRef.current = updateClusters;

        const applyClustering = () => {
          clusterRetryCount = 0;
          mapClusteringEnabledRef.current = true;
          updateClusters();
        };

        const scheduleApplyClustering = (fallbackMs = 200) => {
          let applied = false;
          const runApply = () => {
            if (applied || cancelled) return;
            applied = true;
            applyClustering();
          };
          naver.maps.Event.once(map, "idle", runApply);
          window.setTimeout(runApply, fallbackMs);
        };

        const onMapIdle = () => {
          if (activeClusterExpansionRef.current) return;
          if (!mapClusteringEnabledRef.current) return;
          const zoom = map.getZoom();
          if (
            lastClusterLayoutZoomRef.current !== null &&
            Math.abs(zoom - lastClusterLayoutZoomRef.current) < 1e-6
          ) {
            return;
          }
          updateClusters();
        };

        naver.maps.Event.addListener(map, "idle", onMapIdle);

        window.setTimeout(() => {
          try {
            naver.maps.Event.trigger(map, "resize");
            frameCurrentLocationBottomRight(map, center);
            scheduleApplyClustering();
          } catch {
            /* ignore */
          }
        }, 120);

        setStatus("ready");
      } catch (error) {
        if (cancelled) return;
        setStatus("error");
        setErrorMessage(
          error instanceof Error
            ? error.message
            : STORE_UI_COPY.loadError[languageRef.current],
        );
      }
    };

    void run();

    return () => {
      cancelled = true;
      clusterExpansionSessionRef.current += 1;
      activeClusterExpansionRef.current = null;
      mapClusteringEnabledRef.current = false;
      lastClusterLayoutZoomRef.current = null;
      updateClustersRef.current = () => {};
      areaOverlaysRef.current?.clear();
      areaOverlaysRef.current = null;
      clusterMarkersRef.current.forEach((marker) => {
        try {
          marker.setMap(null);
        } catch {
          /* ignore */
        }
      });
      clusterMarkersRef.current = [];
      markersRef.current.forEach(({ marker }) => {
        try {
          marker.setMap(null);
        } catch {
          /* ignore */
        }
      });
      markersRef.current = [];
      myLocationMarkerRef.current = null;
      mapRef.current = null;
      centerRef.current = null;
      mapContainerRef.current?.replaceChildren();
    };
  }, []);

  // 현재 위치 핀 title만 갱신 (지도 재생성 없음)
  useEffect(() => {
    const marker = myLocationMarkerRef.current;
    const content = marker?.getIcon()?.content;
    if (content instanceof HTMLElement) {
      content.title = STORE_UI_COPY.here[language];
    }
  }, [language]);

  // 지도 핀 상호명 실시간 번역 (stan과 동일)
  useEffect(() => {
    if (status !== "ready" || markersRef.current.length === 0) return;

    let cancelled = false;
    const entries = markersRef.current;

    const refreshClusters = () => {
      if (cancelled) return;
      lastClusterLayoutZoomRef.current = null;
      updateClustersRef.current();
    };

    if (language === "ko") {
      entries.forEach(({ marker, store }) => {
        const content = marker.getIcon()?.content;
        if (content instanceof HTMLElement) {
          setPinLabelText(content, store.name);
        }
      });
      refreshClusters();
      return;
    }

    void Promise.all(
      entries.map(async ({ marker, store }) => {
        const translated = await translateKoText(store.name, language);
        if (cancelled) return;
        const content = marker.getIcon()?.content;
        if (content instanceof HTMLElement) {
          setPinLabelText(content, translated);
        }
      }),
    ).then(refreshClusters);

    return () => {
      cancelled = true;
    };
  }, [language, status, stores]);

  return (
    <section className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-slate-200">
      <div className="relative min-h-0 w-full flex-1">
        <div ref={mapContainerRef} className="h-full w-full" />
        {status === "ready" ? (
          <MapZoomControls
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            canZoomIn={canZoomIn}
            canZoomOut={canZoomOut}
          />
        ) : null}
      </div>

      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-100/70 text-[2cqh] font-medium text-slate-700">
          {STORE_UI_COPY.loading[language]}
        </div>
      )}

      {status === "error" && (
        <div className="absolute inset-x-[4cqw] top-[4cqh] rounded-[1cqw] bg-white/95 p-[2cqw] text-[1.8cqh] text-red-700 shadow">
          {errorMessage}
        </div>
      )}

      {selectedStore && !isIdle ? (
        <StorePinPopup store={selectedStore} onClose={closePopup} />
      ) : null}

      <StoreFilterBar
        areaChips={areaChips}
        categoryChips={categoryChips}
        onToggleArea={(id) =>
          setAreaChips((prev) => toggleChipSelection(prev, id, "all"))
        }
        onToggleCategory={(id) =>
          setCategoryChips((prev) => toggleChipSelection(prev, id, "all"))
        }
      />

      <div className="z-10 flex h-[28%] min-h-[16cqh] flex-col border-t border-slate-200 bg-white shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
        <div className="flex shrink-0 items-center justify-between px-[2.2cqw] py-[0.9cqh]">
          <h2 className="text-[2cqh] font-bold text-slate-900">
            {STORE_UI_COPY.nearby[language]}
            <span className="ml-[1cqw] text-[1.6cqh] font-semibold text-slate-500">
              {filteredStores.length}
              {STORE_UI_COPY.countSuffix[language]
                ? STORE_UI_COPY.countSuffix[language]
                : ""}
            </span>
          </h2>
          <span className="text-[1.35cqh] text-slate-500">
            {STORE_UI_COPY.radiusHint[language]}
          </span>
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={listRef}
            className="flex h-full min-h-0 gap-[1.4cqw] overflow-x-auto overflow-y-hidden px-[2.2cqw] pb-[1.2cqh] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {filteredStores.map((store) => (
              <StoreListCard
                key={store.id}
                store={store}
                selected={store.id === selectedId}
                language={language}
                onSelect={() => selectRef.current(store.id)}
              />
            ))}
          </div>
          <ScrollArrowControls
            scrollRef={listRef}
            axis="x"
            step="item"
            stepCount={2}
            deps={[filteredStores.length]}
          />
        </div>
      </div>
    </section>
  );
}

function StoreListCard({
  store,
  selected,
  language,
  onSelect,
}: {
  store: NearbyStore;
  selected: boolean;
  language: LanguageCode;
  onSelect: () => void;
}) {
  const displayName = useTranslatedKoreanText(store.name, language);

  return (
    <button
      type="button"
      data-store-card={store.id}
      onClick={onSelect}
      className={[
        // 뷰포트에 카드 2장이 딱 들어가도록 (갭 1.4cqw 반영)
        "flex h-full w-[calc((100%-1.4cqw)/2)] shrink-0 flex-col overflow-hidden rounded-[1.2cqw] border text-left transition-colors",
        selected
          ? "border-orange-500 bg-orange-50 shadow-md"
          : "border-slate-200 bg-white",
      ].join(" ")}
    >
      <div className="relative h-[58%] w-full shrink-0 overflow-hidden bg-slate-100">
        {store.image_url ? (
          <img
            src={store.image_url}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[1.5cqh] text-slate-400">
            No Image
          </div>
        )}
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-[0.3cqh] px-[1.4cqw] py-[0.8cqh]">
        <FitMarqueeText text={displayName} />
        <p className="truncate text-[1.35cqh] text-slate-500">
          {store.distance}
          {store.category
            ? ` · ${localizedStoreCategory(store.category, language)}`
            : ""}
        </p>
      </div>
    </button>
  );
}
