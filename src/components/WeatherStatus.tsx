import AirFaceIcon from "./AirFaceIcon";
import WeatherIcon from "./WeatherIcon";
import { useLanguage } from "../contexts/LanguageContext";
import type { LanguageCode } from "../lib/languages";
import type { AirGrade } from "../types/weather";
import useWeatherStatus from "../hooks/useWeatherStatus";

const AIR_NAMES = {
  pm10: {
    ko: "미세",
    en: "PM10",
    ja: "微細",
    zh: "细尘",
  },
  pm25: {
    ko: "초미세",
    en: "PM2.5",
    ja: "微小",
    zh: "超细",
  },
  ozone: {
    ko: "오존",
    en: "O3",
    ja: "オゾン",
    zh: "臭氧",
  },
} as const satisfies Record<string, Record<LanguageCode, string>>;

const GRADE_LABELS: Record<AirGrade, Record<LanguageCode, string>> = {
  1: { ko: "좋음", en: "Good", ja: "良い", zh: "良" },
  2: { ko: "보통", en: "Fair", ja: "普通", zh: "一般" },
  3: { ko: "나쁨", en: "Bad", ja: "悪い", zh: "差" },
  4: { ko: "매우나쁨", en: "Very Bad", ja: "非常に悪い", zh: "很差" },
};

const ARIA_LABEL: Record<LanguageCode, string> = {
  ko: "날씨 및 대기질",
  en: "Weather and air quality",
  ja: "天気と大気質",
  zh: "天气与空气质量",
};

export default function WeatherStatus() {
  const { language } = useLanguage();
  const { data, loading, error } = useWeatherStatus();

  const airItems = [
    { key: "pm10" as const, grade: data.pm10.grade },
    { key: "pm25" as const, grade: data.pm25.grade },
    { key: "ozone" as const, grade: data.ozone.grade },
  ];

  return (
    <div
      className="flex h-full items-center gap-[2.4cqw] whitespace-nowrap text-slate-800"
      aria-label={ARIA_LABEL[language]}
      title={
        error
          ? `날씨 불러오기 실패: ${error}`
          : data.source === "mock"
            ? "목업 데이터 (API 키 또는 연동 확인)"
            : data.updatedAt
              ? `갱신: ${data.updatedAt}`
              : undefined
      }
    >
      <div className="flex h-[86%] shrink-0 flex-col justify-between py-[0.4cqh]">
        {airItems.map((item) => {
          const name = AIR_NAMES[item.key][language];
          const gradeLabel = GRADE_LABELS[item.grade][language];

          return (
            <div
              key={item.key}
              className="grid h-[2.6cqh] grid-cols-[5.6cqw_2.4cqh] items-center gap-x-[0.8cqw]"
            >
              <span className="text-right text-[1.3cqh] leading-none text-slate-600">
                {name}
              </span>
              <AirFaceIcon
                grade={item.grade}
                className="h-[2.2cqh] w-[2.2cqh] justify-self-start"
              />
              <span className="sr-only">
                {name} {gradeLabel}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex shrink-0 flex-col items-center justify-center gap-[0.45cqh]">
        <span
          className={[
            "text-[2.1cqh] font-semibold tabular-nums leading-none",
            loading ? "opacity-60" : "",
          ].join(" ")}
        >
          {data.temperature == null ? "--" : `${Math.round(data.temperature)}`}
          °C
        </span>
        <WeatherIcon condition={data.condition} className="h-[3.8cqh] w-[3.8cqh]" />
      </div>
    </div>
  );
}
