import { clamp01, isTombstonedRecord, normalizeContent, type CognitiveFields, type CognitiveRecord, type MemoryRecord, type MemoryStore, } from '../store.ts';
import { MERGE_THRESHOLD } from './merge.ts';
export const CONFLICT_MIN_SIMILARITY = 0.75;
export const CONFLICT_MAX_SIMILARITY = MERGE_THRESHOLD;
export const CONFLICT_HIGH_SIMILARITY = 0.85;
export interface ConflictCandidate {
    record: MemoryRecord;
    similarity: number;
}
export interface ConflictFinding {
    id: string;
    similarity: number;
}
export interface ConflictOptions {
    min?: number;
    max?: number;
    limit?: number;
}
export interface ConflictAssessment {
    conflicted: boolean;
    findings: ConflictFinding[];
    marker: {
        conflictWith: string[];
        conflictConfidence: number;
    };
    severity: 'none' | 'low' | 'medium' | 'high';
}
export function inConflictBand(similarity: number, options: ConflictOptions = {}): boolean {
    const min = clamp01(options.min ?? CONFLICT_MIN_SIMILARITY);
    const max = clamp01(options.max ?? CONFLICT_MAX_SIMILARITY);
    const sim = clamp01(similarity);
    return sim >= min && sim < max;
}
export function assessConflicts(input: {
    content: string;
    candidates: Iterable<ConflictCandidate>;
    options?: ConflictOptions;
}): ConflictAssessment {
    const options = input.options ?? {};
    const min = clamp01(options.min ?? CONFLICT_MIN_SIMILARITY);
    const max = clamp01(options.max ?? CONFLICT_MAX_SIMILARITY);
    const limit = Math.max(0, Math.floor(options.limit ?? 5));
    const incoming = normalizeContent(input.content);
    const findings: ConflictFinding[] = [];
    for (const candidate of input.candidates) {
        if (candidate.record === undefined || isTombstonedRecord(candidate.record))
            continue;
        if (!Number.isFinite(candidate.similarity))
            continue;
        const similarity = clamp01(candidate.similarity);
        if (similarity < min || similarity >= max)
            continue;
        if (normalizeContent(candidate.record.content) === incoming)
            continue;
        findings.push({ id: candidate.record.id, similarity });
    }
    findings.sort((a, b) => b.similarity - a.similarity || a.id.localeCompare(b.id));
    const kept = findings.slice(0, limit);
    return {
        conflicted: kept.length > 0,
        findings: kept,
        marker: {
            conflictWith: kept.map((f) => f.id),
            conflictConfidence: kept.length > 0 ? kept[0]!.similarity : 0,
        },
        severity: kept.length === 0 ? 'none' : kept[0]!.similarity >= CONFLICT_HIGH_SIMILARITY ? 'high' : 'low',
    };
}
export function isConflicted(record: MemoryRecord): boolean {
    const ids = (record as CognitiveRecord).conflictWith;
    return Array.isArray(ids) && ids.length > 0;
}
export function markConflict<T extends MemoryRecord>(record: T, assessment: ConflictAssessment): T {
    const target = record as T & CognitiveRecord;
    if (!assessment.conflicted) {
        clearConflict(record);
        return record;
    }
    target.conflictWith = [...assessment.marker.conflictWith];
    target.conflictConfidence = clamp01(assessment.marker.conflictConfidence);
    return record;
}
export function clearConflict(record: MemoryRecord): void {
    const target = record as CognitiveRecord;
    delete target.conflictWith;
    delete target.conflictConfidence;
}
export function conflictFields(assessment: ConflictAssessment): CognitiveFields {
    if (!assessment.conflicted)
        return {};
    return {
        conflictWith: [...assessment.marker.conflictWith],
        conflictConfidence: clamp01(assessment.marker.conflictConfidence),
    };
}
export function applyConflictMarker(store: MemoryStore, id: string, assessment: ConflictAssessment): boolean {
    const located = store.scopeOf(id);
    if (located === undefined)
        return false;
    const next = { ...located.record } as CognitiveRecord;
    if (assessment.conflicted) {
        next.conflictWith = [...assessment.marker.conflictWith];
        next.conflictConfidence = clamp01(assessment.marker.conflictConfidence);
    }
    else {
        delete next.conflictWith;
        delete next.conflictConfidence;
    }
    located.store.insert(next);
    return true;
}
export { canonicalIdentifier } from '../entity-normalize.ts';
import { canonicalIdentifier } from '../entity-normalize.ts';
const BYTE_UNITS: Record<string, number> = {
    b: 1, kb: 1000, mb: 1000 ** 2, gb: 1000 ** 3, tb: 1000 ** 4,
    kib: 1024, mib: 1024 ** 2, gib: 1024 ** 3, tib: 1024 ** 4,
};
export function criticalDetails(content: string): Set<string> {
    const out = new Set<string>();
    // 先吃带单位的大小（10.4GB / 10600MB 视为等价），再扫裸数字，避免单位数字重复计入。
    let stripped = content;
    for (const m of content.matchAll(/(\d+(?:[.,]\d+)?)\s*(TiB|GiB|MiB|KiB|TB|GB|MB|KB|B)\b/gi)) {
        const value = Number.parseFloat(m[1]!.replace(/,/g, ''));
        const unit = BYTE_UNITS[m[2]!.toLowerCase()];
        if (Number.isFinite(value) && unit !== undefined)
            out.add(`n:${Math.round(value * unit)}`);
        stripped = stripped.replace(m[0], ' ');
    }
    for (const m of stripped.matchAll(/\d+(?:[.,]\d+)*/g))
        out.add(`n:${m[0].replace(/,/g, '')}`);
    for (const m of content.matchAll(/(?:\/[\w.\-]+){2,}|https?:\/\/\S+/g))
        out.add(`p:${m[0]}`);
    for (const m of content.toLowerCase().matchAll(/[a-z][a-z0-9_+.\-]{2,}/g)) {
        if (!STOP_WORDS.has(m[0]))
            out.add(`w:${canonicalIdentifier(m[0])}`);
    }
    return out;
}
const STOP_WORDS = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were', 'have', 'has',
    'not', 'but', 'you', 'your', 'can', 'will', 'all', 'any', 'our', 'out', 'use', 'only',
]);
export function hasCriticalDetailConflict(a: string, b: string): boolean {
    const left = criticalDetails(a);
    const right = criticalDetails(b);
    if (left.size === 0 || right.size === 0)
        return false;
    const isSubset = (x: Set<string>, y: Set<string>): boolean => {
        for (const token of x)
            if (!y.has(token))
                return false;
        return true;
    };
    if (isSubset(left, right) || isSubset(right, left))
        return false;
    return true;
}
