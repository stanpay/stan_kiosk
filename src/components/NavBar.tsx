import { NavLink, useLocation } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { useReachMode } from "../contexts/ReachModeContext";
import { LANGUAGES, type LanguageCode } from "../lib/languages";
import { FAQ_SPEAK_EVENT } from "../lib/speech";

type LocalizedLines = Record<LanguageCode, readonly string[]>;
type LocalizedText = Record<LanguageCode, string>;

type NavItem = {
  to: string;
  lines: LocalizedLines;
  end?: boolean;
  description?: LocalizedText;
  /** 활성: 딥 의미색 세로 그라데이션 / 비활성: 같은 hue의 아주 얕은 tint */
  tone: {
    active: string;
    idle: string;
  };
};

const NAV_ARIA: LocalizedText = {
  ko: "주요 메뉴",
  en: "Main menu",
  ja: "メインメニュー",
  zh: "主菜单",
};

/** 임시 표기 — 버튼명 확정 전 */
const REACH_MODE_LABEL: LocalizedText = {
  ko: "작게 보기",
  en: "Lower view",
  ja: "低く表示",
  zh: "低位显示",
};

const REACH_MODE_RESTORE: LocalizedText = {
  ko: "원래 크기",
  en: "Full size",
  ja: "元のサイズ",
  zh: "恢复大小",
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
    // 현무암 차콜 — 홈/브랜드
    tone: {
      active: "bg-gradient-to-b from-stone-800 to-stone-900 text-white shadow-sm",
      idle: "bg-stone-100/90 text-stone-700 hover:bg-stone-50",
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
    // 웜 브라운 — 상점
    tone: {
      active: "bg-gradient-to-b from-amber-900 to-[#5c3d24] text-white shadow-sm",
      idle: "bg-amber-50/90 text-amber-950/80 hover:bg-amber-50",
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
    // 쿨 슬레이트 — 공공 안내
    tone: {
      active: "bg-gradient-to-b from-slate-600 to-slate-800 text-white shadow-sm",
      idle: "bg-slate-100/90 text-slate-700 hover:bg-slate-50",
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
    // 제주 바다 딥 틸
    tone: {
      active: "bg-gradient-to-b from-teal-800 to-teal-950 text-white shadow-sm",
      idle: "bg-teal-50/90 text-teal-950/80 hover:bg-teal-50",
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
    // 네이비 — 교통
    tone: {
      active: "bg-gradient-to-b from-blue-950 to-[#0b1220] text-white shadow-sm",
      idle: "bg-blue-50/80 text-blue-950/75 hover:bg-blue-50",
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
    // 세이지 — 보조
    tone: {
      active: "bg-gradient-to-b from-[#556b4a] to-[#3f5138] text-white shadow-sm",
      idle: "bg-[#f2f4ef] text-[#3f5138]/90 hover:bg-[#ebefe6]",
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
    // 적갈 — 맛집
    tone: {
      active: "bg-gradient-to-b from-orange-800 to-[#7a3410] text-white shadow-sm",
      idle: "bg-orange-50/90 text-orange-950/80 hover:bg-orange-50",
    },
  },
];

export default function NavBar() {
  const { language, setLanguage } = useLanguage();
  const { isReachMode, toggleReachMode } = useReachMode();
  const { pathname } = useLocation();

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
          onClick={() => {
            // 다른 화면에서 FAQ로 들어오면 페이지가 열리면서 읽는다.
            // 이미 FAQ 화면이면 다시 눌러도 현재 내용을 읽는다.
            if (item.to === "/faq" && pathname === "/faq") {
              window.dispatchEvent(new Event(FAQ_SPEAK_EVENT));
            }
          }}
          className={({ isActive }) =>
            [
              "flex min-h-[5.2cqh] flex-col items-center justify-center rounded-[0.6cqw] px-[0.4cqw] py-[0.7cqh] text-center transition-colors",
              isActive ? item.tone.active : item.tone.idle,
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
        className="mt-[0.4cqh] flex flex-col gap-[0.3cqh] border-t border-slate-300 pt-[0.8cqh]"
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
              "flex min-h-[3.4cqh] w-full items-center justify-center rounded-[0.6cqw] px-[0.4cqw] py-[0.3cqh] text-center transition-colors",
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

      <button
        type="button"
        aria-pressed={isReachMode}
        onClick={toggleReachMode}
        className={[
          "mt-[0.6cqh] flex min-h-[4cqh] w-full flex-col items-center justify-center gap-[0.2cqh] rounded-[0.6cqw] border border-slate-300/90 px-[0.4cqw] py-[0.45cqh] text-center transition-colors",
          isReachMode
            ? "bg-slate-900 text-white shadow-sm"
            : "bg-white/70 text-slate-600 hover:bg-white",
        ].join(" ")}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-[1.8cqh] w-[1.8cqh] shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {isReachMode ? (
            <>
              {/* 원래 크기: 하단 기준으로 화면을 위로 키움 */}
              <path d="M7 20h10" />
              <rect x="8" y="4" width="8" height="14" rx="1.2" />
              <path d="M12 14V8.5M10.2 10.2 12 8.5l1.8 1.7" />
            </>
          ) : (
            <>
              {/* 작게 보기: 화면을 아래로 내려 축소 */}
              <path d="M7 20h10" />
              <rect x="8" y="9" width="8" height="9" rx="1.2" />
              <path d="M12 3v5M10.2 6.3 12 8l1.8-1.7" />
            </>
          )}
        </svg>
        <span className="whitespace-nowrap text-[1.15cqh] font-semibold leading-tight">
          {isReachMode
            ? REACH_MODE_RESTORE[language]
            : REACH_MODE_LABEL[language]}
        </span>
      </button>
    </nav>
  );
}
