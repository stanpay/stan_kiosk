import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

/** 매장 카드 제목 기본 크기 단계 (cqh) — 큰 값부터 줄여가며 맞춤 */
const DEFAULT_FONT_STEPS_CQH = [1.7, 1.55, 1.4, 1.25] as const;

const FIT_SLACK_PX = 1;
const WIDTH_PAD_PX = 2;

let measureCanvas: HTMLCanvasElement | null = null;

function measureTextWidth(text: string, fontSizePx: number): number {
  if (typeof document === "undefined" || !text) return 0;
  measureCanvas ??= document.createElement("canvas");
  const ctx = measureCanvas.getContext("2d");
  if (!ctx) return 0;
  ctx.font = `700 ${fontSizePx}px system-ui, -apple-system, sans-serif`;
  return Math.ceil(ctx.measureText(text).width);
}

type FitMarqueeTextProps = {
  text: string;
  className?: string;
  /** 큰→작은 cqh 폰트 단계 */
  fontStepsCqh?: readonly number[];
};

/**
 * stan.ai.kr 방식: 한 줄 유지 → 글자 크기 축소 → 그래도 넘치면 마키.
 */
export default function FitMarqueeText({
  text,
  className = "",
  fontStepsCqh = DEFAULT_FONT_STEPS_CQH,
}: FitMarqueeTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fontCqh, setFontCqh] = useState(fontStepsCqh[0] ?? 1.7);
  const [marqueeDistance, setMarqueeDistance] = useState(0);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const fit = () => {
      const frame = container.closest(".kiosk-frame");
      const cqhPx = (frame?.clientHeight ?? window.innerHeight) / 100;
      const available = container.clientWidth - WIDTH_PAD_PX;
      if (available <= 0 || cqhPx <= 0) return;

      let chosen = fontStepsCqh[fontStepsCqh.length - 1] ?? 1.25;
      let overflow = 0;

      for (const step of fontStepsCqh) {
        const width = measureTextWidth(text, step * cqhPx);
        if (width <= available + FIT_SLACK_PX) {
          chosen = step;
          overflow = 0;
          break;
        }
        chosen = step;
        overflow = width - available;
      }

      setFontCqh(chosen);
      setMarqueeDistance(overflow > FIT_SLACK_PX ? overflow : 0);
    };

    fit();
    void document.fonts?.ready.then(fit);

    const ro = new ResizeObserver(fit);
    ro.observe(container);
    return () => ro.disconnect();
  }, [text, fontStepsCqh]);

  const marquee = marqueeDistance > 0;

  const maxStep = fontStepsCqh[0] ?? 1.7;

  return (
    <div
      ref={containerRef}
      className={[
        "flex min-w-0 items-start overflow-hidden leading-none",
        className,
      ].join(" ")}
      style={{ height: `${maxStep}cqh` }}
    >
      <span
        className={[
          "block max-w-none whitespace-nowrap text-left font-bold leading-none text-slate-900",
          marquee ? "marquee-on-overflow" : "",
        ].join(" ")}
        style={{
          fontSize: `${fontCqh}cqh`,
          lineHeight: 1,
          ...(marquee
            ? ({
                "--marquee-distance": `${marqueeDistance}px`,
              } as CSSProperties)
            : null),
        }}
      >
        {text}
      </span>
    </div>
  );
}
