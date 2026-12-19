import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { calibrationReport, evaluateTuningOutcome } from '../src/cognitive/metacognition.ts';
import { LocalMemoryService } from '../src/index.ts';
test('元认知：Brier / ECE / 来源可靠性按样本计算', () => {
    const report = calibrationReport([
        { confidence: 0.9, correct: true, source: 'inferred' },
        { confidence: 0.8, correct: true, source: 'inferred' },
        { confidence: 0.3, correct: false, source: 'user' },
    ]);
    assert.equal(report.samples, 3);
    assert.equal(report.accuracy, 0.6667);
    assert.equal(report.meanConfidence, 0.6667);
    assert.equal(report.brier, 0.0467);
    assert.ok(report.ece >= 0 && report.ece <= 1);
    assert.equal(report.sources.inferred?.samples, 2);
    assert.equal(report.sources.inferred?.accuracy, 1);
    assert.equal(report.sources.user?.accuracy, 0);
    assert.ok((report.sources.inferred?.reliability ?? 0) > (report.sources.user?.reliability ?? 0), '来源可靠性被历史正确率拉动');
    assert.equal(calibrationReport([]).samples, 0);
    assert.equal(calibrationReport([{ confidence: 2, correct: true, source: '' }]).sources.unknown?.samples, 1);
});
test('元认知：调参结果评估——健康分下降/冲突率上升/校准误差上升触发回滚', () => {
    assert.equal(evaluateTuningOutcome({ healthScore: 0.8, conflictRate: 0.1 }, { healthScore: 0.78, conflictRate: 0.12 }).rollback, false);
    const dropped = evaluateTuningOutcome({ healthScore: 0.8 }, { healthScore: 0.7 });
    assert.equal(dropped.rollback, true);
    assert.ok(dropped.reasons.some((reason) => reason.includes('health_score_drop')));
    const conflicted = evaluateTuningOutcome({ conflictRate: 0.1 }, { conflictRate: 0.2 });
    assert.equal(conflicted.rollback, true);
    const calibrated = evaluateTuningOutcome({ calibrationError: 0.1 }, { calibrationError: 0.3 });
    assert.equal(calibrated.rollback, true);
    assert.equal(evaluateTuningOutcome({}, {}).rollback, false);
});
test('元认知：候选批准/拒绝形成校准样本并跨重启保存；runtimeState 也落盘', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-meta-'));
    const make = () => new LocalMemoryService({
        storeDir: dir, scopes: { global: true },
        retrieval: { vector: { enabled: false } }, cognitive: { arbiter: { enabled: false } },
    });
    try {
        const svc = make();
        const approved = await svc.save({ scope: 'global', kind: 'fact', content: '批准样本', candidate: true, confidence: 0.9, trust: 'inferred' });
        const rejected = await svc.save({ scope: 'global', kind: 'fact', content: '拒绝样本', candidate: true, confidence: 0.2, trust: 'user' });
        assert.equal(svc.metacognitionReport().samples, 0);
        svc.approveCandidate(approved.id);
        svc.rejectCandidate(rejected.id);
        const report = svc.metacognitionReport();
        assert.equal(report.samples, 2);
        assert.equal(report.accuracy, 0.5);
        assert.equal(report.meanConfidence, 0.55);
        assert.equal(report.sources.inferred?.samples, 1);
        assert.equal(report.sources.user?.samples, 1);
        svc.writeRuntimeState('extractDaily', { dayKey: '2026-12-19', count: 3 });
        svc.writeRuntimeState('selfTune', { lastAt: 123, pending: { appliedAt: 456 } });
        svc.flushSync();
        const reopened = make();
        assert.equal(reopened.readRuntimeState('extractDaily')?.count, 3);
        assert.equal(reopened.readRuntimeState('selfTune')?.lastAt, 123);
        const reopenedReport = reopened.metacognitionReport();
        assert.equal(reopenedReport.samples, 2);
        assert.equal(reopenedReport.sources.inferred?.accuracy, 1);
        reopened.flushSync();
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});
