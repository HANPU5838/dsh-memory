                                     
                    
                 
                   
                       
                   
 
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


//# sourceURL=source/memory-inject/src/extract.ts