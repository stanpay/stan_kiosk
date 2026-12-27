const NAVER_LEAVE_HREF =
  /(?:pstatic\.net|map\.naver\.com|maps\.naver\.com|legal\.html)/i;

function isNaverChromeAnchor(anchor: HTMLAnchorElement): boolean {
  if (anchor.dataset.naverChromeLocked === "1") return true;
  const href = anchor.getAttribute("href") || anchor.href || "";
  const alt = anchor.querySelector("img")?.getAttribute("alt") || "";
  return NAVER_LEAVE_HREF.test(href) || alt === "NAVER";
}

function lockAnchor(anchor: HTMLAnchorElement) {
  anchor.dataset.naverChromeLocked = "1";
  anchor.removeAttribute("href");
  anchor.removeAttribute("target");
  anchor.setAttribute("tabindex", "-1");
  anchor.setAttribute("aria-disabled", "true");
  anchor.style.pointerEvents = "none";
  anchor.style.cursor = "default";
}

function lockChrome(container: HTMLElement) {
  container.querySelectorAll("a").forEach((node) => {
    if (node instanceof HTMLAnchorElement && isNaverChromeAnchor(node)) {
      lockAnchor(node);
    }
  });
}

function blockChromeNavigation(event: Event) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const anchor = target.closest("a");
  if (!(anchor instanceof HTMLAnchorElement) || !isNaverChromeAnchor(anchor)) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
}

/** 키오스크 지도의 네이버 로고·법적 고지 링크가 외부 페이지로 나가지 않게 막는다. */
export function lockNaverMapChrome(container: HTMLElement): () => void {
  lockChrome(container);
  const observer = new MutationObserver(() => lockChrome(container));
  observer.observe(container, { childList: true, subtree: true });
  container.addEventListener("click", blockChromeNavigation, true);
  container.addEventListener("auxclick", blockChromeNavigation, true);

  return () => {
    observer.disconnect();
    container.removeEventListener("click", blockChromeNavigation, true);
    container.removeEventListener("auxclick", blockChromeNavigation, true);
  };
}

/** 확대/축소 버튼과 겹치지 않도록 네이버 로고를 왼쪽 아래에 둔다. */
export function naverKioskLogoOptions() {
  return {
    logoControl: true,
    logoControlOptions: {
      position: window.naver?.maps.Position.BOTTOM_LEFT ?? 10,
    },
  };
}
