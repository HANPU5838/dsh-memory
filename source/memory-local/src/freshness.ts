import { statSync } from 'node:fs';
export const DEFAULT_CONFIG_FRESHNESS_TTL_MS = 1000;
export function fileStamp(file: string): string {
    try {
        const stat = statSync(file);
        return `${stat.mtimeMs}:${stat.size}`;
    }
    catch {
        return '';
    }
}
export class FreshnessGate {
    private lastCheck = 0;
    private lastStamp = '';
    private readonly ttlMs: number;
    constructor(ttlMs: number = DEFAULT_CONFIG_FRESHNESS_TTL_MS) {
        this.ttlMs = ttlMs;
    }
    changed(file: string): boolean {
        const now = Date.now();
        if (this.ttlMs > 0 && now - this.lastCheck < this.ttlMs)
            return false;
        this.lastCheck = now;
        const next = fileStamp(file);
        if (next === this.lastStamp)
            return false;
        this.lastStamp = next;
        return true;
    }
    sync(file: string): void {
        this.lastStamp = fileStamp(file);
        this.lastCheck = Date.now();
    }
}
