import { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import type { LanguageCode } from "../lib/languages";

const WEEKDAYS: Record<LanguageCode, readonly string[]> = {
  ko: ["일", "월", "화", "수", "목", "금", "토"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  ja: ["日", "月", "火", "水", "木", "金", "土"],
  zh: ["日", "一", "二", "三", "四", "五", "六"],
};

const PERIOD: Record<LanguageCode, { am: string; pm: string }> = {
  ko: { am: "오전", pm: "오후" },
  en: { am: "AM", pm: "PM" },
  ja: { am: "午前", pm: "午後" },
  zh: { am: "上午", pm: "下午" },
};

function formatDate(date: Date, language: LanguageCode) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const weekday = WEEKDAYS[language][date.getDay()];
  return `${y}. ${m}. ${d}. ${weekday}`;
}

function formatTime(date: Date, language: LanguageCode) {
  const hours = date.getHours();
  const period = hours < 12 ? PERIOD[language].am : PERIOD[language].pm;
  const hour12 = hours % 12 || 12;
  const minute = String(date.getMinutes()).padStart(2, "0");
  return { period, clock: `${hour12}:${minute}` };
}

export default function CurrentTime() {
  const { language } = useLanguage();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const { period, clock } = formatTime(now, language);

  return (
    <time
      dateTime={now.toISOString()}
      className="flex h-full flex-col items-center justify-center gap-[0.35cqh] whitespace-nowrap leading-none text-slate-900"
    >
      <span className="text-[1.25cqh] font-medium tracking-wide text-slate-700">
        {formatDate(now, language)}
      </span>
      <span className="flex items-baseline justify-center gap-[0.3cqw]">
        <span className="text-[1.35cqh] font-medium">{period}</span>
        <span className="text-[2.8cqh] font-bold tabular-nums tracking-tight">{clock}</span>
      </span>
    </time>
  );
}
