import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

export type ScrollStepMode = "page" | "item";

type ScrollEdges = {
  canScrollStart: boolean;
  canScrollEnd: boolean;
  scrollByStep: (direction: 1 | -1) => void;
};

const EDGE_PX = 4;

/** 그리드/리스트의 한 칸(행 또는 카드) 크기 + gap */
function measureItemStep(el: HTMLElement, axis: "x" | "y"): number | null {
  const list = el.querySelector("ul, ol, [data-scroll-items]");
  const item =
    (list?.children[0] as HTMLElement | undefined) ??
    (el.children[0] as HTMLElement | undefined);
  if (!item) return null;

  if (axis === "x") {
    const style = list ? getComputedStyle(list) : getComputedStyle(el);
    const gap = Number.parseFloat(style.columnGap || style.gap || "0") || 0;
    return item.offsetWidth + gap;
  }

  const style = list ? getComputedStyle(list) : getComputedStyle(el);
  const gap = Number.parseFloat(style.rowGap || style.gap || "0") || 0;
  return item.offsetHeight + gap;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/**
 * overflow 스크롤 컨테이너의 양끝 도달 여부와 scrollBy.
 * 연속 클릭 시 smooth scrollBy 가 쌓이지 않도록 목표 위치를 추적한다.
 */
export function useScrollEdges(
  scrollRef: RefObject<HTMLElement | null>,
  axis: "x" | "y",
  deps: unknown[] = [],
  step: ScrollStepMode = "page",
  stepCount = 1,
): ScrollEdges {
  const [canScrollStart, setCanScrollStart] = useState(false);
  const [canScrollEnd, setCanScrollEnd] = useState(false);
  const count = Math.max(1, stepCount);
  /** 진행 중 smooth 목표 위치 — 연속 클릭 시 이 기준으로 누적 */
  const targetRef = useRef<number | null>(null);

  const update = useCallback(() => {
    const el = scrollRef.current;
    if (!el) {
      setCanScrollStart(false);
      setCanScrollEnd(false);
      return;
    }
    if (axis === "x") {
      const max = el.scrollWidth - el.clientWidth;
      setCanScrollStart(el.scrollLeft > EDGE_PX);
      setCanScrollEnd(max - el.scrollLeft > EDGE_PX);
    } else {
      const max = el.scrollHeight - el.clientHeight;
      setCanScrollStart(el.scrollTop > EDGE_PX);
      setCanScrollEnd(max - el.scrollTop > EDGE_PX);
    }
  }, [scrollRef, axis]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- caller-supplied deps refresh edges when list content changes
  }, [scrollRef, axis, update, ...deps]);

  const scrollByStep = useCallback(
    (direction: 1 | -1) => {
      const el = scrollRef.current;
      if (!el) return;

      let amount: number;
      if (step === "item") {
        const one = measureItemStep(el, axis);
        amount = (one ?? el.clientHeight * 0.5) * count;
      } else if (axis === "x") {
        amount = el.clientWidth * 0.7;
      } else {
        amount = el.clientHeight * 0.7;
      }
      if (amount <= 0) return;

      const max =
        axis === "x"
          ? Math.max(0, el.scrollWidth - el.clientWidth)
          : Math.max(0, el.scrollHeight - el.clientHeight);
      const current =
        targetRef.current ?? (axis === "x" ? el.scrollLeft : el.scrollTop);

      let next = current + direction * amount;
      // 칸 단위면 스텝 격자에 스냅해 어긋남 방지
      if (step === "item") {
        next = Math.round(next / amount) * amount;
      }
      next = clamp(next, 0, max);
      targetRef.current = next;

      if (axis === "x") {
        el.scrollTo({ left: next, behavior: "smooth" });
      } else {
        el.scrollTo({ top: next, behavior: "smooth" });
      }
    },
    [scrollRef, axis, step, count],
  );

  return { canScrollStart, canScrollEnd, scrollByStep };
}
