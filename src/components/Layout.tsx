import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { IdleProvider } from "../contexts/IdleContext";
import { useReachMode } from "../contexts/ReachModeContext";
import { prefetchNaverMaps } from "../lib/naverMaps";
import { prefetchBusArrivals } from "../services/jejuBus";
import { prefetchTaxiEtas } from "../services/kakaoTaxiEta";
import { KIOSK_FIXED_LOCATION, prefetchNearbyStores } from "../services/stores";
import { prefetchAllVisitJejuLocales } from "../services/visitJeju";
import BottomStatusBar from "./BottomStatusBar";
import IdleScreen from "./IdleScreen";
import KeepAlivePages, { KEEP_ALIVE_PATHS } from "./KeepAlivePages";
import { prefetchJejuTourismMap } from "./JejuTourismMap";
import NavBar from "./NavBar";
import TopStatusBar from "./TopStatusBar";

/** 조작 없을 때 대기화면으로 복귀 */
const IDLE_RETURN_MS = 90_000;

const FULL_BLEED_PATHS = new Set(["/stores", "/facilities", "/tourism"]);
const NEARBY_RADIUS_M = 2000;

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isReachMode, setReachMode } = useReachMode();
  const isFullBleed = FULL_BLEED_PATHS.has(pathname);
  const isKeepAlive = KEEP_ALIVE_PATHS.has(pathname);
  const [isIdle, setIsIdle] = useState(true);
  const idleTimerRef = useRef<number | null>(null);

  // 주요 메뉴 데이터·SDK를 앱 시작 시 미리 로드
  useEffect(() => {
    void prefetchNaverMaps("ko");
    void prefetchNearbyStores(
      KIOSK_FIXED_LOCATION.latitude,
      KIOSK_FIXED_LOCATION.longitude,
      NEARBY_RADIUS_M,
    );
    prefetchAllVisitJejuLocales();
    void prefetchJejuTourismMap();
    void prefetchBusArrivals();
    void prefetchTaxiEtas();
  }, []);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current != null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const armIdleTimer = useCallback(() => {
    clearIdleTimer();
    idleTimerRef.current = window.setTimeout(() => {
      setIsIdle(true);
    }, IDLE_RETURN_MS);
  }, [clearIdleTimer]);

  // 대기 진입 시 홈으로 미리 이동 → 해제 때 네비 상태가 이미 맞춰져 있음
  useEffect(() => {
    if (!isIdle) return;
    setReachMode(false);
    if (pathname !== "/") {
      navigate("/", { replace: true });
    }
    clearIdleTimer();
  }, [isIdle, pathname, navigate, clearIdleTimer, setReachMode]);

  const dismissIdle = useCallback(() => {
    setIsIdle(false);
    armIdleTimer();
  }, [armIdleTimer]);

  useEffect(() => {
    if (isIdle) return;

    const onActivity = () => armIdleTimer();
    window.addEventListener("pointerdown", onActivity);
    window.addEventListener("keydown", onActivity);

    return () => {
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      clearIdleTimer();
    };
  }, [isIdle, armIdleTimer, clearIdleTimer]);

  return (
    <IdleProvider isIdle={isIdle}>
      <div
        className={[
          "flex h-screen w-screen justify-center overflow-hidden bg-neutral-900",
          isReachMode ? "items-end" : "items-center",
        ].join(" ")}
      >
        <div
          className={[
            "kiosk-frame relative flex flex-col overflow-hidden bg-slate-100 shadow-2xl",
            isReachMode ? "kiosk-frame--reach" : "",
          ].join(" ")}
        >
          {isIdle && <IdleScreen onDismiss={dismissIdle} />}

          <TopStatusBar />

          <div className="flex min-h-0 flex-1">
            <aside
              className="flex shrink-0 items-end border-r border-slate-200/80 bg-slate-100/80"
              style={{ width: "var(--kiosk-nav-width)" }}
            >
              <NavBar />
            </aside>

            <main
              className={[
                "relative flex min-h-0 min-w-0 flex-1",
                isFullBleed
                  ? "overflow-hidden p-0"
                  : "overflow-auto px-[2cqw] py-[1.5cqh]",
              ].join(" ")}
            >
              <KeepAlivePages />
              {!isKeepAlive ? <Outlet /> : null}
            </main>
          </div>

          <BottomStatusBar />
        </div>
      </div>
    </IdleProvider>
  );
}
