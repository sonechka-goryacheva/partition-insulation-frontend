# partition-insulation-frontend — 3D-модель и short polling

Ветка `partition-feed-model` репозитория фронтенда.

### Дополнительные задания ДЗ / Лабораторная 8

> Внести каждое в Задачи и Заключение. ОБНОВИТЬ ДИАГРАММЫ

#### Межсервисное взаимодействие (+3 балла) — часть фронтенда

- **Цель работы**: Межсервисное взаимодействие, асинхронность, внедрение Real-time web
- **Порядок показа**: **Скриншоты 1-2** Открыть страницу ленты с `?next=true`, 5-10 секунд показать, что положение поменялось.
- **Задание**: визуализация с помощью `Three.js`, `Short Polling`

На странице `Ленты` заменить видео на просмотр 3D модели с помощью `Three.js`, на странице Добавления добавлять не видео, а 3D модель. Для отображения изменений во фронтенде использовать `Short Polling` в котором вызывать метод лента по `id услуги`.

* [Short Polling](https://github.com/iu5git/Web/blob/main/tutorials/short-polling/README.md)

## Что нужно в этой ветке (не из примера методички)

В методичке short polling ходит на `https://api.chucknorris.io/jokes/random`. Здесь опрашивается та же конструкция ленты.

| В методичке | В этой работе |
|---|---|
| `fetch('https://api.chucknorris.io/jokes/random')` каждые 2 с | `GET /api/partitions/feed/{id}` каждые 2 с через thunk `getPartitionFeedItem` |
| видео | `Three.js`, URL модели `partitionModelUrl`, углы `partitionYawDeg` / `partitionPitchDeg` |
| добавление видео | на «Добавить» поле файла `partitionModel` (glb/gltf) |

Как в методичке: `setTimeout` на 2 секунды и сброс таймера в cleanup `useEffect`. Вызов **без** `?next=true`, чтобы поворот не запускался снова. Показ: `/partition-feed?next=true`, после ответа адрес `/partition-feed/{id}`.
