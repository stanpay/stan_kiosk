/**
 * 키오스크에서 브라우저 페이지 줌(핀치·Ctrl+휠·단축키)을 막는다.
 * 네이버 지도·맛집지도 등 앱 내 줌 컨트롤은 영향 없음.
 */
export function blockPageZoom(): void {
  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key;
    if (
      key === "+" ||
      key === "-" ||
      key === "=" ||
      key === "_" ||
      key === "0"
    ) {
      event.preventDefault();
    }
  };

  const onGesture = (event: Event) => {
    event.preventDefault();
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKeyDown);
  // Safari 핀치 제스처
  document.addEventListener("gesturestart", onGesture, { passive: false });
  document.addEventListener("gesturechange", onGesture, { passive: false });
}
