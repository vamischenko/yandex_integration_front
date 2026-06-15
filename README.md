# Yandex Reviews — frontend

Vue 3 SPA для просмотра отзывов организаций с Яндекс.Карт. Работает с [Laravel API](https://github.com/vamischenko/yandex_integration).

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

---

## Деплой на Beget (shared-хостинг)

На Beget **нет VPS-прокси** (`ProxyPass` недоступен). Схема: **два сайта** — фронт и API на поддомене.

```
https://mysite.ru          → Vue (статика из dist/)
https://api.mysite.ru      → Laravel (папка public/)
```

### Фронт (этот репозиторий)

**1. Собрать на своём компьютере** (Node на Beget для этого не нужен):

```bash
npm ci
VITE_API_URL=https://api.mysite.ru/api npm run build
```

Подставьте свой поддомен. URL вшивается в JS при сборке — при смене домена пересоберите.

**2. Загрузить на Beget**

Панель → «Файловый менеджер» или FTP/SFTP → сайт `mysite.ru` → папка `public_html`.

Загрузите **содержимое** `dist/` (`index.html`, `assets/`, `.htaccess`, `favicon.ico`).

**3. HTTPS**

Панель → «SSL» → Let's Encrypt для `mysite.ru`.

### API ([репозиторий бэкенда](https://github.com/vamischenko/yandex_integration))

**1. Поддомен**

Панель → «Домены и поддомены» → создать `api.mysite.ru`.

**2. Корень сайта**

В настройках сайта `api.mysite.ru` укажите корень на папку `public` Laravel  
(не корень проекта, а именно `.../public`).

**3. База данных**

Панель → «MySQL» → создать БД и пользователя. Данные — в `.env` бэкенда:

```env
APP_URL=https://api.mysite.ru
APP_ENV=production
APP_DEBUG=false

DB_HOST=localhost
DB_DATABASE=...
DB_USERNAME=...
DB_PASSWORD=...

FRONTEND_URL=https://mysite.ru
SANCTUM_STATEFUL_DOMAINS=mysite.ru

QUEUE_CONNECTION=database
```

`FRONTEND_URL` нужен для CORS — без него браузер заблокирует запросы с фронта.

**4. Деплой по SSH** (включите в панели Beget):

```bash
cd ~/api.mysite.ru   # путь к проекту на сервере
composer install --no-dev --optimize-autoloader
php artisan key:generate
php artisan migrate --force
php artisan db:seed --force
```

**5. Очередь** (парсинг отзывов идёт в фоне)

На shared-хостинге нет постоянного `queue:work`. В панели Beget → «Cron»:

```cron
* * * * * cd /home/ВАШ_ЛОГИН/api.mysite.ru && php artisan queue:work --stop-when-empty --max-time=55 >> /dev/null 2>&1
```

Путь замените на реальный (виден в файловом менеджере).

### Проверка на Beget

| Шаг | Ожидание |
| --- | --- |
| `https://mysite.ru/login` | Страница логина |
| F5 на главной | Не 404 |
| `https://api.mysite.ru/api/login` (POST) | Не «connection refused» |
| Логин в интерфейсе | Редирект на дашборд |

### Частые проблемы

- **CORS error** — проверьте `FRONTEND_URL` на бэкенде (с `https://`, без слэша в конце).
- **404 на /login после F5** — нет `.htaccess` в `public_html` или отключён `mod_rewrite` (на Beget обычно включён).
- **Отзывы не грузятся** — не работает cron/очередь на бэкенде.
- **Собрали с `VITE_API_URL=/api`** — на Beget это не сработает, нужен полный URL поддомена API.
