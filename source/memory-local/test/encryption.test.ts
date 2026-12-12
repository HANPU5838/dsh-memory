import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LocalMemoryService } from '../src/index.ts';
function service(dir: string) {
    return new LocalMemoryService({ storeDir: dir, scopes: { global: true, project: true }, retrieval: { vector: { enabled: false } }, security: { encryptSecrets: true } } as never);
}
test('带 secret 标签的记录落盘加密，重启可解密', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-memory-enc-'));
    const svc = service(dir);
    try {
        const secret = await svc.save({ scope: 'global', kind: 'fact', content: '机密：保险柜密码是 0421', tags: ['secret'] });
        await svc.save({ scope: 'global', kind: 'note', content: '公开：今天跑了测试' });
        svc.flushSync();
        const raw = readFileSync(join(dir, 'global.jsonl'), 'utf8');
        assert.ok(raw.includes('contentEnc'), '密文记录必须带 contentEnc');
        assert.equal(raw.includes('0421'), false, '明文不能出现在磁盘上');
        assert.ok(raw.includes('今天跑了测试'), '非机密记录保持明文');
        assert.ok(existsSync(join(dir, 'store.key')));
        const reopened = service(dir);
        const record = reopened.getByIds([secret.id])[0]!;
        assert.equal(record.content, '机密：保险柜密码是 0421');
        reopened.flushSync();
    }
    finally {
        svc.flushSync();
        rmSync(dir, { recursive: true, force: true });
    }
});
test('缺少密钥时密文记录降级为占位符而不是报错', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-memory-enc-'));
    const svc = service(dir);
    try {
        const secret = await svc.save({ scope: 'global', kind: 'fact', content: '机密：恢复码 9876', tags: ['secret'] });
        svc.flushSync();
        rmSync(join(dir, 'store.key'));
        const reopened = service(dir);
        const record = reopened.getByIds([secret.id])[0]!;
        assert.equal(record.content, '[已加密，缺少密钥]');
        reopened.flushSync();
    }
    finally {
        svc.flushSync();
        rmSync(dir, { recursive: true, force: true });
    }
});
test('缺密钥时继续写入不会把密文覆盖成占位符', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-memory-enc2-'));
    const first = service(dir);
    try {
        const secret = await first.save({ scope: 'global', kind: 'fact', content: '机密：恢复码 2468', tags: ['secret'] });
        first.flushSync();
        const { readFileSync, writeFileSync, rmSync: remove } = await import('node:fs');
        const keyFile = join(dir, 'store.key');
        const key = readFileSync(keyFile);
        remove(keyFile);
        const locked = service(dir);
        await locked.save({ scope: 'global', kind: 'note', content: '无密钥期间新增的一条普通记忆' });
        locked.flushSync();
        writeFileSync(keyFile, key, { mode: 0o600 });
        const reopened = service(dir);
        assert.equal(reopened.getByIds([secret.id])[0]!.content, '机密：恢复码 2468');
        reopened.flushSync();
    }
    finally {
        first.flushSync();
        rmSync(dir, { recursive: true, force: true });
    }
});
