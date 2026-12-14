import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

void test('Free AI workspace is a request-free temporary stub', async () => {
    const source = await readFile('src/features/user-governance/free-ai-workspace.tsx', 'utf8');

    assert.match(source, /AI-квота временно отключена/u);
    assert.doesNotMatch(source, /api\.request|useQuery|useMutation|admin\/free-ai/u);
});

void test('mock API rejects all disabled Free AI endpoints', async () => {
    const source = await readFile('src/mocks/api.ts', 'utf8');

    assert.match(source, /wirePath\.startsWith\('\/api\/v1\/admin\/free-ai\/'\)/u);
    assert.match(source, /fail\(503, 'AI_TEMPORARILY_DISABLED'\)/u);
});
