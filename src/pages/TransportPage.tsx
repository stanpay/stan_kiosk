import { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import type { LanguageCode } from "../lib/languages";
import {
  BUS_HEADERS,
  BUS_LEGEND,
  BUS_REFRESH_MS,
  BUS_STOP_GROUPS,
  BUS_TYPE_COLOR,
  formatBusEta,
  routeTypeOf,
  type BusRouteType,
  type BusStopGroup,
} from "../data/transportBus";
import {
  TAXI_COPY,
  TAXI_DESTINATIONS,
  TAXI_PIN_COLOR,
  TAXI_REFRESH_MS,
  formatTaxiDuration,
  formatTaxiFare,
} from "../data/transportTaxi";
import {
  fetchBusArrivals,
  getCachedBusArrivals,
  mapArrivalsToCorridors,
  type BusArrivalsByStation,
  type CorridorSoonest,
} from "../services/jejuBus";
import {
  fetchTaxiEtas,
  getCachedTaxiEtas,
} from "../services/kakaoTaxiEta";
import BusStopMapView from "../components/BusStopMapView";
import CityTourPanel from "../components/CityTourPanel";
import { CITY_TOUR_COPY, CITY_TOUR_PIN_COLOR } from "../data/cityTour";
import {
  getDongmunCityTourBanner,
  type CityTourDongmunBanner,
} from "../services/cityTourBus";

type TransportTab = "bus" | "stops" | "cityTour" | "taxi";

const TAB_LABELS: Record<TransportTab, Record<LanguageCode, string>> = {
  bus: {
    ko: "버스정보",
    en: "Bus Info",
    ja: "バス情報",
    zh: "巴士信息",
  },
  stops: {
    ko: "정류장",
    en: "Stops",
    ja: "停留所",
    zh: "车站",
  },
  cityTour: CITY_TOUR_COPY.tab,
  taxi: {
    ko: "택시정보",
    en: "Taxi Info",
    ja: "タクシー情報",
    zh: "出租车信息",
  },
};

const TABS: TransportTab[] = ["bus", "cityTour", "stops", "taxi"];

/** 탭 활성 색 — 지도 핀과 맞춤 (버스=동문 틸) */
const TAB_ACTIVE_STYLE: Record<TransportTab, string> = {
  bus: "bg-[#0d9488] text-white shadow-sm",
  stops: "bg-slate-900 text-white shadow-sm",
  cityTour: "text-white shadow-sm",
  taxi: "text-white shadow-sm",
};

function LiveBadge({ label }: { label: string }) {
  return (
    <span className="mt-[0.15cqh] block text-[0.95cqh] font-medium leading-none text-white/85">
      {label}
    </span>
  );
}

function RouteTypeMark({ type }: { type: BusRouteType }) {
  return (
    <span
      className="inline-flex h-[1.25cqh] w-[1.25cqh] shrink-0 items-center justify-center rounded-full text-[0.6cqh] font-bold text-white"
      style={{ backgroundColor: BUS_TYPE_COLOR[type] }}
    >
      B
    </span>
  );
}

function RouteNoLine({ no, type }: { no: string; type: BusRouteType }) {
  return (
    <span className="inline-flex items-center justify-center gap-[0.2cqw] whitespace-nowrap text-black">
      <RouteTypeMark type={type} />
      <span>{no}</span>
    </span>
  );
}

function SoonestEtaCell({
  loading,
  soonest,
  routeType,
  language,
  accentColor,
}: {
  loading: boolean;
  soonest?: CorridorSoonest;
  routeType: BusRouteType;
  language: LanguageCode;
  accentColor: string;
}) {
  if (loading) {
    return <span className="text-black">…</span>;
  }
  if (!soonest) {
    return <span className="text-black">—</span>;
  }
  return (
    <span className="inline-flex flex-col items-center justify-center gap-[0.1cqh]">
      <RouteNoLine no={soonest.routeNo} type={routeType} />
      <span
        className="text-[1.15cqh] font-semibold leading-none"
        style={{ color: accentColor }}
      >
        {formatBusEta(soonest.minutes, language)}
      </span>
    </span>
  );
}

function etasFromCache(
  cached: BusArrivalsByStation | null,
  group: BusStopGroup,
): {
  sideA: Record<string, CorridorSoonest>;
  sideB: Record<string, CorridorSoonest>;
} {
  if (!cached) return { sideA: {}, sideB: {} };
  return {
    sideA: mapArrivalsToCorridors(
      cached[group.sideA.id]?.arrivals ?? [],
      group.corridors,
    ),
    sideB: mapArrivalsToCorridors(
      cached[group.sideB.id]?.arrivals ?? [],
      group.corridors,
    ),
  };
}

export default function TransportPage({ active = true }: { active?: boolean }) {
  const { language } = useLanguage();
  const [tab, setTab] = useState<TransportTab>("bus");

  return (
    <section className="flex h-full min-h-0 w-full flex-col gap-[0.35cqh]">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[0.9cqw] bg-white ring-1 ring-slate-200/80">
        {tab === "bus" ? (
          <BusPanel language={language} active={active} />
        ) : tab === "stops" ? (
          <BusStopMapView active={active} />
        ) : tab === "cityTour" ? (
          <CityTourPanel language={language} active={active} />
        ) : (
          <TaxiPanel language={language} active={active} />
        )}
      </div>

      <div
        className="flex w-full shrink-0 gap-[0.7cqw]"
        role="tablist"
        aria-label="교통정보 분류"
      >
        {TABS.map((id) => {
          const selected = id === tab;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(id)}
              className={[
                "min-h-[4.4cqh] flex-1 rounded-[0.7cqw] px-[1cqw] text-[1.55cqh] font-semibold transition-colors",
                selected
                  ? TAB_ACTIVE_STYLE[id]
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50",
              ].join(" ")}
              style={
                selected && id === "taxi"
                  ? { backgroundColor: TAXI_PIN_COLOR }
                  : selected && id === "cityTour"
                    ? { backgroundColor: CITY_TOUR_PIN_COLOR }
                    : undefined
              }
            >
              {TAB_LABELS[id][language]}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function BusPanel({
  language,
  active,
}: {
  language: LanguageCode;
  active: boolean;
}) {
  const cached = getCachedBusArrivals();
  const [arrivals, setArrivals] = useState<BusArrivalsByStation | null>(
    () => cached,
  );
  const [loading, setLoading] = useState(() => !cached);
  const [error, setError] = useState(false);
  const [cityTourBanner, setCityTourBanner] =
    useState<CityTourDongmunBanner>(() => getDongmunCityTourBanner());

  useEffect(() => {
    let cancelled = false;

    const load = async (force: boolean) => {
      try {
        const data = await fetchBusArrivals(
          force ? { force: true } : undefined,
        );
        if (cancelled) return;
        setArrivals(data);
        setError(false);
        setLoading(false);
      } catch {
        if (cancelled) return;
        setError(true);
        setLoading(false);
      }
    };

    void load(false);
    if (!active) {
      return () => {
        cancelled = true;
      };
    }

    const id = window.setInterval(() => void load(true), BUS_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [active]);

  useEffect(() => {
    const tick = () => setCityTourBanner(getDongmunCityTourBanner());
    tick();
    if (!active) return;
    const id = window.setInterval(tick, BUS_REFRESH_MS);
    return () => window.clearInterval(id);
  }, [active]);

  const errorLabel =
    language === "en"
      ? "Could not load bus arrivals"
      : language === "ja"
        ? "バス到着情報を取得できませんでした"
        : language === "zh"
          ? "无法加载公交到站信息"
          : "버스 도착 정보를 불러오지 못했습니다";

  return (
    <div className="flex h-full min-h-0 flex-col gap-[0.6cqh] overflow-hidden p-[0.9cqw]">
      <div className="flex shrink-0 flex-nowrap items-center justify-center gap-x-[1.1cqw] overflow-hidden">
        {BUS_LEGEND.map((item) => (
          <div
            key={item.key}
            className="flex shrink-0 items-center gap-[0.3cqw] text-[1.1cqh] text-slate-700"
          >
            <span
              className="inline-flex h-[1.7cqh] min-w-[1.7cqh] items-center justify-center rounded-full px-[0.2cqw] text-[0.85cqh] font-bold text-white"
              style={{ backgroundColor: item.color }}
            >
              {item.mark}
            </span>
            <span className="whitespace-nowrap">{item.label[language]}</span>
          </div>
        ))}
      </div>

      {error && !arrivals ? (
        <p className="shrink-0 text-center text-[1.2cqh] text-rose-600">
          {errorLabel}
        </p>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col gap-[0.7cqh] overflow-hidden">
        {BUS_STOP_GROUPS.map((group) => (
          <div
            key={group.id}
            className={`flex min-h-0 flex-col overflow-hidden ${
              group.id === "dongmun" ? "flex-[3]" : "flex-[1.4]"
            }`}
          >
            <BusStopGroupTable
              group={group}
              language={language}
              loading={loading}
              arrivals={arrivals}
              flexClass="min-h-0 flex-1"
            />
            {group.id === "dongmun" ? (
              <div
                className="mt-[0.45cqh] flex shrink-0 flex-wrap items-center justify-center gap-x-[1.2cqw] gap-y-[0.25cqh] rounded-[0.55cqw] px-[1cqw] py-[0.55cqh] text-[1.25cqh] text-white"
                style={{ backgroundColor: CITY_TOUR_PIN_COLOR }}
              >
                <span className="font-bold whitespace-nowrap">
                  {CITY_TOUR_COPY.tab[language]}
                </span>
                {cityTourBanner.ended ? (
                  <span className="font-extrabold">
                    {cityTourBanner.mondayClosed
                      ? CITY_TOUR_COPY.mondayClosed[language]
                      : CITY_TOUR_COPY.liveEnded[language]}
                  </span>
                ) : (
                  <>
                    {cityTourBanner.scheduled ? (
                      <span className="whitespace-nowrap">
                        <span className="font-semibold opacity-90">
                          {CITY_TOUR_COPY.bannerSched[language]}
                        </span>{" "}
                        <span className="font-extrabold tabular-nums">
                          {cityTourBanner.scheduled}
                        </span>
                      </span>
                    ) : null}
                    {cityTourBanner.minutes != null ? (
                      <span className="whitespace-nowrap">
                        {cityTourBanner.minutes <= 1 ? (
                          <span className="font-extrabold">
                            {formatBusEta(cityTourBanner.minutes, language)}
                          </span>
                        ) : (
                          <>
                            <span className="font-semibold opacity-90">
                              {CITY_TOUR_COPY.bannerRemain[language]}
                            </span>{" "}
                            <span className="font-extrabold tabular-nums">
                              {formatBusEta(cityTourBanner.minutes, language)}
                            </span>
                          </>
                        )}
                      </span>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function BusStopGroupTable({
  group,
  language,
  loading,
  arrivals,
  flexClass = "flex-1",
}: {
  group: BusStopGroup;
  language: LanguageCode;
  loading: boolean;
  arrivals: BusArrivalsByStation | null;
  flexClass?: string;
}) {
  const { sideA, sideB } = etasFromCache(arrivals, group);

  return (
    <div className={`flex min-h-0 ${flexClass} flex-col overflow-hidden`}>
      <h3
        className="mb-[0.35cqh] shrink-0 text-center text-[1.35cqh] font-bold"
        style={{ color: group.pinColor }}
      >
        {group.title[language]}
      </h3>
      <div className="min-h-0 flex-1 overflow-hidden">
        <table className="h-full w-full table-fixed border-collapse text-center text-[1.1cqh] leading-tight text-slate-800 [&_th]:overflow-hidden [&_th]:align-middle [&_td]:overflow-hidden [&_td]:align-middle">
          <colgroup>
            <col className="w-[14%]" />
            <col className="w-[48%]" />
            <col className="w-[19%]" />
            <col className="w-[19%]" />
          </colgroup>
          <thead>
            <tr className="text-white" style={{ backgroundColor: group.pinColor }}>
              <th className="px-[0.35cqw] py-[0.45cqh] font-semibold">
                {BUS_HEADERS.route[language]}
              </th>
              <th className="px-[0.35cqw] py-[0.45cqh] font-semibold">
                {BUS_HEADERS.stops[language]}
              </th>
              <th className="px-[0.3cqw] py-[0.35cqh] font-semibold leading-tight">
                {group.sideA.name[language]}
                <LiveBadge label={BUS_HEADERS.live[language]} />
              </th>
              <th className="px-[0.3cqw] py-[0.35cqh] font-semibold leading-tight">
                {group.sideB.name[language]}
                <LiveBadge label={BUS_HEADERS.live[language]} />
              </th>
            </tr>
          </thead>
          <tbody>
            {group.corridors.map((row, index) => {
              const soonA = sideA[row.id];
              const soonB = sideB[row.id];
              const zebra = index % 2 === 0;

              return (
                <tr
                  key={row.id}
                  className={zebra ? "bg-white" : "bg-slate-50"}
                >
                  <td className="px-[0.25cqw] py-[0.15cqh] font-semibold">
                    <span className="inline-flex flex-col items-center justify-center gap-[0.45cqh]">
                      {row.routes.map((item) => (
                        <RouteNoLine
                          key={item.no}
                          no={item.no}
                          type={item.type}
                        />
                      ))}
                    </span>
                  </td>
                  <td className="px-[0.45cqw] py-[0.2cqh] text-[1.05cqh] leading-snug break-keep">
                    {row.stops[language]}
                  </td>
                  <td className="px-[0.25cqw] py-[0.15cqh] font-semibold">
                    <SoonestEtaCell
                      loading={loading}
                      soonest={soonA}
                      routeType={routeTypeOf(row, soonA?.routeNo ?? "")}
                      language={language}
                      accentColor={group.pinColor}
                    />
                  </td>
                  <td className="px-[0.25cqw] py-[0.15cqh] font-semibold">
                    <SoonestEtaCell
                      loading={loading}
                      soonest={soonB}
                      routeType={routeTypeOf(row, soonB?.routeNo ?? "")}
                      language={language}
                      accentColor={group.pinColor}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function taxiResultsToLive(
  results: NonNullable<ReturnType<typeof getCachedTaxiEtas>>,
): Record<string, { durationMin: number | null; fareWon: number | null }> {
  const next: Record<
    string,
    { durationMin: number | null; fareWon: number | null }
  > = {};
  for (const item of results) {
    next[item.key] = {
      durationMin: item.durationMin,
      fareWon: item.fareWon,
    };
  }
  return next;
}

function TaxiPanel({
  language,
  active,
}: {
  language: LanguageCode;
  active: boolean;
}) {
  const cached = getCachedTaxiEtas();
  const [live, setLive] = useState<
    Record<string, { durationMin: number | null; fareWon: number | null }>
  >(() => (cached ? taxiResultsToLive(cached) : {}));
  const [loading, setLoading] = useState(() => !cached);

  useEffect(() => {
    let cancelled = false;

    const load = async (force: boolean) => {
      try {
        const results = await fetchTaxiEtas(
          force ? { force: true } : undefined,
        );
        if (cancelled) return;
        setLive(taxiResultsToLive(results));
        setLoading(false);
      } catch {
        if (cancelled) return;
        setLoading(false);
      }
    };

    void load(false);
    if (!active) {
      return () => {
        cancelled = true;
      };
    }

    const id = window.setInterval(() => void load(true), TAXI_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [active]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-[0.6cqh] overflow-hidden p-[0.9cqw]">
      <div className="shrink-0 text-center">
        <h2
          className="text-[1.9cqh] font-bold leading-tight"
          style={{ color: TAXI_PIN_COLOR }}
        >
          {TAXI_COPY.title[language]}
        </h2>
        <p className="mt-[0.25cqh] text-[1.1cqh] leading-tight text-slate-500">
          {TAXI_COPY.disclaimer[language]}
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <table className="h-full w-full table-fixed border-collapse text-center text-[1.35cqh] leading-tight text-slate-800 [&_th]:overflow-hidden [&_th]:align-middle [&_td]:overflow-hidden [&_td]:align-middle">
          <colgroup>
            <col className="w-[36%]" />
            <col className="w-[40%]" />
            <col className="w-[24%]" />
          </colgroup>
          <thead>
            <tr className="text-white" style={{ backgroundColor: TAXI_PIN_COLOR }}>
              <th className="px-[0.7cqw] py-[0.7cqh] font-semibold">
                {TAXI_COPY.destination[language]}
              </th>
              <th className="px-[0.35cqw] py-[0.55cqh] font-semibold leading-tight">
                {TAXI_COPY.fare[language]}
                <LiveBadge label={TAXI_COPY.live[language]} />
              </th>
              <th className="px-[0.35cqw] py-[0.55cqh] font-semibold leading-tight">
                {TAXI_COPY.duration[language]}
                <LiveBadge label={TAXI_COPY.live[language]} />
              </th>
            </tr>
          </thead>
          <tbody>
            {TAXI_DESTINATIONS.map((row, index) => {
              const eta = live[row.id];
              const fare = loading
                ? "…"
                : formatTaxiFare(
                    eta?.fareWon,
                    language,
                    row.fallbackFare[language],
                  );
              const duration = loading
                ? "…"
                : formatTaxiDuration(
                    eta?.durationMin,
                    row.fallbackDuration[language],
                  );

              return (
                <tr
                  key={row.id}
                  className={index % 2 === 0 ? "bg-slate-50" : "bg-white"}
                >
                  <td className="px-[0.7cqw] py-[0.55cqh] text-[1.45cqh] font-semibold break-keep">
                    {row.name[language]}
                  </td>
                  <td className="px-[0.3cqw] py-[0.55cqh] text-[1.35cqh] font-semibold tabular-nums">
                    <span className="block overflow-hidden text-ellipsis whitespace-nowrap">
                      {fare}
                    </span>
                  </td>
                  <td
                    className="px-[0.3cqw] py-[0.55cqh] text-[1.35cqh] font-semibold tabular-nums"
                    style={{ color: TAXI_PIN_COLOR }}
                  >
                    <span className="block overflow-hidden text-ellipsis whitespace-nowrap">
                      {duration}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
