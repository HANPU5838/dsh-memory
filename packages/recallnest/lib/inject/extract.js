                                     
                    
                 
                   
                       
                   
 
const EXTRACT_KINDS = new Set(['fact', 'decision', 'preference', 'procedure', 'note', 'rule', 'todo']);
export const EXTRACT_SYSTEM_PROMPT = [
    '你是一个记忆整理助手。根据用户与 AI 的最近对话，提取值得长期保存的候选记忆。',
    '只输出一个 JSON 数组，不要输出解释或其它文字。',
    '每条形如 {"content":"一句自包含的陈述","kind":"fact|decision|preference|procedure|note|rule|todo","tags":["..."],"importance":0.5}。',
    '只提取用户明确表达、以后可复用的事实、决策、偏好、流程、规则或待办；不要臆测。',
    '待办可带 "dueAt": 毫秒时间戳。没有可提取的内容就输出 []。',
].join('\n');
export function buildExtractionPrompt(transcript                 
                 
                 
  )         {
    return transcript
        .map((item) => `${item.role === 'assistant' ? '助手' : '用户'}：${item.text}`)
        .join('\n');
}
export function parseExtraction(raw        , maxItems        )                       {
    const text = String(raw ?? '').trim();
    if (text === '')
        return [];
    let body = text;
    const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
    if (fence !== null && fence[1] !== undefined) {
        body = fence[1];
    }
    else {
        const start = text.indexOf('[');
        const end = text.lastIndexOf(']');
        if (start >= 0 && end > start)
            body = text.slice(start, end + 1);
    }
    let parsed         ;
    try {
        parsed = JSON.parse(body);
    }
    catch {
        return [];
    }
    if (!Array.isArray(parsed))
        return [];
    const limit = Math.max(1, Math.min(20, Math.floor(Number.isFinite(maxItems) ? maxItems : 3)));
    const out                       = [];
    for (const item of parsed) {
        if (item === null || typeof item !== 'object')
            continue;
        const obj = item                           ;
        const content = typeof obj.content === 'string' ? obj.content.trim() : '';
        if (content === '' || content.length > 1000)
            continue;
        const kind = typeof obj.kind === 'string' && EXTRACT_KINDS.has(obj.kind) ? obj.kind : 'fact';
        const tags = Array.isArray(obj.tags)
            ? [...new Set(obj.tags.filter((tag)                => typeof tag === 'string').map((tag) => tag.trim()).filter((tag) => tag !== ''))].slice(0, 6)
            : [];
        const importanceRaw = typeof obj.importance === 'number' && Number.isFinite(obj.importance) ? obj.importance : 0.5;
        const importance = Math.min(1, Math.max(0, importanceRaw));
        const due = typeof obj.dueAt === 'number' && Number.isFinite(obj.dueAt) ? obj.dueAt : undefined;
        out.push({
            content,
            kind,
            tags,
            importance,
            ...(due !== undefined ? { dueAt: due } : {}),
        });
        if (out.length >= limit)
            break;
    }
    return out;
}
                                   
                     
                  
                                
                     
                     
                      
 
                                       
                   
                  
 
                                       
                                              
                       
                        
                
                             
                          
                      
      
 
                                      
                  
                 
                    
                    
                       
                   
                       
             
                       
      
 
                                        
                  
                  
              
                      
      
 
                                    
                          
                          
                     
                     
        
                       
                 
                                 
                              
                          
                       
                  
                        
                         
                      
                       
                         
                         
                            
                             
                             
               
           
                          
                            
                                               
                                                    
                    
                   
                                                  
 
export async function runExtraction(deps                   )           
                                                             
                       
                       
   {
    const { cfg, transcript } = deps;
    const audit = (entry                      )       => {
        try {
            deps.audit?.(entry);
        }
        catch {
            /* 审计失败不影响抽取 */
        }
    };
    const skip = (reasonCode            
                          
                           
                           
    ) => {
        audit({ outcome: 'skipped', reasonCode });
        return { status: 'skipped', reasonCode, savedIds: [] };
    };
    if (!cfg.enabled || transcript.length === 0)
        return { status: 'skipped', reasonCode: 'disabled', savedIds: [] };
    const body = buildExtractionPrompt(transcript);
    if (body.length < cfg.minChars)
        return skip('short_transcript');
    if (deps.daily !== undefined) {
        const dayKey = new Date(deps.now ?? Date.now()).toISOString().slice(0, 10);
        if (deps.daily.dayKey !== dayKey) {
            deps.daily.dayKey = dayKey;
            deps.daily.count = 0;
        }
        if (deps.daily.count >= cfg.maxPerDay)
            return skip('daily_limit');
        deps.daily.count += 1;
    }
    if (typeof deps.stream !== 'function' || typeof deps.save !== 'function')
        return skip('llm_unavailable');
    let provider = '';
    let model = '';
    if (cfg.model !== '' && cfg.model !== 'default') {
        const cut = cfg.model.indexOf('/');
        if (cut <= 0 || cut >= cfg.model.length - 1)
            return skip('bad_model');
        provider = cfg.model.slice(0, cut).trim();
        model = cfg.model.slice(cut + 1).trim();
    }
    else {
        const selection = deps.defaultSelection?.();
        if (typeof selection?.provider !== 'string' || typeof selection?.model !== 'string')
            return skip('no_model');
        provider = selection.provider;
        model = selection.model;
    }
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 60000);
        timer.unref?.();
        let raw = '';
        try {
            for await (const chunk of deps.stream({
                provider,
                model,
                system: EXTRACT_SYSTEM_PROMPT,
                messages: [{ role: 'user', content: [{ type: 'text', text: `以下是最近几轮对话，请提取候选记忆：\n${body}` }] }],
                maxTokens: 800,
                signal: controller.signal,
            })) {
                if (chunk?.type === 'text-delta' && typeof chunk.text === 'string')
                    raw += chunk.text;
                else if (chunk?.type === 'finish' && chunk.reason?.kind === 'error') {
                    audit({ outcome: 'failed', reasonCode: 'extract_failed' });
                    return { status: 'failed', reasonCode: 'extract_failed', savedIds: [] };
                }
            }
        }
        finally {
            clearTimeout(timer);
        }
        const items = parseExtraction(raw, cfg.maxItems);
        if (items.length === 0) {
            audit({ outcome: 'success', reasonCode: 'no_candidates', candidates: 0 });
            return { status: 'no_candidates', reasonCode: 'no_candidates', savedIds: [] };
        }
        const scope = cfg.scope === 'global' || deps.workspace === undefined ? 'global' : `project:${deps.workspace}`;
        const savedIds           = [];
        for (const item of items) {
            try {
                const saved = await deps.save({
                    scope,
                    kind: item.kind,
                    content: item.content,
                    ...(item.tags.length > 0 ? { tags: item.tags } : {}),
                    importance: item.importance,
                    ...(item.dueAt !== undefined ? { dueAt: item.dueAt } : {}),
                    candidate: true,
                    source: { origin: 'auto' },
                });
                if (typeof saved?.id === 'string')
                    savedIds.push(saved.id);
            }
            catch {
                /* 单条失败继续 */
            }
        }
        const saved = savedIds.length > 0;
        audit({
            outcome: saved ? 'success' : 'failed',
            reasonCode: saved ? 'candidates_saved' : 'save_failed',
            candidates: items.length,
            selected: { contentIds: savedIds, hintIds: [], count: savedIds.length },
        });
        return { status: saved ? 'saved' : 'failed', reasonCode: saved ? 'candidates_saved' : 'save_failed', savedIds };
    }
    catch {
        audit({ outcome: 'failed', reasonCode: 'extract_failed' });
        return { status: 'failed', reasonCode: 'extract_failed', savedIds: [] };
    }
}


//# sourceURL=source/memory-inject/src/extract.ts