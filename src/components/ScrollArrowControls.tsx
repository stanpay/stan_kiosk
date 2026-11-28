import type { RefObject } from "react";
import {
  useScrollEdges,
  type ScrollStepMode,
} from "../hooks/useScrollEdges";

type ScrollArrowControlsProps = {
  scrollRef: RefObject<HTMLElement | null>;
  axis: "x" | "y";
  /** page: 화면 단위 / item: 카드·행 한 칸 */
  step?: ScrollStepMode;
  /** item 모드에서 몇 칸씩 이동 (기본 1) */
  stepCount?: number;
  /** 목록 내용이 바뀔 때 재측정용 */
  deps?: unknown[];
  className?: string;
};

const btnClass =
  "pointer-events-auto flex h-[4.8cqh] w-[4.8cqh] items-center justify-center rounded-[0.8cqw] border border-slate-200 bg-white text-[2.2cqh] font-bold leading-none text-slate-800 shadow-md disabled:cursor-default disabled:opacity-35";

/** overflow 스크롤 방향키 — 우하단에 묶어서 표시 (넘칠 때만) */
export default function ScrollArrowControls({
  scrollRef,
  axis,
  step = "page",
  stepCount = 1,
  deps = [],
  className = "",
}: ScrollArrowControlsProps) {
  const { canScrollStart, canScrollEnd, scrollByStep } = useScrollEdges(
    scrollRef,
    axis,
    deps,
    step,
    stepCount,
  );

  if (!canScrollStart && !canScrollEnd) return null;

  if (axis === "x") {
    return (
      <div
        className={[
          "pointer-events-none absolute bottom-[1.4cqh] right-[1.4cqw] z-20 flex flex-row gap-[0.5cqw]",
          className,
        ].join(" ")}
        role="group"
        aria-label="가로 스크롤"
      >
        <button
          type="button"
          aria-label="이전"
          disabled={!canScrollStart}
          onClick={() => scrollByStep(-1)}
          className={btnClass}
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="다음"
          disabled={!canScrollEnd}
          onClick={() => scrollByStep(1)}
          className={btnClass}
        >
          ›
        </button>
      </div>
    );
  }

  return (
    <div
      className={[
        "pointer-events-none absolute bottom-[1.4cqh] right-[1.4cqw] z-20 flex flex-col gap-[0.5cqh]",
        className,
      ].join(" ")}
      role="group"
      aria-label="세로 스크롤"
    >
      <button
        type="button"
        aria-label="위로"
        disabled={!canScrollStart}
        onClick={() => scrollByStep(-1)}
        className={btnClass}
      >
        ˄
      </button>
      <button
        type="button"
        aria-label="아래로"
        disabled={!canScrollEnd}
        onClick={() => scrollByStep(1)}
        className={btnClass}
      >
        ˅
      </button>
    </div>
  );
}
