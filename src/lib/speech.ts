import type { LanguageCode } from "./languages";

const SPEECH_LANG: Record<LanguageCode, string> = {
  ko: "ko-KR",
  en: "en-US",
  ja: "ja-JP",
  zh: "zh-CN",
};

/** Chrome은 긴 발화를 중간에 끊는 경우가 있어 문장 단위로 나눠 읽는다. */
const MAX_CHUNK_LENGTH = 180;

const PREFERRED_VOICES: Record<LanguageCode, string[]> = {
  ko: ["유나", "Yuna"],
  en: ["Samantha", "Daniel"],
  ja: ["Kyoko"],
  zh: ["Tingting", "Ting-Ting"],
};

/** FAQ 메뉴를 이미 보고 있을 때 다시 누르면 현재 내용을 읽도록 알린다. */
export const FAQ_SPEAK_EVENT = "faq-speak-current";

let speechGeneration = 0;
let activeUtterances: SpeechSynthesisUtterance[] = [];
let keepAliveTimer: number | null = null;

function supported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function clearKeepAlive() {
  if (keepAliveTimer != null) {
    window.clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const prefix = lang.slice(0, 2).toLowerCase();
  const matching = voices.filter((voice) =>
    voice.lang.replace("_", "-").toLowerCase().startsWith(prefix),
  );
  if (matching.length === 0) return undefined;

  const exact = matching.filter(
    (voice) => voice.lang.replace("_", "-").toLowerCase() === lang.toLowerCase(),
  );
  const pool = exact.length > 0 ? exact : matching;
  const language = (Object.keys(SPEECH_LANG) as LanguageCode[]).find(
    (code) => SPEECH_LANG[code] === lang,
  );
  const preferred = language
    ? PREFERRED_VOICES[language]
        .map((name) =>
          pool.find((voice) => voice.name.toLowerCase() === name.toLowerCase()),
        )
        .find(Boolean)
    : undefined;
  if (preferred) return preferred;

  const natural = pool.filter(
    (voice) => !/^(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|good news|grandma|grandpa|jester|junior|organ|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i.test(voice.name),
  );
  const candidates = natural.length > 0 ? natural : pool;
  return candidates.find((voice) => voice.localService) ?? candidates[0];
}

function splitIntoChunks(text: string): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?。！？])\s+|(?<=[。！？])/)
    .map((part) => part.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= MAX_CHUNK_LENGTH) {
      chunks.push(sentence);
      continue;
    }
    let rest = sentence;
    while (rest.length > MAX_CHUNK_LENGTH) {
      const windowText = rest.slice(0, MAX_CHUNK_LENGTH);
      const breakAt = Math.max(
        windowText.lastIndexOf(","),
        windowText.lastIndexOf("，"),
        windowText.lastIndexOf("、"),
        windowText.lastIndexOf(" "),
      );
      const cut = breakAt > MAX_CHUNK_LENGTH / 2 ? breakAt + 1 : MAX_CHUNK_LENGTH;
      chunks.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) chunks.push(rest);
  }
  return chunks;
}

export function stopSpeech() {
  speechGeneration += 1;
  activeUtterances = [];
  clearKeepAlive();
  if (!supported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(text: string, language: LanguageCode) {
  if (!supported()) return;

  const content = text.trim();
  stopSpeech();
  if (!content) return;

  const generation = speechGeneration;
  const lang = SPEECH_LANG[language];
  const chunks = splitIntoChunks(content);

  // cancel 직후 바로 speak하면 일부 브라우저에서 발화가 무시된다.
  window.setTimeout(() => {
    if (generation !== speechGeneration) return;

    const voice = pickVoice(lang);
    const synth = window.speechSynthesis;
    activeUtterances = chunks.map((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = lang;
      if (voice) utterance.voice = voice;
      utterance.rate = 1;
      if (index === chunks.length - 1) {
        utterance.onend = () => {
          if (generation === speechGeneration) clearKeepAlive();
        };
      }
      utterance.onerror = () => {
        if (generation === speechGeneration) clearKeepAlive();
      };
      return utterance;
    });

    for (const utterance of activeUtterances) {
      synth.speak(utterance);
    }

    // Chrome에서 긴 재생이 일시정지되는 문제를 막는다.
    clearKeepAlive();
    keepAliveTimer = window.setInterval(() => {
      if (generation !== speechGeneration || !synth.speaking) {
        clearKeepAlive();
        return;
      }
      if (synth.paused) synth.resume();
    }, 8000);
  }, 60);
}
