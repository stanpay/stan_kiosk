import type { RefObject } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

type MapPanControlsProps = {
  scrollRef: RefObject<HTMLElement | null>;
  /** 줌·크기 변경 시 재측정 */
  deps?: unknown[];
  className?: string;
};

const EDGE_PX = 4;

const btnClass =
  "pointer-events-auto flex h-[4.8cqh] w-[4.8cqh] items-center justify-center rounded-[0.8cqw] border border-slate-200 bg-white text-[2.2cqh] font-bold leading-none text-slate-800 shadow-md disabled:cursor-default disabled:opacity-35";

/** 지도 패닝용 방향키 (넘칠 때만, 우하단 줌 버튼 왼쪽) */
export default function MapPanControls({
  scrollRef,
  deps = [],
  className = "",
}: MapPanControlsProps) {
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const [canUp, setCanUp] = useState(false);
  const [canDown, setCanDown] = useState(false);
  const targetRef = useRef<{ x: number; y: number } | null>(null);

  const update = useCallback(() => {
    const el = scrollRef.current;
    if (!el) {
      setCanLeft(false);
      setCanRight(false);
      setCanUp(false);
      setCanDown(false);
      return;
    }
    const maxX = el.scrollWidth - el.clientWidth;
    const maxY = el.scrollHeight - el.clientHeight;
    setCanLeft(el.scrollLeft > EDGE_PX);
    setCanRight(maxX - el.scrollLeft > EDGE_PX);
    setCanUp(el.scrollTop > EDGE_PX);
    setCanDown(maxY - el.scrollTop > EDGE_PX);
  }, [scrollRef]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const clearTarget = () => {
      targetRef.current = null;
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    el.addEventListener("scrollend", clearTarget);
    const ro = new ResizeObserver(() => {
      targetRef.current = null;
      update();
    });
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", update);
      el.removeEventListener("scrollend", clearTarget);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollRef, update, ...deps]);

  const pan = (dx: number, dy: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const maxX = Math.max(0, el.scrollWidth - el.clientWidth);
    const maxY = Math.max(0, el.scrollHeight - el.clientHeight);
    const base = targetRef.current ?? {
      x: el.scrollLeft,
      y: el.scrollTop,
    };
    const next = {
      x: Math.min(maxX, Math.max(0, base.x + dx * el.clientWidth * 0.35)),
      y: Math.min(maxY, Math.max(0, base.y + dy * el.clientHeight * 0.35)),
    };
    targetRef.current = next;
    el.scrollTo({ left: next.x, top: next.y, behavior: "smooth" });
  };

  if (!canLeft && !canRight && !canUp && !canDown) return null;

  return (
    <div
      className={[
        "pointer-events-none grid grid-cols-3 grid-rows-3 gap-[0.4cqh]",
        className,
      ].join(" ")}
      role="group"
      aria-label="지도 이동"
    >
      <span />
      <button
        type="button"
        aria-label="위로"
        disabled={!canUp}
        onClick={() => pan(0, -1)}
        className={btnClass}
      >
        ˄
      </button>
      <span />
      <button
        type="button"
        aria-label="왼쪽"
        disabled={!canLeft}
        onClick={() => pan(-1, 0)}
        className={btnClass}
      >
        ‹
      </button>
      <span />
      <button
        type="button"
        aria-label="오른쪽"
        disabled={!canRight}
        onClick={() => pan(1, 0)}
        className={btnClass}
      >
        ›
      </button>
      <span />
      <button
        type="button"
        aria-label="아래로"
        disabled={!canDown}
        onClick={() => pan(0, 1)}
        className={btnClass}
      >
        ˅
      </button>
      <span />
    </div>
  );
}
