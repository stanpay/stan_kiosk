import type { LanguageCode } from "./languages";

const HANGUL = /[가-힣]/;

const GOOGLE_TL: Record<Exclude<LanguageCode, "ko">, string> = {
  en: "en",
  zh: "zh-CN",
  ja: "ja",
};

const MYMEMORY_PAIR: Record<Exclude<LanguageCode, "ko">, string> = {
  en: "ko|en",
  zh: "ko|zh-CN",
  ja: "ko|ja",
};

const cache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

/**
 * 번역 결과 영속 캐시.
 * 메모리만 쓰면 새로고침마다 전부 재호출되어 무료 엔드포인트 IP 차단 위험이 커진다.
 */
const STORAGE_KEY = "ko_translate_cache_v1";
const MAX_ENTRIES = 2000;
const PERSIST_DEBOUNCE_MS = 1000;

function cacheKey(locale: LanguageCode, text: string): string {
  return `${locale}\u0000${text}`;
}

let persistedLoaded = false;

function loadPersistedCache(): void {
  if (persistedLoaded) return;
  persistedLoaded = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "string" && !cache.has(k)) cache.set(k, v);
    }
  } catch {
    /* 시크릿 모드 등 — 메모리만 사용 */
  }
}

function writeCache(entries: [string, string][]): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(Object.fromEntries(entries)),
  );
}

function persistNow(): void {
  try {
    writeCache([...cache.entries()]);
  } catch {
    try {
      writeCache([...cache.entries()].slice(-Math.floor(MAX_ENTRIES / 2)));
    } catch {
      /* ignore */
    }
  }
}

let persistTimer: ReturnType<typeof setTimeout> | null = null;

function schedulePersist(): void {
  if (persistTimer !== null) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    persistNow();
  }, PERSIST_DEBOUNCE_MS);
}

function rememberTranslation(key: string, value: string): void {
  cache.set(key, value);
  if (cache.size > MAX_ENTRIES) {
    const excess = cache.size - MAX_ENTRIES;
    let removed = 0;
    for (const k of cache.keys()) {
      if (removed >= excess) break;
      cache.delete(k);
      removed += 1;
    }
  }
  schedulePersist();
}

function parseGtx(data: unknown): string | null {
  if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
  const parts: string[] = [];
  for (const chunk of data[0]) {
    if (Array.isArray(chunk) && typeof chunk[0] === "string") {
      parts.push(chunk[0]);
    }
  }
  const s = parts.join("");
  return s.trim() ? s : null;
}

async function tryGoogleGtx(text: string, tl: string): Promise<string | null> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ko&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data: unknown = await res.json();
  return parseGtx(data);
}

async function tryMyMemory(
  text: string,
  langpair: string,
): Promise<string | null> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langpair)}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    responseStatus?: number;
    responseData?: { translatedText?: string };
  };
  if (data.responseStatus !== 200) return null;
  const t = data.responseData?.translatedText;
  return typeof t === "string" && t.trim() ? t.trim() : null;
}

/**
 * 한국어 원문을 선택 언어로 번역 (무료 공개 엔드포인트 — 실패 시 원문 유지).
 * `ko`이거나 한글이 없으면 원문 그대로.
 */
export async function translateKoText(
  text: string,
  targetLocale: LanguageCode,
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed || targetLocale === "ko" || !HANGUL.test(trimmed)) {
    return text;
  }

  loadPersistedCache();

  const key = cacheKey(targetLocale, trimmed);
  const hit = cache.get(key);
  if (hit) return hit;

  const pending = inflight.get(key);
  if (pending) return pending;

  const tl = GOOGLE_TL[targetLocale];
  const pair = MYMEMORY_PAIR[targetLocale];

  const work = (async () => {
    try {
      const g = await tryGoogleGtx(trimmed, tl);
      if (g) {
        rememberTranslation(key, g);
        return g;
      }
    } catch {
      /* fall through */
    }
    try {
      const m = await tryMyMemory(trimmed, pair);
      if (m) {
        rememberTranslation(key, m);
        return m;
      }
    } catch {
      /* fall through */
    }
    return text;
  })();

  inflight.set(key, work);
  try {
    return await work;
  } finally {
    inflight.delete(key);
  }
}

/** 캐시에 있으면 동기 반환, 없으면 null */
export function peekTranslatedKoText(
  text: string,
  targetLocale: LanguageCode,
): string | null {
  const trimmed = text.trim();
  if (!trimmed || targetLocale === "ko" || !HANGUL.test(trimmed)) {
    return text;
  }
  loadPersistedCache();
  return cache.get(cacheKey(targetLocale, trimmed)) ?? null;
}
