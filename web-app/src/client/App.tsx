import { Route, Routes } from "react-router";
import { Layout } from "./components/Layout.js";
import { DocsPage } from "./pages/DocsPage.js";
import { ExplorePage } from "./pages/ExplorePage.js";
import { GuidePage, GuideRedirect } from "./pages/GuidePage.js";
import { HomePage } from "./pages/HomePage.js";
import { NotFoundPage } from "./pages/NotFoundPage.js";
import { SettingsPage } from "./pages/SettingsPage.js";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="docs" element={<DocsPage />} />
        <Route path="docs/:slug" element={<DocsPage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="guide" element={<GuideRedirect />} />
        <Route path="guide/:language/:page" element={<GuidePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
