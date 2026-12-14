# Карта проекта `meal_admin`

Самостоятельная React/Vite SPA административной панели Meal Planner. Не импортирует исходники соседних `meal_backend` и `meal_frontend`; интеграция только через зафиксированные API-контракты.

## Структура

- `src/app` — composition root, providers, router и manifest маршрутов.
- `src/widgets` — оболочки страниц и межфичевая композиция.
- `src/features` — административные пользовательские сценарии.
- `src/entities` — доменные модели, query keys и публичные контракты.
- `src/shared` — API transport, auth/runtime, storage и общие UI-примитивы.
- `src/mocks` — адаптеры mock-режима; не production API.
- `design-system` — локальный npm workspace дизайн-системы.
- `contracts` — снимки OpenAPI/HTTP для генерации клиента.
- `test` — unit/contract/architecture tests.
- `e2e`, `e2e-admin` — browser-сценарии.
- `scripts` — генераторы и quality gates.
- `docs` — операторская инструкция и ADR.

## Куда идти дальше

- запуск, режимы и команды — `README.md`;
- слои и доменные границы — `ARCHITECTURE.md`, `docs/adr/`;
- ручная приёмка — `ADMIN_TESTING.md`;
- выпуск и rollback — `DEPLOYMENT.md`;
- работа оператора — `docs/ADMIN_GUIDE.md`;
- точный состав автоматических проверок — `package.json`, `.github/workflows/`.
