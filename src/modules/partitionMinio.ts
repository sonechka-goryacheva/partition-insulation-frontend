import { partitionGuestNative, partitionImgProxyAddr } from "./partitionGuestTarget";
import type { PartitionSystem } from "./partitionTypes";

// Второй маршрут прокси Vite (vite.config.ts): /partition-minio → http://localhost:9000
const PARTITION_MINIO_PROXY = "/partition-minio";

// Подписанная ссылка MinIO: путь и query сохраняются.
// Браузер открывает её через прокси. Сборка Tauri — напрямую по IP локальной сети.
export const toPartitionMinioProxyUrl = (url: string | null): string | null => {
  if (!url || !/^https?:\/\//.test(url)) return url; // null или локальный файл mock — без изменений
  const minioUrl = new URL(url);
  const origin = partitionGuestNative ? partitionImgProxyAddr : PARTITION_MINIO_PROXY;
  return `${origin}${minioUrl.pathname}${minioUrl.search}`;
};

// Фото и видео конструкции из ответа веб-сервиса — через прокси
export const withPartitionMinioProxy = (partitionSystem: PartitionSystem): PartitionSystem => ({
  ...partitionSystem,
  partitionPhotoUrl: toPartitionMinioProxyUrl(partitionSystem.partitionPhotoUrl),
  partitionVideoUrl: toPartitionMinioProxyUrl(partitionSystem.partitionVideoUrl),
  partitionModelUrl: toPartitionMinioProxyUrl(partitionSystem.partitionModelUrl),
});
