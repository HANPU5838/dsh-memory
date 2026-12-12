import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LocalMemoryService } from '../src/index.ts';
import { buildReplaySamples, evaluateReplay } from '../src/eval/real-replay.ts';
test('真实回放评估：自命中率与 MRR 可度量', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-memory-replay-'));
    const svc = new LocalMemoryService({ storeDir: dir, scopes: { global: true, project: true }, retrieval: { vector: { enabled: false } } } as never);
    try {
        const contents = [
            '部署脚本位于 scripts/deploy.sh，发布前先跑冒烟',
            'NX741J 刷机走 9008 端口，abl_unlock.elf 解锁 BL',
            'Kali 容器中文环境需要 locale-gen zh_CN.UTF-8',
            '档案库按图书馆式编号，01_刷机 / 02_系统',
            '内核 kABI 限制导致第三方模块必须同版本编译',
        ];
        for (const content of contents)
            await svc.save({ scope: 'global', kind: 'fact', content });
        const records = (await svc.list({ scope: 'global' })) as Array<{ id: string; scope: string; content: string }>;
        const samples = buildReplaySamples(records as never, 5);
        assert.equal(samples.length, 5);
        const report = await evaluateReplay(async (text, scopes) => (await svc.search({ text, scopes })).map((hit) => ({ id: hit.record.id })), samples);
        assert.equal(report.sampled, 5);
        assert.ok(report.recallAt5 >= 4 / 5);
        assert.ok(report.mrr > 0.5);
    }
    finally {
        svc.flushSync();
        rmSync(dir, { recursive: true, force: true });
    }
});
test('评估支持等价命中判定（近重复视为命中）', async () => {
    const samples = [{ id: 'a', scope: 'global', query: '部署脚本' }];
    const report = await evaluateReplay(async () => [{ id: 'a2' }], samples, { equivalent: (expected, got) => expected === 'a' && got === 'a2' });
    assert.equal(report.recallAt5, 1);
    assert.equal(report.recallAt1, 1);
});
