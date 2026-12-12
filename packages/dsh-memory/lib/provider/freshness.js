import { statSync } from 'node:fs';
export const DEFAULT_CONFIG_FRESHNESS_TTL_MS = 1000;
export function fileStamp(file        )         {
    try {
        const stat = statSync(file);
        return `${stat.mtimeMs}:${stat.size}`;
    }
    catch {
        return '';
    }
}
export class FreshnessGate {
            lastCheck = 0;
            lastStamp = '';
                     ttlMs        ;
    constructor(ttlMs         = DEFAULT_CONFIG_FRESHNESS_TTL_MS) {
        this.ttlMs = ttlMs;
    }
    changed(file        )          {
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
    sync(file        )       {
        this.lastStamp = fileStamp(file);
        this.lastCheck = Date.now();
    }
}


//# sourceURL=source/memory-local/src/freshness.ts