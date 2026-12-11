import { NavLink } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { LANGUAGES, type LanguageCode } from "../lib/languages";

type LocalizedLines = Record<LanguageCode, readonly string[]>;
type LocalizedText = Record<LanguageCode, string>;

type NavItem = {
  to: string;
  lines: LocalizedLines;
  end?: boolean;
  description?: LocalizedText;
};

const NAV_ARIA: LocalizedText = {
  ko: "주요 메뉴",
  en: "Main menu",
  ja: "メインメニュー",
  zh: "主菜单",
};

const QR_COPY: LocalizedText = {
  ko: "여행자센터\n길안내 및\n모바일에서 보기",
  en: "Traveler Center\nDirections &\nMobile view",
  ja: "トラベラーセンター\n案内・\nモバイル表示",
  zh: "旅行者中心\n导览及\n手机查看",
};

const QR_ALT: LocalizedText = {
  ko: "여행자 센터 길안내 QR",
  en: "Traveler Center directions QR",
  ja: "トラベラーセンター案内QR",
  zh: "旅行者中心导览二维码",
};

const LANG_GROUP_ARIA: LocalizedText = {
  ko: "언어 선택",
  en: "Language selection",
  ja: "言語選択",
  zh: "语言选择",
};

const NAV_ITEMS: NavItem[] = [
  {
    to: "/",
    end: true,
    lines: {
      ko: ["제주", "여행자센터"],
      en: ["Jeju", "Traveler Center"],
      ja: ["済州", "旅行者センター"],
      zh: ["济州", "旅行者中心"],
    },
  },
  {
    to: "/stores",
    lines: {
      ko: ["매장정보"],
      en: ["Stores"],
      ja: ["店舗情報"],
      zh: ["店铺信息"],
    },
  },
  {
    to: "/facilities",
    lines: {
      ko: ["편의시설"],
      en: ["Facilities"],
      ja: ["施設案内"],
      zh: ["便民设施"],
    },
    description: {
      ko: "화장실 · 주차장",
      en: "Restroom · Parking",
      ja: "トイレ · 駐車場",
      zh: "洗手间 · 停车场",
    },
  },
  {
    to: "/tourism",
    lines: {
      ko: ["관광정보"],
      en: ["Tourism"],
      ja: ["観光情報"],
      zh: ["旅游信息"],
    },
  },
  {
    to: "/transport",
    lines: {
      ko: ["교통정보"],
      en: ["Transport"],
      ja: ["交通情報"],
      zh: ["交通信息"],
    },
  },
  {
    to: "/faq",
    lines: {
      ko: ["FAQ"],
      en: ["FAQ"],
      ja: ["FAQ"],
      zh: ["FAQ"],
    },
  },
  {
    to: "/map",
    lines: {
      ko: ["원도심", "맛집 지도"],
      en: ["Old Town", "Food Map"],
      ja: ["旧市街", "グルメ地図"],
      zh: ["旧城区", "美食地图"],
    },
  },
];

export default function NavBar() {
  const { language, setLanguage } = useLanguage();

  return (
    <nav
      aria-label={NAV_ARIA[language]}
      className="flex w-full flex-col gap-[0.6cqh] px-[0.5cqw] py-[1cqh]"
    >
      <div className="mb-[0.4cqh] flex flex-col items-center gap-[0.35cqh] bg-slate-100/80">
        <span className="whitespace-pre-line text-center text-[1.25cqh] font-semibold leading-tight text-slate-700">
          {QR_COPY[language]}
        </span>
        <img
          src="/images/directions-qr.png"
          alt={QR_ALT[language]}
          className="aspect-square w-[70%] max-w-[12cqh] object-contain mix-blend-multiply"
        />
      </div>

      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end ?? false}
          className={({ isActive }) =>
            [
              "flex min-h-[5.2cqh] flex-col items-center justify-center rounded-[0.6cqw] px-[0.4cqw] py-[0.7cqh] text-center",
              isActive
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white/80 text-slate-700 hover:bg-white",
            ].join(" ")
          }
        >
          {item.lines[language].map((line) => (
            <span
              key={line}
              className="whitespace-nowrap text-[1.55cqh] font-semibold leading-tight"
            >
              {line}
            </span>
          ))}
          {item.description ? (
            <span className="mt-[0.2cqh] whitespace-nowrap text-[1.05cqh] leading-tight opacity-70">
              {item.description[language]}
            </span>
          ) : null}
        </NavLink>
      ))}

      <div
        className="mt-[0.4cqh] flex flex-col gap-[0.45cqh] border-t border-slate-300 pt-[0.8cqh]"
        role="group"
        aria-label={LANG_GROUP_ARIA[language]}
      >
        <span className="pb-[0.15cqh] text-center text-[1.2cqh] font-semibold tracking-wide text-slate-500">
          Language
        </span>
        {LANGUAGES.map((item) => (
          <button
            key={item.code}
            type="button"
            aria-pressed={language === item.code}
            onClick={() => setLanguage(item.code)}
            className={[
              "flex min-h-[4.4cqh] w-full items-center justify-center rounded-[0.6cqw] px-[0.4cqw] py-[0.5cqh] text-center transition-colors",
              language === item.code
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white/80 text-slate-700 hover:bg-white",
            ].join(" ")}
          >
            <span className="whitespace-nowrap text-[1.4cqh] font-semibold leading-tight">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
