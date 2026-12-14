import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

void test('AI control page is a request-free temporary stub', async () => {
    const source = await readFile('src/features/ai-control/ai-control-page.tsx', 'utf8');

    assert.match(source, /AI-контур временно отключён/u);
    assert.doesNotMatch(source, /api\.request|useQuery|useMutation|GET \/api\/v1\/admin\/ai/u);
});

void test('mock API rejects the disabled AI control endpoint', async () => {
    const source = await readFile('src/mocks/api.ts', 'utf8');

    assert.match(source, /wirePath === '\/api\/v1\/admin\/ai'.*fail\(503, 'AI_TEMPORARILY_DISABLED'\)/u);
});
