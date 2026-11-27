// Адрес этой машины в локальной сети. Сверьте с строкой LAN в консоли Nest
// и с `ipconfig getifaddr en0`. При смене сети замените его здесь и в PARTITION_LAN_HOST бэкенда.
export const partitionLanHost = "192.168.1.125";

export const partitionApiProxyAddr = `http://${partitionLanHost}:8080`;
export const partitionImgProxyAddr = `http://${partitionLanHost}:9000`;

// true только в сборке Tauri: npm run tauri build выставляет VITE_PARTITION_GUEST_NATIVE.
// В браузере и на GitHub Pages остаётся прокси Vite и base Pages.
export const partitionGuestNative = import.meta.env.VITE_PARTITION_GUEST_NATIVE === "true";

// Пустая строка — запросы на тот же origin (прокси Vite). В гостевой сборке — IP сети, не localhost.
export const partitionApiOrigin = partitionGuestNative ? partitionApiProxyAddr : "";
