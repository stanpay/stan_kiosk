import type { LanguageCode } from "./languages";

export type LocalizedText = Record<LanguageCode, string>;

export function t(copy: LocalizedText, language: LanguageCode): string {
  return copy[language] || copy.ko;
}
