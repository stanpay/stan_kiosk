import { useEffect, useState } from "react";
import {
  BUS_HEADERS,
  BUS_REFRESH_MS,
  BUS_TYPE_COLOR,
  formatBusEta,
  routeTypeOf,
  type BusRouteType,
  type BusStopGroup,
} from "../data/transportBus";
import { CITY_TOUR_COPY, CITY_TOUR_PIN_COLOR } from "../data/cityTour";
import type { LanguageCode } from "../lib/languages";
import {
  fetchBusArrivals,
  getCachedBusArrivals,
  mapArrivalsToCorridors,
  type BusArrivalsByStation,
  type CorridorSoonest,
} from "../services/jejuBus";
import {
  getDongmunCityTourBanner,
  type CityTourDongmunBanner,
} from "../services/cityTourBus";

export function useBusArrivals(active: boolean) {
  const cached = getCachedBusArrivals();
  const [arrivals, setArrivals] = useState<BusArrivalsByStation | null>(
    () => cached,
  );
  const [loading, setLoading] = useState(() => !cached);
  const [error, setError] = useState(false);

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

  return { arrivals, loading, error };
}

export function useDongmunCityTourBanner(active: boolean) {
  const [cityTourBanner, setCityTourBanner] =
    useState<CityTourDongmunBanner>(() => getDongmunCityTourBanner());

  useEffect(() => {
    const tick = () => setCityTourBanner(getDongmunCityTourBanner());
    tick();
    if (!active) return;
    const id = window.setInterval(tick, BUS_REFRESH_MS);
    return () => window.clearInterval(id);
  }, [active]);

  return cityTourBanner;
}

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

export function CityTourDongmunBannerBar({
  language,
  banner,
  className,
}: {
  language: LanguageCode;
  banner: CityTourDongmunBanner;
  /** 화면별로 배너 높이·글자 크기를 바꿀 때 사용 */
  className?: string;
}) {
  return (
    <div
      className={[
        "mt-[0.45cqh] flex shrink-0 flex-wrap items-center justify-center gap-x-[1.2cqw] gap-y-[0.25cqh] rounded-[0.55cqw] px-[1cqw] py-[0.55cqh] text-[1.25cqh] text-white",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ backgroundColor: CITY_TOUR_PIN_COLOR }}
    >
      <span className="font-bold whitespace-nowrap">
        {CITY_TOUR_COPY.tab[language]}
      </span>
      {banner.ended ? (
        <span className="font-extrabold">
          {banner.mondayClosed
            ? CITY_TOUR_COPY.mondayClosed[language]
            : CITY_TOUR_COPY.liveEnded[language]}
        </span>
      ) : (
        <>
          {banner.scheduled ? (
            <span className="whitespace-nowrap">
              <span className="font-semibold opacity-90">
                {CITY_TOUR_COPY.bannerSched[language]}
              </span>{" "}
              <span className="font-extrabold tabular-nums">
                {banner.scheduled}
              </span>
            </span>
          ) : null}
          {banner.minutes != null ? (
            <span className="whitespace-nowrap">
              {banner.minutes <= 1 ? (
                <span className="font-extrabold">
                  {formatBusEta(banner.minutes, language)}
                </span>
              ) : (
                <>
                  <span className="font-semibold opacity-90">
                    {CITY_TOUR_COPY.bannerRemain[language]}
                  </span>{" "}
                  <span className="font-extrabold tabular-nums">
                    {formatBusEta(banner.minutes, language)}
                  </span>
                </>
              )}
            </span>
          ) : null}
        </>
      )}
    </div>
  );
}

export function BusStopGroupTable({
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
