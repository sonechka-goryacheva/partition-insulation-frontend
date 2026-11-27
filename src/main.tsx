import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import 'bootstrap/dist/css/bootstrap.min.css'
import '@fontsource/montserrat/400.css'
import '@fontsource/montserrat/500.css'
import '@fontsource/montserrat/600.css'
import '@fontsource/montserrat/700.css'
import { registerSW } from 'virtual:pwa-register'
import App from './App.tsx'
import store from './store'
import { partitionGuestNative } from './modules/partitionGuestTarget'

// Provider содержит хранилище и передаёт его вглубь дерева компонентов
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)

// Service worker кеширует оболочку: после установки PWA каталог открывается без сети.
// В сборке Tauri своего origin нет, регистрация воркера там не нужна.
if (!partitionGuestNative && 'serviceWorker' in navigator) {
  registerSW()
}
