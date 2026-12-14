                                               
                               
               
                  
                  
 
                                   
               
                  
                 
                    
                    
                     
 
                               
                    
                      
                      
                
                              
 
const QUERY_CHARS = 60;
export function buildReplaySamples(records                         , limit = 40, now = Date.now())                 {
    const eligible = records
        .filter((record) => typeof record.content === 'string' && record.content.trim() !== '')
        .filter((record) => {
            const extra = record                                                                                     ;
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
    const samples                 = [];
    for (let index = 0; index < count; index += 1) {
        const record = eligible[Math.floor(index * step)] ;
        samples.push({
            id: record.id,
            scope: record.scope,
            query: record.content.replace(/\s+/g, ' ').trim().slice(0, QUERY_CHARS),
        });
    }
    return samples;
}
                                
                  
                                                                
 
export async function evaluateReplay(search                                                                    , samples                         , options                         = {})                        {
    const opts = typeof options === 'number' ? { topK: options } : options;
    const topK = opts.topK ?? 5;
    const equivalent = opts.equivalent ?? ((expectedId        , gotId        ) => expectedId === gotId);
    const cases                     = [];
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


//# sourceURL=source/memory-local/src/eval/real-replay.ts