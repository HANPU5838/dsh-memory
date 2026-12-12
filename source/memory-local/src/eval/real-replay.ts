import type { MemoryRecord } from 'dsh-memory';
export interface ReplaySample {
    id: string;
    scope: string;
    query: string;
}
export interface ReplayCaseResult {
    id: string;
    scope: string;
    rank: number;
    hitAt1: boolean;
    hitAt5: boolean;
    topIds: string[];
}
export interface ReplayReport {
    sampled: number;
    recallAt1: number;
    recallAt5: number;
    mrr: number;
    cases: ReplayCaseResult[];
}
const QUERY_CHARS = 60;
export function buildReplaySamples(records: readonly MemoryRecord[], limit = 40, now = Date.now()): ReplaySample[] {
    const eligible = records
        .filter((record) => typeof record.content === 'string' && record.content.trim() !== '')
        .filter((record) => {
            const extra = record as MemoryRecord & { tombstonedAt?: number; expiredAt?: number; validUntil?: number };
            if (extra.tombstonedAt !== undefined)
                return false;
            if (extra.expiredAt !== undefined && extra.expiredAt <= now)
                return false;
            if (extra.validUntil !== undefined && extra.validUntil <= now)
                return false;
            return true;
        })
        .sort((a, b) => a.id.localeCompare(b.id));
    if (eligible.length === 0)
        return [];
    const count = Math.min(Math.max(limit, 1), eligible.length);
    const step = eligible.length / count;
    const samples: ReplaySample[] = [];
    for (let index = 0; index < count; index += 1) {
        const record = eligible[Math.floor(index * step)]!;
        samples.push({
            id: record.id,
            scope: record.scope,
            query: record.content.replace(/\s+/g, ' ').trim().slice(0, QUERY_CHARS),
        });
    }
    return samples;
}
export interface ReplayOptions {
    topK?: number;
    equivalent?: (expectedId: string, gotId: string) => boolean;
}
export async function evaluateReplay(search: (text: string, scopes: string[]) => Promise<Array<{ id: string }>>, samples: readonly ReplaySample[], options: ReplayOptions | number = {}): Promise<ReplayReport> {
    const opts = typeof options === 'number' ? { topK: options } : options;
    const topK = opts.topK ?? 5;
    const equivalent = opts.equivalent ?? ((expectedId: string, gotId: string) => expectedId === gotId);
    const cases: ReplayCaseResult[] = [];
    let hit1 = 0;
    let hit5 = 0;
    let mrr = 0;
    for (const sample of samples) {
        const hits = await search(sample.query, [sample.scope]);
        const topIds = hits.slice(0, topK).map((hit) => hit.id);
        const rank = topIds.findIndex((id) => equivalent(sample.id, id));
        const at1 = rank === 0;
        const at5 = rank >= 0;
        if (at1)
            hit1 += 1;
        if (at5)
            hit5 += 1;
        if (rank >= 0)
            mrr += 1 / (rank + 1);
        cases.push({ id: sample.id, scope: sample.scope, rank, hitAt1: at1, hitAt5: at5, topIds });
    }
    const sampled = cases.length;
    return {
        sampled,
        recallAt1: sampled === 0 ? 0 : hit1 / sampled,
        recallAt5: sampled === 0 ? 0 : hit5 / sampled,
        mrr: sampled === 0 ? 0 : mrr / sampled,
        cases,
    };
}
