import { useEffect, useState } from "react";
import type { LanguageCode } from "../lib/languages";
import {
  peekTranslatedKoText,
  translateKoText,
} from "../lib/koTranslate";

const HANGUL = /[가-힣]/;

/** 매장명 등 일반 한국어 문장 — 언어 전환 시 실시간 번역 */
export function useTranslatedKoreanText(
  source: string,
  locale: LanguageCode,
): string {
  const [out, setOut] = useState(() => {
    if (locale === "ko" || !HANGUL.test(source)) return source;
    return peekTranslatedKoText(source, locale) ?? source;
  });

  useEffect(() => {
    if (locale === "ko" || !HANGUL.test(source)) {
      setOut(source);
      return;
    }
    const cached = peekTranslatedKoText(source, locale);
    setOut(cached ?? source);
    if (cached) return;

    let cancelled = false;
    void translateKoText(source, locale).then((t) => {
      if (!cancelled) setOut(t);
    });
    return () => {
      cancelled = true;
    };
  }, [source, locale]);

  return out;
}
