# Deployment Meal Admin

Runbook самостоятельной admin SPA. Актуальные версии приложения, backend и контракта перед выпуском проверяются по manifest, CI artifact и live inventory; исторические значения здесь намеренно не фиксируются.

## Граница выпуска

- Этот репозиторий выпускает только admin SPA и её локальный `design-system` workspace.
- Backend, миграции, PostgreSQL, TLS и общая сеть выпускаются по runbook `meal_backend`.
- Production-сборка работает только с real API. Mocks, source maps, env-файлы и тестовые отчёты в artifact запрещены.
- AI-экраны сейчас являются request-free заглушками; mock API для AI-маршрутов возвращает `503`.

## Quality gate

Использовать версии Node.js/npm из `.node-version` и `packageManager`:

```powershell
npm ci
$env:QA_OUTPUT_DIR='<отдельный временный каталог>'
npm run check
npm run build
npm run test:e2e:admin -- --list
```

Полный browser E2E и проверки с real API фиксируются отдельно: mock-прогон не доказывает работу backend, БД или внешних провайдеров.

## Доставка

1. Push в `main` запускает `.github/workflows/check.yml`.
2. Успешный quality workflow разрешает `.github/workflows/deploy.yml` собрать immutable image `ghcr.io/en1ere/meal_admin:sha-<full-sha>`.
3. На сервер передаётся только image reference с registry digest и точный source SHA.
4. Allowlisted deploy helper обновляет только компонент `admin`, ждёт `/healthz` и при ошибке возвращает предыдущий digest.
5. Контейнер слушает внутренний `8080`, публикуемый только на host loopback `127.0.0.1:3002`; same-origin `/api` проксируется host Nginx напрямую в backend.

Не использовать mutable tags, не редактировать server inventory/Compose вручную и не переключать legacy symlink как источник трафика.

## Post-deploy smoke

Проверить:

- container `/healthz`, backend liveness/readiness и публичный root;
- прямые `/auth`, `/admin/testing` и приватный deep link;
- контролируемый JSON `401` от неавторизованного admin API;
- password → обязательный MFA → dashboard → logout;
- сохранение темы после reload;
- отсутствие mock-запросов, source maps, секретов, PII и uncaught browser errors;
- `/admin/ai` и Free AI блок пользователя показывают временную заглушку и не отправляют AI-запросы.

Полная ручная матрица: `ADMIN_TESTING.md`.

## Rollback

Rollback SPA возвращает предыдущий проверенный admin image digest через allowlisted helper и не меняет БД. До отката проверить совместимость предыдущей SPA с текущим backend/OpenAPI. После отката повторить health, root/deep-link/API, MFA и logout smoke.

Если ошибка связана с backend или schema, одного rollback SPA недостаточно: применять backend recovery plan. Не выполнять destructive DB actions из этого runbook.

## Внешние gates

Payment, production email/push, AI, storage и scanner остаются fail-closed, пока для них нет отдельно подтверждённого provider/capacity gate. Фактические origin, digest и live-версии брать только из CI и защищённого server inventory.
