import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const ROOT = join(import.meta.dirname, '..', '..', '..');
test('0.92.0：check:docs 在仓库当前状态必须 PASS', () => {
    const output = execFileSync(process.execPath, [join(ROOT, 'tools', 'check-docs.mjs')], {
        cwd: ROOT,
        encoding: 'utf8',
        timeout: 30000,
    });
    assert.match(output, /结论：PASS/);
});
