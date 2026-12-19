import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExtractionPrompt, parseExtraction } from '../src/extract.ts';
import { defaultInjectSettings, normalizeInjectSettings } from '../../memory-local/src/inject-settings.ts';
test('LLM 自动抽取：默认关闭，并按边界归一化配置', () => {
    assert.equal(defaultInjectSettings.extract.enabled, false);
    assert.equal(defaultInjectSettings.extract.maxPerDay, 20);
    assert.equal(normalizeInjectSettings({}).extract.enabled, false);
    assert.equal(normalizeInjectSettings({ extract: { enabled: true } }).extract.enabled, true);
    const normalized = normalizeInjectSettings({
        extract: { enabled: true, model: '  deepseek-official/deepseek-chat ', scope: 'global', maxItems: 99, minChars: 1 },
    });
    assert.equal(normalized.extract.model, 'deepseek-official/deepseek-chat');
    assert.equal(normalized.extract.scope, 'global');
    assert.equal(normalized.extract.maxItems, 10);
    assert.equal(normalized.extract.minChars, 100);
    assert.equal(normalized.extract.maxPerDay, 20);
    assert.equal(normalizeInjectSettings({ extract: { maxPerDay: 999 } }).extract.maxPerDay, 200);
});
test('LLM 自动抽取：解析 fenced JSON、过滤非法项并截断 maxItems', () => {
    const raw = '```json\n[{"content":"部署在周五","kind":"todo","dueAt":123,"tags":["发布","发布"," x "],"importance":2},{"content":"","kind":"fact"},{"content":"用 pnpm","kind":"weird","importance":"x"},{"content":"第三条","kind":"fact"}]\n```';
    const items = parseExtraction(raw, 2);
    assert.equal(items.length, 2);
    assert.deepEqual(items[0], { content: '部署在周五', kind: 'todo', tags: ['发布', 'x'], importance: 1, dueAt: 123 });
    assert.equal(items[1].kind, 'fact');
    assert.equal(items[1].importance, 0.5);
    assert.deepEqual(parseExtraction('不是 JSON', 3), []);
    assert.deepEqual(parseExtraction('回复[{"content":"甲"}]结尾', 3).map((item) => item.content), ['甲']);
});
test('LLM 自动抽取：prompt 带角色标签', () => {
    const prompt = buildExtractionPrompt([{ role: 'user', text: '记住周五部署' }, { role: 'assistant', text: '好的' }]);
    assert.match(prompt, /用户：记住周五部署/);
    assert.match(prompt, /助手：好的/);
});
