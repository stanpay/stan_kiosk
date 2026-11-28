import { useEffect, type RefObject } from "react";

/**
 * overflow 스크롤 영역을 지도처럼 드래그(포인터)로 패닝.
 * 스크롤 여유가 있을 때만 동작한다.
 */
export function useDragPan(scrollRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let moved = false;

    const canPan = () =>
      el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;

    const syncCursor = () => {
      el.style.cursor = canPan() ? (dragging ? "grabbing" : "grab") : "";
      el.style.touchAction = canPan() ? "none" : "";
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (!canPan()) return;
      dragging = true;
      moved = false;
      lastX = event.clientX;
      lastY = event.clientY;
      el.setPointerCapture(event.pointerId);
      syncCursor();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (dx !== 0 || dy !== 0) moved = true;
      lastX = event.clientX;
      lastY = event.clientY;
      el.scrollLeft -= dx;
      el.scrollTop -= dy;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      try {
        el.releasePointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
      syncCursor();
    };

    // 드래그 직후 클릭 방지용 (이미지 등)
    const onClickCapture = (event: MouseEvent) => {
      if (!moved) return;
      event.preventDefault();
      event.stopPropagation();
      moved = false;
    };

    const ro = new ResizeObserver(syncCursor);
    ro.observe(el);
    el.addEventListener("scroll", syncCursor, { passive: true });
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
    el.addEventListener("click", onClickCapture, true);
    syncCursor();

    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", syncCursor);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
      el.removeEventListener("click", onClickCapture, true);
      el.style.cursor = "";
      el.style.touchAction = "";
    };
  }, [scrollRef]);
}
