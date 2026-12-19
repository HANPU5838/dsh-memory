import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExtractionPrompt, parseExtraction, runExtraction, type ExtractionConfig, type ExtractionDailyState, type ExtractionSaveInput } from '../src/extract.ts';
import { defaultInjectSettings, normalizeInjectSettings } from '../../memory-local/src/inject-settings.ts';
test('LLM 自动抽取：默认关闭，并按边界归一化配置', () => {
    assert.equal(defaultInjectSettings.extract.enabled, false);
    assert.equal(defaultInjectSettings.extract.maxPerDay, 20);
    assert.equal(defaultInjectSettings.replay.enabled, false);
    assert.equal(defaultInjectSettings.replay.batchSize, 8);
    assert.equal(defaultInjectSettings.induction.enabled, false);
    assert.equal(defaultInjectSettings.induction.minEpisodes, 3);
    const inductionNormalized = normalizeInjectSettings({ induction: { enabled: true, intervalHours: 999, minEpisodes: 99, maxItems: 99 } }).induction;
    assert.equal(inductionNormalized.enabled, true);
    assert.equal(inductionNormalized.intervalHours, 168);
    assert.equal(inductionNormalized.minEpisodes, 10);
    assert.equal(inductionNormalized.maxItems, 5);
    const replayNormalized = normalizeInjectSettings({ replay: { enabled: true, intervalHours: 999, maxItems: 99, batchSize: 1 } }).replay;
    assert.equal(replayNormalized.enabled, true);
    assert.equal(replayNormalized.intervalHours, 168);
    assert.equal(replayNormalized.maxItems, 10);
    assert.equal(replayNormalized.batchSize, 2);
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
const cfg = (patch: Partial<ExtractionConfig> = {}): ExtractionConfig => ({
    enabled: true, model: '', scope: 'project', maxItems: 3, minChars: 10, maxPerDay: 20, ...patch,
});
const transcript = [{ role: 'user', text: '记住：周五晚上部署，偏好中文回复，发布前要跑全量测试。' }];
test('LLM 自动抽取：默认用当前接入模型，保存为候选并记录审计', async () => {
    const saved: ExtractionSaveInput[] = [];
    const audits: Array<{ outcome: string; reasonCode: string }> = [];
    let seen: { provider?: string; model?: string } = {};
    const daily: ExtractionDailyState = { dayKey: '', count: 0 };
    const result = await runExtraction({
        cfg: cfg(),
        transcript,
        workspace: '/w',
        daily,
        now: Date.UTC(2026, 11, 19, 8, 0, 0),
        defaultSelection: () => ({ provider: 'deepseek-official', model: 'deepseek-chat' }),
        stream: (options) => {
            seen = options;
            return (async function* () {
                yield { type: 'text-delta', text: '[{"content":"周五晚上部署","kind":"todo","dueAt":123,"tags":["发布"],"importance":0.8}' };
                yield { type: 'text-delta', text: ',{"content":"偏好中文回复","kind":"preference"}]' };
                yield { type: 'finish' };
            })();
        },
        save: async (input) => {
            saved.push(input);
            return { id: `id-${saved.length}` };
        },
        audit: (entry) => audits.push(entry),
    });
    assert.equal(result.status, 'saved');
    assert.deepEqual(result.savedIds, ['id-1', 'id-2']);
    assert.equal(seen.provider, 'deepseek-official');
    assert.equal(seen.model, 'deepseek-chat');
    assert.equal(saved.length, 2);
    assert.equal(saved[0].candidate, true);
    assert.deepEqual(saved[0].source, { origin: 'auto' });
    assert.equal(saved[0].scope, 'project:/w');
    assert.equal(saved[0].dueAt, 123);
    assert.equal(saved[0].kind, 'todo');
    assert.equal(saved[1].kind, 'preference');
    assert.equal(saved[1].importance, 0.5);
    assert.equal(daily.count, 1);
    assert.equal(daily.dayKey, '2026-12-19');
    assert.deepEqual(audits.at(-1), {
        outcome: 'success', reasonCode: 'candidates_saved', candidates: 2,
        selected: { contentIds: ['id-1', 'id-2'], hintIds: [], count: 2 },
    });
});
test('LLM 自动抽取：自定义 provider/model 优先于默认选择；global 作用域', async () => {
    let seen: { provider?: string; model?: string } = {};
    let scope = '';
    const result = await runExtraction({
        cfg: cfg({ model: 'prov-x/model-y', scope: 'global' }),
        transcript,
        workspace: '/w',
        defaultSelection: () => ({ provider: 'should-not', model: 'be-used' }),
        stream: (options) => {
            seen = options;
            return (async function* () {
                yield { type: 'text-delta', text: '[{"content":"事实一"}]' };
            })();
        },
        save: async (input) => {
            scope = input.scope;
            return { id: 'one' };
        },
    });
    assert.equal(result.status, 'saved');
    assert.equal(seen.provider, 'prov-x');
    assert.equal(seen.model, 'model-y');
    assert.equal(scope, 'global');
});
test('LLM 自动抽取：没有可用模型 / 超过每日上限 / 流失败', async () => {
    let called = 0;
    const noModel = await runExtraction({
        cfg: cfg(),
        transcript,
        stream: () => {
            called += 1;
            return (async function* () {
                yield { type: 'text-delta', text: '[]' };
            })();
        },
        save: async () => ({ id: 'x' }),
    });
    assert.equal(noModel.status, 'skipped');
    assert.equal(noModel.reasonCode, 'no_model');
    const today = new Date().toISOString().slice(0, 10);
    const limited = await runExtraction({
        cfg: cfg({ maxPerDay: 2 }),
        transcript,
        daily: { dayKey: today, count: 2 },
        defaultSelection: () => ({ provider: 'p', model: 'm' }),
        stream: () => {
            called += 1;
            return (async function* () {
                yield { type: 'text-delta', text: '[]' };
            })();
        },
        save: async () => ({ id: 'x' }),
    });
    assert.equal(limited.status, 'skipped');
    assert.equal(limited.reasonCode, 'daily_limit');
    assert.equal(called, 0);
    const failed = await runExtraction({
        cfg: cfg(),
        transcript,
        defaultSelection: () => ({ provider: 'p', model: 'm' }),
        stream: () => (async function* () {
            throw new Error('boom');
        })(),
        save: async () => ({ id: 'x' }),
    });
    assert.equal(failed.status, 'failed');
    assert.equal(failed.reasonCode, 'extract_failed');
});
test('LLM 自动抽取：惊奇门控过滤已知内容，保留新颖内容并写入证据/置信/编码元数据', async () => {
    const saves: ExtractionSaveInput[] = [];
    const audits: Array<{ outcome: string; reasonCode: string }> = [];
    const result = await runExtraction({
        cfg: cfg({ minChars: 10 }),
        transcript,
        workspace: '/w',
        goalText: '记忆系统可靠性',
        defaultSelection: () => ({ provider: 'p', model: 'm' }),
        probe: async ({ content }) => ({ maxSimilarity: content.includes('旧') ? 0.95 : 0.2 }),
        stream: () => (async function* () {
            yield {
                type: 'text-delta',
                text: '[{"content":"旧信息","kind":"fact","confidence":0.9},{"content":"新信息 记忆系统可靠性","kind":"fact","confidence":0.8,"evidence":"用户说的"}]',
            };
        })(),
        save: async (input) => {
            saves.push(input);
            return { id: `id-${saves.length}` };
        },
        audit: (entry) => audits.push(entry),
    });
    assert.equal(result.status, 'saved');
    assert.equal(result.savedIds.length, 1);
    assert.equal(saves.length, 1);
    assert.match(String(saves[0]!.content), /新信息/);
    assert.equal(saves[0]!.confidence, 0.8);
    assert.equal(saves[0]!.evidence, '用户说的');
    assert.equal(saves[0]!.trust, 'inferred');
    assert.equal(typeof saves[0]!.encoding?.surprise, 'number');
    assert.equal(typeof saves[0]!.encoding?.predictionError, 'number');
    assert.equal(typeof saves[0]!.encoding?.goalRelevance, 'number');
    assert.equal(audits.at(-1)?.reasonCode, 'candidates_saved');
});
test('LLM 自动抽取：全部低于惊奇阈值时返回 surprise_gated 审计且不保存', async () => {
    const saves: ExtractionSaveInput[] = [];
    const audits: Array<{ outcome: string; reasonCode: string }> = [];
    const result = await runExtraction({
        cfg: cfg({ minChars: 10 }),
        transcript,
        workspace: '/w',
        defaultSelection: () => ({ provider: 'p', model: 'm' }),
        probe: async () => ({ maxSimilarity: 0.98 }),
        stream: () => (async function* () {
            yield { type: 'text-delta', text: '[{"content":"旧信息","kind":"fact","confidence":0.5}]' };
        })(),
        save: async (input) => {
            saves.push(input);
            return { id: 'x' };
        },
        audit: (entry) => audits.push(entry),
    });
    assert.equal(result.status, 'skipped');
    assert.equal(result.reasonCode, 'surprise_gated');
    assert.equal(saves.length, 0);
    assert.equal(audits.at(-1)?.reasonCode, 'surprise_gated');
});
