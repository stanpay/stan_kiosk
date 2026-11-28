import type { ComponentType } from "react";
import { useLocation } from "react-router-dom";
import FacilitiesPage from "../pages/FacilitiesPage";
import StoresPage from "../pages/StoresPage";
import TourismPage from "../pages/TourismPage";
import TransportPage from "../pages/TransportPage";

type KeepAlivePageProps = {
  /** 현재 라우트가 이 페이지일 때 true — 지도 resize 등에 사용 */
  active: boolean;
};

const KEEP_ALIVE_PAGES: {
  path: string;
  Page: ComponentType<KeepAlivePageProps>;
}[] = [
  { path: "/stores", Page: StoresPage },
  { path: "/facilities", Page: FacilitiesPage },
  { path: "/tourism", Page: TourismPage },
  { path: "/transport", Page: TransportPage },
];

export const KEEP_ALIVE_PATHS = new Set(
  KEEP_ALIVE_PAGES.map((item) => item.path),
);

/**
 * 매장·편의시설·관광·교통 페이지를 앱 시작부터 마운트해 두고
 * 라우트 전환 시 show/hide만 한다 (클릭 시 재로딩 없음).
 */
export default function KeepAlivePages() {
  const { pathname } = useLocation();

  return (
    <>
      {KEEP_ALIVE_PAGES.map(({ path, Page }) => {
        const active = pathname === path;
        return (
          <div
            key={path}
            className={[
              "absolute inset-0 flex min-h-0 min-w-0",
              active ? "z-10" : "pointer-events-none invisible z-0",
            ].join(" ")}
            aria-hidden={!active}
          >
            <Page active={active} />
          </div>
        );
      })}
    </>
  );
}
