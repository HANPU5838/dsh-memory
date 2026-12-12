import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LocalMemoryService } from '../src/index.ts';
test('工作集：设置 / 读取 / 顺序 / 持久化 / 清空', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-memory-ws-'));
    const svc = new LocalMemoryService({ storeDir: dir, scopes: { global: true, project: true }, retrieval: { vector: { enabled: false } } } as never);
    try {
        const a = await svc.save({ scope: 'global', kind: 'note', content: '任务甲：迁移记忆库' });
        const b = await svc.save({ scope: 'global', kind: 'note', content: '任务乙：跑验收' });
        svc.setWorkingSet([b.id, a.id], 's1');
        assert.deepEqual(svc.workingSetIds('s1'), [b.id, a.id]);
        assert.deepEqual(svc.workingSetRecords('s1').map((record) => record.id), [b.id, a.id]);
        svc.flushSync();
        const reopened = new LocalMemoryService({ storeDir: dir, scopes: { global: true, project: true }, retrieval: { vector: { enabled: false } } } as never);
        assert.deepEqual(reopened.workingSetIds('s1'), [b.id, a.id]);
        assert.equal(reopened.clearWorkingSet('s1'), true);
        assert.deepEqual(reopened.workingSetIds('s1'), []);
        reopened.flushSync();
    }
    finally {
        svc.flushSync();
        rmSync(dir, { recursive: true, force: true });
    }
});
