import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { distanceMeters } from "../data/facilities";
import { KIOSK_FIXED_LOCATION } from "../data/kioskLocation";
import { useNaverMapZoom } from "../hooks/useNaverMapZoom";
import {
  TRAVELER_CENTER_LOCATION,
  TRAVELER_CENTER_WALK_DISTANCE_M,
  TRAVELER_CENTER_WALK_MINUTES,
  TRAVELER_CENTER_WALK_PATH,
  type LatLngTuple,
} from "../data/travelerCenterWalk";
import type { LocalizedText } from "../lib/i18n";
import {
  buildKioskLocationPin,
  KIOSK_FACING_CAPTION,
  setKioskLocationPinLabel,
} from "../lib/kioskLocationPin";
import { loadNaverMaps } from "../lib/naverMaps";
import {
  lockNaverMapChrome,
  naverKioskLogoOptions,
} from "../lib/naverMapChrome";
import MapZoomControls from "./MapZoomControls";

const TRAVELER_CENTER_DESTINATION_LABEL = {
  ko: "제주여행자센터",
  en: "Traveler Center",
  ja: "トラベラーセンター",
  zh: "旅行者中心",
} as const satisfies LocalizedText;

export type WalkMapRoute = {
  destination: { latitude: number; longitude: number };
  destinationLabel: LocalizedText;
  path: readonly LatLngTuple[];
  distanceM: number;
  minutes: number;
  footprintIntervalM?: number;
  footprintEdgeSkipM?: number;
};

const DEFAULT_WALK_ROUTE: WalkMapRoute = {
  destination: TRAVELER_CENTER_LOCATION,
  destinationLabel: TRAVELER_CENTER_DESTINATION_LABEL,
  path: TRAVELER_CENTER_WALK_PATH,
  distanceM: TRAVELER_CENTER_WALK_DISTANCE_M,
  minutes: TRAVELER_CENTER_WALK_MINUTES,
};

function walkCopy(minutes: number, distanceM: number): LocalizedText {
  return {
    ko: `도보 약 ${minutes}분 · ${distanceM}m`,
    en: `About ${minutes} min walk · ${distanceM}m`,
    ja: `徒歩約${minutes}分 · ${distanceM}m`,
    zh: `步行约${minutes}分钟 · ${distanceM}m`,
  };
}

const COPY = {
  here: { ko: "현재 위치", en: "You are here", ja: "現在地", zh: "当前位置" },
  facing: {
    ko: "보는 방향 · 남쪽",
    en: "Facing south",
    ja: "向いている方向 · 南",
    zh: "朝向 · 南方",
  },
  north: { ko: "북", en: "N", ja: "北", zh: "北" },
  south: { ko: "남", en: "S", ja: "南", zh: "南" },
  east: { ko: "동", en: "E", ja: "東", zh: "东" },
  west: { ko: "서", en: "W", ja: "西", zh: "西" },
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
} as const satisfies Record<string, LocalizedText>;

const FOOTPRINT_INTERVAL_M = 32;
const FOOTPRINT_EDGE_SKIP_M = 18;
const PATH_COLOR = "#2563eb";

type WalkMarker = naver.maps.Marker;

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

function bearingDegrees(from: LatLngTuple, to: LatLngTuple): number {
  const [lat1, lng1] = from;
  const [lat2, lng2] = to;
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lng2 - lng1);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function interpolate(
  from: LatLngTuple,
  to: LatLngTuple,
  t: number,
): LatLngTuple {
  return [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
  ];
}

function sampleFootprints(
  path: readonly LatLngTuple[],
  intervalM = FOOTPRINT_INTERVAL_M,
  edgeSkipM = FOOTPRINT_EDGE_SKIP_M,
) {
  const samples: { position: LatLngTuple; heading: number }[] = [];
  if (path.length < 2) return samples;

  const total = pathLengthMeters(path);
  const skip = Math.min(edgeSkipM, Math.max(4, total / 5));
  const interval = Math.max(6, intervalM);
  let traveled = 0;
  let nextAt = skip;
  const stopAt = Math.max(skip, total - skip);

  for (let i = 0; i < path.length - 1; i += 1) {
    const from = path[i];
    const to = path[i + 1];
    const segment = distanceMeters(from[0], from[1], to[0], to[1]);
    if (segment <= 0) continue;
    const heading = bearingDegrees(from, to);

    while (nextAt <= traveled + segment && nextAt <= stopAt) {
      const t = (nextAt - traveled) / segment;
      samples.push({ position: interpolate(from, to, t), heading });
      nextAt += interval;
    }
    traveled += segment;
  }

  return samples;
}

function pathLengthMeters(path: readonly LatLngTuple[]) {
  let total = 0;
  for (let i = 0; i < path.length - 1; i += 1) {
    total += distanceMeters(
      path[i][0],
      path[i][1],
      path[i + 1][0],
      path[i + 1][1],
    );
  }
  return total;
}

function buildPin(label: string, color: string) {
  const root = document.createElement("div");
  root.style.cssText = "position:absolute;width:0;height:0;pointer-events:none;";
  root.title = label;

  const wrapper = document.createElement("div");
  wrapper.style.cssText =
    "position:absolute;bottom:0;left:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;";

  const balloon = document.createElement("div");
  balloon.dataset.pinLabel = "1";
  balloon.style.cssText = `display:flex;align-items:center;background:${color};border-radius:8px;padding:3px 7px;box-shadow:0 2px 6px rgba(0,0,0,.28);white-space:nowrap;font-size:11px;font-weight:700;color:#fff;line-height:1.2;`;
  balloon.textContent = label;

  const tail = document.createElement("div");
  tail.style.cssText = `width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid ${color};`;

  wrapper.appendChild(balloon);
  wrapper.appendChild(tail);
  root.appendChild(wrapper);
  return root;
}

function setPinLabel(
  marker: WalkMarker,
  label: string,
  facingCaption?: string,
) {
  const content = marker.getIcon()?.content;
  if (!(content instanceof HTMLElement)) return;
  setKioskLocationPinLabel(content, label, facingCaption);
}

function buildFootprint(heading: number) {
  const root = document.createElement("div");
  root.style.cssText =
    "position:absolute;width:0;height:0;pointer-events:none;";

  const icon = document.createElement("div");
  icon.style.cssText = `position:absolute;left:0;top:0;width:18px;height:24px;transform:translate(-50%,-50%) rotate(${heading}deg);filter:drop-shadow(0 1px 1px rgba(15,23,42,.4));`;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 32");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "24");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `
    <g fill="#fff" stroke="${PATH_COLOR}" stroke-width="1.35" stroke-linejoin="round">
      <g transform="translate(4.2 17.4) rotate(-16)">
        <ellipse cx="0" cy="2.6" rx="3.15" ry="5.1"/>
        <ellipse cx="0" cy="-3.5" rx="2.55" ry="2.15"/>
      </g>
      <g transform="translate(14.2 12.2) rotate(16)">
        <ellipse cx="0" cy="2.6" rx="3.15" ry="5.1"/>
        <ellipse cx="0" cy="-3.5" rx="2.55" ry="2.15"/>
      </g>
    </g>
  `;
  icon.appendChild(svg);
  root.appendChild(icon);
  return root;
}

function toLatLng(naverMaps: typeof naver.maps, point: LatLngTuple) {
  return new naverMaps.LatLng(point[0], point[1]);
}

export default function TravelerCenterWalkMap({
  route = DEFAULT_WALK_ROUTE,
  closerFit = false,
}: {
  route?: WalkMapRoute;
  closerFit?: boolean;
}) {
  const { language } = useLanguage();
  const languageRef = useRef(language);
  const routeRef = useRef(route);
  routeRef.current = route;
  const closerFitRef = useRef(closerFit);
  closerFitRef.current = closerFit;
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<naver.maps.Map | null>(null);
  const boundsRef = useRef<naver.maps.LatLngBounds | null>(null);
  const fitRouteRef = useRef<((map: naver.maps.Map) => void) | null>(null);
  const overlaysRef = useRef<{
    here: WalkMarker | null;
    center: WalkMarker | null;
    extras: Array<WalkMarker | naver.maps.Polyline>;
  }>({ here: null, center: null, extras: [] });
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const { canZoomIn, canZoomOut, zoomIn, zoomOut } = useNaverMapZoom(
    mapRef,
    status === "ready",
  );

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    let cancelled = false;
    let revealed = false;
    let unlockChrome: (() => void) | null = null;
    const revealMap = () => {
      if (cancelled || revealed) return;
      revealed = true;
      setStatus("ready");
    };

    const clearOverlays = () => {
      const overlays = overlaysRef.current;
      overlays.here?.setMap(null);
      overlays.center?.setMap(null);
      overlays.extras.forEach((item) => {
        try {
          item.setMap(null);
        } catch {
          /* ignore */
        }
      });
      overlaysRef.current = { here: null, center: null, extras: [] };
    };

    let fitSeq = 0;
    const FIT_MARGIN = closerFitRef.current
      ? {
          top: 22,
          right: 36,
          bottom: 36,
          left: 28,
          maxZoom: 19,
        }
      : {
          top: 40,
          right: 56,
          bottom: 64,
          left: 54,
          maxZoom: 19,
        };
    const fitRoute = (
      map: naver.maps.Map,
      onFitSettled?: () => void,
    ) => {
      const bounds = boundsRef.current;
      const container = mapContainerRef.current;
      const naverMaps = window.naver?.maps;
      if (!bounds || !container || !naverMaps) return;
      const seq = ++fitSeq;

      const labelBoxes = () =>
        Array.from(
          container.querySelectorAll("[data-pin-label], [data-facing-caption]"),
        )
          .filter(
            (node): node is HTMLElement =>
              node instanceof HTMLElement &&
              node.getBoundingClientRect().width > 4,
          )
          .map((node) => node.getBoundingClientRect());

      const cluster = () => {
        const boxes = labelBoxes();
        if (boxes.length === 0) return null;
        return {
          mapBox: container.getBoundingClientRect(),
          top: Math.min(...boxes.map((box) => box.top)),
          bottom: Math.max(...boxes.map((box) => box.bottom)),
          left: Math.min(...boxes.map((box) => box.left)),
          right: Math.max(...boxes.map((box) => box.right)),
        };
      };

      const labelPad = closerFitRef.current ? 8 : 4;
      const rightSafe = closerFitRef.current ? 12 : 50;

      const labelsClipped = () => {
        const view = cluster();
        if (!view) return true;
        return (
          view.top < view.mapBox.top + labelPad ||
          view.bottom > view.mapBox.bottom - labelPad ||
          view.left < view.mapBox.left + labelPad ||
          view.right > view.mapBox.right - rightSafe
        );
      };

      const nudgeLabelsInside = () => {
        const view = cluster();
        if (!view) return false;
        const pad = labelPad;
        if (
          view.right - view.left > view.mapBox.width - pad - rightSafe ||
          view.bottom - view.top > view.mapBox.height - pad * 2
        ) {
          return false;
        }

        let shiftX = 0;
        let shiftY = 0;
        if (view.left < view.mapBox.left + pad) {
          shiftX = view.mapBox.left + pad - view.left;
        } else if (view.right > view.mapBox.right - rightSafe) {
          shiftX = view.mapBox.right - rightSafe - view.right;
        }
        if (view.top < view.mapBox.top + pad) {
          shiftY = view.mapBox.top + pad - view.top;
        } else if (view.bottom > view.mapBox.bottom - pad) {
          shiftY = view.mapBox.bottom - pad - view.bottom;
        }
        if (shiftX || shiftY) {
          // panBy는 시선을 옮기므로, 핀을 화면 안쪽으로 보내려면 반대 방향으로 민다.
          map.panBy(new naverMaps.Point(-shiftX, -shiftY));
        }
        return true;
      };

      const applyBaseFit = () => {
        naverMaps.Event.trigger(map, "resize");
        map.fitBounds(bounds, FIT_MARGIN);
      };

      const finishFit = () => {
        if (seq !== fitSeq || cancelled) return;
        onFitSettled?.();
        if (!revealed) revealMap();
      };

      const settle = (allowCloser: boolean, attempt: number) => {
        if (seq !== fitSeq || cancelled) return;
        const kept = nudgeLabelsInside();
        if (!kept || labelsClipped()) {
          if (attempt >= 3) {
            applyBaseFit();
            finishFit();
            return;
          }
          const zoom = map.getZoom();
          if (zoom > map.getMinZoom()) {
            map.setZoom(zoom - 1, false);
            window.setTimeout(() => settle(false, attempt + 1), 70);
            return;
          }
          applyBaseFit();
          finishFit();
          return;
        }

        if (!allowCloser || map.getZoom() >= 19) {
          finishFit();
          return;
        }
        const view = cluster();
        if (!view) {
          finishFit();
          return;
        }
        const spareY = view.mapBox.height - (view.bottom - view.top);
        const spareX =
          view.mapBox.width - labelPad - rightSafe - (view.right - view.left);
        // 라벨 묶음 주변에 빈 공간이 충분할 때만 한 단계 더 당긴다.
        if (spareY < 42 || spareX < 48) {
          finishFit();
          return;
        }
        const fitted = map.getZoom();
        map.setZoom(fitted + 1, false);
        if (closerFitRef.current) {
          const sw = bounds.getSW();
          const ne = bounds.getNE();
          map.setCenter(
            new naverMaps.LatLng(
              (sw.lat() + ne.lat()) / 2,
              (sw.lng() + ne.lng()) / 2,
            ),
          );
        }
        window.setTimeout(() => {
          if (seq !== fitSeq || cancelled) return;
          const closerKept = nudgeLabelsInside();
          if (!closerKept || labelsClipped()) {
            map.setZoom(fitted, false);
            applyBaseFit();
            window.setTimeout(() => settle(false, 0), 70);
            return;
          }
          // 지도보기 창은 라벨이 들어올 때까지 한 단계씩 더 당긴다.
          settle(closerFitRef.current, 0);
        }, 70);
      };

      try {
        applyBaseFit();
        window.setTimeout(() => settle(true, 0), 90);
      } catch {
        finishFit();
      }
    };
    fitRouteRef.current = fitRoute;

    const run = async () => {
      setStatus("loading");
      try {
        await loadNaverMaps(languageRef.current);
        if (cancelled || !mapContainerRef.current || !window.naver?.maps) {
          return;
        }

        const naverMaps = window.naver.maps;
        clearOverlays();
        mapRef.current = null;
        mapContainerRef.current.replaceChildren();

        const walkRoute = routeRef.current;
        const path = walkRoute.path.map((point) =>
          toLatLng(naverMaps, point),
        );
        const bounds = new naverMaps.LatLngBounds();
        path.forEach((point) => bounds.extend(point));
        boundsRef.current = bounds;

        const start = toLatLng(naverMaps, [
          KIOSK_FIXED_LOCATION.latitude,
          KIOSK_FIXED_LOCATION.longitude,
        ]);
        const map = new naverMaps.Map(mapContainerRef.current, {
          center: start,
          zoom: 17,
          minZoom: 15,
          maxZoom: 19,
          draggable: true,
          pinchZoom: true,
          scrollWheel: true,
          keyboardShortcuts: false,
          disableDoubleClickZoom: false,
          disableDoubleTapZoom: false,
          disableTwoFingerTapZoom: false,
          zoomControl: false,
          mapDataControl: false,
          scaleControl: false,
          ...naverKioskLogoOptions(),
        });
        mapRef.current = map;
        unlockChrome = lockNaverMapChrome(mapContainerRef.current);

        const halo = new naverMaps.Polyline({
          map,
          path,
          strokeColor: "#ffffff",
          strokeWeight: 8,
          strokeOpacity: 0.95,
          strokeLineCap: "round",
          strokeLineJoin: "round",
        });
        const line = new naverMaps.Polyline({
          map,
          path,
          strokeColor: PATH_COLOR,
          strokeWeight: 4,
          strokeOpacity: 0.95,
          strokeLineCap: "round",
          strokeLineJoin: "round",
        });

        const footprints = sampleFootprints(
          walkRoute.path,
          walkRoute.footprintIntervalM,
          walkRoute.footprintEdgeSkipM,
        ).map(
          ({ position, heading }) =>
            new naverMaps.Marker({
              position: toLatLng(naverMaps, position),
              map,
              clickable: false,
              zIndex: 20,
              icon: {
                content: buildFootprint(heading),
                anchor: new naverMaps.Point(0, 0),
              },
            }),
        );

        const here = new naverMaps.Marker({
          position: start,
          map,
          clickable: false,
          zIndex: 40,
          icon: {
            content: buildKioskLocationPin(COPY.here[languageRef.current], {
              label: COPY.here[languageRef.current],
              labelPlacement: "above",
              facingCaption: KIOSK_FACING_CAPTION[languageRef.current],
            }),
            anchor: new naverMaps.Point(0, 0),
          },
        });
        const center = new naverMaps.Marker({
          position: toLatLng(naverMaps, [
            walkRoute.destination.latitude,
            walkRoute.destination.longitude,
          ]),
          map,
          clickable: false,
          zIndex: 40,
          icon: {
            content: buildPin(
              walkRoute.destinationLabel[languageRef.current],
              PATH_COLOR,
            ),
            anchor: new naverMaps.Point(0, 0),
          },
        });

        overlaysRef.current = {
          here,
          center,
          extras: [halo, line, ...footprints],
        };

        const startFit = (attempt: number) => {
          if (cancelled || !mapRef.current || !mapContainerRef.current) return;
          const { clientWidth, clientHeight } = mapContainerRef.current;
          if ((clientWidth < 8 || clientHeight < 8) && attempt < 12) {
            window.setTimeout(() => startFit(attempt + 1), 40);
            return;
          }
          fitRoute(mapRef.current, revealMap);
        };
        startFit(0);
        window.setTimeout(revealMap, 900);
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    void run();

    const container = mapContainerRef.current;
    const observer =
      container &&
      new ResizeObserver(() => {
        const map = mapRef.current;
        if (!map || !mapContainerRef.current) return;
        // 첫 맞춤이 끝나기 전에는 크기 변화에 맞춰 다시 맞추고, 이후에는 사용자 줌을 유지한다.
        if (!revealed) {
          fitRoute(map);
          return;
        }
        window.naver?.maps.Event.trigger(map, "resize");
      });
    if (container && observer) observer.observe(container);

    return () => {
      cancelled = true;
      observer?.disconnect();
      unlockChrome?.();
      unlockChrome = null;
      clearOverlays();
      mapRef.current = null;
      boundsRef.current = null;
      fitRouteRef.current = null;
      container?.replaceChildren();
    };
  }, [route, closerFit]);

  useEffect(() => {
    const overlays = overlaysRef.current;
    if (overlays.here) {
      setPinLabel(
        overlays.here,
        COPY.here[language],
        KIOSK_FACING_CAPTION[language],
      );
    }
    if (overlays.center) {
      setPinLabel(overlays.center, route.destinationLabel[language]);
    }
    const map = mapRef.current;
    if (map) fitRouteRef.current?.(map);
  }, [language, route]);

  return (
    <div className="faq-walk-map relative h-full min-h-0 w-full overflow-hidden rounded-[0.7cqw] bg-slate-200 ring-1 ring-slate-200/80">
      <div
        ref={mapContainerRef}
        className={`h-full w-full ${status === "ready" ? "" : "invisible"}`}
      />
      {status === "ready" ? (
        <>
          <div className="pointer-events-none absolute bottom-[0.4cqh] left-[0.5cqw] z-10 rounded-[0.45cqw] bg-white/95 px-[0.55cqw] py-[0.28cqh] text-[1.15cqh] font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200/80">
            {walkCopy(route.minutes, route.distanceM)[language]}
          </div>
          <div className="pointer-events-none absolute right-[0.4cqw] top-[0.4cqh] z-10 flex flex-col items-center rounded-[0.55cqw] bg-white/95 px-[0.38cqw] py-[0.28cqh] shadow-sm ring-1 ring-slate-200/80">
            <svg
              viewBox="0 0 72 72"
              className="h-[4.4cqh] w-[4.4cqh]"
              aria-hidden="true"
            >
              <circle cx="36" cy="36" r="33" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
              <circle cx="36" cy="36" r="24" fill="#fff" stroke="#e2e8f0" strokeWidth="1" />
              <polygon points="36,6.5 38.6,12.2 33.4,12.2" fill="#0f172a" />
              <text x="36" y="22.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#0f172a">
                {COPY.north[language]}
              </text>
              <text x="36" y="63.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#047857">
                {COPY.south[language]}
              </text>
              <text x="11.5" y="38.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#64748b">
                {COPY.west[language]}
              </text>
              <text x="60.5" y="38.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#64748b">
                {COPY.east[language]}
              </text>
              <g transform={`rotate(${KIOSK_FIXED_LOCATION.facingHeading} 36 36)`}>
                <polygon points="36,18 39.2,36 36,33.6 32.8,36" fill="#059669" />
                <polygon points="36,54 39.2,36 36,38.4 32.8,36" fill="#94a3b8" />
              </g>
              <circle cx="36" cy="36" r="2.4" fill="#0f172a" />
            </svg>
            <p className="mt-[0.12cqh] text-[0.95cqh] font-semibold leading-none text-emerald-700">
              {COPY.facing[language]}
            </p>
          </div>
          <MapZoomControls
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            canZoomIn={canZoomIn}
            canZoomOut={canZoomOut}
          />
        </>
      ) : (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100 px-[1cqw] text-center text-[1.35cqh] font-semibold text-slate-500">
          {status === "error"
            ? COPY.loadError[language]
            : COPY.loading[language]}
        </div>
      )}
    </div>
  );
}
