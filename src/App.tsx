import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import CenterPage from "./pages/CenterPage";
import FaqPage from "./pages/FaqPage";
import MapPage from "./pages/MapPage";
import SignagePage from "./pages/SignagePage";
import { LanguageProvider } from "./contexts/LanguageContext";
import { ReachModeProvider } from "./contexts/ReachModeContext";

/** KeepAlivePages에서 렌더 — 라우트만 매칭 */
function KeepAliveRoute() {
  return null;
}

function App() {
  return (
    <LanguageProvider>
      <ReachModeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="signage" element={<SignagePage />} />
            <Route element={<Layout />}>
              <Route index element={<CenterPage />} />
              <Route path="stores" element={<KeepAliveRoute />} />
              <Route path="facilities" element={<KeepAliveRoute />} />
              <Route path="tourism" element={<KeepAliveRoute />} />
              <Route path="transport" element={<KeepAliveRoute />} />
              <Route path="faq" element={<FaqPage />} />
              <Route path="map" element={<MapPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ReachModeProvider>
    </LanguageProvider>
  );
}

export default App;
