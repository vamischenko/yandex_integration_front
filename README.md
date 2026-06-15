# Yandex Reviews — frontend

Vue 3 SPA для просмотра отзывов организаций с Яндекс.Карт. Работает с [Laravel API](../yandex_integration).

## Быстрый старт

```bash
npm install
npm run dev
```

Приложение: `http://localhost:5173`

API проксируется на `http://localhost:8000` (см. `vite.config.ts`).

### Переменные окружения

Скопируйте `.env.example` в `.env` при необходимости:

```bash
cp .env.example .env
```

| Переменная | Описание | По умолчанию |
| --- | --- | --- |
| `VITE_API_URL` | Базовый URL API (например `https://api.example.com/api`) | `/api` (прокси Vite в dev) |

Локально `.env` не нужен — запросы идут на `/api`, Vite проксирует их на `http://localhost:8000`.
В production укажите полный URL бэкенда.

### Учётные данные

```
Email:    admin@example.com
Password: password
```

(создаётся сидером на бэкенде)

## Стек

- Vue 3, Composition API
- Pinia — состояние
- Vue Router — маршрутизация
- Axios — HTTP-клиент с Bearer-токеном Sanctum

## Скрипты

```bash
npm run dev        # dev-сервер
npm run build      # production-сборка
npm run type-check # проверка типов
```

## Экраны

1. **Логин** — авторизация по email/паролю
2. **Дашборд** — ввод ссылки на карточку Яндекс.Карт, статистика (рейтинг, число отзывов и оценок), список отзывов с пагинацией по 50

Синхронизация отзывов выполняется на бэкенде; фронт опрашивает статус каждые 3 секунды.

---

## Деплой на Apache

**`npm run dev` на хостинге не используйте** — только production-сборка.

### Шаг 1. Собрать фронт

На своём компьютере или CI:

```bash
npm ci
npm run build
```

Если API на **том же домене** (рекомендуется):

```bash
VITE_API_URL=/api npm run build
```

Если API на **другом домене** (типичный shared-хостинг):

```bash
VITE_API_URL=https://api.example.com/api npm run build
```

На бэкенде в `.env` укажите `FRONTEND_URL=https://example.com` — иначе CORS заблокирует запросы.

### Шаг 2. Загрузить на хостинг

Содержимое папки `dist/` (не саму папку) — в `public_html` / `www` / корень сайта.

Файл `.htaccess` уже лежит в `public/` и копируется в `dist/` при сборке — он нужен для Vue Router (все пути → `index.html`).

### Шаг 3. API

#### Вариант A — один домен (VPS, свой Apache)

Прокси `/api` на Laravel. Пример: `apache/example-vhost.conf`.

```apache
ProxyPass /api http://127.0.0.1:8000/api
ProxyPassReverse /api http://127.0.0.1:8000/api
```

Нужны модули `proxy`, `proxy_http`, `rewrite`. На shared-хостинге прокси часто **запрещён**.

#### Вариант B — два домена (shared-хостинг)

- Фронт: `https://example.com` — только статика из `dist/`
- API: `https://api.example.com` — Laravel (`public/` как DocumentRoot)
- Сборка: `VITE_API_URL=https://api.example.com/api npm run build`
- Бэкенд: `FRONTEND_URL=https://example.com` в `.env`

### Проверка

1. Открывается `https://example.com/login`
2. Обновление страницы на `/` не даёт 404 (работает `.htaccess`)
3. Логин проходит, отзывы грузятся
