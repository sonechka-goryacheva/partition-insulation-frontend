import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { invoke } from "@tauri-apps/api/core";
import { ROUTES } from "./Routes";
import { AppLayout } from "./AppLayout";
import { PartitionTilesPage } from "./pages/PartitionTilesPage";
import { PartitionFeedPage } from "./pages/PartitionFeedPage";
import { PartitionLoginPage } from "./pages/PartitionLoginPage";
import { PartitionCreatePage } from "./pages/PartitionCreatePage";
import { partitionGuestNative } from "./modules/partitionGuestTarget";

// В браузере base из vite.config.ts. В сборке Tauri префикса Pages нет.
const partitionBasename = partitionGuestNative ? "" : import.meta.env.BASE_URL.replace(/\/$/, "");

// Страницы приложения внутри общей оболочки с нижним меню.
// Гостевая сборка: каталог и подробности, без входа и добавления.
function App() {
  useEffect(() => {
    if (!partitionGuestNative) return;
    invoke("tauri", { cmd: "create" })
      .then(() => console.log("Tauri launched"))
      .catch(() => console.log("Tauri not launched"));
  }, []);

  return (
    <BrowserRouter basename={partitionBasename}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path={ROUTES.PARTITION_TILES} element={<PartitionTilesPage />} />
          <Route path={ROUTES.PARTITION_FEED} element={<PartitionFeedPage />} />
          <Route path={`${ROUTES.PARTITION_FEED}/:partitionSystemId`} element={<PartitionFeedPage />} />
          {!partitionGuestNative && <Route path={ROUTES.PARTITION_LOGIN} element={<PartitionLoginPage />} />}
          {!partitionGuestNative && <Route path={ROUTES.PARTITION_CREATE} element={<PartitionCreatePage />} />}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
