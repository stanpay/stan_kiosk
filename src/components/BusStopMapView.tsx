import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { BUS_MAP_STOPS, type BusMapStop } from "../data/transportBus";
import { TAXI_MAP_STOPS, type TaxiMapStop } from "../data/transportTaxi";
import { useNaverMapZoom } from "../hooks/useNaverMapZoom";
import type { LanguageCode } from "../lib/languages";
import { loadNaverMaps } from "../lib/naverMaps";
import {
  attachShoppingAreaOverlays,
  type ShoppingAreaOverlayHandle,
} from "../lib/shoppingAreaOverlays";
import { KIOSK_FIXED_LOCATION } from "../services/stores";
import MapZoomControls from "./MapZoomControls";

/** 정류장 지도 기본 배율 — 네이버 Maps zoom 17 ≈ 50m */
const BUS_STOP_MAP_ZOOM = 17;

const COPY = {
  here: {
    ko: "현재 위치",
    en: "You are here",
    ja: "現在地",
    zh: "当前位置",
  },
  taxiNear: {
    ko: "동문시장 · 택시정류장",
    en: "Dongmun Market · Taxi stop",
    ja: "東門市場 · タクシー停留所",
    zh: "东门市场 · 出租车车站",
  },
  loading: {
    ko: "지도를 불러오는 중…",
    en: "Loading map…",
    ja: "地図を読み込み中…",
    zh: "地图加载中…",
  },
  error: {
    ko: "지도를 표시할 수 없습니다.",
    en: "Unable to display the map.",
    ja: "地図を表示できません。",
    zh: "无法显示地图。",
  },
} as const satisfies Record<string, Record<LanguageCode, string>>;

function buildHerePin(label: string) {
  const root = document.createElement("div");
  root.style.cssText = "position:absolute;width:0;height:0;pointer-events:none;";
  const pulse = document.createElement("div");
  pulse.style.cssText =
    "position:absolute;width:28px;height:28px;transform:translate(-50%,-50%);border-radius:9999px;background:rgba(34,197,94,.25);";
  const dot = document.createElement("div");
  dot.style.cssText =
    "position:absolute;width:14px;height:14px;transform:translate(-50%,-50%);border-radius:9999px;background:#22c55e;border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);";
  const tag = document.createElement("div");
  tag.dataset.hereLabel = "1";
  // 동문시장[북]과 겹치지 않도록 라벨을 점 아래로
  tag.style.cssText =
    "position:absolute;transform:translate(-50%,60%);background:#166534;color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:6px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.25);";
  tag.textContent = label;
  root.appendChild(pulse);
  root.appendChild(dot);
  root.appendChild(tag);
  return root;
}

/** 택시승차대 — 가로 핀(좌/우)으로 버스 세로 핀과 겹침 방지 */
function buildTaxiPin(stop: TaxiMapStop, label: string, selected: boolean) {
  const color = stop.pinColor;
  const selectedColor = "#0f172a";
  const activeColor = selected ? selectedColor : color;
  const toLeft = stop.labelSide === "left";

  const root = document.createElement("div");
  root.style.cssText = "position:absolute;width:0;height:0;user-select:none;";

  const wrapper = document.createElement("div");
  wrapper.dataset.pinFlip = toLeft ? "left" : "right";
  wrapper.style.cssText = toLeft
    ? "position:absolute;top:0;right:0;transform:translateY(-50%);display:flex;flex-direction:row;align-items:center;cursor:pointer;"
    : "position:absolute;top:0;left:0;transform:translateY(-50%);display:flex;flex-direction:row;align-items:center;cursor:pointer;";

  const balloon = document.createElement("div");
  balloon.dataset.pinBalloon = "1";
  balloon.dataset.pinColor = color;
  balloon.style.cssText = selected
    ? `display:flex;align-items:center;gap:4px;background:${selectedColor};border-radius:8px;padding:5px 9px;box-shadow:0 2px 8px rgba(15,23,42,.4);white-space:nowrap;transform:scale(1.08);`
    : `display:flex;align-items:center;gap:4px;background:${color};border-radius:8px;padding:5px 9px;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap;`;

  const mark = document.createElement("span");
  mark.style.cssText =
    "display:inline-flex;width:14px;height:14px;align-items:center;justify-content:center;border-radius:9999px;background:rgba(255,255,255,.25);font-size:9px;font-weight:800;color:#fff;";
  mark.textContent = "T";

  const text = document.createElement("span");
  text.dataset.pinLabel = "1";
  text.style.cssText =
    "font-size:12px;font-weight:700;color:#fff;line-height:1.2;";
  text.textContent = label;

  balloon.appendChild(mark);
  balloon.appendChild(text);

  const tail = document.createElement("div");
  tail.dataset.pinTail = "1";
  // 왼쪽 라벨: 꼬리가 오른쪽(→점) / 오른쪽 라벨: 꼬리가 왼쪽
  tail.style.cssText = toLeft
    ? `width:0;height:0;border-top:6px solid transparent;border-bottom:6px solid transparent;border-left:8px solid ${activeColor};`
    : `width:0;height:0;border-top:6px solid transparent;border-bottom:6px solid transparent;border-right:8px solid ${activeColor};`;

  if (toLeft) {
    wrapper.appendChild(balloon);
    wrapper.appendChild(tail);
  } else {
    wrapper.appendChild(tail);
    wrapper.appendChild(balloon);
  }
  root.appendChild(wrapper);
  return root;
}

function buildStopPin(stop: BusMapStop, label: string, selected: boolean) {
  const color = stop.pinColor;
  const selectedColor = "#0f172a";
  const root = document.createElement("div");
  root.style.cssText = "position:absolute;width:0;height:0;user-select:none;";

  // 동문시장[남]만 아래로, 동문시장[북]·탐라광장은 위로
  const flipDown =
    stop.groupId === "dongmun" && stop.sideName.ko.includes("남");
  const activeColor = selected ? selectedColor : color;

  const wrapper = document.createElement("div");
  wrapper.dataset.pinFlip = flipDown ? "down" : "up";
  wrapper.style.cssText = flipDown
    ? "position:absolute;top:0;left:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;cursor:pointer;"
    : "position:absolute;bottom:0;left:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;cursor:pointer;";

  const balloon = document.createElement("div");
  balloon.dataset.pinBalloon = "1";
  balloon.dataset.pinColor = color;
  balloon.style.cssText = selected
    ? `display:flex;align-items:center;gap:4px;background:${selectedColor};border-radius:8px;padding:5px 9px;box-shadow:0 2px 8px rgba(15,23,42,.4);white-space:nowrap;transform:scale(1.08);`
    : `display:flex;align-items:center;gap:4px;background:${color};border-radius:8px;padding:5px 9px;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap;`;

  const mark = document.createElement("span");
  mark.style.cssText =
    "display:inline-flex;width:14px;height:14px;align-items:center;justify-content:center;border-radius:9999px;background:rgba(255,255,255,.25);font-size:9px;font-weight:800;color:#fff;";
  mark.textContent = "B";

  const text = document.createElement("span");
  text.dataset.pinLabel = "1";
  text.style.cssText =
    "font-size:12px;font-weight:700;color:#fff;line-height:1.2;";
  text.textContent = label;

  balloon.appendChild(mark);
  balloon.appendChild(text);

  const tail = document.createElement("div");
  tail.dataset.pinTail = "1";
  // 위로 펼친 핀: 꼬리가 아래(border-top) / 아래로 펼친 핀: 꼬리가 위(border-bottom)
  tail.style.cssText = flipDown
    ? `width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:8px solid ${activeColor};`
    : `width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${activeColor};`;

  if (flipDown) {
    wrapper.appendChild(tail);
    wrapper.appendChild(balloon);
  } else {
    wrapper.appendChild(balloon);
    wrapper.appendChild(tail);
  }
  root.appendChild(wrapper);
  return root;
}

type MapMarkerEntry =
  | { kind: "bus"; id: string; marker: naver.maps.Marker; stop: BusMapStop }
  | { kind: "taxi"; id: string; marker: naver.maps.Marker; stop: TaxiMapStop };

function styleStopMarkers(
  entries: MapMarkerEntry[],
  selectedId: string | null,
) {
  for (const entry of entries) {
    const selected = entry.id === selectedId;
    entry.marker.setZIndex(selected ? 50 : entry.kind === "taxi" ? 20 : 10);
    const content = entry.marker.getIcon()?.content;
    if (!(content instanceof HTMLElement)) continue;
    const balloon = content.querySelector(
      "[data-pin-balloon]",
    ) as HTMLElement | null;
    const tail = content.querySelector("[data-pin-tail]") as HTMLElement | null;
    const color = selected ? "#0f172a" : entry.stop.pinColor;
    const flip =
      (content.querySelector("[data-pin-flip]") as HTMLElement | null)?.dataset
        .pinFlip ?? "up";
    if (balloon) {
      balloon.style.background = color;
      balloon.style.transform = selected ? "scale(1.08)" : "scale(1)";
    }
    if (tail) {
      if (flip === "down") {
        tail.style.borderBottomColor = color;
        tail.style.borderTopColor = "transparent";
      } else if (flip === "left") {
        tail.style.borderLeftColor = color;
        tail.style.borderRightColor = "transparent";
      } else if (flip === "right") {
        tail.style.borderRightColor = color;
        tail.style.borderLeftColor = "transparent";
      } else {
        tail.style.borderTopColor = color;
        tail.style.borderBottomColor = "transparent";
      }
    }
  }
}

export default function BusStopMapView({ active = true }: { active?: boolean }) {
  const { language } = useLanguage();
  const languageRef = useRef(language);
  languageRef.current = language;
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<naver.maps.Map | null>(null);
  const areaOverlaysRef = useRef<ShoppingAreaOverlayHandle | null>(null);
  const markersRef = useRef<MapMarkerEntry[]>([]);
  const myLocationMarkerRef = useRef<naver.maps.Marker | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  selectedIdRef.current = selectedId;

  const { canZoomIn, canZoomOut, zoomIn, zoomOut } = useNaverMapZoom(
    mapRef,
    status === "ready",
  );

  useEffect(() => {
    styleStopMarkers(markersRef.current, selectedId);
  }, [selectedId]);

  useEffect(() => {
    if (!active || status !== "ready") return;
    const map = mapRef.current;
    if (!map || !window.naver?.maps) return;
    const id = window.setTimeout(() => {
      try {
        window.naver!.maps.Event.trigger(map, "resize");
      } catch {
        /* ignore */
      }
    }, 80);
    return () => window.clearTimeout(id);
  }, [active, status]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setStatus("loading");
      setErrorMessage(null);
      try {
        await loadNaverMaps(languageRef.current);
        if (cancelled || !mapContainerRef.current || !window.naver?.maps) return;

        const naver = window.naver;
        const here = new naver.maps.LatLng(
          KIOSK_FIXED_LOCATION.latitude,
          KIOSK_FIXED_LOCATION.longitude,
        );

        markersRef.current.forEach(({ marker }) => {
          try {
            marker.setMap(null);
          } catch {
            /* ignore */
          }
        });
        markersRef.current = [];
        mapRef.current = null;
        mapContainerRef.current.replaceChildren();

        const bounds = new naver.maps.LatLngBounds(here, here);
        for (const stop of BUS_MAP_STOPS) {
          bounds.extend(
            new naver.maps.LatLng(stop.latitude, stop.longitude),
          );
        }
        for (const stop of TAXI_MAP_STOPS) {
          bounds.extend(
            new naver.maps.LatLng(stop.latitude, stop.longitude),
          );
        }
        const sw = bounds.getSW();
        const ne = bounds.getNE();
        const center = new naver.maps.LatLng(
          (sw.lat() + ne.lat()) / 2,
          (sw.lng() + ne.lng()) / 2,
        );

        const map = new naver.maps.Map(mapContainerRef.current, {
          center,
          zoom: BUS_STOP_MAP_ZOOM,
          maxZoom: 21,
          minZoom: 13,
        });
        mapRef.current = map;
        areaOverlaysRef.current?.clear();
        areaOverlaysRef.current = attachShoppingAreaOverlays(map);

        naver.maps.Event.addListener(map, "click", () => {
          setSelectedId(null);
          styleStopMarkers(markersRef.current, null);
        });

        const hereMarker = new naver.maps.Marker({
          position: here,
          map,
          zIndex: 100,
          clickable: false,
          icon: {
            content: buildHerePin(COPY.here[languageRef.current]),
            anchor: new naver.maps.Point(0, 0),
          },
        });
        myLocationMarkerRef.current = hereMarker;

        const busEntries: MapMarkerEntry[] = BUS_MAP_STOPS.map((stop) => {
          const content = buildStopPin(
            stop,
            stop.mapLabel[languageRef.current],
            false,
          );
          content.addEventListener("click", (ev) => {
            ev.stopPropagation();
            setSelectedId(stop.id);
          });
          const marker = new naver.maps.Marker({
            position: new naver.maps.LatLng(stop.latitude, stop.longitude),
            map,
            zIndex: 10,
            clickable: true,
            icon: {
              content,
              anchor: new naver.maps.Point(0, 0),
            },
          });
          naver.maps.Event.addListener(marker, "click", () =>
            setSelectedId(stop.id),
          );
          return { kind: "bus", id: stop.id, marker, stop };
        });

        const taxiEntries: MapMarkerEntry[] = TAXI_MAP_STOPS.map((stop) => {
          const content = buildTaxiPin(
            stop,
            stop.mapLabel[languageRef.current],
            false,
          );
          content.addEventListener("click", (ev) => {
            ev.stopPropagation();
            setSelectedId(stop.id);
          });
          const marker = new naver.maps.Marker({
            position: new naver.maps.LatLng(stop.latitude, stop.longitude),
            map,
            zIndex: 20,
            clickable: true,
            icon: {
              content,
              anchor: new naver.maps.Point(0, 0),
            },
          });
          naver.maps.Event.addListener(marker, "click", () =>
            setSelectedId(stop.id),
          );
          return { kind: "taxi", id: stop.id, marker, stop };
        });

        markersRef.current = [...busEntries, ...taxiEntries];

        const applyView = () => {
          try {
            naver.maps.Event.trigger(map, "resize");
            map.setCenter(center);
            map.setZoom(BUS_STOP_MAP_ZOOM);
          } catch {
            /* ignore */
          }
        };
        applyView();
        window.setTimeout(applyView, 50);
        window.setTimeout(applyView, 200);

        setStatus("ready");
      } catch (err) {
        if (cancelled) return;
        setStatus("error");
        setErrorMessage(
          err instanceof Error
            ? err.message
            : COPY.error[languageRef.current],
        );
      }
    };

    void run();
    return () => {
      cancelled = true;
      areaOverlaysRef.current?.clear();
      areaOverlaysRef.current = null;
      myLocationMarkerRef.current = null;
    };
  }, []);

  // 언어 변경 시 핀 라벨만 갱신 (지도 카메라 유지)
  useEffect(() => {
    const here = myLocationMarkerRef.current?.getIcon()?.content;
    if (here instanceof HTMLElement) {
      const tag = here.querySelector(
        "[data-here-label]",
      ) as HTMLElement | null;
      if (tag) tag.textContent = COPY.here[language];
    }
    for (const entry of markersRef.current) {
      const content = entry.marker.getIcon()?.content;
      if (!(content instanceof HTMLElement)) continue;
      const label = content.querySelector(
        "[data-pin-label]",
      ) as HTMLElement | null;
      if (label) label.textContent = entry.stop.mapLabel[language];
    }
  }, [language]);


  const selectedBus =
    BUS_MAP_STOPS.find((s) => s.id === selectedId) ?? null;
  const selectedTaxi =
    TAXI_MAP_STOPS.find((s) => s.id === selectedId) ?? null;

  return (
    <div className="relative h-full min-h-0 w-full flex-1 overflow-hidden">
      <div ref={mapContainerRef} className="h-full w-full" />

      {status === "loading" ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 text-[1.4cqh] font-medium text-slate-600">
          {COPY.loading[language]}
        </div>
      ) : null}

      {status === "error" ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 px-[2cqw] text-center text-[1.3cqh] font-medium text-slate-700">
          {errorMessage ?? COPY.error[language]}
        </div>
      ) : null}

      {selectedBus ? (
        <div className="absolute inset-x-0 bottom-0 z-20 p-[0.8cqw]">
          <div className="rounded-[0.7cqw] bg-white/95 px-[1cqw] py-[0.7cqh] shadow-md ring-1 ring-slate-200/80">
            <div className="text-[1.35cqh] font-bold text-slate-900">
              {selectedBus.mapLabel[language]}
            </div>
            <div className="mt-[0.15cqh] text-[1.1cqh] text-slate-600">
              {selectedBus.groupTitle[language]} ·{" "}
              {selectedBus.sideName[language]}
            </div>
          </div>
        </div>
      ) : null}

      {selectedTaxi ? (
        <div className="absolute inset-x-0 bottom-0 z-20 p-[0.8cqw]">
          <div className="rounded-[0.7cqw] bg-white/95 px-[1cqw] py-[0.7cqh] shadow-md ring-1 ring-slate-200/80">
            <div className="text-[1.35cqh] font-bold text-slate-900">
              {selectedTaxi.mapLabel[language]}
            </div>
            <div className="mt-[0.15cqh] text-[1.1cqh] text-slate-600">
              {COPY.taxiNear[language]}
            </div>
          </div>
        </div>
      ) : null}

      {status === "ready" ? (
        <MapZoomControls
          canZoomIn={canZoomIn}
          canZoomOut={canZoomOut}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
        />
      ) : null}
    </div>
  );
}
