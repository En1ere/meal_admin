import { expect, test } from '@playwright/test';
import { armFetchFault, installFetchFaultHarness } from './helpers/fetch-fault.js';
import { confirmCritical, enrollAdmin, spaNavigate } from './helpers/admin-session.js';

const userId = '10000000-0000-4000-8000-000000000007';

test.beforeEach(async ({ context }) => installFetchFaultHarness(context));

test('governance unknown outcome only permits exact retry and conflict requires a new preview', async ({ page }) => {
    test.setTimeout(90_000);
    const codes = await enrollAdmin(page);
    await spaNavigate(page, `/admin/users/${userId}`);
    const governance = page
        .getByRole('heading', { name: 'Санкции и служебные права' })
        .locator('xpath=ancestor::section[1]');
    await governance.getByLabel('Действие').selectOption('grantModerator');
    await confirmCritical(page, codes[0]!, governance);
    const reason = governance.getByLabel('Причина действия');
    await reason.fill('E2E governance exact retry');
    await governance.getByRole('button', { name: 'Проверить последствия', exact: true }).click();
    await governance.getByRole('checkbox', { name: 'Подтверждаю указанные последствия' }).check();
    await armFetchFault(page, {
        path: `/api/v1/admin/governance/users/${userId}`,
        method: 'POST',
        status: 503,
    });
    await governance.getByRole('button', { name: 'Выполнить', exact: true }).click();
    await expect(governance.getByRole('status').filter({ hasText: 'Исход действия неизвестен' })).toBeVisible();

    await reason.fill('Изменённый governance intent');
    await governance.getByRole('button', { name: 'Проверить последствия', exact: true }).click();
    await governance.getByRole('checkbox', { name: 'Подтверждаю указанные последствия' }).check();
    await governance.getByRole('button', { name: 'Выполнить', exact: true }).click();
    await expect(governance.getByRole('status').filter({ hasText: 'Повторите прежнее действие' })).toBeVisible();

    await reason.fill('E2E governance exact retry');
    await governance.getByRole('button', { name: 'Проверить последствия', exact: true }).click();
    await governance.getByRole('checkbox', { name: 'Подтверждаю указанные последствия' }).check();
    await governance.getByRole('button', { name: 'Выполнить', exact: true }).click();
    await expect(governance.getByRole('status').filter({ hasText: 'Действие сохранено' })).toBeVisible();

    await reason.fill('E2E governance conflict refresh');
    await governance.getByRole('button', { name: 'Проверить последствия', exact: true }).click();
    await governance.getByRole('checkbox', { name: 'Подтверждаю указанные последствия' }).check();
    await armFetchFault(page, {
        path: `/api/v1/admin/governance/users/${userId}`,
        method: 'POST',
        status: 409,
    });
    await governance.getByRole('button', { name: 'Выполнить', exact: true }).click();
    await expect(governance.getByRole('status').filter({ hasText: 'изменились и обновлены' })).toBeVisible();
    await expect(governance.getByRole('region', { name: 'Последствия действия' })).toHaveCount(0);
    await expect(governance.getByRole('button', { name: 'Проверить последствия', exact: true })).toBeEnabled();
});

test('disabled AI surfaces stay request-free', async ({ page }) => {
    await enrollAdmin(page);
    const aiRequests: string[] = [];
    page.on('request', (request) => {
        if (/\/api\/v1\/admin\/(?:ai|free-ai\/)/u.test(request.url())) aiRequests.push(request.url());
    });

    await spaNavigate(page, `/admin/users/${userId}`);
    await expect(page.getByRole('heading', { name: 'AI-квота временно отключена' })).toBeVisible();

    await spaNavigate(page, '/admin/ai');
    await expect(page.getByRole('heading', { name: 'AI-контур временно отключён' })).toBeVisible();
    expect(aiRequests).toEqual([]);
});
