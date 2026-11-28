import { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import type { LanguageCode } from "../lib/languages";
import {
  BUS_HEADERS,
  BUS_LEGEND,
  BUS_REFRESH_MS,
  BUS_ROUTES,
  BUS_TYPE_COLOR,
  formatBusEta,
} from "../data/transportBus";
import {
  TAXI_COPY,
  TAXI_DESTINATIONS,
  TAXI_REFRESH_MS,
  formatTaxiDuration,
  formatTaxiFare,
} from "../data/transportTaxi";
import {
  fetchDongmunBusArrivals,
  getCachedDongmunBusArrivals,
  mapArrivalsToRoutes,
} from "../services/jejuBus";
import {
  fetchTaxiEtas,
  getCachedTaxiEtas,
} from "../services/kakaoTaxiEta";

type TransportTab = "bus" | "taxi";

const TAB_LABELS: Record<TransportTab, Record<LanguageCode, string>> = {
  bus: {
    ko: "버스정보",
    en: "Bus Info",
    ja: "バス情報",
    zh: "巴士信息",
  },
  taxi: {
    ko: "택시정보",
    en: "Taxi Info",
    ja: "タクシー情報",
    zh: "出租车信息",
  },
};

const TABS: TransportTab[] = ["bus", "taxi"];

const HEADER_TEAL = "bg-[#4db6ac] text-white";

function LiveBadge({ label }: { label: string }) {
  return (
    <span className="mt-[0.15cqh] block text-[0.95cqh] font-medium leading-none text-white/85">
      {label}
    </span>
  );
}

export default function TransportPage({ active = true }: { active?: boolean }) {
  const { language } = useLanguage();
  const [tab, setTab] = useState<TransportTab>("bus");

  return (
    <section className="flex h-full min-h-0 w-full flex-col gap-[1cqh]">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[0.9cqw] bg-white ring-1 ring-slate-200/80">
        {tab === "bus" ? (
          <BusPanel language={language} active={active} />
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
          const active = id === tab;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={[
                "min-h-[4.4cqh] flex-1 rounded-[0.7cqw] px-[1cqw] text-[1.7cqh] font-semibold transition-colors",
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50",
              ].join(" ")}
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
  const cached = getCachedDongmunBusArrivals();
  const [northEta, setNorthEta] = useState<Record<string, number>>(() =>
    cached ? mapArrivalsToRoutes(cached.north.arrivals) : {},
  );
  const [southEta, setSouthEta] = useState<Record<string, number>>(() =>
    cached ? mapArrivalsToRoutes(cached.south.arrivals) : {},
  );
  const [loading, setLoading] = useState(() => !cached);

  useEffect(() => {
    let cancelled = false;

    const apply = (
      data: NonNullable<ReturnType<typeof getCachedDongmunBusArrivals>>,
    ) => {
      setNorthEta(mapArrivalsToRoutes(data.north.arrivals));
      setSouthEta(mapArrivalsToRoutes(data.south.arrivals));
      setLoading(false);
    };

    const load = async (force: boolean) => {
      try {
        const data = await fetchDongmunBusArrivals(
          force ? { force: true } : undefined,
        );
        if (cancelled) return;
        apply(data);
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

    const id = window.setInterval(() => void load(true), BUS_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [active]);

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

      <div className="min-h-0 flex-1 overflow-hidden">
        <table className="h-full w-full table-fixed border-collapse text-center text-[1.1cqh] leading-tight text-slate-800 [&_th]:overflow-hidden [&_th]:align-middle [&_td]:overflow-hidden [&_td]:align-middle">
          <colgroup>
            <col className="w-[16%]" />
            <col className="w-[48%]" />
            <col className="w-[18%]" />
            <col className="w-[18%]" />
          </colgroup>
          <thead>
            <tr className={HEADER_TEAL}>
              <th className="px-[0.35cqw] py-[0.5cqh] font-semibold">
                {BUS_HEADERS.route[language]}
              </th>
              <th className="px-[0.35cqw] py-[0.5cqh] font-semibold">
                {BUS_HEADERS.stops[language]}
              </th>
              <th className="px-[0.3cqw] py-[0.4cqh] font-semibold leading-tight">
                {BUS_HEADERS.northEta[language]}
                <LiveBadge label={BUS_HEADERS.live[language]} />
              </th>
              <th className="px-[0.3cqw] py-[0.4cqh] font-semibold leading-tight">
                {BUS_HEADERS.southEta[language]}
                <LiveBadge label={BUS_HEADERS.live[language]} />
              </th>
            </tr>
          </thead>
          <tbody>
            {BUS_ROUTES.map((row) => {
              const groupFirstIndex = BUS_ROUTES.findIndex(
                (r) => r.stopsGroup === row.stopsGroup,
              );
              const zebra = groupFirstIndex % 2 === 0;

              return (
                <tr
                  key={row.id}
                  className={zebra ? "bg-white" : "bg-slate-50"}
                >
                  <td className="px-[0.3cqw] py-[0.15cqh] font-semibold">
                    <span className="inline-flex max-w-full items-center justify-center gap-[0.2cqw]">
                      <span
                        className="inline-flex h-[1.3cqh] w-[1.3cqh] shrink-0 items-center justify-center rounded-full text-[0.65cqh] font-bold text-white"
                        style={{ backgroundColor: BUS_TYPE_COLOR[row.type] }}
                      >
                        B
                      </span>
                      <span className="whitespace-nowrap">
                        {row.label[language]}
                      </span>
                    </span>
                  </td>
                  {row.stopsRowSpan > 0 ? (
                    <td
                      rowSpan={row.stopsRowSpan}
                      className="px-[0.45cqw] py-[0.2cqh] text-[1.05cqh] leading-snug break-keep"
                    >
                      {row.stops[language]}
                    </td>
                  ) : null}
                  <td className="px-[0.3cqw] py-[0.2cqh] text-[1.25cqh] font-semibold text-teal-700">
                    {loading ? "…" : formatBusEta(northEta[row.id], language)}
                  </td>
                  <td className="px-[0.3cqw] py-[0.2cqh] text-[1.25cqh] font-semibold text-teal-700">
                    {loading ? "…" : formatBusEta(southEta[row.id], language)}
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
        <h2 className="text-[1.9cqh] font-bold leading-tight text-slate-900">
          {TAXI_COPY.title[language]}
        </h2>
        <p className="mt-[0.25cqh] text-[1.1cqh] leading-tight text-slate-500">
          {TAXI_COPY.disclaimer[language]}
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <table className="h-full w-full table-fixed border-collapse text-center text-[1.35cqh] leading-tight text-slate-800 [&_th]:align-middle [&_td]:align-middle">
          <colgroup>
            <col className="w-[40%]" />
            <col className="w-[30%]" />
            <col className="w-[30%]" />
          </colgroup>
          <thead>
            <tr className={HEADER_TEAL}>
              <th className="px-[1cqw] py-[0.7cqh] font-semibold">
                {TAXI_COPY.destination[language]}
              </th>
              <th className="px-[0.6cqw] py-[0.55cqh] font-semibold leading-tight">
                {TAXI_COPY.fare[language]}
                <LiveBadge label={TAXI_COPY.live[language]} />
              </th>
              <th className="px-[0.6cqw] py-[0.55cqh] font-semibold leading-tight">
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
                  <td className="px-[1cqw] py-[0.55cqh] text-[1.45cqh] font-semibold break-keep">
                    {row.name[language]}
                  </td>
                  <td className="whitespace-nowrap px-[0.6cqw] py-[0.55cqh] text-[1.85cqh] font-semibold tabular-nums">
                    {fare}
                  </td>
                  <td className="whitespace-nowrap px-[0.6cqw] py-[0.55cqh] text-[1.85cqh] font-semibold tabular-nums text-teal-700">
                    {duration}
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
