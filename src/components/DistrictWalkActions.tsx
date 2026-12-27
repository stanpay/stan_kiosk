import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { useCloseOnIdle } from "../contexts/IdleContext";
import { useLanguage } from "../contexts/LanguageContext";
import {
  DISTRICT_WALK_ROUTES,
  districtDirectionsUrl,
} from "../data/districtWalk";
import type { FaqDistrict } from "../data/faq";
import type { LocalizedText } from "../lib/i18n";
import TravelerCenterWalkMap from "./TravelerCenterWalkMap";

const COPY = {
  openMap: {
    ko: "지도보기",
    en: "View map",
    ja: "地図を見る",
    zh: "查看地图",
  },
  close: { ko: "닫기", en: "Close", ja: "閉じる", zh: "关闭" },
  qrAlt: {
    ko: "상점가 도보 길안내 QR 코드",
    en: "Walking directions QR code",
    ja: "商店街までの徒歩案内QRコード",
    zh: "商店街步行导航二维码",
  },
  qrPending: {
    ko: "QR 생성 중…",
    en: "Generating QR…",
    ja: "QR生成中…",
    zh: "正在生成二维码…",
  },
  qrHint: {
    ko: "휴대폰으로 스캔하면 네이버 지도 도보 길안내가 열립니다",
    en: "Scan with your phone to open Naver Map walking directions",
    ja: "スマホで読み取るとNaverマップの徒歩案内が開きます",
    zh: "用手机扫描即可打开Naver地图步行导航",
  },
  openQr: {
    ko: "지도와 길안내 QR 보기",
    en: "View map and directions QR",
    ja: "地図と案内QRを見る",
    zh: "查看地图和导航二维码",
  },
} as const satisfies Record<string, LocalizedText>;

export default function DistrictWalkActions({
  district,
}: {
  district: FaqDistrict;
}) {
  const { language } = useLanguage();
  const [mapOpen, setMapOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const route = DISTRICT_WALK_ROUTES[district];
  const directionsUrl = districtDirectionsUrl(district);

  useCloseOnIdle(() => {
    setMapOpen(false);
  });

  useEffect(() => {
    let cancelled = false;
    setQrDataUrl(null);
    void QRCode.toDataURL(directionsUrl, {
      width: 720,
      margin: 2,
      errorCorrectionLevel: "M",
    }).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [directionsUrl]);

  const host =
    typeof document === "undefined"
      ? null
      : (document.querySelector(".kiosk-frame") ?? document.body);

  const qrImage = qrDataUrl ? (
    <img
      src={qrDataUrl}
      alt={COPY.qrAlt[language]}
      className="h-full w-full object-contain"
      style={{ imageRendering: "pixelated" }}
    />
  ) : (
    <span className="px-[0.2cqw] text-center text-[0.9cqh] font-semibold leading-tight text-slate-400">
      {COPY.qrPending[language]}
    </span>
  );

  return (
    <>
      <div className="mt-[0.55cqh] flex shrink-0 items-center gap-[0.8cqw]">
        <button
          type="button"
          onClick={() => setMapOpen(true)}
          className="inline-flex min-h-[6.4cqh] flex-1 items-center justify-center rounded-[0.7cqw] bg-sky-700 px-[1.2cqw] text-[1.7cqh] font-semibold text-white shadow-sm"
        >
          {COPY.openMap[language]}
        </button>
        <button
          type="button"
          onClick={() => setMapOpen(true)}
          aria-label={COPY.openQr[language]}
          className="flex h-[6.4cqh] w-[6.4cqh] shrink-0 items-center justify-center overflow-hidden rounded-[0.45cqw] bg-white ring-1 ring-slate-200"
        >
          {qrImage}
        </button>
      </div>

      {mapOpen && host
        ? createPortal(
            <div
              className="absolute inset-0 z-[9999] flex items-center justify-center bg-black/45 p-[2.2cqw]"
              onClick={() => setMapOpen(false)}
              role="presentation"
            >
              <article
                role="dialog"
                aria-modal="true"
                aria-label={route.destinationLabel[language]}
                className="flex h-[78cqh] w-[92cqw] flex-col overflow-hidden rounded-[1.4cqw] border border-slate-200 bg-white shadow-2xl"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex shrink-0 items-center justify-between gap-[1cqw] border-b border-slate-100 px-[1.6cqw] py-[1.1cqh]">
                  <h2 className="text-[2.2cqh] font-extrabold leading-snug text-slate-900">
                    {route.destinationLabel[language]}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMapOpen(false)}
                    className="rounded-[0.7cqw] bg-slate-800 px-[1.6cqw] py-[0.7cqh] text-[1.6cqh] font-bold text-white"
                  >
                    {COPY.close[language]}
                  </button>
                </div>
                <div className="min-h-0 flex-1 p-[1.1cqw] pb-[0.7cqw]">
                  <TravelerCenterWalkMap route={route} closerFit />
                </div>
                <div className="flex shrink-0 items-center gap-[1.2cqw] border-t border-slate-100 px-[1.4cqw] py-[1cqh]">
                  <div className="flex h-[13.5cqh] w-[13.5cqh] shrink-0 items-center justify-center overflow-hidden rounded-[0.55cqw] bg-white p-[0.45cqh] ring-1 ring-slate-200">
                    {qrImage}
                  </div>
                  <p className="min-w-0 flex-1 text-[1.45cqh] font-semibold leading-snug text-slate-600">
                    {COPY.qrHint[language]}
                  </p>
                </div>
              </article>
            </div>,
            host,
          )
        : null}
    </>
  );
}
