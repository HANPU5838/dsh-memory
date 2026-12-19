# 规模与性能评估（0.0.3 / 自研内核阶段）

> 测量方式：`node --experimental-strip-types tools/eval/scale.mjs --records N --queries Q`。
> 合成语料：`global` 作用域，固定模板内容（项目/主题/关键词标签），直接写 JSONL 后用真实 `LocalMemoryService` 载入与检索；向量关闭；默认开启词法 + PPR 图增强 + 激活场/联想/事件图谱，另用 `--no-ppr` / `--baseline` 做消融。每次测量含首次冷启动与热查延迟（p50/p95/p99），并做 SQLite（`node:sqlite`）写入/全表读/点查微基准对照。**本机 Termux/Android 有 CPU 负载波动，同配置多次运行 p50 可相差 2–4 倍；下表为优化后代表值。**

## 实测结果（0.0.3，PPR 优化后）

| 规模 | 模式 | 载入 | 首查冷启动 | 热查 p50 / p95 / p99 | 堆增量 / RSS | JSONL 体积 |
| --- | --- | ---: | ---: | --- | ---: | ---: |
| 2,000 条 × 20 查询 | 默认（图增强开） | 660–930 ms | 130–440 ms | **5.7–20.3 / 22–96 / 24–99 ms** | +25 MB / ~148 MB | 621 KiB |
| 2,000 条 × 20 查询 | 仅关 PPR 图扩展 | 950 ms | 222 ms | 12.0 / 60.1 / 65.6 ms | +21 MB / ~148 MB | 621 KiB |
| 2,000 条 × 20 查询 | 关图 + 关激活场（基线） | 925 ms | 217 ms | 7.5 / 58.9 / 64.7 ms | +27 MB / ~147 MB | 621 KiB |
| 10,000 条 × 10 查询 | 默认（图增强开） | ~3.3 s | ~1.2 s | **55.2 / 165.7 / 165.7 ms** | +85 MB / ~253 MB | 3,109 KiB |
| 10,000 条 × 10 查询 | 仅关 PPR 图扩展 | 3.45 s | 285 ms | 44.4 / 143.7 / 143.7 ms | +71 MB / ~240 MB | 3,109 KiB |

**优化前后（同脚本、同查询；本机波动下看相对关系）：**

| 指标 | 优化前 | 优化后 |
| --- | ---: | ---: |
| 2k 默认热查 p50 | 37.1 ms | 5.7–20.3 ms |
| 2k 的 PPR 图开销（默认 − 关 PPR） | ~29 ms | ~2–8 ms |
| 10k 默认热查 p50 | 80.2 ms | 55.2 ms |
| 10k 的 PPR 图开销（默认 − 关 PPR） | ~55 ms | ~11 ms |

**PPR 优化内容：** 图种子从“所有候选”收敛为按 `recallScore` 取前 `graphExpansion.seedCount`（默认 6）；标签/实体邻域收集上限由 `max(200, limit*20)` 降到 `max(16, min(40, limit*5))`（默认 40，标签与实体各一份）。图节点从 ~400 降到 ~86，高 df 标签不再形成 2 万级完全图边，PPR/社区检测耗时大幅降低；图增强单测与认知基准（`eval:cognition --check`）保持通过。

**结论：**
1. PPR 图增强不再是 2k 规模的主要瓶颈（~2–8ms）；10k 时剩余图开销 ~11ms。
2. 10k 仍明显慢于 2k（p50 55ms vs 6–20ms），主要来自**词法候选并集随语料增长**：查询命中高 df 词时，词法检索在截断 top-200 前会先并集全部 postings（10k 测试查询约 1250 条候选，2k 约 250 条），随后逐条 BM25/阈值/激活打分；这是下一轮“候选早裁/分块打分”的优化点，而非自研内核本身。
3. JSONL 载入 + 建索引仍随 N 线性增长（10k 约 3.3s、堆增 85MB；机器空闲时约 2.1s/+86MB）。
4. SQLite 对照（同数据量单表）：10k 写入约 77–169ms、全表读 98–182ms、100 次主键点查 2–4ms；存储引擎不是当前 10k 规模瓶颈。

## 第二轮优化（词法候选早裁 + 联想邻接索引）

词法检索在 `n > 2000` 时若存在强区分度词（df ≤ max(8, n×5%)），只由强词生成候选并集，高频词仍参与 BM25 打分但不把仅靠常见词命中的海量文档拉进候选；同一查询只计算一次 `queryProfile`；`AssociationStore` 增加邻接索引，`neighbors` 从遍历全部边变为只访问该节点的关联边。

| 规模 | 轮次 | 热查 p50 / p95 | 载入 |
| --- | --- | --- | ---: |
| 2,000 条 × 10 查询 | 词法/邻接优化后 | **7.5 / 27.3 ms** | 351 ms |
| 10,000 条 × 10 查询 | 词法/邻接优化后 | **18.5 / 58.3 ms** | 1,272 ms |

与上一轮（2k p50 5.7–20ms、10k 55ms）相比，10k 端 p50 再降约 3×；`cognition --check` 与 `longmem --check` 均通过（长记忆合成集 R@1/R@5/MRR/evidence/拒答保持 1）。本机 CPU 负载波动仍会造成 2–4× 抖动。

## 向量 / 真实 LLM 延迟（eval:latency）

`node --experimental-strip-types tools/eval/latency.mjs`（本机 Termux，bge-m3 1024 维本地 llama-server）：

| 项 | 实测 |
| --- | --- |
| 查询嵌入（5 次，冷启动） | p50 **2,308.8 ms** / p95 **6,269.3 ms**（含模型加载；本机 llama-server CPU 推理） |
| 查询嵌入（10 次，热身后） | p50 **49.6 ms** / p95 **304.2 ms** |
| 真实 LLM chat | 未配置 `DSH_EVAL_LLM_ENDPOINT/MODEL` → SKIP |
| 合成向量暴力扫描（2k×1024） | 建索引 147 ms；查询 p50 22.8 ms / p95 51.4 ms |
| HNSW-lite（2k×1024） | 构建 14,965 ms；查询 p50 13.4 ms / p95 14.1 ms |

**结论：** 本机向量路径冷启动贵在**嵌入模型加载**（秒级），热身后查询嵌入约 50ms（p95 约 300ms），不是余弦扫描；HNSW-lite 查询比暴力只快约 40%，但构建成本高（2k 条 15s），小库应优先缓存/复用 embedding，大库再考虑持久化 ANN 索引。真实模型 chat 未在 CI 跑（无端点自动 SKIP）。

## LongMemEval / LoCoMo 风格评测（eval:longmem）

内置可复现合成长对话（14 个日常 session × 6 条 + 单/多 session 证据、时间窗、知识更新、拒答问题），当前基线：**R@1 1 / R@5 1 / MRR 1 / evidenceRecall@5 1 / 拒答 1**（`tools/eval/longmemeval-baseline.json`）。`--dataset <json>` 可接外部 LongMemEval/LoCoMo 风格数据（schema：`corpus:[{id?,content,tags?,episodeId?,eventAt?,validFrom?,validUntil?,supersedes?,kind?,importance?}]`，`questions:[{id?,category,query,answerIds[],asOf?}]`）；外部数据的 `answerIds`/`supersedes` 支持 corpus 原 id 映射。合成集偏向词法可命中，难度低于真实 LongMemEval/LoCoMo，需用真实数据进一步评估。

## 持久化索引与查询向量缓存（0.0.3）

- **词法快照 / 实体索引 / ANN**：已有持久化路径（gzip lex 快照、实体索引 JSON、HNSW-lite JSON）；`scale --warm-index` 测“首次构建并落盘 → 重新构造服务”的二次载入。
- **查询向量持久化**（本轮新增）：`EmbedCache` 的 `queries` 之前只在内存；现在写入 `embed-cache.jsonl`，格式为 `q:<base64(query)>	<base64(vector)>`，加载时按前缀区分文档/查询，受 `maxQueryEntries`（默认 512）限制；文件头 identity/dims 不匹配时整份失效；文档缓存与查询缓存互不污染。
- **实测（`--warm-index`，本机）**：

| 规模 | 首次载入 / 首查 | 持久化索引后二次载入 / 首查 |
| --- | --- | --- |
| 2,000 条 | 489 ms / 192 ms | **411 ms / 75 ms** |
| 10,000 条 | 1,830 ms / 687 ms | **524 ms / 170 ms** |

10k 二次载入约快 **3.5×**、首查约快 **4×**；持久化索引包括 lex 快照与实体索引，ANN 索引在向量开启时同样落盘。查询嵌入缓存跨重启命中后可直接跳过本地 llama-server 的嵌入调用（本机冷启动 2.3s、热身后 ~50ms）。

## 存储演进评估

| 方案 | 优点 | 成本 / 风险 | 建议 |
| --- | --- | --- | --- |
| 当前 JSONL + 内存索引（默认） | 可读、可 diff、可迁移；账本/审计链简单 | 全量载入与索引重建随 N 线性增长；10k 约 2–3.4s | 0.0.3 保持；增加图/实体索引缓存与按需加载 |
| JSONL + 持久化索引（实体/ANN/联想/事件图谱） | 保持可读导出；启动不必重建全部图 | 需要版本/一致性/校验；文件更多 | **近期优先**：持久化索引/快照降低冷启动 |
| SQLite（WAL + FTS5 或 sqlite-vec）+ JSONL 导出 | 事务/并发、增量更新、点查快；可承载 1e5+ | 迁移/加密/账本兼容工作量；插件依赖原生模块 | 中期评估；保持 JSONL 作为导出与备份格式 |
| 远程向量/检索服务 | 可扩展 | 隐私/网络依赖 | 可选，不默认 |

## 下一步（存储/性能）
1. 词法候选早裁/分块打分（10k 当前最大剩余开销）；
2. 联想边 `neighbors` 改为邻接索引，避免边多时线性扫描；
3. 数据量 >5 万时评估 SQLite 后端与增量索引，保留 JSONL 导出/导入；
4. 真实 LongMemEval/LoCoMo 数据接入 `eval:longmem --dataset` 跑正式评测；
5. 持久化/缓存 query embedding 与 ANN 索引（当前本机 bge-m3 冷启动 2.3s/热身后 p50 ~50ms，HNSW-lite 2k 构建 15s）。
