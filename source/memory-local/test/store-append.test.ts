import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LocalMemoryService } from '../src/index.ts';
const lines = (file: string): number => readFileSync(file, 'utf8').split('\n').filter(Boolean).length;
test('新记录追加落盘：两次新增只追加，不整写；更新才压实', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'store-append-'));
    const file = join(dir, 'global.jsonl');
    try {
        const svc = new LocalMemoryService({ storeDir: dir, scopes: { global: true }, retrieval: { vector: { enabled: false } } } as never);
        await svc.save({ scope: 'global', kind: 'fact', content: '第一条 追加 记录' } as never);
        svc.flushSync();
        assert.equal(lines(file), 1);
        await svc.save({ scope: 'global', kind: 'fact', content: '第二条 追加 记录' } as never);
        svc.flushSync();
        assert.equal(lines(file), 2, '新记录应追加而不是重写');
        const same = await svc.save({ scope: 'global', kind: 'fact', content: '第一条 追加 记录' } as never);
        svc.flushSync();
        assert.equal(lines(file), 2, '重复内容压缩为更新，不应新增行');
        await svc.forget({ id: same.id } as never);
        svc.flushSync();
        const ids = readFileSync(file, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line).id as string);
        assert.equal(new Set(ids).size, ids.length, '删除触发整写压实，文件里不应有重复 id');
        const reopened = new LocalMemoryService({ storeDir: dir, scopes: { global: true }, retrieval: { vector: { enabled: false } } } as never);
        const hits = await reopened.search({ text: '第二条', topK: 3 } as never);
        assert.equal(hits.length, 1);
        reopened.flushSync();
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});
