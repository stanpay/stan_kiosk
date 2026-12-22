import type { CSSProperties } from "react";
import {
  CityTourDongmunBannerBar,
  useDongmunCityTourBanner,
} from "./BusArrivalInfo";
import {
  CRUISE_ACCENT_COLOR,
  CRUISE_BUS_ICON_SRC,
  CRUISE_DIAGRAM_SRC,
  CRUISE_NOTE_COLOR,
  CRUISE_PAID_ROUTE_GROUPS,
  CRUISE_SHUTTLE_COPY,
} from "../data/transportCruise";
import type { LanguageCode } from "../lib/languages";

/** 원본 노선도 좌표(904.551 × 365pt)를 이미지 기준 백분율로 환산 */
const DIAGRAM_WIDTH = 904.551;
const DIAGRAM_HEIGHT = 365;

function at(x: number, y: number): CSSProperties {
  return {
    left: `${(x / DIAGRAM_WIDTH) * 100}%`,
    top: `${(y / DIAGRAM_HEIGHT) * 100}%`,
  };
}

function DiagramLabel({
  x,
  y,
  children,
  className = "",
  style,
  centered = true,
}: {
  x: number;
  y: number;
  children: string;
  className?: string;
  style?: CSSProperties;
  centered?: boolean;
}) {
  return (
    <span
      className={[
        "absolute w-max whitespace-pre-line leading-[1.15] break-keep",
        centered ? "-translate-x-1/2 text-center" : "",
        className,
      ].join(" ")}
      style={{ ...at(x, y), ...style }}
    >
      {children}
    </span>
  );
}

function StopLabel({
  x,
  y,
  area,
  name,
  language,
}: {
  x: number;
  y: number;
  area: string;
  name: string;
  language: LanguageCode;
}) {
  return (
    <DiagramLabel
      x={x}
      y={y}
      className={[
        "font-bold text-[#231916]",
        language === "en" ? "text-[2.35cqw]" : "text-[2.75cqw]",
      ].join(" ")}
    >
      {`${area}\n${name}`}
    </DiagramLabel>
  );
}

export default function CruiseShuttlePanel({
  language,
  active = true,
}: {
  language: LanguageCode;
  active?: boolean;
}) {
  const copy = CRUISE_SHUTTLE_COPY;
  const cityTourBanner = useDongmunCityTourBanner(active);
  const categorySize =
    language === "ko" || language === "zh"
      ? "text-[2.55cqw]"
      : language === "ja"
        ? "text-[1.55cqw]"
        : "text-[1.85cqw]";

  return (
    <div className="flex h-full min-h-0 flex-col justify-end overflow-hidden bg-white px-[1.1cqw] pb-[0.8cqh] pt-[1cqh]">
      <div
        className="relative w-full shrink-0"
        style={{
          aspectRatio: `${DIAGRAM_WIDTH} / ${DIAGRAM_HEIGHT}`,
          containerType: "inline-size",
        }}
      >
        <img
          src={CRUISE_DIAGRAM_SRC}
          alt={copy.diagramAlt[language]}
          draggable={false}
          className="block h-full w-full select-none"
        />

        <DiagramLabel
          x={104.2}
          y={37}
          centered={false}
          className={[
            "whitespace-nowrap font-bold text-[#231916]",
            language === "en" ? "text-[3.15cqw]" : "text-[3.45cqw]",
          ].join(" ")}
        >
          {copy.diagramTitle[language]}
        </DiagramLabel>

        <DiagramLabel
          x={589.3}
          y={language === "ko" || language === "zh" ? 158 : 160}
          className={`font-medium text-[#3a3533] ${categorySize}`}
        >
          {copy.categoriesStop2[language]}
        </DiagramLabel>
        <DiagramLabel
          x={787.8}
          y={language === "ko" || language === "zh" ? 160 : 162}
          className={`font-medium text-[#3a3533] ${categorySize}`}
        >
          {copy.categoriesStop3[language]}
        </DiagramLabel>

        <DiagramLabel
          x={681.9}
          y={language === "ko" ? 251 : 247}
          className={[
            "font-medium",
            language === "ko" ? "text-[1.75cqw]" : "text-[1.45cqw]",
          ].join(" ")}
          style={{ color: CRUISE_NOTE_COLOR }}
        >
          {copy.alternativeStop[language]}
        </DiagramLabel>

        <StopLabel
          x={126.7}
          y={282}
          area={copy.stopArea[language]}
          name={copy.stop1[language]}
          language={language}
        />
        <StopLabel
          x={593.4}
          y={282}
          area={copy.stopArea[language]}
          name={copy.stop2[language]}
          language={language}
        />
        <StopLabel
          x={774}
          y={282}
          area={copy.stopArea[language]}
          name={copy.stop3[language]}
          language={language}
        />
      </div>

      <section className="mt-[0.35cqh] flex shrink-0 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center gap-[1.1cqw]">
          <img
            src={CRUISE_BUS_ICON_SRC}
            alt=""
            draggable={false}
            className="h-[3.5cqh] w-auto select-none"
          />
          <h2 className="text-[2.05cqh] font-bold leading-none text-[#3a3533]">
            {copy.routesTitle[language]}
          </h2>
        </div>

        <div className="mt-[0.35cqh] flex shrink-0 flex-col">
          <CityTourDongmunBannerBar
            language={language}
            banner={cityTourBanner}
            className="min-h-[6cqh] !py-[1.35cqh] !text-[1.7cqh]"
          />
        </div>

        <div className="mt-[0.7cqh] flex flex-col gap-[0.7cqh] pl-[3.2cqw] text-[#3a3533]">
          <div>
            <h3 className="text-[2.25cqh] font-bold leading-tight">
              - {copy.freeShuttle[language]}
            </h3>
            <p
              className={[
                "mt-[0.35cqh] font-medium leading-snug break-keep",
                language === "en" ? "text-[1.65cqh]" : "text-[2cqh]",
              ].join(" ")}
            >
              {copy.freeShuttleRoute[language]}
            </p>
          </div>

          <h3 className="text-[1.6cqh] font-bold leading-tight">
            - {copy.paidBus[language]}
          </h3>

          {CRUISE_PAID_ROUTE_GROUPS.map((group) => (
            <div key={group.id}>
              <h4
                className={[
                  "font-semibold leading-tight break-keep",
                  language === "en" ? "text-[1.3cqh]" : "text-[1.45cqh]",
                ].join(" ")}
                style={{ color: CRUISE_ACCENT_COLOR }}
              >
                - {group.heading[language]}
              </h4>
              <div className="mt-[0.15cqh] flex flex-col gap-[0.25cqh]">
                {group.lines.map((line) => (
                  <p
                    key={line.id}
                    className={[
                      "leading-snug break-keep",
                      language === "en" ? "text-[1.18cqh]" : "text-[1.32cqh]",
                    ].join(" ")}
                  >
                    {line.segments[language].map((segment, index) => (
                      <span
                        key={`${line.id}-${index}`}
                        style={
                          segment.accent
                            ? { color: CRUISE_ACCENT_COLOR }
                            : undefined
                        }
                      >
                        {segment.text}
                      </span>
                    ))}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
