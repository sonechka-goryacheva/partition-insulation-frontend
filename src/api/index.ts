import { Api } from "./Api";
import { partitionApiOrigin } from "../modules/partitionGuestTarget";

// Экземпляр сгенерированного клиента. Пути в Api.ts уже начинаются с /api.
// В браузере baseURL пустой: запрос идёт на origin Vite и через прокси.
// В сборке Tauri прокси нет — baseURL это IP машины в локальной сети.
// На GitHub Pages /api недоступен — гость получает mock-коллекцию.
export const api = new Api({
  baseURL: partitionApiOrigin,
});
