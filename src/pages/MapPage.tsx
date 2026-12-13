import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import MapPanControls from "../components/MapPanControls";
import MapZoomControls from "../components/MapZoomControls";
import { useLanguage } from "../contexts/LanguageContext";
import { useDragPan } from "../hooks/useDragPan";
import type { LanguageCode } from "../lib/languages";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

const MAP_SRC: Record<LanguageCode, string> = {
  ko: "/banners/downtown-food-map-ko.webp",
  en: "/banners/downtown-food-map-en.webp",
  ja: "/banners/downtown-food-map-ja.webp",
  zh: "/banners/downtown-food-map-zh.webp",
};

const MAP_ALT: Record<LanguageCode, string> = {
  ko: "원도심 맛집지도",
  en: "Old Downtown Food Map",
  ja: "旧市街グルメマップ",
  zh: "原都心美食地图",
};

type Size = { width: number; height: number };
type FocalPoint = { relX: number; relY: number };

function fitContain(
  naturalW: number,
  naturalH: number,
  boxW: number,
  boxH: number,
): Size {
  if (naturalW <= 0 || naturalH <= 0 || boxW <= 0 || boxH <= 0) {
    return { width: 0, height: 0 };
  }
  const scale = Math.min(boxW / naturalW, boxH / naturalH);
  return {
    width: Math.max(1, Math.round(naturalW * scale)),
    height: Math.max(1, Math.round(naturalH * scale)),
  };
}

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0.5;
  return Math.min(1, Math.max(0, n));
}

export default function MapPage() {
  const { language } = useLanguage();
  const mapSrc = MAP_SRC[language];

  const viewportRef = useRef<HTMLDivElement>(null);
  const naturalRef = useRef<Size>({ width: 0, height: 0 });
  const zoomRef = useRef(MIN_ZOOM);
  const baseRef = useRef<Size>({ width: 0, height: 0 });
  const viewportSizeRef = useRef<Size>({ width: 0, height: 0 });
  const pendingFocusRef = useRef<FocalPoint | null>({ relX: 0.5, relY: 0.5 });

  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [viewport, setViewport] = useState<Size>({ width: 0, height: 0 });
  const [base, setBase] = useState<Size>({ width: 0, height: 0 });

  zoomRef.current = zoom;
  baseRef.current = base;
  viewportSizeRef.current = viewport;

  useDragPan(viewportRef);

  const syncSizes = useCallback((box: Size) => {
    setViewport(box);
    const natural = naturalRef.current;
    if (natural.width > 0) {
      setBase(fitContain(natural.width, natural.height, box.width, box.height));
    }
  }, []);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      naturalRef.current = {
        width: img.naturalWidth,
        height: img.naturalHeight,
      };
      pendingFocusRef.current = { relX: 0.5, relY: 0.5 };
      setZoom(MIN_ZOOM);
      const vp = viewportRef.current;
      if (vp) {
        syncSizes({ width: vp.clientWidth, height: vp.clientHeight });
      }
    };
    img.src = mapSrc;
  }, [mapSrc, syncSizes]);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const el = viewportRef.current;
      const prevBase = baseRef.current;
      const prevZoom = zoomRef.current;
      const prevBox = viewportSizeRef.current;
      if (el && prevBase.width > 0) {
        const prevW = prevBase.width * prevZoom;
        const prevH = prevBase.height * prevZoom;
        const prevPadX = Math.max(0, (prevBox.width - prevW) / 2);
        const prevPadY = Math.max(0, (prevBox.height - prevH) / 2);
        pendingFocusRef.current = {
          relX: clamp01((el.scrollLeft + el.clientWidth / 2 - prevPadX) / prevW),
          relY: clamp01((el.scrollTop + el.clientHeight / 2 - prevPadY) / prevH),
        };
      }
      syncSizes({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    ro.observe(vp);
    syncSizes({ width: vp.clientWidth, height: vp.clientHeight });
    return () => ro.disconnect();
  }, [syncSizes]);

  const contentW = base.width * zoom;
  const contentH = base.height * zoom;
  const padX = Math.max(0, (viewport.width - contentW) / 2);
  const padY = Math.max(0, (viewport.height - contentH) / 2);

  useLayoutEffect(() => {
    const focus = pendingFocusRef.current;
    const el = viewportRef.current;
    if (!focus || !el || contentW <= 0) return;
    pendingFocusRef.current = null;
    el.scrollLeft = padX + focus.relX * contentW - el.clientWidth / 2;
    el.scrollTop = padY + focus.relY * contentH - el.clientHeight / 2;
  }, [zoom, contentW, contentH, padX, padY]);

  const applyZoom = useCallback((nextZoom: number) => {
    const vp = viewportRef.current;
    const clamped =
      Math.round(
        Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom)) * 100,
      ) / 100;
    const prevZoom = zoomRef.current;
    const prevBase = baseRef.current;
    const box = viewportSizeRef.current;

    if (prevZoom === clamped) return;

    if (vp && prevBase.width > 0) {
      const prevW = prevBase.width * prevZoom;
      const prevH = prevBase.height * prevZoom;
      const prevPadX = Math.max(0, (box.width - prevW) / 2);
      const prevPadY = Math.max(0, (box.height - prevH) / 2);
      pendingFocusRef.current = {
        relX: clamp01(
          (vp.scrollLeft + vp.clientWidth / 2 - prevPadX) / prevW,
        ),
        relY: clamp01(
          (vp.scrollTop + vp.clientHeight / 2 - prevPadY) / prevH,
        ),
      };
    } else {
      pendingFocusRef.current = { relX: 0.5, relY: 0.5 };
    }

    setZoom(clamped);
  }, []);

  return (
    <section className="relative h-full min-h-0 w-full overflow-hidden bg-slate-100">
      <div
        ref={viewportRef}
        className="h-full w-full overflow-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {base.width > 0 ? (
          <div
            style={{
              width: contentW + padX * 2,
              height: contentH + padY * 2,
              paddingLeft: padX,
              paddingTop: padY,
              paddingRight: padX,
              paddingBottom: padY,
              boxSizing: "border-box",
            }}
          >
            <img
              src={mapSrc}
              alt={MAP_ALT[language]}
              draggable={false}
              className="block max-w-none select-none"
              style={{ width: contentW, height: contentH }}
            />
          </div>
        ) : null}
      </div>

      <div className="pointer-events-none absolute bottom-[1.4cqh] right-[1.4cqw] z-30 flex items-end gap-[1cqw]">
        <MapPanControls
          scrollRef={viewportRef}
          deps={[zoom, contentW, contentH]}
        />
        <MapZoomControls
          className="relative"
          onZoomIn={() => applyZoom(zoom + ZOOM_STEP)}
          onZoomOut={() => applyZoom(zoom - ZOOM_STEP)}
          canZoomIn={zoom < MAX_ZOOM}
          canZoomOut={zoom > MIN_ZOOM}
        />
      </div>
    </section>
  );
}
