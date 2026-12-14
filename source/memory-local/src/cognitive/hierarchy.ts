import { extractEntities, entityNodeId } from '../analysis/entities.ts';
import { typeOf } from './memory-type.ts';

export interface HierarchyRecord {
    id?: string;
    scope?: string;
    kind?: string;
    content?: string;
    tags?: readonly string[];
    createdAt?: number;
    memoryType?: unknown;
    importance?: number;
}

export interface HierarchyPlan {
    scope: string;
    kind: 'note' | 'fact';
    content: string;
    tags: string[];
    importance: number;
    sourceIds: string[];
}

export interface DailyOptions {
    minEpisodes?: number;
    maxChars?: number;
    maxDays?: number;
    now?: number;
}

const DAY_MS = 86400000;

export function dayKeyOf(ts: number): string {
    return new Date(ts).toISOString().slice(0, 10);
}

function sentences(content: string): string[] {
    return content
        .split(/[\n。！？!?；;]+/u)
        .map((part) => part.trim())
        .filter((part) => part.length >= 4);
}

function summarize(contents: readonly string[], maxChars: number): string {
    const seen = new Set<string>();
    const picked: string[] = [];
    for (const content of contents) {
        for (const sentence of sentences(content)) {
            const key = sentence.toLowerCase();
            if (seen.has(key))
                continue;
            seen.add(key);
            picked.push(sentence);
            if (picked.join('；').length >= maxChars)
                break;
        }
        if (picked.join('；').length >= maxChars)
            break;
    }
    const text = picked.join('；');
    return text.length <= maxChars ? text : `${text.slice(0, Math.max(0, maxChars - 1))}…`;
}

/** 把同 scope、同一天的 episodic 记录压成当日摘要；不足 minEpisodes 不生成。 */
export function planDailySummaries(records: Iterable<HierarchyRecord>, options: DailyOptions = {}): HierarchyPlan[] {
    const minEpisodes = Math.max(2, options.minEpisodes ?? 3);
    const maxChars = Math.max(80, options.maxChars ?? 400);
    const now = options.now ?? Date.now();
    const maxDays = Math.max(1, options.maxDays ?? 30);
    const cutoff = now - maxDays * DAY_MS;
    const groups = new Map<string, { scope: string; day: string; records: HierarchyRecord[] }>();
    for (const record of records) {
        if (record.scope === undefined || record.id === undefined || record.createdAt === undefined)
            continue;
        if (record.createdAt < cutoff)
            continue;
        if (typeOf(record) !== 'episodic')
            continue;
        const tags = (record.tags ?? []).map((tag) => String(tag).toLowerCase());
        if (tags.includes('daily') || tags.includes('topic'))
            continue;
        const day = dayKeyOf(record.createdAt);
        const key = `${record.scope}\u0000${day}`;
        const group = groups.get(key) ?? { scope: record.scope, day, records: [] };
        group.records.push(record);
        groups.set(key, group);
    }
    const plans: HierarchyPlan[] = [];
    for (const group of groups.values()) {
        if (group.records.length < minEpisodes)
            continue;
        const body = summarize(group.records.map((record) => record.content ?? ''), maxChars);
        if (body === '')
            continue;
        plans.push({
            scope: group.scope,
            kind: 'note',
            content: `${group.day} · ${body}`,
            tags: ['daily'],
            importance: Math.min(1, Math.max(0.5, ...group.records.map((record) => record.importance ?? 0.5))),
            sourceIds: group.records.map((record) => record.id!),
        });
    }
    plans.sort((a, b) => a.scope.localeCompare(b.scope) || a.content.localeCompare(b.content));
    return plans;
}

/** 把跨天出现的同一实体聚成主题摘要；不足 minDays 不生成。 */
export function planTopicSummaries(daily: readonly HierarchyPlan[], options: { minDays?: number; maxChars?: number } = {}): HierarchyPlan[] {
    const minDays = Math.max(2, options.minDays ?? 2);
    const maxChars = Math.max(120, options.maxChars ?? 400);
    const groups = new Map<string, { scope: string; entity: string; label: string; entries: HierarchyPlan[]; days: Set<string> }>();
    for (const plan of daily) {
        for (const entity of extractEntities(plan.content)) {
            if (entity.type !== 'tool' && entity.type !== 'identifier' && entity.type !== 'tag')
                continue;
            const key = `${plan.scope}\u0000${entityNodeId(entity.type, entity.normalized)}`;
            const group = groups.get(key) ?? { scope: plan.scope, entity: entity.normalized, label: entity.label, entries: [], days: new Set() };
            group.entries.push(plan);
            const day = plan.content.slice(0, 10);
            group.days.add(day);
            groups.set(key, group);
        }
    }
    const plans: HierarchyPlan[] = [];
    for (const group of groups.values()) {
        if (group.days.size < minDays)
            continue;
        const body = summarize(group.entries.map((entry) => entry.content.replace(/^\d{4}-\d{2}-\d{2} · /u, '')), maxChars);
        if (body === '')
            continue;
        plans.push({
            scope: group.scope,
            kind: 'fact',
            content: `主题 · ${group.label}：覆盖 ${group.days.size} 天 —— ${body}`,
            tags: ['topic', 'consolidated'],
            importance: Math.min(1, Math.max(0.6, ...group.entries.map((entry) => entry.importance))),
            sourceIds: [],
        });
    }
    plans.sort((a, b) => a.scope.localeCompare(b.scope) || a.content.localeCompare(b.content));
    return plans;
}
