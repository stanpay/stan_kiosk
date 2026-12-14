import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { useCloseOnIdle } from "../contexts/IdleContext";
import {
  CITY_TOUR_COPY,
  CITY_TOUR_FARES,
  CITY_TOUR_GUIDE,
  CITY_TOUR_NOTICES,
  CITY_TOUR_PIN_COLOR,
  CITY_TOUR_ROUTE_SRC,
  CITY_TOUR_S1_AUTH_CODE,
  CITY_TOUR_SOURCE,
  CITY_TOUR_TRIP_HEADERS,
  getCityTourDowntownStops,
  getCityTourNow,
  getCityTourStops,
  isCityTourMonday,
  isCityTourWinterSeason,
  type CityTourStop,
} from "../data/cityTour";
import type { LanguageCode } from "../lib/languages";
import { formatBusEta } from "../data/transportBus";

export default function CityTourPanel({
  language,
}: {
  language: LanguageCode;
  active?: boolean;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [leafletQr, setLeafletQr] = useState<string | null>(null);
  const [timetableOpen, setTimetableOpen] = useState(false);
  const [routeOpen, setRouteOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const closePopups = () => {
    setTimetableOpen(false);
    setRouteOpen(false);
    setMoreOpen(false);
  };
  const isIdle = useCloseOnIdle(closePopups);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      QRCode.toDataURL(CITY_TOUR_SOURCE.location, { width: 180, margin: 1 }),
      QRCode.toDataURL(CITY_TOUR_SOURCE.leaflet, { width: 140, margin: 1 }),
    ]).then(([location, leaflet]) => {
      if (cancelled) return;
      setQrDataUrl(location);
      setLeafletQr(leaflet);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const routeSrc = CITY_TOUR_ROUTE_SRC[language];
  const winter = isCityTourWinterSeason();
  const downtownStops = getCityTourDowntownStops();

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden px-[0.75cqw] pb-[0.25cqh] pt-[0.75cqw]">
      {/* 헤더 + 노선도 — 높이 비율 고정(프레임에 비례) */}
      <div className="flex h-[38.6cqh] w-full shrink-0 flex-col gap-[0.5cqh] overflow-hidden">
        <div className="flex w-full items-stretch gap-[0.55cqw]">
          <div className="min-w-0 flex-1 text-left">
            <h2
              className="text-[1.9cqh] font-bold leading-tight break-keep"
              style={{ color: CITY_TOUR_PIN_COLOR }}
            >
              {CITY_TOUR_COPY.title[language]}
            </h2>
            <p className="mt-[0.3cqh] text-[1.05cqh] leading-tight text-slate-500 break-keep">
              {CITY_TOUR_COPY.disclaimer[language]}
            </p>
            <div className="mt-[0.65cqh]">
              <SectionTitle>
                {CITY_TOUR_COPY.sectionRoute[language]}
              </SectionTitle>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-[1.2cqw] self-stretch">
            {leafletQr ? (
              <img
                src={leafletQr}
                alt={CITY_TOUR_COPY.qrTimetableDownloadAlt[language]}
                className="h-[6.2cqh] w-[6.2cqh] shrink-0 rounded-[0.3cqw] bg-white ring-1 ring-slate-200/80"
              />
            ) : (
              <div className="h-[6.2cqh] w-[6.2cqh] shrink-0 animate-pulse rounded-[0.3cqw] bg-slate-200" />
            )}
            <span className="max-w-[8cqw] text-left text-[0.85cqh] font-semibold leading-tight text-slate-600 break-keep">
              {CITY_TOUR_COPY.qrTimetableDownload[language]}
            </span>
          </div>
        </div>

        <section className="min-h-0 w-full flex-1 overflow-hidden">
          <div className="relative h-full w-full overflow-hidden rounded-[0.7cqw] bg-slate-50 ring-1 ring-slate-200/80">
            <button
              type="button"
              onClick={() => setRouteOpen(true)}
              className="relative block h-full w-full text-left"
              aria-label={CITY_TOUR_COPY.viewFullRoute[language]}
            >
              <img
                key={routeSrc}
                src={routeSrc}
                alt={CITY_TOUR_COPY.sectionRoute[language]}
                draggable={false}
                className="block h-full w-full max-w-full select-none object-contain"
              />
            </button>
            <button
              type="button"
              onClick={() => setRouteOpen(true)}
              className="absolute bottom-0 right-0 z-[1] min-h-[2.4cqh] rounded-none rounded-tl-[0.4cqw] bg-white/95 px-[0.7cqw] text-[0.95cqh] font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200/80"
            >
              {CITY_TOUR_COPY.viewFullRoute[language]}
            </button>
          </div>
        </section>
      </div>

      {/*
        레이아웃 잠금 — 블록끼리 flex로 높이를 나눠 먹지 않음.
        각 블록은 shrink-0 + 고정 h-[Ncqh]만 사용. flex-1 / flex-[n] 금지.
        높이 조절 시 해당 섹션의 h 값만 바꿀 것.
        - 헤더+노선도: 38.6cqh
        - 요금: 11.8cqh
        - 시간표: 14.2cqh
        - 이용안내: 10.1cqh
      */}
      <div className="mt-[0.55cqh] flex shrink-0 flex-col">
        {/* 요금 */}
        <section className="mb-[0.7cqh] flex h-[11.8cqh] shrink-0 flex-col overflow-hidden">
          <SectionTitle>{CITY_TOUR_COPY.sectionFare[language]}</SectionTitle>
          <div className="mt-[0.35cqh] flex min-h-0 flex-1 gap-[0.4cqw]">
            {CITY_TOUR_FARES.map((group) => (
              <div
                key={group.group.ko}
                className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[0.45cqw] bg-white ring-1 ring-slate-200/80"
              >
                <div
                  className="shrink-0 px-[0.4cqw] py-[0.35cqh] text-center text-[1cqh] font-bold text-white"
                  style={{ backgroundColor: CITY_TOUR_PIN_COLOR }}
                >
                  {group.group[language]}
                </div>
                <div className="flex min-h-0 flex-1 flex-col">
                  {group.rows.map((row, i) => (
                    <div
                      key={row.label.ko}
                      className={[
                        "flex min-h-0 flex-1 items-center justify-between gap-[0.3cqw] px-[0.4cqw] text-[0.92cqh] leading-tight",
                        i % 2 === 0 ? "bg-white" : "bg-slate-50",
                      ].join(" ")}
                    >
                      <span className="min-w-0 text-left text-slate-700 break-keep">
                        {row.label[language]}
                      </span>
                      <span className="shrink-0 text-right font-semibold tabular-nums text-slate-900">
                        {row.price[language]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 시간표 — 표와 전체보기 링크 영역 분리(가림 방지) */}
        <section className="flex h-[14.2cqh] shrink-0 flex-col">
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-baseline gap-x-[0.5cqw]">
              <SectionTitle>
                {CITY_TOUR_COPY.sectionTimetable[language]}
              </SectionTitle>
              <span
                className={[
                  "text-center text-[1.35cqh] font-extrabold text-[#ea580c]",
                  isCityTourMonday() ? "animate-mondayPulse" : "",
                ].join(" ")}
              >
                {CITY_TOUR_COPY.mondayClosed[language]}
              </span>
              <span className="text-right text-[0.95cqh] font-semibold leading-tight text-slate-500">
                {winter
                  ? CITY_TOUR_COPY.winterScheduleHint[language]
                  : CITY_TOUR_COPY.extensionHint[language]}
              </span>
            </div>
            {/* overflow는 둥근 박스에만 — 부모 overflow가 ring/모서리를 자르지 않게 */}
            <div className="mt-[0.35cqh] min-h-0 flex-1 overflow-hidden rounded-[0.5cqw] bg-white ring-1 ring-slate-200/80">
              <TimetableTable
                language={language}
                stops={downtownStops}
                highlightDowntown
                fit
                fillHeight
              />
            </div>
          </div>
          <SectionLink
            onClick={() => setTimetableOpen(true)}
            label={CITY_TOUR_COPY.viewFullTimetable[language]}
            className="mt-[0.35cqh] h-[2cqh] shrink-0 text-[1.15cqh]"
          />
        </section>

        {/* 이용안내 */}
        <section className="mt-[0.1cqh] flex h-[10.1cqh] shrink-0 flex-col overflow-hidden">
          <SectionTitle>{CITY_TOUR_COPY.sectionGuide[language]}</SectionTitle>
          <div className="mt-[0.3cqh] grid min-h-0 flex-1 grid-cols-2 gap-[0.4cqw]">
            {CITY_TOUR_GUIDE.filter(
              (item) =>
                item.title.ko === "티켓 구입" || item.title.ko === "승하차",
            ).map((item) => (
              <div
                key={item.title.ko}
                className="min-h-0 overflow-hidden rounded-[0.45cqw] bg-slate-50 px-[0.5cqw] py-[0.35cqh] ring-1 ring-slate-200/70"
              >
                <div
                  className="text-[1cqh] font-bold"
                  style={{ color: CITY_TOUR_PIN_COLOR }}
                >
                  {item.title[language]}
                </div>
                <p className="mt-[0.15cqh] text-[0.9cqh] leading-snug text-slate-700 break-keep">
                  {item.body[language]}
                </p>
              </div>
            ))}
          </div>
          <SectionLink
            onClick={() => setMoreOpen(true)}
            label={CITY_TOUR_COPY.viewMore[language]}
            tight
          />
        </section>
      </div>

      {routeOpen && !isIdle ? (
        <RouteMapPopup
          language={language}
          src={routeSrc}
          onClose={() => setRouteOpen(false)}
        />
      ) : null}

      {timetableOpen && !isIdle ? (
        <FullTimetablePopup
          language={language}
          onClose={() => setTimetableOpen(false)}
        />
      ) : null}

      {moreOpen && !isIdle ? (
        <MoreInfoPopup
          language={language}
          qrDataUrl={qrDataUrl}
          onClose={() => setMoreOpen(false)}
        />
      ) : null}
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3
      className="text-[1.4cqh] font-bold leading-tight"
      style={{ color: CITY_TOUR_PIN_COLOR }}
    >
      {children}
    </h3>
  );
}

/** 섹션 하단 보조 액션 — + 텍스트 앞, 가운데 정렬 */
function SectionLink({
  label,
  onClick,
  tight = false,
  className,
}: {
  label: string;
  onClick: () => void;
  tight?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex w-full shrink-0 items-center justify-center gap-[0.35cqw] font-semibold leading-none text-slate-600",
        className
          ? className
          : tight
            ? "mt-[0.1cqh] h-[2cqh] text-[1.15cqh]"
            : "mt-[0.3cqh] h-[2.5cqh] text-[1.2cqh]",
      ].join(" ")}
    >
      <span
        className="text-[1.4cqh] font-bold leading-none"
        style={{ color: CITY_TOUR_PIN_COLOR }}
        aria-hidden
      >
        +
      </span>
      <span className="break-keep leading-none">{label}</span>
    </button>
  );
}

function parseTimetableMinutes(t: string): number | null {
  const m = t.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

/** 괄호 앞 줄바꿈 — 예: 동문시장(탑동문화광장 앞) */
function formatStopNameForTable(name: string): string {
  return name.replace(/\s*([（(])/g, "\n$1");
}

function TimetableTable({
  language,
  stops,
  highlightDowntown = false,
  compact = false,
  /** 가로 스크롤 없이 컨테이너 폭에 맞춤 (미리보기용) */
  fit = false,
  /** fit 모드에서 부모 높이를 행이 균등 분배 */
  fillHeight = false,
}: {
  language: LanguageCode;
  stops: readonly CityTourStop[];
  highlightDowntown?: boolean;
  compact?: boolean;
  fit?: boolean;
  fillHeight?: boolean;
}) {
  const [nowMin, setNowMin] = useState(() => {
    const d = getCityTourNow();
    return d.getHours() * 60 + d.getMinutes();
  });

  useEffect(() => {
    const tick = () => {
      const d = getCityTourNow();
      setNowMin(d.getHours() * 60 + d.getMinutes());
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const cell = fit
    ? "overflow-hidden px-[0.12cqw] py-[0.55cqh]"
    : compact
      ? "px-[0.3cqw] py-[0.4cqh]"
      : "px-[0.35cqw] py-[0.3cqh]";
  const head = fit
    ? "overflow-hidden px-[0.1cqw] py-[0.5cqh]"
    : compact
      ? "px-[0.3cqw] py-[0.4cqh]"
      : "px-[0.35cqw] py-[0.4cqh]";
  const textSize = fit
    ? "text-[0.85cqh]"
    : compact
      ? "text-[0.95cqh]"
      : "text-[0.95cqh]";

  const stretch = fit && fillHeight;

  return (
    <table
      className={[
        "border-collapse bg-white text-center leading-tight text-slate-800",
        textSize,
        fit ? "w-full table-fixed" : "w-max min-w-full",
        stretch ? "h-full" : "",
      ].join(" ")}
    >
      {fit ? (
        <colgroup>
          <col className="w-[7%]" />
          <col className="w-[18%]" />
          {CITY_TOUR_TRIP_HEADERS.map((h) => (
            <col key={h.ko} className="w-[6.8%]" />
          ))}
        </colgroup>
      ) : null}
      <thead className={fit ? undefined : "sticky top-0 z-10"}>
        <tr
          style={{ backgroundColor: CITY_TOUR_PIN_COLOR }}
          className="text-white"
        >
          <th
            className={[
              head,
              "font-semibold",
              fit ? "" : "sticky left-0 z-20 bg-inherit",
            ].join(" ")}
          >
            No
          </th>
          <th
            className={[
              head,
              "text-left font-semibold",
              fit ? "" : "sticky left-[2.8cqw] z-20 bg-inherit",
            ].join(" ")}
          >
            {CITY_TOUR_COPY.stopColumn[language]}
          </th>
          {CITY_TOUR_TRIP_HEADERS.map((h, i) => (
            <th key={h.ko} className={`${head} font-semibold tabular-nums`}>
              {fit ? String(i + 1) : h[language]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className={stretch ? "h-full" : undefined}>
        {stops.map((stop, index) => {
          const emphasize = highlightDowntown && stop.downtown;
          const zebra = index % 2 === 0 ? "bg-white" : "bg-slate-50";
          const rowBg = emphasize ? "bg-rose-50" : zebra;
          const stickyBg = emphasize
            ? "bg-rose-50"
            : index % 2 === 0
              ? "bg-white"
              : "bg-slate-50";
          let remainMin: number | null = null;
          if (fit) {
            for (const t of stop.times) {
              if (!t) continue;
              const mins = parseTimetableMinutes(t);
              if (mins == null || mins < nowMin) continue;
              remainMin = Math.max(0, mins - nowMin);
              break;
            }
          }
          return (
            <tr
              key={stop.no}
              className={[rowBg, stretch ? "h-[2cqh]" : ""].join(" ")}
            >
              <td
                className={[
                  cell,
                  "tabular-nums",
                  stretch ? "align-middle" : "",
                  emphasize ? "font-semibold" : "",
                  fit ? "" : `sticky left-0 z-[1] ${stickyBg}`,
                  emphasize && fit ? stickyBg : "",
                ].join(" ")}
                style={emphasize ? { color: CITY_TOUR_PIN_COLOR } : undefined}
              >
                {String(stop.no).padStart(2, "0")}
              </td>
              <td
                className={[
                  cell,
                  "text-left break-keep",
                  stretch ? "align-middle" : "",
                  emphasize ? "font-semibold" : "",
                  fit
                    ? "truncate"
                    : `sticky left-[2.8cqw] z-[1] max-w-[18cqw] whitespace-pre-line leading-snug ${stickyBg}`,
                  emphasize && fit ? stickyBg : "",
                ].join(" ")}
              >
                {fit ? (
                  <span className="block truncate">
                    {stop.mapLabel[language]}
                    {remainMin != null && remainMin < 100 ? (
                      <span
                        className="ml-[0.45cqw] tabular-nums font-extrabold"
                        style={{ color: CITY_TOUR_PIN_COLOR }}
                      >
                        {`${formatBusEta(remainMin, language)}${
                          {
                            ko: " 남음",
                            en: " left",
                            ja: "残り",
                            zh: "剩余",
                          }[language]
                        }`}
                      </span>
                    ) : null}
                  </span>
                ) : (
                  formatStopNameForTable(stop.name[language])
                )}
              </td>
              {stop.times.map((t, ti) => {
                const mins = t ? parseTimetableMinutes(t) : null;
                const upcoming = mins != null && mins >= nowMin;
                return (
                  <td
                    key={ti}
                    className={[
                      cell,
                      "whitespace-nowrap tabular-nums text-slate-700",
                      stretch ? "align-middle" : "",
                      fit ? "text-[0.8cqh]" : "",
                      upcoming ? "font-bold" : "font-normal",
                    ].join(" ")}
                  >
                    {t ?? "—"}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function PanelPopupShell({
  title,
  onClose,
  language,
  children,
}: {
  title: string;
  onClose: () => void;
  language: LanguageCode;
  children: ReactNode;
}) {
  const host = document.querySelector(".kiosk-frame") ?? document.body;
  return createPortal(
    <div
      className="absolute inset-0 z-[9999] flex items-center justify-center bg-black/45 p-[2.5cqw]"
      onClick={onClose}
      role="presentation"
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[88cqh] w-[90cqw] flex-col overflow-hidden rounded-[1.2cqw] border border-slate-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shrink-0 border-b border-slate-100 px-[1.3cqw] py-[0.85cqh]">
          <h3
            className="text-[1.55cqh] font-bold"
            style={{ color: CITY_TOUR_PIN_COLOR }}
          >
            {title}
          </h3>
        </div>
        <div className="min-h-0 flex-1 overflow-auto px-[1cqw] py-[0.85cqh]">
          {children}
        </div>
        <div className="flex shrink-0 justify-end border-t border-slate-100 px-[1cqw] py-[0.85cqh]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[3.4cqh] min-w-[8cqw] rounded-[0.5cqw] bg-slate-100 px-[1.3cqw] text-[1.2cqh] font-semibold text-slate-700"
          >
            {CITY_TOUR_COPY.close[language]}
          </button>
        </div>
      </article>
    </div>,
    host,
  );
}

function MoreInfoPopup({
  language,
  qrDataUrl,
  onClose,
}: {
  language: LanguageCode;
  qrDataUrl: string | null;
  onClose: () => void;
}) {
  const moreGuide = CITY_TOUR_GUIDE.filter(
    (item) => item.title.ko !== "티켓 구입" && item.title.ko !== "승하차",
  );

  return (
    <PanelPopupShell
      title={CITY_TOUR_COPY.moreInfoTitle[language]}
      language={language}
      onClose={onClose}
    >
      <div className="flex flex-col gap-[1.1cqh]">
        <section>
          <h4
            className="mb-[0.4cqh] text-[1.25cqh] font-bold"
            style={{ color: CITY_TOUR_PIN_COLOR }}
          >
            {CITY_TOUR_COPY.sectionGuide[language]}
          </h4>
          <div className="grid grid-cols-2 gap-[0.25cqh]">
            {moreGuide.map((item) => (
              <div
                key={item.title.ko}
                className="rounded-[0.45cqw] bg-slate-50 px-[0.7cqw] py-[0.55cqh] ring-1 ring-slate-200/70"
              >
                <div
                  className="text-[1.25cqh] font-bold"
                  style={{ color: CITY_TOUR_PIN_COLOR }}
                >
                  {item.title[language]}
                </div>
                <p className="mt-[0.25cqh] text-[1.05cqh] leading-snug text-slate-700 break-keep">
                  {item.body[language]}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-[0.55cqh] text-center text-[1.05cqh] text-slate-500">
            {CITY_TOUR_COPY.contact[language]}
          </p>
        </section>

        <section>
          <h4
            className="mb-[0.4cqh] text-[1.25cqh] font-bold"
            style={{ color: CITY_TOUR_PIN_COLOR }}
          >
            {CITY_TOUR_COPY.sectionNotice[language]}
          </h4>
          <ul className="space-y-[0.4cqh] rounded-[0.45cqw] bg-rose-50/80 px-[0.7cqw] py-[0.7cqh] ring-1 ring-rose-100">
            {CITY_TOUR_NOTICES.map((item) => (
              <li
                key={item.ko}
                className="flex gap-[0.4cqw] text-[1.1cqh] leading-snug text-slate-800 break-keep"
              >
                <span
                  className="mt-[0.25cqh] h-[0.4cqh] w-[0.4cqh] shrink-0 rounded-full"
                  style={{ backgroundColor: CITY_TOUR_PIN_COLOR }}
                  aria-hidden
                />
                <span>{item[language]}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h4
            className="mb-[0.4cqh] text-[1.25cqh] font-bold"
            style={{ color: CITY_TOUR_PIN_COLOR }}
          >
            {CITY_TOUR_COPY.sectionLocation[language]}
          </h4>
          <div className="flex items-start gap-[0.9cqw] rounded-[0.7cqw] bg-slate-50 p-[0.9cqw] ring-1 ring-slate-200/80">
            <div className="min-w-0 flex-1">
              <div className="text-[1.2cqh] font-bold text-slate-800">
                {CITY_TOUR_COPY.s1Title[language]}
              </div>
              <p className="mt-[0.25cqh] text-[1.2cqh] font-bold tabular-nums">
                {CITY_TOUR_COPY.s1Auth[language]}{" "}
                <span style={{ color: CITY_TOUR_PIN_COLOR }}>
                  {CITY_TOUR_S1_AUTH_CODE}
                </span>
              </p>
              <p className="mt-[0.25cqh] text-[1.05cqh] leading-snug text-slate-600 break-keep">
                {CITY_TOUR_COPY.s1Steps[language]}
              </p>
              <p className="mt-[0.4cqh] text-[0.85cqh] leading-snug text-slate-500 break-keep">
                {CITY_TOUR_COPY.liveInBusInfo[language]}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-center gap-[0.25cqh]">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={CITY_TOUR_COPY.qrAlt[language]}
                  className="h-[11cqh] w-[19.54cqw] rounded-[0.12cqw] bg-white p-[0.12cqw]"
                />
              ) : (
                <div className="h-[11cqh] w-[19.54cqw] animate-pulse rounded-[0.12cqw] bg-slate-200" />
              )}
              <span className="max-w-[12cqw] text-center text-[0.85cqh] font-semibold leading-tight text-slate-600 break-keep">
                {CITY_TOUR_COPY.qrSiteCaption[language]}
              </span>
            </div>
          </div>
        </section>
      </div>
    </PanelPopupShell>
  );
}

function RouteMapPopup({
  language,
  src,
  onClose,
}: {
  language: LanguageCode;
  src: string;
  onClose: () => void;
}) {
  const host = document.querySelector(".kiosk-frame") ?? document.body;

  return createPortal(
    <div
      className="absolute inset-0 z-[9999] flex items-center justify-center bg-black/45 p-[2cqw] pt-[8cqh]"
      onClick={onClose}
      role="presentation"
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-label={CITY_TOUR_COPY.fullRouteTitle[language]}
        className="flex max-h-[86cqh] w-[94cqw] flex-col overflow-hidden rounded-[1.2cqw] border border-slate-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shrink-0 border-b border-slate-100 px-[1cqw] py-[0.85cqh]">
          <h3
            className="text-[1.55cqh] font-bold"
            style={{ color: CITY_TOUR_PIN_COLOR }}
          >
            {CITY_TOUR_COPY.fullRouteTitle[language]}
          </h3>
        </div>
        <div className="min-h-0 flex-1 overflow-auto p-[0.7cqw]">
          <img
            src={src}
            alt={CITY_TOUR_COPY.fullRouteTitle[language]}
            draggable={false}
            className="block h-auto w-full max-w-full select-none"
          />
        </div>
        <div className="flex shrink-0 justify-end border-t border-slate-100 px-[1cqw] py-[0.85cqh]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[3.4cqh] min-w-[8cqw] rounded-[0.5cqw] bg-slate-100 px-[1.3cqw] text-[1.2cqh] font-semibold text-slate-700"
          >
            {CITY_TOUR_COPY.close[language]}
          </button>
        </div>
      </article>
    </div>,
    host,
  );
}

function FullTimetablePopup({
  language,
  onClose,
}: {
  language: LanguageCode;
  onClose: () => void;
}) {
  const host = document.querySelector(".kiosk-frame") ?? document.body;
  const [siteQr, setSiteQr] = useState<string | null>(null);
  const [downloadQr, setDownloadQr] = useState<string | null>(null);
  const winter = isCityTourWinterSeason();
  const stops = getCityTourStops();

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      QRCode.toDataURL(CITY_TOUR_SOURCE.timetable, { width: 140, margin: 1 }),
      QRCode.toDataURL(CITY_TOUR_SOURCE.leaflet, { width: 140, margin: 1 }),
    ]).then(([site, download]) => {
      if (cancelled) return;
      setSiteQr(site);
      setDownloadQr(download);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return createPortal(
    <div
      className="absolute inset-0 z-[9999] flex items-center justify-center bg-black/45 p-[2.5cqw]"
      onClick={onClose}
      role="presentation"
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-label={CITY_TOUR_COPY.fullTimetableTitle[language]}
        className="flex max-h-[90cqh] w-[92cqw] flex-col overflow-hidden rounded-[1.2cqw] border border-slate-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shrink-0 border-b border-slate-100 px-[1.3cqw] py-[1.05cqh]">
          <h3
            className="text-[1.7cqh] font-bold"
            style={{ color: CITY_TOUR_PIN_COLOR }}
          >
            {CITY_TOUR_COPY.fullTimetableTitle[language]}
          </h3>
        </div>
        <p className="shrink-0 px-[1.3cqw] py-[0.4cqh] text-center text-[0.85cqh] text-slate-500">
          {winter ? (
            <span className="font-semibold" style={{ color: CITY_TOUR_PIN_COLOR }}>
              {CITY_TOUR_COPY.winterScheduleHint[language]}
            </span>
          ) : (
            CITY_TOUR_COPY.extensionHint[language]
          )}{" "}
          · {CITY_TOUR_COPY.disclaimer[language]}
        </p>
        <div className="min-h-0 overflow-auto px-[0.7cqw] pb-[0.7cqh]">
          <TimetableTable
            language={language}
            stops={stops}
            highlightDowntown
            compact
          />
        </div>
        <div className="flex shrink-0 items-end justify-between gap-[0.98cqw] border-t border-slate-100 px-[1.3cqw] py-[0.85cqh]">
          <div className="flex min-w-0 flex-1 items-start justify-center gap-[17cqw]">
            <div className="flex flex-col items-center gap-[0.25cqh]">
              {siteQr ? (
                <img
                  src={siteQr}
                  alt={CITY_TOUR_COPY.qrTimetableSiteAlt[language]}
                  className="h-[9cqh] w-[16cqw] rounded-[0.12cqw] bg-white"
                />
              ) : (
                <div className="h-[9cqh] w-[16cqw] animate-pulse rounded-[0.12cqw] bg-slate-200" />
              )}
              <span className="max-w-[14cqw] text-center text-[0.85cqh] font-semibold leading-tight text-slate-600 break-keep">
                {CITY_TOUR_COPY.qrTimetableSite[language]}
              </span>
            </div>
            <div className="flex flex-col items-center gap-[0.25cqh]">
              {downloadQr ? (
                <img
                  src={downloadQr}
                  alt={CITY_TOUR_COPY.qrTimetableDownloadAlt[language]}
                  className="h-[9cqh] w-[16cqw] rounded-[0.12cqw] bg-white"
                />
              ) : (
                <div className="h-[9cqh] w-[16cqw] animate-pulse rounded-[0.12cqw] bg-slate-200" />
              )}
              <span className="max-w-[14cqw] text-center text-[0.85cqh] font-semibold leading-tight text-slate-600 break-keep">
                {CITY_TOUR_COPY.qrTimetableDownload[language]}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[3.4cqh] min-w-[8cqw] shrink-0 rounded-[0.45cqw] bg-slate-100 px-[1.3cqw] text-[1.2cqh] font-semibold text-slate-700"
          >
            {CITY_TOUR_COPY.close[language]}
          </button>
        </div>
      </article>
    </div>,
    host,
  );
}
