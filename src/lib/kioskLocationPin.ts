import { KIOSK_FIXED_LOCATION } from "../data/kioskLocation";
import type { LocalizedText } from "./i18n";

type LabelPlacement = "above" | "below";

type KioskLocationPinOptions = {
  /** 지도 위에 보이는 현재 위치 라벨. 없으면 점과 시야만 표시 */
  label?: string;
  labelPlacement?: LabelPlacement;
  /** 부채꼴 하단에 붙는 시야 설명 */
  facingCaption?: string;
};

/** 부채꼴 하단 시야 문구 */
export const KIOSK_FACING_CAPTION: LocalizedText = {
  ko: "보는 방향",
  en: "Facing",
  ja: "向いている方向",
  zh: "朝向",
};

/** 키오스크 현재 위치 핀 + 화면이 바라보는 방향 부채꼴 */
export function buildKioskLocationPin(
  title: string,
  options: KioskLocationPinOptions = {},
): HTMLDivElement {
  const facingHeading = KIOSK_FIXED_LOCATION.facingHeading;
  const root = document.createElement("div");
  root.style.cssText = "position:absolute;width:0;height:0;pointer-events:none;";
  root.title = title;

  const cone = document.createElement("div");
  cone.style.cssText = `position:absolute;left:0;top:0;width:72px;height:72px;transform:translate(-50%,-50%) rotate(${facingHeading}deg);`;
  cone.innerHTML = `
    <svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">
      <path d="M36 36 L20 12 A22 22 0 0 1 52 12 Z" fill="rgba(22,163,74,.38)" stroke="#15803d" stroke-width="1.4" stroke-linejoin="round"/>
    </svg>
  `;

  const dot = document.createElement("div");
  dot.style.cssText =
    "position:absolute;left:0;top:0;width:14px;height:14px;transform:translate(-50%,-50%);border-radius:9999px;background:#22c55e;border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);";

  root.appendChild(cone);
  root.appendChild(dot);
  root.appendChild(
    buildFacingCaption(options.facingCaption ?? KIOSK_FACING_CAPTION.ko),
  );

  if (options.label) {
    root.appendChild(
      buildLocationLabel(options.label, options.labelPlacement ?? "above"),
    );
  }

  return root;
}

export function setKioskLocationPinTitle(
  content: HTMLElement,
  title: string,
  facingCaption?: string,
) {
  content.title = title;
  if (facingCaption) setFacingCaption(content, facingCaption);
}

export function setKioskLocationPinLabel(
  content: HTMLElement,
  label: string,
  facingCaption?: string,
) {
  content.title = label;
  const tag = content.querySelector("[data-here-label], [data-pin-label]");
  if (tag) tag.textContent = label;
  if (facingCaption) setFacingCaption(content, facingCaption);
}

function setFacingCaption(content: HTMLElement, caption: string) {
  const tag = content.querySelector("[data-facing-caption]");
  if (tag) tag.textContent = caption;
}

function buildFacingCaption(caption: string) {
  const tag = document.createElement("div");
  tag.dataset.facingCaption = "1";
  // 부채꼴 끝(약 31px)보다 아래에 두어 문구가 시야에 가리지 않게 한다.
  tag.style.cssText =
    "position:absolute;left:0;top:34px;transform:translateX(-50%);padding:1px 5px;border-radius:4px;background:rgba(255,255,255,.94);color:#166534;font-size:10px;font-weight:700;line-height:1.2;white-space:nowrap;box-shadow:0 1px 2px rgba(0,0,0,.16);";
  tag.textContent = caption;
  return tag;
}

function buildLocationLabel(label: string, placement: LabelPlacement) {
  if (placement === "below") {
    const tag = document.createElement("div");
    tag.dataset.hereLabel = "1";
    // 남쪽 시야 부채꼴과 '보는 방향' 문구 아래에 둔다.
    tag.style.cssText =
      "position:absolute;transform:translate(-50%,54px);background:#166534;color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:6px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.25);";
    tag.textContent = label;
    return tag;
  }

  const wrapper = document.createElement("div");
  wrapper.style.cssText =
    "position:absolute;bottom:10px;left:0;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;";

  const balloon = document.createElement("div");
  balloon.dataset.pinLabel = "1";
  balloon.style.cssText =
    "display:flex;align-items:center;background:#16a34a;border-radius:8px;padding:3px 7px;box-shadow:0 2px 6px rgba(0,0,0,.28);white-space:nowrap;font-size:11px;font-weight:700;color:#fff;line-height:1.2;";
  balloon.textContent = label;

  const tail = document.createElement("div");
  tail.style.cssText =
    "width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid #16a34a;";

  wrapper.appendChild(balloon);
  wrapper.appendChild(tail);
  return wrapper;
}
