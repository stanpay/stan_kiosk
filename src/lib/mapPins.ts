/**
 * 지도 핀 라벨 측정과 마커 클러스터링 유틸.
 * 좌표·DOM 측정값만 다루며 React 상태에 의존하지 않는다.
 */
import { distanceMeters } from "../data/facilities";

export const MAP_SPIDERFY_MAX_RADIUS_PX = 96;
export const MAP_SPIDERFY_RADIUS_PX = 32;

const PIN_LABEL_GAP_PX = 4;
const PIN_TAIL_HEIGHT_PX = 8;
const PIN_BALLOON_PADDING_X = 16;
const PIN_BALLOON_PADDING_Y = 8;
export const PIN_LABEL_FONT_SIZE_PX = 11;
const PIN_LABEL_FONT = `700 ${PIN_LABEL_FONT_SIZE_PX}px system-ui, -apple-system, sans-serif`;
export const PIN_LABEL_LINE_HEIGHT = 1.35;
export const PIN_CLUSTER_SIZE_PX = 30;
export const PIN_CLUSTER_FONT_SIZE_PX = 11;
export const PIN_CLUSTER_BORDER_PX = 2;

export type PinLabelRect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

let pinLabelMeasureCtx: CanvasRenderingContext2D | null = null;

function measurePinLabelTextWidth(text: string): number {
  if (!pinLabelMeasureCtx) {
    const canvas = document.createElement("canvas");
    pinLabelMeasureCtx = canvas.getContext("2d")!;
    pinLabelMeasureCtx.font = PIN_LABEL_FONT;
  }
  return Math.ceil(pinLabelMeasureCtx.measureText(text).width);
}

export function getPinLabelText(markerContent: HTMLElement | null): string {
  return (
    markerContent?.querySelector("[data-store-label]")?.textContent ??
    markerContent?.querySelector("[data-pin-label]")?.textContent ??
    ""
  );
}

export function measurePinLabelRect(
  anchorX: number,
  anchorY: number,
  labelText: string,
  spiderfyOffset = { x: 0, y: 0 },
): PinLabelRect {
  const width = Math.max(
    measurePinLabelTextWidth(labelText) + PIN_BALLOON_PADDING_X,
    22,
  );
  const height =
    Math.ceil(PIN_LABEL_FONT_SIZE_PX * PIN_LABEL_LINE_HEIGHT) +
    PIN_BALLOON_PADDING_Y;
  const x = anchorX + spiderfyOffset.x;
  const y = anchorY + spiderfyOffset.y;
  return {
    left: x - width / 2,
    top: y - PIN_TAIL_HEIGHT_PX - height,
    right: x + width / 2,
    bottom: y,
  };
}

function labelRectsOverlap(
  a: PinLabelRect,
  b: PinLabelRect,
  gap = PIN_LABEL_GAP_PX,
): boolean {
  return !(
    a.right + gap < b.left ||
    a.left - gap > b.right ||
    a.bottom + gap < b.top ||
    a.top - gap > b.bottom
  );
}

function labelRectsOverlapForCluster(
  a: PinLabelRect,
  b: PinLabelRect,
  zoom: number,
): boolean {
  if (!labelRectsOverlap(a, b, 0)) return false;
  const overlapW = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const overlapH = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  const minW = zoom >= 16 ? 18 : 12;
  const minH = zoom >= 16 ? 12 : 8;
  return overlapW >= minW && overlapH >= minH;
}

function getMaxClusterDistanceM(zoom: number): number {
  if (zoom >= 18) return 20;
  if (zoom >= 16) return 40;
  if (zoom >= 15) return 100;
  if (zoom >= 13) return 160;
  return 280;
}

export type ClusterPinItem = {
  id: string;
  marker: naver.maps.Marker;
  bounds: PinLabelRect;
  pos: { lat: () => number; lng: () => number };
};

export function groupPinsForClustering(
  items: ClusterPinItem[],
  zoom: number,
): ClusterPinItem[][] {
  const n = items.length;
  if (n === 0) return [];
  const maxDistM = getMaxClusterDistanceM(zoom);
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (i: number): number => {
    if (parent[i] !== i) parent[i] = find(parent[i]);
    return parent[i];
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (
        !labelRectsOverlapForCluster(items[i].bounds, items[j].bounds, zoom)
      ) {
        continue;
      }
      const distM = distanceMeters(
        items[i].pos.lat(),
        items[i].pos.lng(),
        items[j].pos.lat(),
        items[j].pos.lng(),
      );
      if (distM <= maxDistM) union(i, j);
    }
  }

  const groups = new Map<number, ClusterPinItem[]>();
  items.forEach((item, index) => {
    const root = find(index);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root)!.push(item);
  });
  return [...groups.values()];
}

export function pinLabelRectsOverlap(rects: PinLabelRect[]): boolean {
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      if (labelRectsOverlap(rects[i], rects[j])) return true;
    }
  }
  return false;
}

export function getMapMaxZoom(map: {
  getMaxZoom?: () => number;
}): number {
  const max = map.getMaxZoom?.();
  if (typeof max === "number" && Number.isFinite(max)) return max;
  return 21;
}

export function isMapAtMaxZoom(map: {
  getMaxZoom?: () => number;
  getZoom: () => number;
}): boolean {
  return map.getZoom() >= getMapMaxZoom(map) - 1e-6;
}

export function buildClusterPinElement(count: number): {
  root: HTMLDivElement;
  el: HTMLDivElement;
} {
  const root = document.createElement("div");
  root.style.cssText = "position:absolute;width:0;height:0;user-select:none;";
  const el = document.createElement("div");
  el.style.cssText =
    "position:absolute;display:flex;align-items:center;justify-content:center;" +
    `width:${PIN_CLUSTER_SIZE_PX}px;height:${PIN_CLUSTER_SIZE_PX}px;transform:translate(-50%,-50%);border-radius:9999px;` +
    `background:#2D8CFF;border:${PIN_CLUSTER_BORDER_PX}px solid #fff;` +
    "box-shadow:0 2px 8px rgba(0,0,0,.32);" +
    `font-size:${PIN_CLUSTER_FONT_SIZE_PX}px;font-weight:700;color:#fff;cursor:pointer;`;
  el.textContent = String(count);
  root.appendChild(el);
  return { root, el };
}
