# Лёгкость
SvelteKit 2, Svelte 5, Skeleton 4, PostgreSQL 17. Анкета и планы хранятся в weekly_plans (JSONB), доступ по HttpOnly cookie. Очистка cookie лишит доступа к плану. Синхронизации между устройствами нет. Каталог рецептов статический. Цены примерные.

Node 22: npm ci, экспортировать DATABASE_URL, npm run migrate, npm run dev -- --port 5197. Проверка: npm test, npm run check, node smoke.mjs (локальная тестовая БД, Chrome, TEST_URL и CHROME опционально).

Dockerfile: порт 3000, DATABASE_URL и ORIGIN (точный внешний адрес без завершающего слеша) только при запуске. npm start применяет schema.sql перед запуском. Базу не публиковать. GET /health проверяет SELECT 1. Для переноса easy2/old2 нужен прежний origin и тот же браузер; импорт по подтверждению, без удаления оригинала.
