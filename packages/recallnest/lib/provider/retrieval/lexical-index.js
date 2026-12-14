import { isGenericCjkToken, tokenize } from '../scoring.js';
                                                    

                                     
                
                     
                             
 

                  
               
                   
                                  
                               
                 
 

const K1 = 1.2;
const B = 0.75;
const TAGS_WEIGHT = 1.5;

function hashOf(content        , tags                               )         {
    let h = 2166136261;
    const text = tags === undefined || tags.length === 0 ? content : `${content}\u0000${tags.join('\u0000')}`;
    for (let i = 0; i < text.length; i += 1) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

/**
 * 每个 scope 一份的倒排 + BM25 索引。
 *
 * 目的：把「每次查询都对全表 tokenize」降成「写入时增量维护 + 查询时只扫 postings」。
 * - upsert / remove / reconcile 都是 O(记录自身的 token 数)
 * - search 只访问查询词命中的文档，结果用有界 top-k 堆
 */
export class LexicalIndex {
                     docs = new Map                ();
                     postings = new Map                     ();
            totalLength = 0;

    get size()         {
        return this.docs.size;
    }

    get avgLength()         {
        return this.docs.size === 0 ? 0 : this.totalLength / this.docs.size;
    }

    clear()       {
        this.docs.clear();
        this.postings.clear();
        this.totalLength = 0;
    }

    has(id        )          {
        return this.docs.has(id);
    }

    upsert(record                    )       {
        if (record.id === undefined || record.id === '')
            return;
        const id = record.id;
        const content = record.content ?? '';
        this.remove(id);
        const termFreq = new Map                ();
        const contentTokens = new Set        ();
        let length = 0;
        for (const token of tokenize(content)) {
            termFreq.set(token, (termFreq.get(token) ?? 0) + 1);
            contentTokens.add(token);
            length += 1;
        }
        for (const tag of record.tags ?? []) {
            for (const token of tokenize(String(tag))) {
                termFreq.set(token, (termFreq.get(token) ?? 0) + TAGS_WEIGHT);
                length += TAGS_WEIGHT;
            }
        }
        if (length === 0)
            return;
        const doc         = {
            id,
            length,
            termFreq,
            contentTokens,
            hash: hashOf(content, record.tags),
        };
        this.docs.set(record.id, doc);
        this.totalLength += length;
        for (const token of termFreq.keys()) {
            let ids = this.postings.get(token);
            if (ids === undefined) {
                ids = new Set();
                this.postings.set(token, ids);
            }
            ids.add(id);
        }
    }

    remove(id        )       {
        const doc = this.docs.get(id);
        if (doc === undefined)
            return;
        this.docs.delete(id);
        this.totalLength -= doc.length;
        for (const token of doc.termFreq.keys()) {
            const ids = this.postings.get(token);
            if (ids === undefined)
                continue;
            ids.delete(id);
            if (ids.size === 0)
                this.postings.delete(token);
        }
    }

    /** 加载/落盘后对账：内容没变的文档不重建，只处理新增/变更/删除。 */
    reconcile(records                              )       {
        const seen = new Set        ();
        for (const record of records) {
            if (record.id === undefined || record.id === '')
                continue;
            seen.add(record.id);
            const existing = this.docs.get(record.id);
            const hash = hashOf(record.content ?? '', record.tags);
            if (existing !== undefined && existing.hash === hash)
                continue;
            this.upsert(record);
        }
        for (const id of [...this.docs.keys()]) {
            if (!seen.has(id))
                this.remove(id);
        }
    }

    /** 与旧 lexicalScore 口径一致：命中词的 idf 和 / 查询词 idf 总和，0~1。 */
    lexicalRatio(id        , queryTokens                   )         {
        const doc = this.docs.get(id);
        if (doc === undefined)
            return 0;
        const n = this.docs.size;
        let hit = 0;
        let total = 0;
        for (const token of new Set(queryTokens)) {
            const df = this.postings.get(token)?.size ?? 0;
            const idf = Math.log(1 + n / (1 + df));
            total += idf;
            if (doc.termFreq.has(token))
                hit += idf;
        }
        return total > 0 ? hit / total : 0;
    }

    /** 只取指定 id（可见性过滤后）构建只读视图，不重新分词。 */
    subset(ids                  )            {
        const docs = new Map                ();
        const df = new Map                ();
        let totalLength = 0;
        for (const id of ids) {
            const doc = this.docs.get(id);
            if (doc === undefined)
                continue;
            docs.set(id, doc);
            totalLength += doc.length;
            for (const token of doc.termFreq.keys())
                df.set(token, (df.get(token) ?? 0) + 1);
        }
        return {
            k1: K1,
            b: B,
            contentWeight: 1,
            tagsWeight: TAGS_WEIGHT,
            n: docs.size,
            df,
            avgLength: docs.size === 0 ? 0 : totalLength / docs.size,
            docs: docs                                ,
        };
    }

    hasContentHit(id        , queryTokens                   )          {
        const doc = this.docs.get(id);
        if (doc === undefined)
            return false;
        for (const token of queryTokens) {
            if (token.length >= 2 && doc.termFreq.has(token) && !isGenericCjkToken(token))
                return true;
        }
        return false;
    }

            idf(token        )         {
        const n = this.docs.size;
        const df = this.postings.get(token)?.size ?? 0;
        return Math.log(1 + (n - df + 0.5) / (df + 0.5));
    }

            scoreDoc(doc        , queryTokens                   )         {
        const k1 = K1;
        const b = B;
        const avg = Math.max(this.avgLength, 1e-6);
        let score = 0;
        for (const token of queryTokens) {
            const tf = doc.termFreq.get(token);
            if (tf === undefined || tf <= 0)
                continue;
            const norm = 1 - b + b * (doc.length / avg);
            score += this.idf(token) * ((tf * (k1 + 1)) / (tf + k1 * norm));
        }
        return score;
    }

    /** 查询期只走 postings，返回有界 top-k。 */
    search(queryTokens                   , limit        )            {
        const unique = [...new Set(queryTokens)];
        if (unique.length === 0 || this.docs.size === 0)
            return [];
        const candidates = new Set        ();
        for (const token of unique) {
            const ids = this.postings.get(token);
            if (ids === undefined)
                continue;
            for (const id of ids)
                candidates.add(id);
        }
        if (candidates.size === 0)
            return [];
        const scored            = [];
        for (const id of candidates) {
            const doc = this.docs.get(id) ;
            const score = this.scoreDoc(doc, unique);
            if (score > 0)
                scored.push({ id, score });
        }
        scored.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
        return scored.slice(0, Math.max(1, limit));
    }

    /** 给既有 BM25 融合/PRF 流程用；不重新分词，只暴露内部统计。 */
    asBm25()            {
        const df = new Map                ();
        for (const [token, ids] of this.postings)
            df.set(token, ids.size);
        return {
            k1: K1,
            b: B,
            contentWeight: 1,
            tagsWeight: TAGS_WEIGHT,
            n: this.docs.size,
            df,
            avgLength: this.avgLength,
            docs: this.docs                                ,
        };
    }
}


//# sourceURL=source/memory-local/src/retrieval/lexical-index.ts