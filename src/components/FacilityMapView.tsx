import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "react-router-dom";
import QRCode from "qrcode";
import { useCloseOnIdle } from "../contexts/IdleContext";
import { useLanguage } from "../contexts/LanguageContext";
import type { LanguageCode } from "../lib/languages";
import type { LocalizedText } from "../lib/i18n";
import {
  FACILITIES,
  distanceMeters,
  formatDistance,
  type Facility,
  type FacilityKind,
} from "../data/facilities";
import { useNaverMapZoom } from "../hooks/useNaverMapZoom";
import { loadNaverMaps } from "../lib/naverMaps";
import {
  lockNaverMapChrome,
  naverKioskLogoOptions,
} from "../lib/naverMapChrome";
import {
  buildKioskLocationPin,
  KIOSK_FACING_CAPTION,
  setKioskLocationPinTitle,
} from "../lib/kioskLocationPin";
import { SHOPPING_AREA_COLORS } from "../data/shoppingAreaPolygons";
import {
  attachShoppingAreaOverlays,
  type ShoppingAreaOverlayHandle,
} from "../lib/shoppingAreaOverlays";
import { STORE_AREA_LABELS } from "../lib/storeLabels";
import { KIOSK_FIXED_LOCATION } from "../services/stores";
import MapZoomControls from "./MapZoomControls";

/** 네이버 지도 도보 길안내 URL (키오스크 → 시설) */
function getFacilityDirectionsUrl(facility: Facility): string {
  const startName = encodeURIComponent("현재 위치");
  const endName = encodeURIComponent(facility.name.ko);
  const { latitude: slat, longitude: slng } = KIOSK_FIXED_LOCATION;
  const { latitude: elat, longitude: elng } = facility;
  return `https://map.naver.com/v5/directions/${slng},${slat},${startName},${slng},${slat}/${elng},${elat},${endName},${elng},${elat}/-/walk`;
}

type KindFilter = "all" | FacilityKind;

const KIND_FILTERS: KindFilter[] = ["all", "toilet", "parking"];

const KIND_LABELS: Record<KindFilter, LocalizedText> = {
  all: { ko: "전체", en: "All", ja: "すべて", zh: "全部" },
  toilet: { ko: "화장실", en: "Restroom", ja: "トイレ", zh: "洗手间" },
  parking: { ko: "주차장", en: "Parking", ja: "駐車場", zh: "停车场" },
};

const FACILITY_COPY = {
  here: { ko: "현재 위치", en: "You are here", ja: "現在地", zh: "当前位置" },
  fromHere: {
    ko: "현재 위치에서",
    en: "From here",
    ja: "現在地から",
    zh: "距当前位置",
  },
  close: { ko: "닫기", en: "Close", ja: "閉じる", zh: "关闭" },
  filterAria: {
    ko: "편의시설 필터",
    en: "Facility filter",
    ja: "施設フィルター",
    zh: "便民设施筛选",
  },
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
  qrHint: {
    ko: "QR을 스캔해 네이버 지도 길안내",
    en: "Scan QR for Naver Map directions",
    ja: "QRをスキャンしてNaver地図で案内",
    zh: "扫描二维码打开Naver地图导航",
  },
  qrAlt: {
    ko: "네이버 지도 길안내 QR 코드",
    en: "Naver Map directions QR code",
    ja: "Naver地図案内QRコード",
    zh: "Naver地图导航二维码",
  },
  qrPending: {
    ko: "QR 생성 중…",
    en: "Generating QR…",
    ja: "QR生成中…",
    zh: "正在生成二维码…",
  },
  legendTitle: {
    ko: "상점가",
    en: "Shopping areas",
    ja: "商店街",
    zh: "商店街",
  },
} as const satisfies Record<string, LocalizedText>;

const KIND_PIN_COLOR: Record<FacilityKind, string> = {
  toilet: "#0ea5e9",
  parking: "#16a34a",
};

type MarkerEntry = {
  id: string;
  marker: naver.maps.Marker;
  facility: Facility;
};

function setFacilityPinLabel(content: HTMLElement, text: string) {
  const label = content.querySelector(
    "[data-pin-label]",
  ) as HTMLElement | null;
  if (label) label.textContent = text;
}

function buildFacilityPin(
  facility: Facility,
  displayName: string,
  selected: boolean,
  onSelect: (id: string) => void,
) {
  const color = KIND_PIN_COLOR[facility.kind];
  const selectedColor = "#ea580c";
  const root = document.createElement("div");
  root.style.cssText = "position:absolute;width:0;height:0;user-select:none;";

  const wrapper = document.createElement("div");
  wrapper.style.cssText =
    "position:absolute;bottom:0;left:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;cursor:pointer;";

  const balloon = document.createElement("div");
  balloon.dataset.pinBalloon = "1";
  balloon.dataset.pinColor = color;
  balloon.style.cssText = selected
    ? `display:flex;align-items:center;background:${selectedColor};border-radius:8px;padding:4px 8px;box-shadow:0 2px 8px rgba(234,88,12,.45);white-space:nowrap;transform:scale(1.1);`
    : `display:flex;align-items:center;background:${color};border-radius:8px;padding:4px 8px;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap;`;

  const label = document.createElement("span");
  label.dataset.pinLabel = "1";
  label.style.cssText =
    "font-size:11px;font-weight:700;color:#fff;line-height:1.2;";
  label.textContent = displayName;
  balloon.appendChild(label);

  const tail = document.createElement("div");
  tail.dataset.pinTail = "1";
  tail.style.cssText = selected
    ? `width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${selectedColor};`
    : `width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:8px solid ${color};`;

  wrapper.appendChild(balloon);
  wrapper.appendChild(tail);
  root.appendChild(wrapper);
  wrapper.addEventListener("click", (ev) => {
    ev.stopPropagation();
    onSelect(facility.id);
  });
  return root;
}

function styleMarkers(entries: MarkerEntry[], selectedId: string | null) {
  entries.forEach(({ id, marker, facility }) => {
    const selected = id === selectedId;
    marker.setZIndex(selected ? 45 : 10);
    const content = marker.getIcon()?.content;
    if (!(content instanceof HTMLElement)) return;
    const balloon = content.querySelector(
      "[data-pin-balloon]",
    ) as HTMLElement | null;
    const tail = content.querySelector("[data-pin-tail]") as HTMLElement | null;
    const base = balloon?.dataset.pinColor || KIND_PIN_COLOR[facility.kind];
    const color = selected ? "#ea580c" : base;
    if (balloon) {
      balloon.style.background = color;
      balloon.style.transform = selected ? "scale(1.1)" : "scale(1)";
      balloon.style.boxShadow = selected
        ? "0 2px 8px rgba(234,88,12,.45)"
        : "0 2px 6px rgba(0,0,0,.3)";
    }
    if (tail) {
      tail.style.borderTopColor = color;
    }
  });
}

function FacilityPopup({
  facility,
  distanceLabel,
  language,
  onClose,
}: {
  facility: Facility;
  distanceLabel: string;
  language: LanguageCode;
  onClose: () => void;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const directionsUrl = getFacilityDirectionsUrl(facility);

  useEffect(() => {
    let cancelled = false;
    setQrDataUrl(null);
    void QRCode.toDataURL(directionsUrl, {
      width: 480,
      margin: 1,
      errorCorrectionLevel: "M",
    }).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [directionsUrl]);

  const host = document.querySelector(".kiosk-frame") ?? document.body;
  const kindLabel = KIND_LABELS[facility.kind][language];
  const name = facility.name[language];
  const address = facility.address?.[language];

  return createPortal(
    <div
      className="absolute inset-0 z-[9999] flex items-center justify-center bg-black/45 p-[3cqw]"
      onClick={onClose}
      role="presentation"
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-label={name}
        className="flex w-[68cqw] max-h-[78cqh] flex-col overflow-hidden rounded-[1.6cqw] border border-slate-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative border-b border-slate-100 px-[3cqw] py-[2cqh]">
          <p className="text-[1.6cqh] font-semibold text-slate-500">
            {kindLabel}
          </p>
          <h2 className="mt-[0.5cqh] text-[2.8cqh] font-extrabold leading-snug text-slate-900">
            {name}
          </h2>
          <p className="mt-[0.7cqh] text-[1.9cqh] text-slate-500">
            {FACILITY_COPY.fromHere[language]} {distanceLabel}
            {address ? ` · ${address}` : ""}
          </p>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-[1.2cqh] overflow-y-auto p-[3cqw]">
          <div className="flex flex-col items-center gap-[1cqh] rounded-[1.2cqw] bg-slate-50 px-[2.4cqw] py-[2cqh]">
            <div className="flex h-[28cqw] w-[28cqw] items-center justify-center overflow-hidden rounded-[1cqw] bg-white p-[1cqw] shadow-sm">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={FACILITY_COPY.qrAlt[language]}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-[1.6cqh] text-slate-400">
                  {FACILITY_COPY.qrPending[language]}
                </span>
              )}
            </div>
            <p className="text-center text-[1.8cqh] font-semibold text-slate-700">
              {FACILITY_COPY.qrHint[language]}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[0.8cqw] bg-slate-800 px-[3.2cqw] py-[1.1cqh] text-[1.9cqh] font-bold text-white"
            >
              {FACILITY_COPY.close[language]}
            </button>
          </div>
        </div>
      </article>
    </div>,
    host,
  );
}

export default function FacilityMapView({
  active = true,
}: {
  active?: boolean;
}) {
  const { language } = useLanguage();
  const languageRef = useRef(language);
  languageRef.current = language;
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<naver.maps.Map | null>(null);
  const areaOverlaysRef = useRef<ShoppingAreaOverlayHandle | null>(null);
  const markersRef = useRef<MarkerEntry[]>([]);
  const myLocationMarkerRef = useRef<naver.maps.Marker | null>(null);
  const selectRef = useRef<(id: string) => void>(() => {});
  const visibleIdsRef = useRef<Set<string>>(new Set());
  const centerRef = useRef<naver.maps.LatLng | null>(null);

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [searchParams, setSearchParams] = useSearchParams();

  // FAQ 등에서 ?kind=parking|toilet 로 들어와도 keep-alive 필터를 맞춘다.
  useEffect(() => {
    if (!active) return;
    const kind = searchParams.get("kind");
    if (kind !== "toilet" && kind !== "parking") return;
    setKindFilter(kind);
    setSearchParams({}, { replace: true });
  }, [active, searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const list =
      kindFilter === "all"
        ? FACILITIES
        : FACILITIES.filter((f) => f.kind === kindFilter);
    return [...list].sort(
      (a, b) =>
        distanceMeters(
          KIOSK_FIXED_LOCATION.latitude,
          KIOSK_FIXED_LOCATION.longitude,
          a.latitude,
          a.longitude,
        ) -
        distanceMeters(
          KIOSK_FIXED_LOCATION.latitude,
          KIOSK_FIXED_LOCATION.longitude,
          b.latitude,
          b.longitude,
        ),
    );
  }, [kindFilter]);

  const selectedFacility = useMemo(
    () => FACILITIES.find((f) => f.id === selectedId) ?? null,
    [selectedId],
  );

  const selectedDistance = selectedFacility
    ? formatDistance(
        distanceMeters(
          KIOSK_FIXED_LOCATION.latitude,
          KIOSK_FIXED_LOCATION.longitude,
          selectedFacility.latitude,
          selectedFacility.longitude,
        ),
      )
    : "";

  visibleIdsRef.current = new Set(filtered.map((f) => f.id));

  const closePopup = () => {
    setSelectedId(null);
    styleMarkers(markersRef.current, null);
  };
  const isIdle = useCloseOnIdle(closePopup);
  const { canZoomIn, canZoomOut, zoomIn, zoomOut } = useNaverMapZoom(
    mapRef,
    status === "ready",
  );

  selectRef.current = (id: string) => {
    setSelectedId(id);
    styleMarkers(markersRef.current, id);
    const entry = markersRef.current.find((m) => m.id === id);
    const map = mapRef.current;
    if (entry && map && window.naver?.maps) {
      map.setCenter(
        new window.naver.maps.LatLng(
          entry.facility.latitude,
          entry.facility.longitude,
        ),
      );
    }
  };

  useEffect(() => {
    const map = mapRef.current;
    markersRef.current.forEach(({ id, marker }) => {
      try {
        marker.setMap(visibleIdsRef.current.has(id) ? map : null);
      } catch {
        /* ignore */
      }
    });
    if (selectedId != null && !visibleIdsRef.current.has(selectedId)) {
      setSelectedId(null);
      styleMarkers(markersRef.current, null);
    }
  }, [filtered, selectedId]);

  // keep-alive로 다시 보일 때 타일·중심 보정
  useEffect(() => {
    if (!active || status !== "ready") return;
    const map = mapRef.current;
    const center = centerRef.current;
    if (!map || !center || !window.naver?.maps) return;
    const id = window.setTimeout(() => {
      try {
        window.naver!.maps.Event.trigger(map, "resize");
        map.setCenter(center);
      } catch {
        /* ignore */
      }
    }, 80);
    return () => window.clearTimeout(id);
  }, [active, status]);

  useEffect(() => {
    let cancelled = false;
    let unlockChrome: (() => void) | null = null;

    const run = async () => {
      setStatus("loading");
      setErrorMessage(null);
      try {
        await loadNaverMaps(languageRef.current);
        if (cancelled || !mapContainerRef.current || !window.naver?.maps) return;

        const naver = window.naver;
        // StrictMode 재마운트 시 이전 Map DOM이 남지 않도록 비움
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
          zoom: KIOSK_FIXED_LOCATION.zoom,
          maxZoom: 21,
          minZoom: 12,
          ...naverKioskLogoOptions(),
        });
        mapRef.current = map;
        unlockChrome = lockNaverMapChrome(mapContainerRef.current);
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
            content: buildKioskLocationPin(
              FACILITY_COPY.here[languageRef.current],
              {
                facingCaption:
                  KIOSK_FACING_CAPTION[languageRef.current],
              },
            ),
            anchor: new naver.maps.Point(0, 0),
          },
        });
        myLocationMarkerRef.current = hereMarker;

        markersRef.current.forEach(({ marker }) => {
          try {
            marker.setMap(null);
          } catch {
            /* ignore */
          }
        });

        markersRef.current = FACILITIES.map((facility) => {
          const content = buildFacilityPin(
            facility,
            facility.name[languageRef.current],
            false,
            (id) => selectRef.current(id),
          );
          const marker = new naver.maps.Marker({
            position: new naver.maps.LatLng(
              facility.latitude,
              facility.longitude,
            ),
            map,
            zIndex: 10,
            clickable: true,
            icon: {
              content,
              anchor: new naver.maps.Point(0, 0),
            },
          });
          naver.maps.Event.addListener(marker, "click", () =>
            selectRef.current(facility.id),
          );
          return { id: facility.id, marker, facility };
        });

        window.setTimeout(() => {
          try {
            naver.maps.Event.trigger(map, "resize");
            map.setCenter(center);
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
            : FACILITY_COPY.loadError[languageRef.current],
        );
      }
    };

    void run();

    return () => {
      cancelled = true;
      unlockChrome?.();
      unlockChrome = null;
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
      centerRef.current = null;
      mapContainerRef.current?.replaceChildren();
    };
  }, []);

  // 언어 변경 시 핀 라벨만 갱신 (지도 카메라 유지)
  useEffect(() => {
    const here = myLocationMarkerRef.current?.getIcon()?.content;
    if (here instanceof HTMLElement) {
      setKioskLocationPinTitle(
        here,
        FACILITY_COPY.here[language],
        KIOSK_FACING_CAPTION[language],
      );
    }
    markersRef.current.forEach(({ marker, facility }) => {
      const content = marker.getIcon()?.content;
      if (content instanceof HTMLElement) {
        setFacilityPinLabel(content, facility.name[language]);
      }
    });
  }, [language]);

  return (
    <section className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-slate-200">
      <div className="relative min-h-0 w-full flex-1">
        <div ref={mapContainerRef} className="h-full w-full" />
        {status === "ready" ? (
          <>
            <div className="pointer-events-none absolute left-[0.7cqw] top-[0.7cqh] z-20 max-w-[42%] rounded-[0.6cqw] bg-white/95 px-[0.7cqw] py-[0.55cqh] shadow-md ring-1 ring-slate-200/80">
              <div className="mb-[0.3cqh] text-[1.05cqh] font-bold text-slate-700">
                {FACILITY_COPY.legendTitle[language]}
              </div>
              <div className="flex flex-col gap-[0.28cqh] text-[1cqh] font-semibold text-slate-800">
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
              onZoomIn={zoomIn}
              onZoomOut={zoomOut}
              canZoomIn={canZoomIn}
              canZoomOut={canZoomOut}
            />
          </>
        ) : null}
      </div>

      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-100/70 text-[2cqh] font-medium text-slate-700">
          {FACILITY_COPY.loading[language]}
        </div>
      )}

      {status === "error" && (
        <div className="absolute inset-x-[4cqw] top-[4cqh] rounded-[1cqw] bg-white/95 p-[2cqw] text-[1.8cqh] text-red-700 shadow">
          {errorMessage}
        </div>
      )}

      {selectedFacility && !isIdle ? (
        <FacilityPopup
          facility={selectedFacility}
          distanceLabel={selectedDistance}
          language={language}
          onClose={closePopup}
        />
      ) : null}

      <div className="relative z-20 flex shrink-0 flex-col gap-[0.8cqh] border-t border-slate-200 bg-white/95 px-[2cqw] py-[1cqh] backdrop-blur">
        <div
          className="flex gap-[1cqw] overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="toolbar"
          aria-label={FACILITY_COPY.filterAria[language]}
        >
          {KIND_FILTERS.map((id) => {
            const active = kindFilter === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setKindFilter(id)}
                className={[
                  "flex shrink-0 items-center justify-center rounded-full border px-[2.2cqw] py-[0.7cqh] text-[1.45cqh] font-semibold transition-colors",
                  active
                    ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                    : "border-slate-300 bg-white text-slate-800",
                ].join(" ")}
              >
                <span className="whitespace-nowrap">
                  {KIND_LABELS[id][language]}
                  {id !== "all"
                    ? ` ${FACILITIES.filter((f) => f.kind === id).length}`
                    : ` ${FACILITIES.length}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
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
