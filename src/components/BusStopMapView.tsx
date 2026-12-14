import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import {
  CITY_TOUR_DOWNTOWN_STOPS,
  CITY_TOUR_PIN_COLOR,
  type CityTourStop,
} from "../data/cityTour";
import { SHOPPING_AREA_COLORS } from "../data/shoppingAreaPolygons";
import {
  BUS_MAP_STOPS,
  formatBusEta,
  type BusMapStop,
} from "../data/transportBus";
import {
  TAXI_MAP_STOPS,
  TAXI_PIN_COLOR,
  type TaxiMapStop,
} from "../data/transportTaxi";
import { useNaverMapZoom } from "../hooks/useNaverMapZoom";
import type { LanguageCode } from "../lib/languages";
import { loadNaverMaps } from "../lib/naverMaps";
import {
  attachShoppingAreaOverlays,
  type ShoppingAreaOverlayHandle,
} from "../lib/shoppingAreaOverlays";
import { STORE_AREA_LABELS } from "../lib/storeLabels";
import {
  fetchCityTourDowntownEtas,
  type CityTourStopEta,
} from "../services/cityTourBus";
import { KIOSK_FIXED_LOCATION } from "../services/stores";
import MapZoomControls from "./MapZoomControls";

const BUS_DONGMUN_COLOR = "#0d9488";
const BUS_TAMNA_COLOR = "#ea580c";

/** 정류장 지도 기본 배율 — 네이버 축척 ≈300m (스크린샷과 동일) */
const BUS_STOP_MAP_ZOOM = 15;
const CITY_TOUR_ETA_REFRESH_MS = 30_000;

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
  cityTourNear: {
    ko: "제주시티투어 · 원도심 정류장",
    en: "Jeju City Tour · Downtown stop",
    ja: "済州シティツアー · 旧市街停留所",
    zh: "济州城市观光 · 原都心车站",
  },
  scheduled: {
    ko: "예정",
    en: "Sched.",
    ja: "予定",
    zh: "预定",
  },
  liveEta: {
    ko: "도착",
    en: "ETA",
    ja: "到着",
    zh: "到达",
  },
  legendTitle: {
    ko: "범례",
    en: "Legend",
    ja: "凡例",
    zh: "图例",
  },
  legendBusDongmun: {
    ko: "동문시장 버스",
    en: "Dongmun bus",
    ja: "東門市場バス",
    zh: "东门市场公交",
  },
  legendBusTamna: {
    ko: "탐라광장 버스",
    en: "Tamna bus",
    ja: "耽羅広場バス",
    zh: "耽罗广场公交",
  },
  legendTaxi: {
    ko: "택시정류장",
    en: "Taxi stop",
    ja: "タクシー停留所",
    zh: "出租车站",
  },
  legendCityTour: {
    ko: "시티투어",
    en: "City Tour",
    ja: "シティツアー",
    zh: "城市观光",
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

function cityTourEtaLine(
  eta: CityTourStopEta | undefined,
  language: LanguageCode,
): string {
  const parts: string[] = [];
  if (eta?.scheduled) parts.push(eta.scheduled);
  if (eta?.liveMinutes != null) {
    parts.push(formatBusEta(eta.liveMinutes, language));
  }
  return parts.join(" · ");
}

/** 시티투어 핀 — 번호 + 이름 + 예정/남은시간 (좌/우 말풍선) */
function buildCityTourPin(
  stop: CityTourStop,
  label: string,
  selected: boolean,
  eta: CityTourStopEta | undefined,
  language: LanguageCode,
) {
  const color = CITY_TOUR_PIN_COLOR;
  const selectedColor = "#0f172a";
  const activeColor = selected ? selectedColor : color;
  const toLeft = (stop.labelSide ?? "left") === "left";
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
    ? `display:flex;align-items:center;gap:5px;background:${selectedColor};border-radius:8px;padding:5px 9px;box-shadow:0 2px 8px rgba(15,23,42,.4);white-space:nowrap;transform:scale(1.08);`
    : `display:flex;align-items:center;gap:5px;background:${color};border-radius:8px;padding:5px 9px;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap;`;

  const mark = document.createElement("span");
  mark.style.cssText =
    "display:inline-flex;min-width:16px;height:14px;align-items:center;justify-content:center;border-radius:9999px;background:rgba(255,255,255,.25);font-size:9px;font-weight:800;color:#fff;padding:0 3px;flex-shrink:0;";
  mark.textContent = String(stop.no).padStart(2, "0");

  const textCol = document.createElement("div");
  textCol.style.cssText =
    "display:flex;flex-direction:column;align-items:flex-start;gap:1px;line-height:1.15;";

  const text = document.createElement("span");
  text.dataset.pinLabel = "1";
  text.style.cssText =
    "font-size:12px;font-weight:700;color:#fff;";
  text.textContent = label;

  const etaText = cityTourEtaLine(eta, language);
  const meta = document.createElement("span");
  meta.dataset.pinEta = "1";
  meta.style.cssText =
    "font-size:10px;font-weight:700;color:rgba(255,255,255,.92);";
  meta.textContent = etaText;
  meta.style.display = etaText ? "" : "none";

  textCol.appendChild(text);
  textCol.appendChild(meta);
  balloon.appendChild(mark);
  balloon.appendChild(textCol);

  const tail = document.createElement("div");
  tail.dataset.pinTail = "1";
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

function applyCityTourPinEta(
  content: HTMLElement,
  eta: CityTourStopEta | undefined,
  language: LanguageCode,
) {
  const meta = content.querySelector("[data-pin-eta]") as HTMLElement | null;
  if (!meta) return;
  meta.textContent = cityTourEtaLine(eta, language);
  meta.style.display = meta.textContent ? "" : "none";
}

type MapMarkerEntry =
  | { kind: "bus"; id: string; marker: naver.maps.Marker; stop: BusMapStop }
  | { kind: "taxi"; id: string; marker: naver.maps.Marker; stop: TaxiMapStop }
  | {
      kind: "cityTour";
      id: string;
      marker: naver.maps.Marker;
      stop: CityTourStop;
    };

function styleStopMarkers(
  entries: MapMarkerEntry[],
  selectedId: string | null,
) {
  for (const entry of entries) {
    const selected = entry.id === selectedId;
    entry.marker.setZIndex(
      selected ? 50 : entry.kind === "taxi" ? 20 : entry.kind === "cityTour" ? 25 : 10,
    );
    const content = entry.marker.getIcon()?.content;
    if (!(content instanceof HTMLElement)) continue;
    const balloon = content.querySelector(
      "[data-pin-balloon]",
    ) as HTMLElement | null;
    const tail = content.querySelector("[data-pin-tail]") as HTMLElement | null;
    const color = selected
      ? "#0f172a"
      : entry.kind === "cityTour"
        ? CITY_TOUR_PIN_COLOR
        : entry.stop.pinColor;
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
  const etasRef = useRef<CityTourStopEta[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cityTourEtas, setCityTourEtas] = useState<CityTourStopEta[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  selectedIdRef.current = selectedId;
  etasRef.current = cityTourEtas;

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

        // 원도심 시티투어·키오스크 중심으로 사진과 같은 초점
        let sumLat = KIOSK_FIXED_LOCATION.latitude;
        let sumLng = KIOSK_FIXED_LOCATION.longitude;
        let n = 1;
        for (const stop of CITY_TOUR_DOWNTOWN_STOPS) {
          sumLat += stop.latitude;
          sumLng += stop.longitude;
          n += 1;
        }
        const center = new naver.maps.LatLng(sumLat / n, sumLng / n);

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

        let initialEtas: CityTourStopEta[] = [];
        try {
          initialEtas = await fetchCityTourDowntownEtas();
        } catch {
          initialEtas = CITY_TOUR_DOWNTOWN_STOPS.map((s) => ({
            stopNo: s.no,
            scheduled: null,
            liveMinutes: null,
          }));
        }
        if (cancelled) return;
        setCityTourEtas(initialEtas);
        etasRef.current = initialEtas;

        const cityTourEntries: MapMarkerEntry[] = CITY_TOUR_DOWNTOWN_STOPS.map(
          (stop) => {
            const id = `city-tour-${stop.no}`;
            const eta = initialEtas.find((e) => e.stopNo === stop.no);
            const content = buildCityTourPin(
              stop,
              stop.mapLabel[languageRef.current],
              false,
              eta,
              languageRef.current,
            );
            content.addEventListener("click", (ev) => {
              ev.stopPropagation();
              setSelectedId(id);
            });
            const marker = new naver.maps.Marker({
              position: new naver.maps.LatLng(stop.latitude, stop.longitude),
              map,
              zIndex: 25,
              clickable: true,
              icon: {
                content,
                anchor: new naver.maps.Point(0, 0),
              },
            });
            naver.maps.Event.addListener(marker, "click", () =>
              setSelectedId(id),
            );
            return { kind: "cityTour", id, marker, stop };
          },
        );

        markersRef.current = [
          ...busEntries,
          ...taxiEntries,
          ...cityTourEntries,
        ];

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
      mapContainerRef.current?.replaceChildren();
    };
  }, []);

  // 언어 변경 시 핀 라벨·ETA 문구만 갱신 (지도 카메라 유지)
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
      if (entry.kind === "cityTour") {
        const eta = etasRef.current.find((e) => e.stopNo === entry.stop.no);
        applyCityTourPinEta(content, eta, language);
      }
    }
  }, [language]);

  // 시티투어 예정/남은시간 주기 갱신
  useEffect(() => {
    if (!active || status !== "ready") return;
    let cancelled = false;

    const load = async (force: boolean) => {
      try {
        const data = await fetchCityTourDowntownEtas(
          force ? { force: true } : undefined,
        );
        if (cancelled) return;
        setCityTourEtas(data);
        etasRef.current = data;
        for (const entry of markersRef.current) {
          if (entry.kind !== "cityTour") continue;
          const content = entry.marker.getIcon()?.content;
          if (!(content instanceof HTMLElement)) continue;
          const eta = data.find((e) => e.stopNo === entry.stop.no);
          applyCityTourPinEta(content, eta, languageRef.current);
        }
      } catch {
        /* keep previous */
      }
    };

    void load(false);
    const id = window.setInterval(
      () => void load(true),
      CITY_TOUR_ETA_REFRESH_MS,
    );
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [active, status]);

  const selectedBus =
    BUS_MAP_STOPS.find((s) => s.id === selectedId) ?? null;
  const selectedTaxi =
    TAXI_MAP_STOPS.find((s) => s.id === selectedId) ?? null;
  const selectedCityTour =
    CITY_TOUR_DOWNTOWN_STOPS.find(
      (s) => `city-tour-${s.no}` === selectedId,
    ) ?? null;
  const selectedCityTourEta = selectedCityTour
    ? cityTourEtas.find((e) => e.stopNo === selectedCityTour.no)
    : undefined;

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

      {selectedCityTour ? (
        <div className="absolute inset-x-0 bottom-0 z-20 p-[0.8cqw]">
          <div className="rounded-[0.7cqw] bg-white/95 px-[1cqw] py-[0.7cqh] shadow-md ring-1 ring-slate-200/80">
            <div className="text-[1.35cqh] font-bold text-slate-900">
              {String(selectedCityTour.no).padStart(2, "0")}{" "}
              {selectedCityTour.mapLabel[language]}
            </div>
            <div className="mt-[0.15cqh] text-[1.1cqh] text-slate-600">
              {COPY.cityTourNear[language]} · {selectedCityTour.name[language]}
            </div>
            <div className="mt-[0.35cqh] flex flex-wrap gap-x-[1cqw] gap-y-[0.2cqh] text-[1.15cqh] font-semibold text-slate-800">
              {selectedCityTourEta?.scheduled ? (
                <span>
                  {COPY.scheduled[language]} {selectedCityTourEta.scheduled}
                </span>
              ) : null}
              {selectedCityTourEta?.liveMinutes != null ? (
                <span style={{ color: CITY_TOUR_PIN_COLOR }}>
                  {COPY.liveEta[language]}{" "}
                  {formatBusEta(selectedCityTourEta.liveMinutes, language)}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {status === "ready" ? (
        <>
          <div className="pointer-events-none absolute left-[0.7cqw] top-[0.7cqh] z-20 max-w-[42%] rounded-[0.6cqw] bg-white/95 px-[0.7cqw] py-[0.55cqh] shadow-md ring-1 ring-slate-200/80">
            <div className="mb-[0.3cqh] text-[1.05cqh] font-bold text-slate-700">
              {COPY.legendTitle[language]}
            </div>
            <div className="flex flex-col gap-[0.28cqh] text-[1cqh] font-semibold text-slate-800">
              <LegendPinRow
                mark="B"
                color={BUS_DONGMUN_COLOR}
                label={COPY.legendBusDongmun[language]}
              />
              <LegendPinRow
                mark="B"
                color={BUS_TAMNA_COLOR}
                label={COPY.legendBusTamna[language]}
              />
              <LegendPinRow
                mark="T"
                color={TAXI_PIN_COLOR}
                label={COPY.legendTaxi[language]}
              />
              <LegendPinRow
                mark="C"
                color={CITY_TOUR_PIN_COLOR}
                label={COPY.legendCityTour[language]}
              />
              <LegendDotRow
                color="#22c55e"
                label={COPY.here[language]}
              />
              <div className="my-[0.15cqh] border-t border-slate-200/80" />
              <LegendSwatchRow
                color={SHOPPING_AREA_COLORS.chilsungro}
                label={STORE_AREA_LABELS.areaChilsungro[language]}
              />
              <LegendSwatchRow
                color={SHOPPING_AREA_COLORS.jungangro}
                label={STORE_AREA_LABELS.areaJungangro[language]}
              />
              <LegendSwatchRow
                color={SHOPPING_AREA_COLORS.underground}
                label={STORE_AREA_LABELS.areaUndergroundMall[language]}
              />
            </div>
          </div>
          <MapZoomControls
            canZoomIn={canZoomIn}
            canZoomOut={canZoomOut}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
          />
        </>
      ) : null}
    </div>
  );
}

function LegendPinRow({
  mark,
  color,
  label,
}: {
  mark: string;
  color: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-[0.4cqw]">
      <span
        className="inline-flex h-[1.5cqh] min-w-[1.5cqh] items-center justify-center rounded-full px-[0.2cqw] text-[0.75cqh] font-extrabold text-white"
        style={{ backgroundColor: color }}
      >
        {mark}
      </span>
      <span className="truncate">{label}</span>
    </div>
  );
}

function LegendDotRow({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-[0.4cqw]">
      <span
        className="inline-block h-[1.1cqh] w-[1.1cqh] rounded-full border-2 border-white shadow-sm"
        style={{ backgroundColor: color }}
      />
      <span className="truncate">{label}</span>
    </div>
  );
}

function LegendSwatchRow({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-[0.4cqw]">
      <span
        className="inline-block h-[1.15cqh] w-[1.7cqw] rounded-[0.25cqw] ring-1 ring-black/10"
        style={{ backgroundColor: color }}
      />
      <span className="truncate">{label}</span>
    </div>
  );
}
