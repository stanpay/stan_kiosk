import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import DistrictWalkActions from "../components/DistrictWalkActions";
import TravelerCenterWalkMap from "../components/TravelerCenterWalkMap";
import { useLanguage } from "../contexts/LanguageContext";
import {
  FAQ_CATEGORIES,
  FAQ_DISTRICTS,
  FAQ_ITEMS,
  type FaqCategoryId,
  type FaqDistrict,
  type FaqItem,
} from "../data/faq";
import type { LocalizedText } from "../lib/i18n";
import type { LanguageCode } from "../lib/languages";
import { FAQ_SPEAK_EVENT, speakText, stopSpeech } from "../lib/speech";

function answerFor(
  item: FaqItem,
  district: FaqDistrict,
  language: LanguageCode,
): string {
  return (
    item.answersByDistrict?.[district]?.[language] ??
    item.answer?.[language] ??
    ""
  );
}

function speechFor(
  item: FaqItem,
  district: FaqDistrict,
  language: LanguageCode,
): string {
  const parts = [item.question[language]];
  if (item.answersByDistrict) {
    parts.push(DISTRICT_LABEL[district][language]);
  }
  const answer = answerFor(item, district, language);
  if (answer) parts.push(answer);
  return parts.join(" ");
}

const ANSWER_MAX_CQH = 2.3;
const ANSWER_MIN_CQH = 1.55;
const MAP_ANSWER_MAX_CQH = 2.55;

const DISTRICT_LABEL: Record<FaqDistrict, LocalizedText> = {
  칠성로: {
    ko: "칠성로 상점가",
    en: "Chilsung-ro Market",
    ja: "七星路商店街",
    zh: "七星路商店街",
  },
  중앙지하: {
    ko: "중앙지하상가",
    en: "Underground Mall",
    ja: "中央地下商店街",
    zh: "中央地下商场",
  },
  중앙로: {
    ko: "중앙로 상점가",
    en: "Jungang-ro Market",
    ja: "中央路商店街",
    zh: "中央路商店街",
  },
};

const FAQ_UI: Record<string, LocalizedText> = {
  empty: {
    ko: "질문을 선택해 주세요",
    en: "Please select a question",
    ja: "質問を選択してください",
    zh: "请选择问题",
  },
  categoryAria: {
    ko: "FAQ 분류",
    en: "FAQ categories",
    ja: "FAQ分類",
    zh: "FAQ分类",
  },
  districtAria: {
    ko: "상권 선택",
    en: "Select market area",
    ja: "商店街の選択",
    zh: "选择商圈",
  },
  storesCta: {
    ko: "참여매장 지도 보기",
    en: "View participating shops",
    ja: "参加店舗マップを見る",
    zh: "查看参与店铺地图",
  },
};

export default function FaqPage() {
  const { language } = useLanguage();
  const [category, setCategory] = useState<FaqCategoryId>("general");
  const [selectedId, setSelectedId] = useState<string>(
    () => FAQ_ITEMS.find((item) => item.category === "general")?.id ?? "",
  );
  const [activeDistrict, setActiveDistrict] = useState<FaqDistrict>("칠성로");

  const items = useMemo(
    () => FAQ_ITEMS.filter((item) => item.category === category),
    [category],
  );

  const selected: FaqItem | undefined = useMemo(
    () => items.find((item) => item.id === selectedId) ?? items[0],
    [items, selectedId],
  );

  const selectCategory = (next: FaqCategoryId) => {
    setCategory(next);
    const first = FAQ_ITEMS.find((item) => item.category === next);
    setSelectedId(first?.id ?? "");
    if (first) {
      speakText(speechFor(first, activeDistrict, language), language);
    }
  };

  const districtAnswer = selected
    ? answerFor(selected, activeDistrict, language)
    : "";

  const currentSpeechRef = useRef(
    selected ? speechFor(selected, activeDistrict, language) : "",
  );
  const languageRef = useRef(language);

  useEffect(() => {
    currentSpeechRef.current = selected
      ? speechFor(selected, activeDistrict, language)
      : "";
    languageRef.current = language;
  }, [selected, activeDistrict, language]);

  // FAQ 메뉴로 들어오면 화면에 처음 표시되는 내용을 읽는다.
  useEffect(() => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
    speakText(currentSpeechRef.current, languageRef.current);

    const speakCurrent = () => {
      speakText(currentSpeechRef.current, languageRef.current);
    };
    window.addEventListener(FAQ_SPEAK_EVENT, speakCurrent);

    return () => {
      window.removeEventListener(FAQ_SPEAK_EVENT, speakCurrent);
      stopSpeech();
    };
  }, []);

  const previousLanguage = useRef(language);
  useEffect(() => {
    if (previousLanguage.current === language) return;
    previousLanguage.current = language;
    stopSpeech();
  }, [language]);

  const selectItem = (item: FaqItem) => {
    setSelectedId(item.id);
    speakText(speechFor(item, activeDistrict, language), language);
  };

  const selectDistrict = (district: FaqDistrict) => {
    setActiveDistrict(district);
    if (selected?.answersByDistrict) {
      speakText(speechFor(selected, district, language), language);
    }
  };

  return (
    <section className="flex h-full min-h-0 w-full flex-col gap-[1cqh]">
      <article className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[0.9cqw] bg-white ring-1 ring-slate-200/80">
        {selected ? (
          <>
            <div className="shrink-0 border-b border-slate-100 px-[1.4cqw] py-[1.1cqh]">
              <p className="text-[1.6cqh] font-semibold uppercase tracking-wide text-sky-700">
                Q
              </p>
              <h2 className="mt-[0.35cqh] text-[2.6cqh] font-semibold leading-snug text-slate-900">
                {selected.question[language]}
              </h2>
              {selected.answersByDistrict ? (
                <p className="mt-[0.45cqh] text-[1.7cqh] font-semibold text-slate-500">
                  {DISTRICT_LABEL[activeDistrict][language]}
                </p>
              ) : null}
            </div>

            <FittingAnswer
              text={districtAnswer}
              storesCta={selected.storesCta}
              pageCta={selected.pageCta}
              centerWalkMap={selected.centerWalkMap}
              districtWalk={
                selected.districtWalkMap ? activeDistrict : undefined
              }
              ctaLabel={FAQ_UI.storesCta[language]}
              pageCtaLabel={selected.pageCta?.label[language]}
            />
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-[1.8cqh] text-slate-400">
            {FAQ_UI.empty[language]}
          </div>
        )}
      </article>

      <div className="flex h-[calc(4.6cqh+1.7cqw+0.8cqh+4.6cqh+1.7cqw+0.8cqh+4*5cqh+3*0.65cqw+1.7cqw)] shrink-0 flex-col gap-[0.8cqh]">
        <div
          className="shrink-0 rounded-[0.9cqw] bg-white p-[0.85cqw] ring-1 ring-slate-200/80"
          role="tablist"
          aria-label={FAQ_UI.categoryAria[language]}
        >
          <div className="flex gap-[0.7cqw]">
            {FAQ_CATEGORIES.map((tab) => {
              const active = tab.id === category;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectCategory(tab.id)}
                  className={[
                    "min-h-[4.6cqh] flex-1 rounded-[0.65cqw] px-[1cqw] text-[1.75cqh] font-semibold transition-colors",
                    active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80",
                  ].join(" ")}
                >
                  {tab.label[language]}
                </button>
              );
            })}
          </div>
        </div>

        {category === "districts" ? (
          <div
            className="shrink-0 rounded-[0.9cqw] bg-white p-[0.85cqw] ring-1 ring-slate-200/80"
            role="tablist"
            aria-label={FAQ_UI.districtAria[language]}
          >
            <div className="flex gap-[0.7cqw]">
              {FAQ_DISTRICTS.map((district) => {
                const active = district === activeDistrict;
                return (
                  <button
                    key={district}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => selectDistrict(district)}
                    className={[
                      "min-h-[4.6cqh] flex-1 rounded-[0.65cqw] px-[0.6cqw] text-[1.55cqh] font-semibold transition-colors",
                      active
                        ? "bg-slate-900 text-white shadow-sm"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200/80",
                    ].join(" ")}
                  >
                    {DISTRICT_LABEL[district][language]}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="min-h-0 flex-1 rounded-[0.9cqw] bg-white p-[0.85cqw] ring-1 ring-slate-200/80">
          <div
            className={[
              "grid h-full gap-[0.65cqw]",
              category === "general"
                ? "grid-cols-2 grid-rows-3"
                : "grid-cols-4 content-start",
            ].join(" ")}
          >
            {items.map((item) => {
              const active = item.id === selected?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectItem(item)}
                  className={[
                    "rounded-[0.65cqw] px-[0.5cqw] py-[0.55cqh] text-center font-semibold leading-snug transition-colors",
                    category === "general"
                      ? "h-full text-[1.7cqh]"
                      : "min-h-[5cqh] text-[1.45cqh]",
                    active
                      ? "bg-sky-700 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80",
                  ].join(" ")}
                >
                  {item.menuLabel[language]}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function FittingAnswer({
  text,
  storesCta,
  pageCta,
  centerWalkMap,
  districtWalk,
  ctaLabel,
  pageCtaLabel,
}: {
  text: string;
  storesCta?: boolean;
  pageCta?: FaqItem["pageCta"];
  centerWalkMap?: boolean;
  districtWalk?: FaqDistrict;
  ctaLabel: string;
  pageCtaLabel?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textWrapRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const [fontCqh, setFontCqh] = useState(ANSWER_MAX_CQH);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const textWrap = textWrapRef.current;
    const paragraph = textRef.current;
    if (!container || !paragraph) return;

    const frame = container.closest(".kiosk-frame");
    const cqhPx = (frame?.clientHeight ?? window.innerHeight) / 100;
    const fitTarget =
      (centerWalkMap || districtWalk) && textWrap ? textWrap : container;
    const maxCqh = centerWalkMap ? MAP_ANSWER_MAX_CQH : ANSWER_MAX_CQH;

    let next = maxCqh;
    paragraph.style.fontSize = `${next * cqhPx}px`;

    while (
      fitTarget.scrollHeight > fitTarget.clientHeight + 1 &&
      next > ANSWER_MIN_CQH
    ) {
      next = Math.max(ANSWER_MIN_CQH, next - 0.05);
      paragraph.style.fontSize = `${next * cqhPx}px`;
    }

    setFontCqh(next);
  }, [text, storesCta, pageCta, pageCtaLabel, centerWalkMap, districtWalk]);

  return (
    <div
      ref={containerRef}
      className="flex min-h-0 flex-1 flex-col overflow-hidden px-[1.4cqw] py-[1.2cqh]"
    >
      <div
        ref={textWrapRef}
        className={
          centerWalkMap || districtWalk
            ? "min-h-0 flex-1 overflow-hidden"
            : undefined
        }
      >
        <p
          ref={textRef}
          className="whitespace-pre-wrap leading-relaxed text-slate-700"
          style={{ fontSize: `${fontCqh}cqh` }}
        >
          {text}
        </p>
      </div>

      {storesCta ? (
        <Link
          to="/stores"
          className="mt-[1.4cqh] inline-flex min-h-[4.8cqh] shrink-0 items-center justify-center rounded-[0.7cqw] bg-sky-700 px-[1.6cqw] text-[1.75cqh] font-semibold text-white shadow-sm"
        >
          {ctaLabel}
        </Link>
      ) : null}

      {pageCta && pageCtaLabel ? (
        <Link
          to={pageCta.to}
          className="mt-[1.4cqh] inline-flex min-h-[4.8cqh] shrink-0 items-center justify-center rounded-[0.7cqw] bg-sky-700 px-[1.6cqw] text-[1.75cqh] font-semibold text-white shadow-sm"
        >
          {pageCtaLabel}
        </Link>
      ) : null}

      {centerWalkMap ? (
        <div className="mt-[0.7cqh] h-[19.2cqh] w-full shrink-0">
          <TravelerCenterWalkMap />
        </div>
      ) : null}

      {districtWalk ? <DistrictWalkActions district={districtWalk} /> : null}
    </div>
  );
}
