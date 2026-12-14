# 更新日志

本项目的版本记录。安装 id 与 npm 版本一一对应。

## 3.4.0 — 层级巩固 + 开箱即用默认（2026-12-14）

- 新增 `cognitive/hierarchy.ts`：episodic → 日摘要（同 scope 同日 ≥3 条）→ 主题摘要（同实体跨 ≥2 天）；
- 摘要用 `part_of` 边 + `consolidatedFrom` 溯源，**不写 supersedes**，不改变历史检索结果；
- 日/主题摘要自身不参与后续 episodic 统计，重复运行幂等；随 `runReplayPass` 执行，受 `consolidation.enabled` 门控；
- **默认开启**：`cognitive.hierarchy.enabled=true`、`retrieval.typedScoring=true`（只对显式 memoryType 加成，旧记录行为不变）、`security.encryptSecrets=true`（secret 标签自动加密）；
- 新增 hierarchy 规划器/集成回归（日摘要、主题、part_of、幂等）；
- 验收：1515 例 / 1514 pass / 1 skip / 0 fail。

## 3.3.0 — Typed memory：正交类型 + 类型化保持度（2026-12-14）

- 新增 `cognitive/memory-type.ts`：episodic / semantic / procedural / preference，从 kind/tags/profile 推断，**不改 kind 枚举**，旧记录零回填；
- `MemoryRecord.memoryType` 正交字段（写入可显式指定，去重时补写），持久化到 JSONL；
- 保持度按类型缩放：preference×2.0、procedural×1.6、semantic×1.0、episodic×0.35；难度增量同理；未显式标注的旧记录行为逐位不变；
- `typedScoring` 默认 **false**（只落数据，先不重排）；显式开启后按查询意图给同型记录 ≤6% 加成；
- 工具 `memory_save` 新增可选 `memoryType`；类型声明同步；
- 新增 5 个回归：推断表、显式优先、持久化/不回填、类型化保持度；
- 验收：1512 例 / 1511 pass / 1 skip / 0 fail。

## 3.2.0 — 使用反馈闭环：注入 → 实用 → 排序（2026-12-14）

- 注入侧记录本会话注入过的 id（recall / digest / rules / rules_delta，上限 500 会话）；
- `memory_get` 取到「已注入过的内容」时，才以 `trackUse` 回写；纯工具读取不重复计；
- 新增审计事件 `lifecycle/usage_recorded`（`injected_then_used`），面板可回答“注入 N 条实际用了几条”；
- `getByIds` 的 `trackUse` 支持 `quality`（1–5，默认 3），`updateAfterUse` 按质量更新 stability/utility；
- 新增回归：注入后取用触发 trackUse + usage_recorded；未注入的读取不触发；
- 验收：1507 例 / 1506 pass / 1 skip / 0 fail。

## 3.1.0 — 实体/数值归一 + 冲突证据闭环（2026-12-14）

- 新增 `entity-normalize.ts`：标识符归一唯一来源（aarch64→arm64、x64→x86_64、Node_JS→node 等），entities 与 conflict 共用，消除双表；
- `criticalDetails` 先做单位归一：10.4GB 与 10600MB 视为等价，不再误判“关键细节冲突”并阻断合并；
- 实体索引快照升级 `v2`，归一化版本混入内容 hash：改规则后旧快照自动重建，不会读到过期实体；
- 新增 `source-credibility.ts`：冲突裁决与分析引擎共用一张可信度表，补 `manual/subagent/import/consolidation:0.8`；
- 冲突裁决补齐真实证据：用 `consolidatedFrom.length-1` 作为双方旁证票数，不再让 `evidenceBalance` 恒为 0.5；
- 新增回归：单位等价/真实差异、标识符归一、可信度表、实体快照版本；
- 验收：1506 例 / 1505 pass / 1 skip / 0 fail。

## 3.0.1 — 修复并发会话轮末提醒互相抢占（2026-12-14）

- 问题：`apply()` 里的 `maxStep` / `pendingNudge` 是进程级闭包变量，多个会话共享，导致 A 的轮末提醒被 B 的下一轮吃掉、或 A 的多步被 B 的 step 1 清零。
- 修复：改为按 `sessionId` 的 `multiStepSessions` 集合；step≥2 登记、本会话下一轮 step 1 消费；`turnEnd.enabled=false` 时不登记并清理；Set 上限 500 淘汰最旧。
- 新增回归：两个会话交错多步、单步会话不产生提醒、子会话不消费主会话提醒。
- 验收：1504 例 / 1503 pass / 1 skip / 0 fail。

## 3.0.0 — 首个正式版（Stable，2026-12-14）

**定位**：单机本地长期记忆，10 万条规模可用；数据不出版机，检索与写入都在毫秒/几十毫秒级。

**正式版能力清单**
- 16 个记忆工具、4 个随包技能、自动召回注入、显式关系图、审计链、secret 标签静态加密、真实回放评估。
- 检索：增量倒排 + BM25 + bge-m3 向量（ANN 默认开）+ 候选邻域图 PPR + PRF + RRF + MMR；注入路径 300 ms 硬预算。
- 索引：`lex` / `entity` / `ann` 三份快照，stamp 信任 + 内容 hash 兜底。
- 写入：追加式 JSONL（last-wins），更新/touch 也追加；行数达 2×活记录才整写压实。
- 面板：服务/记录/记忆图/设置/审计；赞赏卡在服务页底部。

**正式版实测（合成库、仅词法、向量关闭，同机）**
- 100k：冷加载 219 ms、重启首查 455 ms、稳态召回 2–36 ms。
- 100k：新增 + flush 42–51 ms、更新 + flush 1 ms。
- 20k：首查 131 ms（实体快照）；无快照首次构建 2.2 s。

**已知限制（如实标注，不是缺陷隐藏）**
- 1M 规模未实测；高频词查询在 100k 下最差约 300 ms。
- 认知层（typed memory / 使用反馈 / 层级巩固）方案已审计，默认未开启。
- 官方应用内市场一键安装仍依赖 npm 发布（当前未登录 npm）。
- 全量测试在高负载下偶发单例 flake（单跑通过），已记录。

**验收**：1503 例 / 1502 pass / 1 skip / 0 fail；`verify:all` 五段 PASS；`check-docs` 45 项 PASS；CI/Release/Pages 全绿。

## 2.5.0 — 嵌入写侧微批（语义安全版）+ 检索基准工具（2026-12-14）

- 新增 `embed-queue.ts`：单条写入立即发，批次在途时攒批（8–16 条），同文本去重；`save()` await 自己的嵌入，保证「save 后立即 search」能命中向量，不重演 2.4.0 试过的语义回归；
- `save()` 的两处嵌入改为 await；`flushSync` 清理未发队列，避免悬挂；
- 新增 `tools/bench-retrieval.mjs` + `npm run bench:retrieval`：合成库、冷加载/首查/热查 P50/P95、`--json` 输出，纯 Node 内置依赖；
- 新增 `embed-queue` 回归：立即发、在途攒批、同文本去重、失败回落 null；
- 认知层（typed/反馈/层级巩固/实体归一）已完成只读审计与文件级方案，未在本版改代码，避免批量排序漂移；
- 验收：1503 例 / 1502 pass / 1 skip / 0 fail。

## 2.4.0 — 检索候选去噪 + 撤销集缓存（2026-12-14）

- 倒排检索生成候选时排除 df 超过一半文档的高频词（idf≈0），避免常见词把候选拉到全库；全部高频时自动回退全量；
- `supersededIds()` 按 scope + store.version 缓存，命中时不再每轮扫描全表；
- 新增回归：高频词不淹没稀有命中、全高频查询仍可检索；
- 说明：曾尝试嵌入写侧微批（8–16 条/批），因 `save → 立刻 search` 的语义回归（新记录向量尚未就绪）回退，未随本版发布。
- 验收：1501 例 / 1500 pass / 1 skip / 0 fail。

## 2.3.1 — 更新也走追加：100k 更新 1.14 s → 1 ms（2026-12-14）

- 追加落盘不再要求「新 id」：更新（含 touch 访问统计）同样追加新版本，读取端 last-wins；
- 压实策略改为「文件行数 ≥ 2×活记录」时整写，压实后 id 唯一；压实成本被摊薄到每次翻倍才发生一次；
- `lineCount` 在加载/追加/压实时维护，作为压实触发依据；
- **实测（100k 条）**：新增 + flush 51 ms；更新 + flush **1 ms**（此前 1.14 s）；
- 回归更新：`store-append` 覆盖新增追加、更新追加、压实后无重复 id、last-wins 读到最新版本；
- 验收：1500 例 / 1499 pass / 1 skip / 0 fail。

## 2.3.0 — 追加式落盘：100k 库新增一条 1.56 s → 42 ms（2026-12-14）

**写路径**
- 新记录默认**追加**到 JSONL（锁内 append），不再整文件读+重写；更新/删除才走整写压实（每 512 次追加强制压实一次）。
- 去重从「扫描全 scope 记录」改为 `contentHash → id` 索引 O(1)（`hasContent` 同步受益）。
- 倒排快照改为惰性写入（每 64 次落盘或关闭时），避免每次保存都 gzip 100k 文档。
- 整写时若磁盘 stamp 与内存一致，跳过整文件回读。
- **实测（100k 条）**：新增一条 + flush 1.56 s → **42 ms**；更新/删除整写 2.2 s → 1.14 s（剩余是 40 MB 重写 + fsync 的物理成本）。
- 新增 `store-append` 回归：新增只追加、重复内容不增行、删除触发压实且无重复 id。
- 验收：1500 例 / 1499 pass / 1 skip / 0 fail。

## 2.2.1 — 快照信任：未改动时跳过 10 万条 hash 对账（2026-12-14）

- 倒排/实体快照都带上文件 stamp 与记录数；启动时 stamp 与当前文件一致就直接复用，不再逐条 hash；
- 文件被外部改动（stamp 变化）自动回退到 hash 对账，不会读到旧快照；
- 100k 实测：冷加载 219 ms、重启首查 455 ms、稳态召回 2–36 ms（此前首查 543 ms）；
- 新增 `snapshot-trust` 回归：外部修改后必须发现、未修改时直接复用；
- 验收：1499 例 / 1498 pass / 1 skip / 0 fail。

## 2.2.0 — 实体索引快照：100k 库稳态召回 2–29 ms（2026-12-14）

**100,000 条实测（合成库、仅词法、向量关闭）**
- 稳态召回：**2–29 ms**（p95 远低于 80 ms 目标）。
- 冷启动加载：**260 ms**；重启后首查 543 ms（含 10 万条 hash 对账）。
- 首次构建（无快照）：首查 2.2 s，之后落快照。

**改动**
- 新增 `retrieval/entity-index.ts`：每 scope 的「实体 → 记录」倒排，带内容 hash 对账；
- `<scope>.entity.json.gz` 快照随 `flushSync` 落盘，启动 restore，只对变化记录重新抽取实体；
- 图扩展的实体邻居直接走实体倒排，不再每轮遍历全表建 map；
- 20k 首查从 530 ms 降到 131 ms；快照体积：lex 30 KB、entity 1 MB（100k 条）。
- 新增 entity-index 单元测试（hash 对账 / 快照往返 / 版本拒绝）。

**验收**：1497 例 / 1496 pass / 1 skip / 0 fail。

## 2.1.1 — 倒排快照 + 纯 postings 融合（2026-12-14）

- 倒排索引快照 `<scope>.lex.json.gz`：写入后落盘，启动先 restore 再按内容 hash 对账，冷启动 20k 条从 **1.68 s → 0.27 s**；小作用域（<500 条）不落快照，清空时连快照一起删除。
- BM25 融合与变体召回全部改走 postings 检索 + 可见性过滤，不再全量 `rankByBm25` 扫描；df 增量维护、BM25 视图缓存。
- 标签倒排（`tagPostings`）取代图扩展里对全表 tags 的扫描；实体倒排改为按 scope 缓存直接引用，不再每轮拷贝合并。
- 20k 热查询 63–115 ms（首查含实体索引构建约 300–490 ms）。
- 移除已无调用方的 `subset`、`buildBm25Docs/bm25Score/rankByBm25` 依赖与 `contentTokens` 字段，避免死代码。
- 验收：1495 例 / 1494 pass / 1 skip / 0 fail。

## 2.1.0 — 检索内核：倒排索引 + 候选邻域图 + 硬预算（2026-12-14）

**性能（实测，合成库、仅词法、向量关闭）**
- 20,000 条：单次召回从 **49–53 s → 0.23–0.75 s**（首查含实体索引构建，热查约 0.23–0.47 s）。
- 5,000 条：**2.2–2.4 s → 0.10–0.31 s**；1,000 条：**125–282 ms → 92–171 ms**。

**改动**
- 新增 `retrieval/lexical-index.ts`：每 scope 一份增量倒排 + BM25 索引（写入时维护，查询只扫命中文档），取代每次查询对全表 `tokenize`。
- 图增强不再全库两两建边：只取「命中候选 + 显式关联邻居 + 标签邻居 + 实体桥接邻居」组成子图，再跑 PPR；实体倒排按 scope 版本缓存。
- ANN 默认开启（`minSize` 500）。
- 注入路径给召回加 **300 ms 硬预算**（AbortSignal.timeout），超时返回空而不是拖住回合。
- 新增 `lexical-index` 回归测试（标签命中、更新/删除、reconcile、通用词排除）。

**验收**：1494 例 / 1493 pass / 1 skip / 0 fail；`verify:all` 五段 PASS。

## 2.0.0 — 品牌独立：拾忆 · RecallNest（2026-12-14）

这不是功能版，是**身份版**：项目从这一版起以独立品牌发布，不再与上游同名。

- 仓库：`HANPU5838/recallnest`；包名：`@hanpu5838/recallnest`；显示名：**拾忆 · RecallNest**。
- 安装命令改为 `dsh plugin --profile web add "github:HANPU5838/recallnest#main"`。
- 插件 id / 随包技能 provider / 客户端注册 id 统一为 `recallnest`；数据目录仍为 `~/.dsh-memory`、面板 API 仍为 `/memory/api`（保证已有数据与调用方不受影响）。
- 面板「服务」页底部新增赞赏卡：先说明「免费、本地、无付费墙」，再放赞赏码，并写明「不扫也完全没关系」；README / 官网同步同样的文案与二维码。
- 功能与 1.13.5 完全一致：16 个工具、4 个随包技能、显式关系图、审计链与静态加密、真实回放评估。

## 1.13.5 — 平台探测不再把 ENOENT 记为错误（2026-12-12）

- `platform.ts` 里所有探测性读取（`/proc/meminfo`、`/sys/fs/cgroup/memory.max` 等）统一走 `noteFsError`：
  文件不存在（ENOENT）是 Android/Termux 的正常状态，不再出现在启动日志里；真实 IO 错误仍会记录。
- 新增回归：模拟缺少 cgroup 文件时 `detectPlatform` 不产生错误统计。
- 全量 1492 例 / 1491 pass / 1 skip / 0 fail。

## 1.13.4 — 长期运行与审计补齐（2026-12-12）

- 注入侧 7 个会话级 Map 加 LRU 上限（500/300/100），长期运行不再无界增长。
- 会话去重状态：`evict` 现在写 tombstone 行并落盘，重启后已淘汰条目不再复活；`compact` 同步剔除。
- 面板审计补齐：`data/wipe`、`backups/restore`、`hooks` 的 approve/revoke/delete、`visibility` 写入都进哈希链。
- 全量 1490 例 / 1489 pass / 1 skip / 0 fail；新增 evict 持久化回归。

## 1.13.3 — 可见性隔离与注入路径加固（2026-12-12）

**安全**
- `memory_timeline` / `memory_diff` 之前绕过会话可见性：绝对隔离下能读到范围外作用域的正文。现在两者都接受 agent 并按可见性过滤，`diff` 对范围外记录直接 `VISIBILITY_ABSOLUTE`；`memory_link` / `memory_pin` 的 id 解析同样做可见性校验。
- `memory_insight(action="reflect")` 之前把反思候选写进名为 `project` 的伪自定义作用域并绕过权限：现在先按写模式解析真实作用域（`project:<cwd>`），并传 agent，作用域用途/屏蔽/可见性规则照常生效。
- 工作集注入：过期/墓碑记录不再被注入；记录合并顺序先过滤后置顶。

**注入与工具**
- 摘要（digest）加载失败不再被永久标记完成，下次会重试；空结果仍视为完成。
- 16 个工具统一挂 `description` 前置校验（之前只有 8 个），不再出现“某几个工具漏校验”。
- `memory_save` 的 `deduped` 现在反映实际去重（服务层非枚举透传）。

**面板**
- `readJsonBody` 增加 2 MiB 上限（超限 413）与非法 JSON 400；修正 `panel:update` 审计在 revise 路径不可达的问题。

**信号**
- `401/403` 只在真正 HTTP 状态语义下分类（`127.0.0.1:4010`、`14031` 不再误判为凭据/权限错误）；中文标签别名命中时用命中片段而不是开头 80 字。
- 清理死代码（conflicts 未用 Map）、embed-server 的 sleep 定时器加 `unref`（不再拖住退出）。

**验收**
- 全量 1489 例 / 1488 pass / 1 skip / 0 fail；新增可见性、工作集过期、信号分类、纯文本解析等回归。

## 1.13.2 — 消除启动期误报（2026-12-12）

- `fusion-weights.json` 不存在时不再记错误（首次运行是正常状态）。
- `io`：Android/Termux 上没有 `/sys/fs/cgroup/memory.max` 时不再记错误（ENOENT 是正常缺失）。
- `signals`：`memory_get` 的纯文本渲染结果不再被当作 JSON 解析并记为错误（只在文本看起来像 JSON 时才解析）。
- 回归：新增 `signals-parse` 与空库融合权重用例；全量 1485 例 / 1484 pass / 1 skip / 0 fail。

## 1.13.1 — 修复版本链排序（2026-12-12）

- `memory_diff` 在同一毫秒内多次修正时按 `updatedAt` 排序会乱序（CI 上同一毫秒的三条记录版本链顺序错位）。
  改为严格按 `supersedes` 链顺序返回，时间戳只作展示，不再参与排序。
- 回归：`link-timeline-diff` 连跑稳定；全量 1481 例 0 失败；`verify:all` PASS；CI 转绿。

## 1.13.0 — 军用级完善：16 工具、真实回放、审计链与静态加密（2026-12-12）

**新增工具（11 → 16）**：`memory_repair`（坏行隔离 + 账本校验）、`memory_link`（显式关联，含 `caused_by` / `before` / `part_of` 时序-因果边，参与图增强）、`memory_timeline`（变更时间线）、`memory_diff`（沿 supersedes 的版本链）、`memory_pin`（免淘汰、免休眠）。随包技能 1 → 4：`memory-curator` / `memory-audit` / `memory-migrate`。

**P0 正确性**
- 类型检查从 0 基建立（`tsc --noEmit`、0 错误），并修出真 bug：`reindexAll()` 重复定义、`existingArchiveUsable` 复用检查恒假、14 处类型再导出断裂、`releasesCache` 形状错误。
- 错误可观测：215 个静默 `catch` 全部改为 `noteError()`（按操作计数，首次告警），新增 `errorStats()`。
- 跨作用域去重：global 已有同内容时，写入 project 直接 NOOP 返回 global 记录（`crossScope` 事件 + `duplicateOf` 标记）。
- 注入去重改为内容哈希：换模板/改字数不再重复注入。
- 冷启动显式化：`retrievalDiagnostics()`（mode / 启用 / 配置 / 健康 / warming），`recalled` 事件带 `mode`。
- 规则矩阵：7 条不变量回归（空内容、超长、作用域缺用途、凭据、未知 supersedes、退役不召回、归档不检索）。
- 坏行恢复与 `SIGKILL` 崩溃恢复测试。

**P2 容量与一致性**
- 全局容量 `limits.maxRecordsTotal` + `pinned` 不计入淘汰名额；跨 scope 淘汰最弱未钉住记录。
- 面板审计改为 sha256 哈希链（`panel-audit.jsonl`，加锁追加、逐行校验、旧格式自动轮转 `.legacy`），doctor 增加审计检查。
- ANN 持久化（`HnswLiteIndex.toJSON/fromJSON` + `<scope>.ann.json`）与增量插入（不再全量重建）。
- ledger 并发安全：锁内 `refreshHead`、原子追加；新增两真实进程并发写测试。

**P3 检索质量**
- 查询理解：意图四分类 + 实体抽取（路径/文件/版本/UUID/型号/IP/kebab），实体命中可越过词法地板；kind 偏好加权。
- 在线学习融合：按通道 hits/pulls 的拉普拉斯后验权重，`trackUse` 回灌并落盘 `fusion-weights.json`（默认中性）。
- 真实回放评估：`npm run eval:real`（Recall@1/@5/MRR，基线写入 `tools/eval/real-baseline.json`），真机库 33 样本 Recall@5 100%。

**P4/P5 认知与工程**
- 时序-因果边、抽象巩固（主语/属性/值抽取，`abstracted` 标签 + `part_of` 边，幂等）、睡眠重放（24h 节流）。
- 工作集（按 session 持久化，注入置顶）、元记忆覆盖度（低覆盖时明确说“可能没记过”）。
- 静态加密：AES-256-GCM，`secret` 标签记录落盘密文、读取透明解密，缺密钥降级且**不覆盖原密文**。

**口径与质量修正**
- 健康度：被 supersedes 取代与 `validUntil` 到期的记录计为「历史版本」而非「失效」；重复率只统计可合并对，细节冲突对单列不扣分（真机健康分 80 → 100）。
- 冲突失效策略可配置：`cognitive.conflict.invalidation = aggressive | balanced | conservative`。
- `memory_repair` 隔离文件保留原始坏行（含行号与原因），不再只写注释。
- 稳定性：EVAL 沙箱测试超时误报修复；`verify:all` 连跑通过。

**面板**
- 关系网络重做为「核心 + 类型分组 + 二级胶囊」的结构化视图：设备优先为核、按类型分组、二级关系小胶囊可点击、拖动平移/滚轮缩放、类型下拉、只看已确认。

**验收**
- `typecheck` 0 错误；`npm test` 1481 例 / 1480 pass / 0 fail / 1 skip；`npm run build` OK（115 文件）；
- `npm run verify:all` PASS（测试/构建/打包安装/面板 16 接口/向量实测）；
- `npm run check:docs` PASS（34+ 项）；真机 `doctor` PASS（12 ok / 0 warn / 0 fail）；
- `npm run eval:real` 基线不退化（Recall@1/@5 100%，MRR 1.000）。

## 1.12.3 — 独立包名（2026-11-24）

- 包名从 `@restregular/dsh-memory` 改为 `@hanpu5838/recallnest`：与上游 `@restregular/dsh-memory`
  条目区分，满足插件市场「独立包名」的收录要求。
- 构建 scope、cordis entry、client 注册 id、README 安装命令与徽章同步更新。
- 功能与 1.12.2 一致，无行为变更。

## 1.12.2 — 修复联想空态提示不触发（2026-11-22）

- 1.12.1 的提示按 `Object.keys(coreBlocks()).length` 判断是否为空，而 provider 永远返回
  `{identity, profile, goal}` 三个键（未设置为 `undefined`），条件恒真 → 提示从未出现。
  改为按值判断（`content.trim() !== ''`），回归测试也改用真实形状，避免同类误判再溜过去。
- 全仓 1413 例 / 1412 pass / 1 skip / 0 fail。

## 1.12.1 — 联想空态提示与文档补全（2026-11-22）

- `memory_insight action="associate"` 在核心块为空时不再只回“没有结果”：结果里带 `hint`，
  指向 `memory_core`（先写一个槽位才有种子），渲染器直接展开。新增 2 例工具层测试
  （空块给提示 / 有块不提示）。
- README 补齐 1.3.0 以来的三块内容：**核心记忆块与用户画像**、**自发联想**；工具表从
  8 个更新到 11 个（补 `memory_core` / `memory_insight` / `memory_maintain`）。
- 修正 `memory-inject/src/apply.ts` 顶部过期注释：`turnEnd` 自 1.5.0 起默认开。
- 全仓 1413 例 / 1412 pass / 1 skip / 0 fail。

## 1.12.0 — 自发联想接入注入（2026-11-22）

- 会话首步在 digest 之后自动注入「可能相关」段：不用查询，由核心块做种子召回 2–3 条，
  每条截断 100 字；每会话只注入一次，失败或空结果都不影响注入。
- 也可用 `memory_insight action="associate"` 手动查看同一份联想。
- 注入侧 116 例全过；全仓 1415 例 / 1414 pass / 1 skip / 0 fail。

## 1.11.1 — 联想渲染与策略文本（2026-11-22）

- `action="associate"` 返回的 items 被按报告格式渲染，显示成“0 条记忆”；补专用渲染分支。
- 注入策略文本还停在 9 个工具，补上 `memory_insight` / `memory_maintain`。
- 全仓 1415 例 / 1414 pass / 1 skip / 0 fail。

## 1.11.0 — 自发联想（2026-11-22）

- 新增 `associativeRecall()`：不用查询，以「goal + profile + identity」核心块为种子，
  复用完整检索管线（词法 + 向量 + 图）找人可能没想到但相关的记忆。
- `memory_insight` 新增 `action="associate"`；转发契约测试覆盖新方法。
- 全仓 1415 例 / 1414 pass / 1 skip / 0 fail。

## 1.10.3 — 自省候选去重（2026-11-22）

- 节律每次自省都会写一条内容相近的候选，重复项把健康分拉到 90。新增 `hasRecentCandidate`：
  同结论在窗口期内已存在就跳过写入；补测试。
- 全仓 1414 例 / 1413 pass / 1 skip / 0 fail。

## 1.10.2 — 目标提案质量修复（2026-11-22）

- 目标提案把「部署记录 / 操作规范」误报成目标（“需要 / 必须”这类词在 procedure 里到处都是）。
  现在只从 decision/state 提取，要求明确未来措辞（下一步 / 待办 / 计划 / 准备 / 接下来 / 未完成 /
  TODO 等），并排除自省产物本身，避免自我循环。
- 清理了测试期产生的 5 条误报候选；健康分回到 100。
- 全仓 1413 例 / 1412 pass / 1 skip / 0 fail。

## 1.10.1 — 节律输出修复（2026-11-22）

- `memory_insight action="tick"` 把报告嵌在 `report` 字段里，渲染器读顶层 `totals` 显示成
  “0 条记忆”。改为顶层展开，并补工具层回归测试。
- 全仓 1413 例 / 1412 pass / 1 skip / 0 fail。

## 1.10.0 — 认知节律与目标提案（2026-11-22）

- 新增 `proactiveTick()`：按自己的时间尺度跑自省（默认 24h）与目标提案（默认 72h）；
  状态落 `proactive.json`，到点才执行。
- 目标提案从近期 decision/state/procedure 中提取「下一步 / 待办 / 需要 / 计划」线索，
  写成 `reflection(kindHint=goal)` 候选；不改核心 goal 块，采纳权在人。
- `memory_insight` 新增 `action="tick"`；纯函数层 `cognitive/rhythm.ts` + 2 例测试。
- 全仓 1412 例 / 1411 pass / 1 skip / 0 fail。

## 1.9.1 — 自省工具测试与文档（2026-11-22）

- `memory_insight` 补工具层测试（report 只读 / reflect 写候选 / 不支持时明确报错），
  此前只测了纯函数层。
- README 增加「元认知自省」章节：七类信号各自的来源与用途。
- 全仓 1407 例 / 1406 pass / 1 skip / 0 fail。

## 1.9.0 — 元认知自省（2026-11-22）

- 新增 `memory_insight` 工具与 `insightReport()` provider API：把系统自身的运行信号
  （近期修正、待裁决冲突、低价值未用、陈旧规则、长期未检索、钩子否决率、健康分）
  汇总成报告；`action="reflect"` 可把结论写成 `kind=reflection` 候选，人工确认后才进主库。
- 纯函数层 `insight.ts`：只读、可测试、不自动改记忆。
- 新增 2 例自省测试；转发契约测试覆盖新方法。
- 全仓 1404 例 / 1403 pass / 1 skip / 0 fail。

## 1.8.4 — 屏蔽解除前缀修复（2026-11-22）

- `memory_block` 的 `block` 接受 8 位 id 前缀，`unblock` 却只认完整 id：用前缀解除会提示
  “没有找到匹配的屏蔽记录”，而 `list` 里明明还在。`MemoryBlocksStore.remove` 现在与前缀
  入参保持一致（≥8 位、<36 位按前缀匹配）。
- 新增回归测试 `block-prefix.test.ts`。
- 全仓 1401 例 / 1400 pass / 1 skip / 0 fail。

## 1.8.3 — 包内文档同步（2026-11-22）

- `verify:all` 的构建走 `--no-place`，只更新 `.verify-run`，导致 `packages/recallnest` 里的
  README / CHANGELOG 停留在上一版；`release:check` 因此 FAIL。本次重新 place 并同步。
- CI 增加 `release:check` 步骤，这类漂移在推送前就会被拦下。
- 全仓 1400 例 / 1399 pass / 1 skip / 0 fail。

## 1.8.2 — 配置口径文档化（2026-11-22）

- README 新增「配置与生效」：注入开关 / 写入裁决 / 生命周期各自存在哪、怎么生效、为什么
  默认值不落 `settings.json`。此前「1.5.0 说裁决默认开但文件里没有」被当成不一致，
  实际是两套配置来源，文档没讲清。
- 全仓 1400 例 / 1399 pass / 1 skip / 0 fail。

## 1.8.1 — 交付完整性收口（2026-11-22）

- **IMPROVEMENTS.md 进包**：此前 files 白名单没有它，安装后看不到改进清单；构建与白名单同步补齐。
- **真实路径集成测试**：从 `CordisMemoryService` 包装层跑 保存 → 检索 → 核心块 → 维护 → 健康分，
  不再只测 `new LocalMemoryService()` 直连路径（“单测全绿、真机报错”的根源）。
- **README 介绍对齐**：工具数改为十个，补常驻核心块 / 反思候选 / 运维能力，`verify:all` 说明改五段。
- 全仓 1400 例 / 1399 pass / 1 skip / 0 fail。

## 1.8.0 — 发布工程门禁（2026-11-22）

- **打包产物安装验证**（`verify:pack`，并入 `verify:all` 第 2.5 层）：只复制 `files`
  白名单到临时目录（= 安装后的形态），按宿主规则校验图标（存在 / ≤256 KiB / PNG 或
  SVG 签名）、exports 目标、入口与四个半边的可加载性、工具注册数、客户端 bundle id。
  图标链 6 个补丁的根因是「只看仓库、不看安装形态」，这道门禁专治它。
- **转发契约测试**：扫描工具 / 面板对 provider 方法的调用，只要某个方法在
  `LocalMemoryService` 上存在、而包装层没有显式转发，测试就失败 —— 不再依赖
  “记得补一行”，也不再假设 Proxy 能兜住宿主访问路径。
- 全仓 1399 例 / 1398 pass / 1 skip / 0 fail。

## 1.7.8 — 维护后落盘（2026-11-22）

- `runHousekeeping` 删除记录后没有触发 flush，出现「内存健康 100 / 磁盘仍 92」的不一致；
  维护结束显式 `scheduleFlush(0)`。
- 全仓 1398 例 / 1397 pass / 1 skip / 0 fail。

## 1.7.7 — 维护接口显式转发（2026-11-22）

- `memory_maintain` 在真实 profile 里报“provider 不支持”：包装层依赖 Proxy 动态委托，
  而宿主对服务实例的访问路径不会走动态查找。给 `runHousekeeping` 补显式转发。
- 全仓 1398 例 / 1397 pass / 1 skip / 0 fail。

## 1.7.6 — 新增 memory_maintain（2026-11-22）

- 维护能力此前只有每小时定时器触发，面板没有入口；新增 `memory_maintain` 工具，
  可立即执行过期清理 / 容量回收 / 休眠标记 / 巩固 / 空作用域回收，并返回健康分。
- `purgeTombstones=true` 时物理清除软删记录（不等 30 天保留期，不可恢复）。
- 全仓 1398 例 / 1397 pass / 1 skip / 0 fail。

## 1.7.5 — 图标压到宿主上限内（2026-11-22）

- 宿主插件元数据校验要求图标 ≤ 256 KiB；上一版 PNG 318 KB，面板直接报
  「icon exceeds 256 KiB」并停用插件。图标改为 384×384、128 色 PNG（50 KB）。
- 构建与产物测试的上限同步改成 256 KiB。
- 全仓 1396 例 / 1395 pass / 1 skip / 0 fail。

## 1.7.4 — 图标契约测试更新（2026-11-22）

- 产物契约测试仍断言 `icon.svg`，换成 PNG 后 CI 失败；改为校验 PNG 签名与 512 KiB 上限。
- 全仓 1396 例 / 1395 pass / 1 skip / 0 fail。

## 1.7.3 — 文档条目补齐（2026-11-22）

- `IMPROVEMENTS.md` 缺 1.7.x 条目，CI 的文档一致性检查失败；补齐后重发。
- 全仓 1396 例 / 1395 pass / 1 skip / 0 fail。

## 1.7.2 — 图标真正进包（2026-11-22）

- 构建脚本此前硬编码 `icon.svg`：即使包声明改成 `icon.png`，安装包里也没有图片。
  现在构建时复制 `icon.png`、写入 `files` 白名单，并校验大小（≤512 KiB）。
- 全仓 1396 例 / 1395 pass / 1 skip / 0 fail。

## 1.7.1 — 图标打包修复（2026-11-22）

- `files` 白名单仍写 `icon.svg`，导致 `icon.png` 没进安装包、宿主找不到图标。
  补齐白名单并重发。
- 全仓 1396 例 / 1395 pass / 1 skip / 0 fail。

## 1.7.0 — 新图标（2026-11-22）

- 插件图标改为项目自有插画（`icon.png`，512×512）。
- 全仓 1396 例 / 1395 pass / 1 skip / 0 fail。

## 1.6.5 — 包装层自动委托（根因修复）（2026-11-22）

- **根因**：`CordisMemoryService` 采用「手写转发」模式，新增 provider 方法必须记得补一行，
  否则真实环境里 `ctx.get('memory')` 上看不到 —— 0.32.0、1.6.0、1.6.4 已连续三次踩同一坑。
- **修复**：构造函数返回 **Proxy**，显式转发的方法优先，其余属性/方法自动委托给 impl。
  从此新增 provider 方法无需改包装层，整类缺陷消失。
- **测试**：新增实例级委托测试（未手写转发的 `supersededIds` 也能调用）；
  全仓 1396 例 / 1395 pass / 1 skip / 0 fail。

## 1.6.4 — 面板方法转发（2026-11-22）

- **同类漏转发**：`setEmbeddingProvider`（面板切换向量提供方，缺了直接 TypeError）、
  `selfCheck`（面板健康检查，缺了静默降级为 null）。包装层补齐转发。
- 新增回归测试（包装原型必须暴露这两个方法）；全仓 1395 例 / 1394 pass / 1 skip / 0 fail。

## 1.6.3 — memory_core 输出修复（2026-11-22）

- `memory_core` 的 `get` 在空槽位时返回了 `undefined` 值，工具结果不是合法 JSON
  （宿主报 `value is not lossless JSON`）。改为只返回有内容的槽位。
- 新增 2 例工具层回归测试；全仓 1394 例 / 1393 pass / 1 skip / 0 fail。

## 1.6.2 — 核心块服务转发修复（2026-11-22）

- **根因**：provider 注册的是 `CordisMemoryService` 包装实例，1.6.0/1.6.1 只把
  `coreBlocks/coreGet/coreHistory/coreSet/coreClear` 加在 `LocalMemoryService` 上，
  包装层没有转发 → 真实环境里 `memory_core` 报「provider 不支持核心记忆块」，
  而单测直接 `new LocalMemoryService` 完全看不见。
- **修复**：包装层显式转发五个核心块方法；新增回归测试
  （`service-delegation.test.ts` 断言包装原型暴露 core* 方法）。
- **验证**：全仓 1392 例 / 1391 pass / 1 skip / 0 fail。

## 1.6.1 — 集成缺口修复（2026-11-22）

- **注入策略补全新工具**：系统提示的「记忆系统」段现在列出 `memory_hooks` / `memory_core`，
  并说明核心块、画像、反思候选的用法 —— 新功能不再"存在但模型不知道"。
- **面板 kind 列表**补 `profile` / `reflection`，筛选与排序不再漏新类型。
- **导出升级 v2**：保留 `supersedes` / `generation` / `profile` / `reflection`，
  导出再导入不再丢版本链与画像元数据。
- **备份覆盖核心块**：`createBackup` 额外写 `core-<时间戳>.json`，`restoreBackup`
  一并还原 identity / profile / goal；核心块不再随备份丢失。
- **测试**：新增 2 例（备份核心块往返、导出 v2 字段）；全仓 1391 例 / 1390 pass / 1 skip / 0 fail。

## 1.6.0 — 反思候选 + 跨平台进程治理（2026-11-22）

- **反思候选 `kind=reflection`**：候选元数据存 `reflection` 字段（status / conclusion /
  evidence / preconditions / notApplicable / confidence / kindHint / scopeHint）；
  `memory_save` 增加 `reflection` 参数（JSON 字符串），kind 枚举加入 `reflection`。
  反思先落候选，确认后才进主库。
- **非 Linux 孤儿回收**：macOS/Windows 不再直接跳过清理；按 pid 记录 + `kill(pid,0)`
  + 端口归属校验回收上一轮残留，查不到归属一律不杀并记录原因。
- **跨平台 pid 身份**：pid 文件记录 `{pid, port, startedAt}`；非 Linux 用端口监听者
  校验身份，SIGKILL 升级只在确认 `ours` 时发生，PID 复用不再误杀。
- **测试**：新增 13 例（反思 4 + 平台 9）；全仓 1389 例 / 1388 pass / 1 skip / 0 fail。

## 1.5.0 — 默认全开 + 面板赞赏入口（2026-11-22）

- **默认值改为开箱可用**：`turnEnd`（轮末沉淀提醒）、`sidebar`（侧栏记忆面板）、
  `cognitive.arbiter`（写入裁决）默认开启。"功能有但默认关着"不再出现。
- **面板「服务」页页脚**新增「💛 赞赏作者」入口，直达仓库 README 的赞赏码；
  与 Star / issue 并排，不打扰状态卡。
- 测试：需要多条相似记录共存的用例显式关闭裁决；默认值断言同步更新。
  全仓 1377 例 / 1376 pass / 1 skip / 0 fail。

## 1.4.0 — 用户画像（kind=profile）（2026-11-22）

- **新增 `kind=profile`**：一条记录 = 一个可复用的画像单元，结构化元数据存 `profile`
  字段（type / topic / statement / confidence / evidence），正文保持人类可读。
- **工具层**：`memory_save` 增加 `profile` 参数（JSON 字符串，DSH 参数 schema 只允许扁平类型）；
  `kind` 枚举加入 `profile`。
- **校验**：type 限定 preference/trait/habit/constraint/skill/event；topic 与 statement 必填；
  置信度夹紧到 0–1；证据最多 20 条。非法时返回 `PROFILE_INVALID`。
- **测试**：新增 5 例；全仓 1377 例 / 1376 pass / 1 skip / 0 fail。

## 1.3.0 — 核心记忆块（2026-11-22）

- **核心记忆块**（`source/memory-local/src/core.ts`）：identity / profile / goal 三个常驻槽位，
  单独存 `<storeDir>/core.json`，不进检索、不参与合并；写入走版本链，可回滚。
- **槽位约束**：identity ≤ 55 token、profile ≤ 150、goal ≤ 40（CJK 感知估算），超限拒绝写入；
  写入时清洗控制字符、零宽字符与模板定界符。
- **常驻注入**：`memory:core` 段（order 640）在每个系统提示里渲染非空槽位。
- **新工具** `memory_core`：get / set / history / restore，支持 `expectedVersion` 乐观并发。
- **测试**：新增 8 例核心块用例；全仓 1372 例 / 1371 pass / 1 skip / 0 fail。

## 1.2.0 — 写入裁决 + 跨平台加固（2026-11-22）

- **新增写入裁决**：`source/memory-local/src/cognitive/arbiter.ts`。同一作用域内对候选做
  ADD / UPDATE / NOOP 三态裁决；有向量用余弦，无向量用词法 Dice 兜底（完全离线）。
  事实冲突只认数字、路径、否定极性三类硬信号；路径同时识别 `/` 与 `\\`（Windows），
  中文否定词做假朋友过滤（不一样/不错/不仅/不同 不算否定）。
- **接入 save()**：`cognitive.arbiter.enabled`（默认关闭）、`shadow`（只观察不生效）、
  阈值可配；裁决异常一律退化为普通写入，绝不因查重丢数据。
- **跨平台加固**：embed-server 自愈循环补异常兜底；spawn 后关闭日志 fd（Windows 释放句柄）；
  JSONL 落盘先 fsync 文件再 rename，并 fsync 父目录；settings 读取容忍 UTF-8 BOM；
  PATH 拼接改用 `path.delimiter`；`statfs` 返回 0 视为未知而非"没空间"。
- **测试**：新增 21 例（裁决内核 16 + 集成 5）；memory-local 991 例 / 990 pass / 1 skip / 0 fail。

## 1.1.0 — cross-encoder 重排 + 打包修复（2026-11-21）

- **新增 cross-encoder 重排通道（HTTP）**：`source/memory-local/src/rerank-http.ts`。
  兼容 llama.cpp `/v1/rerank`、Cohere、Jina 三种响应形状；按 `index` 映射回候选 id，
  分数归一化（已在 [0,1] 原样保留、logits 走 min-max），任何失败（禁用/无端点/候选<2/
  超时/非 2xx/坏 JSON/索引越界）都返回 null 并保持召回顺序。
- **重排通道二选一**：`retrieval.rerank`（cross-encoder）优先，没端点或失败时回落到
  `retrieval.llm` 的 LLM-as-judge，二者都关时保持召回顺序；整形阶段按「有重排」给
  双倍余量，让重排有得选。重排结果复用 `RerankCache`（键前缀 `http:`）。
- **测试**：`source/memory-local/test/rerank-http.test.ts`（16 例：端点/请求体/三种响应
  形状/归一化/失败降级/blend 权重/管线集成——重排能翻转顺序、端点挂了保持原序）。
- **打包修复**：根 `package.json` 的 `files` 白名单缺 `packages/recallnest/skills/`，
  从 GitHub 安装后随包技能 `memory-hook-scripts` 不注册；补齐后技能随包可用。
- 测试环境：`store-flush-failure` 用例在 root 下自动跳过（root 的 CAP_DAC_OVERRIDE 会绕过 chmod，无法注入写失败）；CI 普通用户下照常执行。
- 文档：README 检索通道表与配置表补 cross-encoder；architecture 更新检索流水线。

## 1.0.0 — 正式版（2026-11-19）

> 0.108–0.111 的全部加固成果收口，宣布稳定版。

- **审计 backlog 清零**：补齐自举主流程（`runBootstrapFlow`）编排测试 ——
  发现并采用本机端点时短路、决策原样交给执行器、任何异常只写 bootstrap.log 不向外抛
  （不触发真实下载/装包）。
- **功能基线**：审计 P1/P2 修复（路径穿越/密钥字段/试跑标记/跨域 supersedes/规则防休眠/
  N² 注入钩子/巩固跨域退役）、多进程配置一致性、面板原子写入、备份纯手动、代码标识符分词、
  模板 `{{` 转义、防篡改哈希链账本、双时态检索 `asOf`。
- **验证**：**1327 例 / 1326 pass / 1 skip / 0 fail**；`probe:flake` 5/5 通过；
  `verify:all` PASS；`check:docs` 31 ok；`doctor` 12 ok；`e2e:real` 真实库 PASS；
  `release:check` 6 ok。
- **已知边界（文档化，不是缺陷）**：单进程 ~10⁴ 条量级；无 LLM 自动抽取/多模态/跨设备同步；
  默认无 cross-encoder 重排（`cfg.llm.enabled` 可开）；已物理清理的墓碑无法双时态恢复。

## 0.111.0 — 双时态检索 `asOf`（2026-11-19）

- `memory_search` 新增 `asOf`（ISO 时间或毫秒时间戳）：只返回**该时刻存在且成立**的记忆。
  - 修正版创建之前：旧版本仍可见，修正版不可见（退役集合按时间点计算）；
  - `validFrom/validUntil` 有效期窗口严格过滤；
  - `expiredAt` 过期、`tombstonedAt` 软删、`dormantAt` 休眠都按「发生在 asOf 之后才不算」处理；
  - 回答「当时我相信什么」这类双时态问题；已物理清理的墓碑无法恢复（文档明示）。
- 实现位置：provider 在全部召回通道（词法/向量/BM25/PRF/图增强）之后统一按时间点过滤，
  避免补召回通道漏传；`supersededIdsAt()` 按修正版创建时间计算历史退役集合。
- 测试：`asof-bitemporal.test.ts`（修正前/当前、validUntil 窗口、软删时间语义）。
- 说明：可选 LLM 重排（`cfg.llm.enabled`）此前已存在，本轮未重复实现。
- **验证**：**1324 例 / 1323 pass / 1 skip / 0 fail**；`verify:all` PASS；`check:docs` PASS。

## 0.110.0 — 提示词模板转义 + 防篡改写入账本（2026-11-19）

> 技术调研：对照 A-MEM (NeurIPS 2025)、Soulmate793/dsh-memory、harm-m422/dsh-memory、
> FSRS/ACT-R 等同类方案后，选择两项「低风险、真实缺陷/差异化」的增强落地。

- **提示词模板转义**：宿主按 `{{变量}}` 扫描提示词文本（PromptContext 没有关闭开关）。
  记忆正文是任意文本，一条含 `{{` 的记录会让整轮提示词组装抛错。现在规则段、会话摘要、
  召回正文、流程索引在**渲染出口**统一把 `{{` 拆成 `{ {`（存储原文不动）；
  新增 `braces.test.ts`。
- **防篡改写入账本**：`<storeDir>/ledger.jsonl` 为 save / forget / consolidate / restore
  追加 sha256 前向哈希链（prev + seq + ts + event + id + scope）。只做证据不做权限：
  doctor 校验断链并提示「记忆文件可能在外部被改过」；写失败不影响记忆主流程。
  新增 `ledger.test.ts`（追加→验证→篡改断链 / 服务级 save+forget）。
- **验证**：**1321 例 / 1320 pass / 1 skip / 0 fail**；`verify:all` PASS；`check:docs` PASS；
  `doctor` 新增「写入账本」检查项。
- 说明：A-MEM 的 Zettelkasten 动态链接/记忆演化、Graphiti 的双时态边、HippoRAG 的
  KG-PPR 都与本仓库现有「实体图 + PPR + 巩固/冲突」高度重叠，未重复造轮子（见 docs/audit-0.108.md）。

## 0.109.0 — 多进程配置一致性 + 面板原子写入 + 测试补齐（2026-11-18）

- **多进程配置缓存 fail-open（审计 P2）**：可见域 / 屏蔽 / 归档三份配置此前进程内缓存永不刷新 ——
  另一个进程加了 `absolute` 限制、工作区屏蔽或归档，本进程仍按旧策略放行。
  现在三个 store 都按 `mtime:size` stamp + 1s 节流感知外部写入（`freshness.ts`），
  读取前发现变化就整份重读；新增三组两实例交叉写入测试。
- **面板多字段写入原子性（审计 P2）**：`/scope-meta`（用途+别名）与 `/visibility`
  （可见范围+工作区绑定）此前可能“返回失败但一半已生效”。现在：
  - `/scope-meta` 先写别名（最易因重名失败），用途失败时回滚别名；
  - `/visibility` 先写可见范围，绑定失败时回滚可见范围；
  - 新增面板 API 测试覆盖失败回滚与成功路径。
- **测试补齐（审计 P1/P2）**：
  - `/hooks` API 全流程（列表 pendingApproval → 批准 → 试跑 → 撤销批准 → 删除）；
  - 插件装配层冒烟：用最小 cordis/tools/llm 替身跑 `apply()`，断言 8 工具、面板路由、
    pre-step 监听、技能注册，以及“单半边失败不影响其它半边”；
  - 配置新鲜度三组测试。
- **仍留 backlog**：自动自举主流程集成测试（需注入 discovery/spawn/install 依赖）见
  `docs/audit-0.108.md`，下轮处理。
- **验证**：**1316 例 / 1315 pass / 1 skip / 0 fail**；`verify:all` PASS；`check:docs` PASS。

## 0.108.0 — 全面审计修复 + 备份纯手动 + 代码标识符分词（2026-11-18）

> 4 位审计员（检索/生命周期/安全、面板、测试/文档、历史会话）只读审计后的集中修复。
> 完整结论与 backlog 见 [docs/audit-0.108.md](docs/audit-0.108.md)。

- **安全 P1**：
  - 面板 `/embed/install` 的 `custom.file` 路径穿越（可覆盖任意可写文件）→ 双层纯文件名校验；
  - 密钥扫描只覆盖 `content` → 现在 `tags` / `scopeRule` / `scopeDescription` 同样 refuse/redact；
  - `memory_hooks run` 试跑未批准代码 → 保留「先试跑再批准」流程，但结果带 `unapproved:true`
    与「vm 非安全边界」提示，正式运行仍受审批门禁。
- **正确性 P2**：
  - 冷进程跨作用域 `supersedes` 误报 SUPERSEDES_UNKNOWN → 先 discoverScopes 再定位；
  - `markDormant` 会休眠 rule/preference（硬约束无声消失）→ 跳过这两类；
  - before-inject 钩子 N² 执行 → `runHooks` 支持 `only`，每个钩子恰好执行一次；
  - `consolidateNow` 的退役集合只算本 scope → 改用全局 supersededIds；
  - 审批日志 / 嵌入缓存的 tmp 文件名加 pid+随机串。
- **备份策略**：按用户要求**纯手动** —— `createBackup()` 不再自动裁剪；`pruneBackups()`
  仅在显式调用时清理旧 `snapshot-*`；doctor 文案同步。
- **检索**：分词器拆分 camelCase/PascalCase/缩写/snake_case，整词保留（历史群聊点名的
  「代码标识符检索」缺口）；新增 identifier-tokenize 测试。
- **文档**：README 测试数字/当前最新、verification 数字与自举口径、comparison 快照、
  architecture 工具/事件清单、analysis 模块引用、README revoke-approval 全部对齐；
  `check:docs` 新增「README 当前最新」校验；新增 docs/audit-0.108.md（含 backlog）。
- **验证**：**1307 例 / 1306 pass / 1 skip / 0 fail**；`verify:all` PASS；`check:docs` PASS；
  `release:check` PASS；`doctor` 11 ok；`e2e:real` 真实库全链路 PASS。

## 0.107.0 — 长期运行维护：日志轮转与备份保留（2026-11-18）

- **慢性增长 1**：`approvals.jsonl` 只有追加、没有上限，长期使用会无限增长。现在超过 1MB
  自动轮转（tmp + rename 原子写），保留最近 2000 行；轮转失败不影响审批本身。
- **慢性增长 2**：本地备份每次创建都新增一份，无上限。现在 `createBackup()` 成功后自动
  裁掉最旧的，最多保留 20 份；`pruneBackups()` 可手动调用，且**只删 `snapshot-*`**，
  不碰目录里其它文件。
- **doctor 预警**：新增「审批日志」大小检查（>5MB 提示），备份数 >20 时提示可按维护清理。
- **测试**：新增 `maintenance-retention.test.ts`（轮转后文件接近上限且保留最新事件；
  25 份备份裁到 20 份且不删非 snapshot 文件）；全套 **1297 例 / 1296 pass / 1 skip / 0 fail**；
  `verify:all` PASS；doctor 11 ok。

## 0.106.0 — 文档守门扩展 + memory_block 对显式检索生效（2026-11-18）

- **check:docs 扩展**：除了版本/badge/链接，现在校验文档里引用的每个 `npm run <script>`
  在 `package.json` 里真实存在、每个 `tools/...` 文件路径存在；报告项 16 → 29。
  防止「文档教用户跑一个已删除的命令」这类失效指引。
- **修复真实 bug（dogfood 发现）**：`memory_search` 之前调 provider 时**没传 agent/sessionId**，
  provider 的屏蔽过滤拿不到会话 —— `memory_block` 对显式检索完全无效（只影响自动注入）。
  现在工具把 agent 传下去，会话级/工作区级屏蔽对 `memory_search` 同样生效；
  新增回归测试（屏蔽前可搜到 → 屏蔽后不再返回 → 解除后恢复）覆盖。
- **architecture §8 对齐现实**：发布流程补上 `check:docs` / `release:check --strict`，
  并说明 `release.yml` 自动从 CHANGELOG 生成 Release，不再写「在 GitHub Releases 写说明」。
- **architecture §9 补全**：可解释性链路补 `graphExpandedIds → graph.ids → 面板联想分组`，
  与 0.97 实现一致。
- **全量**：1295 例 / 1294 pass / 1 skip / 0 fail；`verify:all` PASS；`check:docs` PASS（29 ok）。

## 0.104.0 — 对比文档纠偏（2026-11-18）

- **发现**：`docs/comparison.md` 停留在 0.40 时代——结论写「没有图/多跳、没有实体检索」，
  能力表写「六个工具、token 预算 1200」；`benchmark.md` 还留着「工作树 0.40-P0 WIP」。
  对读者是实质性误导（尤其「没有图/多跳」从 0.65 起已经不成立）。
- **修正**：
  - 结论与短板：改成「图检索是联想级不是推理级（有图增强多跳，没时间图谱/分布式）」；
  - 能力表：检索补图增强多跳/PRF、注入改八个工具与预算 500、冲突补注入前消解、增加联想 ID 追溯；
  - 强项补第 6 条（eval + 行为测试 + e2e:real + doctor 的评测闭环）；
  - benchmark 去除 WIP 措辞并加快照时间（2026-11-18）。
- **全量**：1294 例 / 1293 pass / 1 skip / 0 fail；`verify:all` PASS；`check:docs` PASS。

## 0.103.0 — 验收稳定性：归因修正 + 偶发探针（2026-11-18）

- **修复误报**：`verify:all` 之前用单个 `ok` 串联四段——测试失败时面板冒烟会被标成
  「构建失败，跳过」，掩盖真实原因。现在四段**独立归因**：测试失败照跑构建与面板冒烟，
  SKIP 原因只写真实阶段（如「构建失败，产物无法加载」）。
- **诊断落盘**：测试失败时把完整输出写到 `.verify-last-tests.log`（gitignore），
  并打印失败用例名，不再只有一行汇总。
- **新工具**：`npm run probe:flake [-- N]`（默认 5 轮）连续跑全量测试，列出每轮失败项；
  用于定位偶发失败，而不是靠反复手动重跑。本机 5/5 轮通过（此前的 flake 未能复现，
  判断为负载瞬时，工具留作下一次复现时定位）。
- **全量**：**1294 例 / 1293 pass / 1 skip / 0 fail**；`verify:all` PASS。

## 0.102.0 — 发布链路检查与打包契约补强（2026-11-18）

- **新工具**：`tools/check-release.mjs`（`npm run release:check`）逐段核对发布链路：
  产物版本 = 仓库版本；`npm pack --dry-run` 清单含运行必需文件；本地/远端 tag；GitHub Release；
  本地 web profile 已安装插件版本。网络/gh 不可用时降级为警告，`--strict` 把警告当失败。
- **打包契约测试补强**：`files` 清单每个路径真实存在；`locale` 中英键位一致且非空壳；
  产物 `package.json` 版本与仓库一致（防止「tag 发了、产物还是旧版」）。
- **本机实测**：0.101.0 → PASS（6 ok / 0 warn / 0 fail）。
- **全量**：**1294 例 / 1293 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.101.0 — 验收文档与最新能力对齐（2026-11-18）

- **修正过期表述**：`docs/verification.md` §1.5 还写着「两个评测脚本」，实际 CI 跑三个
  （graph/tune/summarize）；补 `eval:summarize` 行与设置开关对比口径。
- **真机功能清单补齐 0.90+ 能力**：联想标记（工具/注入/审计）、图增强开关生效、动态预算、
  密钥检测与脱敏、UI 键盘焦点、`e2e:real` 真实库验收、`check:docs` 文档守门。
- **意义**：验收文档从「0.6x 时代的清单」变成与当前能力一致，避免“文档说能验、实际没有对应项”。
- **全量**：1291 例 / 1290 pass / 1 skip / 0 fail；`verify:all` PASS；`check:docs` PASS。

## 0.100.0 — 真实库全链路验收（2026-11-18）

- **新工具**：`tools/e2e-real.mjs`（`npm run e2e:real [-- --store /path]`）——把真实 `storeDir`
  **复制**到临时目录（绝不改线上数据），然后：
  ① 加载真实作用域与记录；② 抽样真实内容做检索（报告命中数 / 自命中数）；
  ③ 渲染真实注入块并跑一次 `MemoryInjector`；④ 对副本跑 `doctor`；⑤ 删除副本。
- **本机实测（真实库）**：2 个作用域 / **71 条记录** / 健康度 92.3；5 条查询命中 25 条、自命中 5 条；
  注入块 4 行、注入器接受 3 条；doctor PASS。
- **意义**：`npm test` / `verify:all` 证明代码没坏；`e2e:real` 证明**用户这台机器上的真实数据**
  也能走通保存 → 召回 → 注入 → 审计链路。
- **测试**：新增 CLI 集成测试（种子库 → 复制 → 检索 → 注入 → doctor PASS）；
  全套 **1291 例 / 1290 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.99.0 — 评测覆盖设置开关（2026-11-18）

- **eval:tune 新增两个设置对比场景**（数据驱动，进 CI）：
  - **图增强开/关**：同一合成语料，开 → 桥接召回 100%；关 → 0%（无关命中率 42.9% → 40.5%），
    用数据说明这个开关的真实作用与取舍。
  - **印象动态预算 vs 固定字数**：同一批命中，动态预算最高行 156 字 / 最低 102 字，固定字数
    最高 130 / 最低 128 —— 动态预算把字数按相关度重新分配，而不是平均主义。
- **全量**：**1290 例 / 1289 pass / 1 skip / 0 fail**；`npm run verify:all` PASS；三个评测无回归。

## 0.98.0 — 设置生效性：开关不是摆设（2026-11-18）

- **问题**：面板里每个开关都该真的改变行为。但此前没有测试直接证明「改了设置 → 行为变了」，
  只能靠代码审查猜。
- **新增行为级回归**：
  1. `graph.enabled`：真实服务上关闭图增强后，桥接查询不再产生联想补召回；重新开启后恢复。
  2. `impression.dynamic`：动态预算下高相关记忆分到更多字数、低相关收紧；关闭后每行同上限。
  3. `updateInjectSettings`：写入 `settings.json` 并可读回（graph.enabled/weight、impression.dynamic）。
- **全量**：**1290 例 / 1289 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.97.0 — 审计闭环：联想补召回的具体 ID 可追溯（2026-11-18）

- **问题**：审计页只显示「图增强多跳 = N」，但看不到**哪几条**是联想补召回；要排查只能猜。
- **修复**：
  - `RecallResult` 增加 `graphExpandedIds`（候选中的联想 ID，最多 20 个）；
  - `apply.ts` 把 ids 写进审计事件 `graph.ids`；
  - 面板审计详情新增「图增强联想（补召回）」分组，逐条列出这些 ID（可 hover 看原文、点击跳记录页）。
- **测试**：注入 e2e 增加 `graphExpandedIds` 断言；面板审计测试覆盖新分组；全套
  **1287 例 / 1286 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.96.0 — 全链路一致：注入正文也标「联想」（2026-11-18）

- **发现**：联想标记此前只到工具输出与审计计数；**注入上下文正文**里的多跳补召回记录没有任何标记，
  模型在上下文里看到的是一条普通记忆 —— 同一条链路三种口径。
- **修复**：`renderRecallBlock` 对 `graphExpanded: true` 的命中在正文行尾追加「（联想）」；
  直接命中不受影响、不增加额外 token（只在联想结果上加 2 个字）。
- **测试**：新增真实服务 → 注入渲染的 e2e（保存 4 组桥接记录、查询只命中 A 组、断言注入正文含
  「（联想）」且首条直接命中不带标记）；全套 **1287 例 / 1286 pass / 1 skip / 0 fail**；
  `npm run verify:all` PASS。

## 0.95.0 — 端到端回归：联想标记全链路一致（2026-11-18）

- **工具描述**：`memory_search` 说明补上「多跳图增强补召回的结果在输出里标 联想、带
  `graphExpanded=true`」，模型能提前知道这个字段的含义。
- **端到端测试**：新增 e2e（不 mock 服务）——真实 `LocalMemoryService` 保存 4 组桥接记录，
  查询只命中 A 组；断言 B 组被图多跳补召回、工具输出 `graphExpanded=true`、渲染结果带「联想」。
- **全量**：**1286 例 / 1285 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.94.0 — 跨层一致性：工具输出标记「联想」补召回（2026-11-18）

- **问题**：provider 从 0.67.0 起就给命中打了 `graphExpanded`（图增强 PPR 多跳补召回），
  但 `memory_search` 工具映射 `SearchHit` 时把这个字段丢了 —— 模型无法区分「直接匹配」与「多跳联想」。
- **修复**：`SearchHit` 增加 `graphExpanded` 并透传；`renderSearchResult` 对这类结果的元信息
  追加「 · 联想」标记（直接命中不受影响）。
- **测试**：新增渲染单测（直接命中不标记 / 联想结果标记）；全套 **1285 例 / 1284 pass / 1 skip / 0 fail**；
  `npm run verify:all` PASS。

## 0.93.0 — UI 无障碍补全：键盘焦点可见（2026-11-18）

- **问题**：`input` / `select` / `textarea` / `summary` 全局 `outline:none`，但只有 `button`
  有 `:focus-visible` 替代 —— 键盘/无障碍用户聚焦输入框、下拉、文本域和"高级"折叠头时**看不到焦点**。
- **修复**：统一补 `input/select/textarea/summary/a:focus-visible { outline:2px solid brand }`，
  与按钮同一视觉语言；不影响鼠标点击体验。
- **测试**：新增 CSS 契约测试（面板真实 CSS 必须包含五类控件的焦点规则）；面板测试 69/69。
- **全量**：**1284 例 / 1283 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.92.0 — 文档与发布一致性守门（2026-11-18）

- **发现**：README 的 version badge 从 0.85 之后一直停在 **v0.84.0**，而其余文档都更新了 ——
  这类"发布漂移"靠人工检查迟早漏掉。
- **新工具**：`tools/check-docs.mjs`（`npm run check:docs`）校验：
  ① package.json 版本 = README badge / 「当前版本」行 / build 脚本 `--version`；
  ② CHANGELOG 顶部条目、IMPROVEMENTS 条目、architecture 标题版本；
  ③ README 引用的本地文档与 `preview/*.png` 是否存在；
  ④ README 里是否有旧版本 badge 残留。
- **接入**：`npm test` 内置文档一致性测试（漂移即失败）；CI 在 `verify:all` 前执行 `check:docs`。
- **文档**：verification.md 补「一键体检 / 文档守门」小节；README 修正 badge 并更新验收说明。
- **测试**：全套 **1283 例 / 1282 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.91.0 — 检索层规模优化：分词/实体缓存（2026-11-18）

- **问题**：每次 `search()` 都会把所有记录**重新分词两遍**（词法通道一遍 + BM25 建索引一遍），
  图增强还会对每条记录重跑实体正则。1200 条库实测：图关 75ms/查询、图开 181ms/查询。
- **修复**：服务层新增两个按记录缓存：
  - `tokenCache`：分词（正文 / 标签 / 合并文本三份），失效键 = `updatedAt` + 正文长度 + 标签；
  - `entityCache`：图增强用的实体提取结果，同口径失效。
  缓存只是复用纯函数结果，不改变任何打分/排序逻辑；写入/删除后新记录立即参与检索。
- **效果（同机、20 次查询均值）**：

  | 记录数 | 图关（前→后） | 图开（前→后） |
  | --- | --- | --- |
  | 100 | 7.8 → 5.3ms | 12.4 → 6.2ms |
  | 400 | 26.7 → 12.7ms | 46.0 → 20.7ms |
  | 1200 | 75.2 → 31.0ms | 181.3 → 121.5ms |

- **测试**：新增缓存回归测试（重复查询结果一致、新增记录立即可见、删除后立即消失）；
  全套 **1282 例 / 1281 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.90.0 — 安全层补强：密钥检测规则扩展（2026-11-18）

- **补齐**：密钥检测在原有 `sk-`/GitHub/AWS/Slack/Bearer/私钥/`password=` 之外，新增：
  **JWT**（三段式）、**HuggingFace `hf_`**、**Google API `AIza`**、**Stripe `sk/rk_live|test_`**、
  **npm token `npm_`**、**Basic-Auth 连接串**（`postgres://user:pass@host`）、**Telegram bot token**、
  **中文凭据表述**（密码/密钥/令牌/口令/凭据 + 是/为/：/=）。
- **不误报**：中文规则要求引导词 + 分隔符，普通句子（"密码错误时看日志"）不命中；
  Basic-Auth 只识别带 `@` 的 URL，不会误伤 `127.0.0.1:5432`。
- **测试**：新增 8 类格式的识别用例 + 2 条反误报断言；全套 **1281 例 / 1280 pass / 1 skip / 0 fail**；
  `npm run verify:all` PASS。

## 0.89.0 — 一键体检 `npm run doctor`（2026-11-18）

- **新工具**：`tools/doctor.mjs`（`npm run doctor [-- --store /path]`）—— 只读自检真实记忆库：
  ① 目录与 JSONL 完整性（坏行会 FAIL 并给出文件:行号）；② settings.json 可解析、新设置键齐全；
  ③ 健康度（0-100、活跃/休眠/失效/软删/冲突/隔离）；④ 冲突中心数量；
  ⑤ 规则代码（钩子数、启用状态、待审批）；⑥ 向量服务 8078 可达性；⑦ 备份数量。
- **边界**：只扫描记忆作用域文件（global.jsonl + projects/*.jsonl），不会把 approvals.jsonl
  等旁路日志误判成损坏记录；全新库没有 settings.json 视为正常。
- **退出码**：数据损坏 → 1；其余 0（提示级不阻断）。
- **本机实测**：`10 ok / 0 warn / 0 fail（PASS）`，60 条记录 / 2 作用域 / 0 待嵌入 / 健康度 90.8。
- **测试**：新增 CLI 集成测试（健康库 exit 0、损坏行 exit 1 + FAIL）；
  全套 **1280 例 / 1279 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.88.0 — 生命周期补齐：无向量也能巩固（2026-11-18）

- **问题**：`consolidateNow()` 之前直接跳过没有向量的作用域；而保存路径本来就去重完全相同正文，
  等于「纯词法部署永不巩固」——生命周期在无嵌入后端时是断的。
- **算法**：`clusterRecords` 新增词法兜底 `lexicalFallback`（默认 true）——向量缺失时用
  **token Dice 系数**（阈值 0.8）保守聚类，`hasCriticalDetailConflict` 仍然拒绝合并互斥事实；
  `lexicalFallback: false` 回到旧的精确聚类。
- **配置**：`cognitive.consolidation.lexicalFallback`（默认 true）/ `lexicalThreshold`（默认 0.8）。
- **测试**：新增 Dice 相似度单测（高重叠 ≥0.8、无关 <0.2、关键细节冲突=0、空文本=0）、
  无向量巩固集成测试（2 条相似合并、无关不并、原记录保留）、关闭兜底不合并；
  全套 **1279 例 / 1278 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.87.0 — 上下文摘要内核统一 + 小库回归评测（2026-11-18）

- **一致性**：逐轮召回早就用 TextRank 选句，但 L1 会话摘要（新会话概览）仍在截前 160 字——
  同一个系统两套上下文生成逻辑。0.87.0 把 `digestLine()` 切到 `digestForRecall()`，
  两处共用同一摘要内核（短内容仍原样、长内容按中心性选句）。
- **评测**：`eval:tune` 新增「小库场景」（18 条记录 < 4×minRecords → 自适应预算生效）：
  图增强关 0% → 开 100% 桥接召回、平均补召回 1 条、平均无关命中 0.00，锁定 0.86 的预算行为。
- **测试**：新增 L1 摘要长正文用例；全套 **1276 例 / 1275 pass / 1 skip / 0 fail**；
  `npm run verify:all` PASS。

## 0.86.0 — 图增强预算自适应（小库不稀释）（2026-11-18）

- **问题**：图增强默认「最多补 8 条」在大库合理，但几十条记录的小库上，联想噪声占比过高，
  容易稀释真正匹配的记录。
- **算法**：新增 `adaptiveExpansionBudget()`：
  - 结果已经装满 topK（无缺口）→ 多跳最多补 **2 条**（主战场是稀疏/字面够不着的查询）；
  - 记录数 < `4×minRecords`（默认 <24 条）视为小库 → 最多补 **3 条**、相对门槛 **+50%**、种子 **≤4**；
  - 结果不足 topK 时仍放宽（种子 +2、上限 +4、门槛 ×0.75），但小库叠加后依旧更保守。
- **验证**：`eval:graph` 桥接召回仍 0%→100%、无关 0.00；`eval:tune` 桥接/精确/巩固/PRF 均 100%、
  无关命中率 42.9% 无回归；25 条合成库预热后检索延迟 5.17ms（关图）→ 5.93ms（开图）。
- **测试**：新增自适应预算单测；全套 **1275 例 / 1274 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.85.0 — README 全面重写（2026-11-18）

- **重写项目介绍**：README 从 1000+ 行旧版（含大量逐版本历史）重写为 298 行的结构化文档：
  定位与唯一维护源、四个层次的能力说明（写入/检索/上下文/生命周期）、八个工具、七个面板标签页、
  安装与更新、最小配置 + 配置参考表、评测与验收（verify:all + 三个本地评测）、架构与文档索引、
  数据与隐私、常见问题、版本发布与致谢许可。
- **数字对齐当前实现**：1274 例测试、图增强/PRF/摘要/参数扫描的实测结果、v0.84.0 的功能状态。
- **旧内容清理**：移除 README 里过时的长篇更新日志与已废弃功能的描述，历史统一指向 CHANGELOG。
- **测试**：全套 **1274 例 / 1273 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.84.0 — 记录卡预览两行 clamp（2026-11-18）

- **UI**：记录列表卡片内容预览从「单行 ellipsis」改为「两行 -webkit-line-clamp + word-break」，
  窄屏下能多看到一行正文，信息密度更好；仍不撑高卡片、不破坏列表节奏。
- **测试**：新增 CSS 回归断言（两行 clamp + overflow hidden，不再 nowrap）；
  全套 **1274 例 / 1273 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.83.0 — 注入前冲突消解（2026-11-18）

- **问题**：认知层会给矛盾记忆对打 `conflictWith` 标记，但检索时两条仍可能同时命中并一起注入；
  模型会拿到两个互相矛盾的结论，比只给一条更糟。
- **算法**：新增 `resolveInjectionConflicts()` —— 只处理双方都在本次命中里的冲突对；胜者规则
  **重要度 → 更新时间 → id 字典序**（完全确定性）；败者从注入里去掉、记录保留不删，
  审计记为 `reason=conflict`；不改写正文、不猜测哪条"正确"。
- **接线**：`renderRecallBlock` 在 transform 之后、渲染之前做消解；面板审计省略原因新增
  「冲突（保留更重要/更新的一条）」。
- **测试**：新增 `conflicts.test.ts`（重要度/时间/id 裁决、冲突对手不在命中里、确定性）+
  召回集成测试；全套 **1273 例 / 1272 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.82.0 — 图增强升级：实体类型边权 + 社区约束（2026-11-18）

- **边权细化**：记录间边权乘上实体类型因子（`ENTITY_EDGE_PRIORITY`）——共享 URL/path/version
  等**具体对象**的边比共享泛标签（release / 工具链等主题词）更可信；原有 idf 稀有度与实体权重保留。
- **社区检测**：新增 `detectCommunities()` —— 确定性标签传播（按 id 排序、同权重保持当前标签），
  把图划分成主题社区；`pickGraphExpansion` 支持 `community` 约束：**每个社区最多补 3 条**
  （可配 `graphExpansion.maxPerCommunity`），避免单一热门社区刷屏。
- **验证**：`eval:graph` 桥接召回仍 0%→100%；`eval:tune` 基线指标不变（桥接/精确/巩固/PRF 100%，
  无关命中率 42.9%）；新增 3 组单测（边权排序 / 社区划分与桥接合并 / 社区上限）。
- **测试**：全套 **1269 例 / 1268 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.81.0 — 召回正文抽取式摘要（TextRank）（2026-11-18）

- **问题**：逐轮召回按「开头 N 字」截断注入，记忆开头若是背景/寒暄，关键结论会被截掉。
- **算法**：新增 `summarize.ts` —— 句子切分 → 句子相似度（CJK 二元 + 拉丁词 Jaccard）→
  TextRank 幂迭代（阻尼 0.85）→ 近重复句去重（避免套话簇虚高）→ 查询相关句强加权
  （×1+6×覆盖率）→ 按分数贪心选句至字数上限，按原文顺序输出；**只抽取原文句子，不编造**。
- **接线**：`renderRecallBlock` 的长记忆正文改用 `digestForRecall()`，注入时传本轮查询；
  短内容原样、`digest: false` 可回到前缀截断。
- **评测**：新增 `npm run eval:summarize`（进 CI，纯本地）——关键结论保留率 **0% → 100%**，
  平均输出字数 80 → 67.5。
- **测试**：新增摘要单测（切句/关键句选择/确定性/回退）+ 召回集成测试；
  全套 **1266 例 / 1265 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.80.0 — 词法伪相关反馈（BM25 PRF）（2026-11-18）

- **算法**：`prfTokens()`（retrieval/expand.ts）—— Rocchio 的纯词法版本。用首轮 top 文档里
  **不在查询中**的稀有共现词做二次 BM25 检索，补全「记忆自己的措辞」：查询 `上线失败` 与
  记忆 `deploy.sh --dry-run` 之间建立联系，**不需要向量服务**、纯本地、确定性。
- **保守防护**：只选 df ≥2 且 df ≤ maxDf(默认 3) 且 df/N ≤ 0.5 的词、最多 2 个；
  只在首轮候选 ≤ `maxCandidates`(默认 2) 时触发（候选充足说明词法已能表达查询，扩展只会加噪）；
  扩展候选只拿合成低分 + RRF 权重 0.6，不压过真命中。
- **数据驱动默认值**：`eval:tune` 新增 PRF 类别（6 组「查询词只在 A、目标 B 只共享稀缺词」）
  → PRF 召回 **0% → 100%**，无关命中率 **45.7% → 42.9%**，桥接/精确/巩固指标不变，
  因此默认 `enabled: true`；`retrieval.lexicalPrf` 可关闭或调 maxTerms/maxDf/weight。
- **测试**：新增 `prfTokens` 选词单测 + PRF 集成测试（关闭 0/6、开启 6/6）；
  全套 **1261 例 / 1260 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.79.0 — 记录卡 UI 修复：长作用域不再溢出（2026-11-18）

- **问题**：记录列表卡片头直接渲染作用域展示名；项目作用域没有别名时是
  `project:/data/data/com.termux/files/home` 这类长路径，移动端窄屏下把 `修正自 / 时间`
  等元信息挤出卡片，出现截断（用户截图反馈）。
- **修复**：新增 `compactScopeLabel()` —— 保留类型前缀 + 路径尾部两段
  （`project:…/files/home`），悬停 `title` 仍给完整 `显示名 → 真实键`；
  `.rec-head` 改为 `flex-wrap:wrap`，作用域徽标 `flex:0 1 auto + min-width:0` 可收缩，
  `.time` 不换行，元信息行不再溢出。
- **测试**：新增记录卡紧凑作用域 + 换行 CSS 断言；全套
  **1258 例 / 1257 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.78.0 — 文档与验收收尾（2026-11-18）

- **验收文档**：`docs/verification.md` 补「评测回归（§1.5）」——`eval:graph` / `eval:tune` 的
  测什么/通过口径/耗时说明；同步更新过期的测试数与包体数字。
- **文档一致性**：删除已过时的 `docs/memory-graph-update.md`（设计要求新增 2D/3D 星图，
  与 0.73/0.74 的移除决策相反且无引用）；architecture §9 补实体消歧、语义层偏好、评测调参说明。
- **README**：验收示例数字与实际一致（1257 例 / 85 文件 / 2522.9 KiB）。
- **验证**：全套 **1257 例 / 1256 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.77.0 — 检索参数扫描 / 自适应调参（2026-11-18）

- **工具**：新增 `tools/eval/retrieval-tune.mjs`（`npm run eval:tune`）—— 合成「桥接 / 精确 /
  巩固 / 干扰项」语料，单因子扫描 `graphExpansion.weight`（0.4–1.2）、`seedCount`（3/6/9）、
  `minRelative`（0.02/0.08/0.15）与 `semanticLayerBoost`（0/0.04/0.1/0.2），输出 Markdown
  指标表与建议值；并列时优先当前默认值，避免把等价配置误报成更优。
- **结论**：默认配置在扫描区间内桥接召回 100%、精确 top1 100%、巩固 top1 100%、无关命中率
  48.8%（区间内不变 → 参数稳健，默认值保持不变）；`semanticLayerBoost=0` 时巩固 top1 掉到 0%，
  量化确认语义层偏好确实生效。
- **CI**：增加 `npm run eval:tune`（纯本地、约 2s、退出码恒 0）作回归参考。
- **验证**：全套 **1257 例 / 1256 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.76.0 — 实体消歧 / 规范化（2026-11-18）

- **路径抽取**：POSIX 路径允许重复分隔符（`/srv//app` → `/srv/app`）；新增反斜杠路径识别
  （`\srv\app` / `\srv\app\`，要求 ≥2 段且每段 ≥2 字符，避免把代码转义序列 `\n\t` 当路径）。
- **图节点键**：新增 `canonicalEntityKey()` —— path 统一分隔符/去尾斜杠，url 去 fragment/默认端口/
  尾斜杠，tag/os/arch 大小写不敏感，version 去前导 `v`；不同写法的同一实体共享图节点与多跳边。
- **测试**：新增路径写法消歧与图节点合并用例（含 `\n\t` 不误判），全套
  **1257 例 / 1256 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.75.0 — 语义层偏好：巩固产物优先（2026-11-18）

- **算法**：检索终态分新增语义层因子 —— 带 `consolidated` 标签的巩固产物乘
  `1 + retrieval.semanticLayerBoost`（默认 **0.04**、`0` 关闭、上限 0.2）。巩固产物是
  episodic 记录提炼出的 semantic 结论，相关度接近时应当优先，而不是被原始记录挤掉。
- **可配**：`retrieval.semanticLayerBoost` 作为 provider 配置项（默认 0.04），
  与其它检索配置同一套解析/夹紧逻辑。
- **测试**：新增 `semantic-layer.test.ts` 两条对比用例（boost=0 按原分排序 / boost=0.2 反超），
  全套 **1255 例 / 1254 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.74.0 — 星图死代码彻底清理（2026-11-18）

- **删除分片**：`source/memory-panel/lib/graph-layout.js`、`graph-2d.js`、`graph-layout-storage.js`、
  `graph-3d.js`（约 2,000 行）与 `client.js` 中全部星图状态 / effect / 事件监听 / JSX / `@@INLINE` 标记；
  `tools/assemble-client.mjs` 的 `CLIENT_FRAGMENTS` 置空，不再装配任何渲染分片。
- **连带清理**：`__test` 不再导出星图 API；删除 6 个星图专用测试与 1 个星图 CSS 护栏测试
  （知识树测试全部保留）；移除 `tools/vendor-three.mjs` 与 `preview/memory-graph.png`。
- **包体**：85 文件 / 2628.2 → **2514.1 KiB**；`client.js` 8,526 → 7,917 行。
- **验证**：全套 **1253 例 / 1252 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.73.0 — 移除 2D/3D 星图，只保留知识树（2026-11-18）

- **面板**：移除「2D 星图 / 3D 星图」视图切换与渲染分支，记忆图标签页只保留知识树；
  搜索 / 筛选 / 缩放 / 修正链 / 详情抽屉等知识树交互保持不变。
- **体积**：`client.three.js`（2.5MB three.js chunk）不再构建与分发 —— 没有 3D 入口后
  这个懒加载块永远不会被请求，留着只是占体积；单包从 86 文件 / 5073.3 KiB 降到
  85 文件 / **2628.2 KiB**（约 -48%）。
- **测试**：视图切换 / 2D 星图视角用例改为「只有知识树 / 不渲染星图画布」断言；
  全套 **1259 例 / 1258 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。
- **说明**：星图的纯布局/渲染代码仍保留在源码分片里（当前无 UI 入口、不参与构建 chunk），
  后续可安全删除；历史 CHANGELOG 与 IMPROVEMENTS 中的星图记录保留为开发史。

## 0.72.0 — 图增强面板开关（2026-11-18）

- **设置项**：`graph`（`enabled` / `weight` 0.2–1.5，默认 0.8）纳入注入设置视图，存 settings.json；
  面板「设置 → 检索 · 图增强」卡片可开关与调权重，改动即保存、下一步检索实时生效。
- **语义分层**：provider 配置 `retrieval.graphExpansion` 是底座；面板值取「与」——
  配置整体关闭时面板无法打开；配置权重作为默认值（settings 未显式写过时跟随）。
- **检索接线**：`search()` 读 `injectSettings().graph`，图通道权重 = 面板权重 ×
  `graphWeightFactor(queryProfile)`（0.68 的查询画像自适应仍然生效）。
- **测试**：新增 `/settings` graph 读写持久化、权重夹紧、关闭后不再补召回且可恢复的用例；
  全套 **1259 例 / 1258 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.71.0 — 记忆巩固升级：显式语义层 + consolidated 事件（2026-11-18）

- **语义标记**：巩固产物统一追加 `consolidated` 标签（与用户标签并存、不覆盖），
  episodic 零散记录 → semantic 稳定结论的层级在数据/面板/检索里都可识别。
- **新事件**：`memory/consolidated`（scope / id / kind / merged / sources，**不含正文**）——
  订阅者可据此更新外部索引；事件仍是旁路，emit 永不抛、不影响巩固主流程。
- **事件契约**：`MEMORY_EVENT` 增加 consolidated，事件总线新增 `consolidated()`；
  测试覆盖事件名契约、payload 形状、服务层真实触发（含"事件里不能出现正文"断言）。
- **测试**：全套 **1256 例 / 1255 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.70.0 — 注入动态预算可配置（面板开关）（2026-11-18）

- **设置项**：`impression.dynamic`（默认开）—— 面板「设置 → 印象形态 → 按相关度分配字数」
  开关；关闭后回到固定 `chars` 字，行为与 0.68 之前一致。
- **链路**：settings.json → `normalizeInjectSettings` → 注入侧 `RecallRenderOptions.dynamic`
  → `renderRecallBlock`，每步实时生效（无需重启）。
- **测试**：新增 dynamic=false 固定字数、设置默认/关闭归一化用例；
  全套 **1255 例 / 1254 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.69.0 — 注入预算动态分配（2026-11-18）

- **按相关度分配每条的上下文字数**：召回渲染时用 `hit.score / 本轮最高分` 算出相对相关度，
  每条保留字数在 `0.55×–1.30×`（下限 48 字）之间动态伸缩；总 `tokenBudget` 不变。
  高相关记忆多给正文、弱命中收紧摘要，避免平均主义把预算摊给长尾。
- **确定性**：同一输入逐字相同（纯函数）；分数缺失/非法时按满额处理，不惩罚老数据。
- **测试**：新增动态分配用例（高相关行更长 / 低相关保下限 / 总预算不超 / 确定性），
  全套 **1253 例 / 1252 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.68.0 — 图增强自适应权重 + 多跳召回评测（2026-11-18）

- **自适应权重**：新增 `graphWeightFactor(queryProfile)` —— 代码/标识符型查询对图增强降权
  （0.5–1.05 有界，字面精确优先），自然语言查询适当提权；融合进 RRF 通道权重，
  不再用固定 0.8 打天下。
- **可复现评测**：新增 `tools/eval/graph-multihop.mjs`（`npm run eval:graph`）——合成
  「实体桥接」语料（20 主题 × A/B 两条 + 噪声），对比图增强开关。
  实测：桥接召回率 **0% → 100%**，平均无关记录 **0.00 / 0.00**（合成集口径，进 CI 作回归参考）。
- **CI**：ci.yml 增加 `eval:graph` 步骤（纯本地、不联网、秒级）。
- **测试**：新增 `graphWeightFactor` 用例；全套 **1252 例 / 1251 pass / 1 skip / 0 fail**；
  `npm run verify:all` PASS。

## 0.67.0 — 图增强可解释：结果标记 + 审计页展示多跳召回（2026-11-18）

- **检索结果标记**：图增强补召回的记忆在 `MemoryHit` 上带 `graphExpanded: true`，工具输出/
  宿主事件/审计都能区分「联想补召回」与「字面/语义真命中」。
- **审计可解释**：召回审计新增 `graph.expanded`（本次候选里多跳联想条数），面板「审计 →
  检索与过滤」显示「图增强多跳：N」；`RecallResult` 同步带 `graphExpanded` 计数。
- **链路打通**：`search → hits.graphExpanded → injector 统计 → 审计条目 → 面板详情`，
  每一层都有回归用例（图增强集成、inject 详细召回、面板审计渲染）。
- **测试**：新增 3 处断言，全套 **1251 例 / 1250 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.66.0 — 图增强 v2：查询实体种子 + 自适应预算；tag 自动发版（2026-11-18）

- **查询实体种子**（`queryEntitySeeds`，HippoRAG 2 的 query-NER 步骤）：查询里的路径 / URL /
  版本 / 端口等实体直接映射到建图记录作为 PPR 种子，**不再要求先有词法/向量命中**；
  与候选种子合并去重，权重按实体权重 × idf（专有实体桥接更可信）。
- **自适应预算**：结果不足 topK 时自动放大种子数（+2）与补充上限（+4）、放宽相对门槛（×0.75），
  结果充足时保持保守参数，避免把弱关联噪声灌进上下文。
- **建图接口**：`AssociationGraph` 暴露 `entityToRecords`（实体 → 记录），供种子与解释使用。
- **CI**：新增 `.github/workflows/release.yml`，推送 `v*` tag 自动用 CHANGELOG 对应版本段落
  创建 GitHub Release（已存在则跳过），发布流程从「手动」变「自动」。
- **测试**：新增查询实体种子用例（命中/无关/确定性/空查询），全套
  **1250 例 / 1249 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.65.0 — 图增强多跳召回（GraphRAG / HippoRAG 风格 PPR）+ 项目去上游化（2026-11-18）

- **新算法：图增强检索通道**（`retrieval/graph-expansion.ts`）。以词法/向量候选为种子，在
  「共享实体（idf 加权）+ 修正谱系」图上跑 Personalized PageRank（带重启随机游走，
  alpha 0.85 / 最多 24 次幂迭代），把实体桥接的多跳记录补充为候选，再作为 RRF 的额外
  通道参与融合（权重 0.8）。只对当前可见记录建图（屏蔽 / 归档 / 过期 / 类型过滤全部继承），
  纯函数 + 确定性 + 有界；`retrieval.graphExpansion.enabled: false` 可关闭。
- **可观测**：`memory/recalled` 事件新增 `graphExpanded`（本次图增强进入结果的条数）。
- **文档**：README 检索章节与配置示例、architecture 第 9 节说明算法与边界。
- **项目定位**：本仓库为 DSH 记忆系统的唯一维护源（代码 / Release / Issue / 安装 / 更新）；
  README、架构文档、改进清单统一指向本仓库，不再依赖 npm 或第三方仓库发布。
- **测试**：新增 6 例（建图确定性 / PPR 确定性 / 筛选 / 实体桥接集成召回 / 关闭后不召回），
  全套 **1249 例 / 1248 pass / 1 skip / 0 fail**；`npm run verify:all` PASS。

## 0.64.0 — 合并上游 0.31.0–0.39.0：记忆图（2D/3D 星图）、作用域归档、主动屏蔽、规则代码钩子、跨作用域修正（2026-11-18）

- **合并上游主分支**（RestRegular/dsh-memory 0.31.0–0.39.0，16 个提交）到本仓库增强线，冲突按「保留本仓库增强 + 完整吸收上游新能力」原则解决。
- **记忆图**：面板「记忆图」页新增 2D 星图与 3D 星图（Three.js 懒加载，无 WebGL 自动退回 2D），与记忆树三视图并存；布局确定性、视角持久化、拖动/缩放/聚焦手势。
- **作用域归档 + 主动屏蔽**：会话/项目作用域可归档（工作区删除自动 dormant、重新加入自动解除）；新增 `memory_block` 工具（会话级/工作区级屏蔽，被屏蔽记录不参与检索与注入，面板可解除）。
- **规则代码钩子**：新增 `memory_hooks` 工具与 `memory_save.hookCode`；脚本在保存前校验、保存后观察、注入前解析三个时机由插件强制校验；批准即开关，支持通用钩子、试跑真实输出、删除二次确认、沙箱可读设置。
- **跨作用域修正**：`memory_save.supersedes` 支持跨作用域按完整 id 查找；带 supersedes 时必须显式带 scope 且当前会话对该作用域有写权限。
- **安装体验**：GitHub API 限流修复（issue #5）+ `token` 注入，匿名限流会提示恢复时间并尽量用缓存完成安装。
- **工具数量**：六个 → **八个**（新增 `memory_block`、`memory_hooks`）。
- **保留本仓库既有增强**：FSRS 强度/生命周期、语义去重与冲突裁决、智能关系分析（关系发现/冲突/聚类/演化/推理）、ANN 索引、跨平台自动适配与零配置自举、保底召回、全功能验收等全部保留。

**测试**：1243 例 / 1242 pass / 1 skip / 0 fail；`npm run verify:all` 全功能验收 PASS（单元/集成 + 单包构建 + 面板 API 冒烟 16/16 + 向量后端实测）。

## 0.63.0 — 恢复自动检测/自动安装，并修复 Termux 装错运行时（2026-11-14）

- **恢复默认**：`retrieval.vector.autoBootstrap` 默认值从 `'off'` 改回 **`'auto'`**。
  0.62.4 为了让下载可控把默认改成 off，但它的语义把「自动采纳系统 llama-server /
  自动探测本机端点」也一起关了 —— 面板会显示「未配置」并引导用户手动安装。
  默认行为恢复为：**自动检测环境 + 自动安装**（Termux 上自动 `pkg install llama-cpp`
  再只下模型；已有系统运行时则零下载直接采用）。
- **修复（另一台 Android 实机暴露）**：Termux 上没有系统 llama-server 时，面板的
  「下载并安装」会下载**托管运行时**；那是 ubuntu glibc ELF，PT_INTERP 指向
  `/lib/ld-linux-aarch64.so.1`，而 Termux 没装 glibc 时直接 exec 只会 `ENOENT`
  → 下完 500MB、冒烟失败、再被自动移除，用户白折腾一轮。
  现在：Termux + 无系统运行时 + 无 glibc loader + 有 pkg 时，安装入口**改走自举流程**
  （`pkg install llama-cpp` 拿 bionic 原生运行时 → 只下模型），不再下载跑不起来的运行时。
  新增纯函数 `shouldUseTermuxSystemRuntime()` 与回归用例。
- **文档**：README / architecture / verification 的「默认手动安装」表述改回「默认自动」，
  并写明 0.62.4–0.62.9 的行为变更与恢复原因。

**测试**：1120 例 / 1119 pass / 1 skip / 0 fail。

## 0.62.9 — 修复无语义门禁误伤非中文语种（2026-11-14）

- **回归（0.62.8 引入）**：0.62.8 用「查询是否有内容词」来短路语义通道，但 `tokenize`
  只覆盖 ASCII 与中日汉字 —— **韩语/泰语/阿拉伯语/俄语等分词结果是空数组**，被判成
  「无实义查询」→ 语义通道被关掉 → 这些语种**整类查询永久搜不到**。实测韩语
  `이 기기의 남은 저장 공간은 얼마나 되나요` 在 0.62.8 上返回空（0.62.7 可正常召回）。
- **修复**：新增 `isGenericOnlyQuery()`。只有「分词非空、且每个 token 都是功能词」的
  查询才短路语义通道；分词为空的语种、单字实义词（如「盘」）一律放行给向量通道。
  中文纯功能词查询（怎么办/为什么/这个怎么弄）行为不变。
- **新增回归用例 3 例**：纯功能词判定（含空分词/单字实义）、韩语查询仍走语义通道、
  中文纯功能词仍被短路。

**测试**：1119 例 / 1118 pass / 1 skip / 0 fail。

## 0.62.8 — 无语义查询不再走向量通道（2026-11-14）

- **问题（实测）**：0.62.7 修掉了词法假阳性，但「怎么办」仍返回 3 条无关记忆 ——
  病因在**向量通道**：BGE-M3 对「短泛化中文查询 × 长中文记忆」的**基线余弦**就有
  0.50–0.53。用 content-only 文本实测：`怎么办` 对三条无关记忆余弦 0.512 / 0.529 /
  0.502，而 `minScore = 0.5` —— 这类查询直接把门槛捅穿。
- **修复**：语义通道增加内容词门禁。整条查询**没有任何 ≥2 字非功能词**时（如「怎么办」
  「为什么」「这个怎么弄」），`allowVector = false`，不请求嵌入、不参与向量召回；
  词法通道本来已按 0.62.7 的要求拒绝这类查询，于是整体正确返回空。
  有内容词的查询（哪怕是「磁盘」两个字）不受影响。
- **新增回归用例 2 例**：假嵌入服务返回相似度 1.0 时「怎么办」仍必须返回空；
  「磁盘」必须正常命中。

**测试**：1116 例 / 1115 pass / 1 skip / 0 fail。

## 0.62.7 — 词法准入只认内容词（2026-11-14）

- **问题（实测）**：`hasStrongHit` 把任何 ≥2 字词面重叠都当「强命中」，于是**功能词**
  （怎么/什么/多少/为什么/怎么办…）单独就能把无关记忆捞出来：
  - `怎么办` → 返回 3 条无关记忆；
  - `怎么减肥` → 命中「沟通偏好」，因为那条正文里有「**怎么**输出」。
  词法分实测 0.357 > 短查询门槛 0.05，纯靠阈值压不住（0.25 的 REAL_HIT_FLOOR 也拦不住）。
- **修复**：新增 `isGenericCjkToken()` / `hasContentHit()`。词法通道（含词法保底）
  要求**命中至少一个 ≥2 字的非功能词**（内容词）才准入；只有功能词重叠直接拒绝。
  语义相关仍由向量通道负责，不影响真正的语义检索。
- **新增回归用例 4 例**：功能词判定 / 内容词命中判定 / 通用词查询不再命中 / 实义词查询不误伤。

**测试**：1114 例 / 1113 pass / 1 skip / 0 fail。

## 0.62.6 — 保底召回地板收紧到 0.48（2026-11-14）

- **问题**：0.62.3 的保底召回地板取 `max(0.42, minScore − 0.05) = 0.45`。用 15 条无关
  查询实测对 9 条活跃记忆的最大余弦：**2 条落在 0.45–0.50**（`怎么减肥` 0.459、
  `Python 怎么读取 CSV` 0.454）会被保底召回捞出来，而真命中在 0.483 / 0.4995 ——
  0.45 会引入约 13% 的无关误召回。
- **修复**：`recallFallback.relax` 默认 0.05 → **0.02**（地板 0.45 → **0.48**）。
  0.48 正好卡在两组之间：拒掉 0.459/0.454，保留 0.483/0.4995。
- **为什么不用相对准入**：同批数据算了 margin（max−median）与 z-score，误召回的
  margin 0.062 反而高于真命中的 0.060，z-score 也重叠（1.72 vs 1.80）——相对指标在
  小语料上分不开，硬上只会更糟。根因（绝对余弦对中文短查询不灵敏）需要跨编码器/LLM
  重排才能真解，不在本版范围。
- **新增回归用例 2 例**：0.483 必须召回、0.459 必须拒绝（精度边界）。

**测试**：1110 例 / 1109 pass / 1 skip / 0 fail。

## 0.62.5 — 回收空的历史会话作用域（2026-11-14）

- **问题**：系统给每个会话自动创建 `session:<id>` 作用域元数据，但**从不回收** ——
  开 N 次会话就攒 N 个空作用域，`memory_scopes` 目录越来越长，用户也分不清哪些
  是真正在用的。实测本机已攒 2 个 0 记录的作用域。
- **修复**：新增 `pruneEmptySessionScopes()`，接进每小时维护任务（`runHousekeeping`）。
  安全边界三道：① 只删 `origin === 'session'` 且**没有任何记录**的；② 只删
  `updatedAt` 超过保留期的（默认 **1 天**，活跃会话天然受保护）；③ 已归档会话
  （frozen）跳过。空会话作用域没有数据，下次写入会自动重建，清理零风险。
- **配置**：`limits.sessionScopeMaxAgeDays`（默认 `1`，`0` = 禁用）。
- **新增回归用例 5 例**：过期才删 / 有记录不删 / 非会话不删 / 冻结跳过 / 禁用开关。

**测试**：1108 例 / 1107 pass / 1 skip / 0 fail。

## 0.62.4 — 向量后端改为默认手动安装（2026-11-14）

- **行为变更**：`retrieval.vector.autoBootstrap` 默认值从 `'auto'` 改为 **`'off'`**。
  插件不再在启动时自动探测本机端点、自动 `pkg install` 运行时或自动下载模型 ——
  向量后端一律由面板「下载并安装」按钮（`POST /embed/install`）显式发起。
- **理由**：下载/安装是一次性、可感知的成本（运行时 + 400MB+ 模型，手机端还要先装包）；
  由「启用了向量」隐式触发，等于用户没点过同意就产生几百 MB 下载和后台服务。默认值
  应该是最不意外的那个，自动搭建交给显式配置。
- **兼容性**：已安装好的后端不受影响（`detectInstalled` 仍会采用，零下载）；想恢复旧行为
  把 `retrieval.vector.autoBootstrap` 设回 `'auto'`（桌面端仍不会擅自下载，需 `'always'`）。
- 新增回归用例：默认解析必须为 `'off'` 且自举决策为 `none`。
- 文档同步：README / docs/architecture.md / docs/verification.md 的「零配置自举」表述改为
  「默认手动安装，自举需显式开启」。

**测试**：1103 例 / 1102 pass / 1 skip / 0 fail。

## 0.62.3 — 总命中为空时的保底召回（2026-11-14）

- **问题（实测，中文库 + bge-m3）**：改写问法会同时擦掉两路**准入门槛**，整条漏召回。
  `'手机还剩多少存储空间'` 与目标记忆余弦 **0.4995**（`vector.minScore` 默认 0.5，
  差 0.0005 被砍）、词法覆盖率 **0.1066**（长查询自适应 floor **0.153**）；
  `'磁盘剩余空间'` 余弦 **0.4830**、词法 **0.0000**。用户看到「没有找到相关记忆」，
  模型只能重新踩坑 —— 正是记忆系统要避免的事。
- **根因（两处方向叠加）**：① `lexicalScore` 是 IDF 加权覆盖率，长查询把分母撑大、
  覆盖率被稀释，而 `adaptiveThreshold` 对长查询反而**收紧**（base + 0.1）；
  ② 向量侧 `minScore=0.5` 是绝对余弦门槛，而 BGE CLS 无关文本对的实测地板是 ~0.42，
  落在 0.45–0.5 这条窄带里的真命中被误杀。
- **修复**：新增 `retrieval.vector.recallFallback`（默认开）。**只在两路都零命中时**
  放宽一次：`floor = max(noiseFloor, minScore − relax)`（默认 0.42 / 0.05，仍拒绝
  纯噪声）；纯词法库退化为收「有 ≥2 字真实词面重叠（`hasStrongHit`）」的最佳记录。
  保底命中在结果整形阶段显式豁免 `shaping.floor`，否则会被地板分二次砍掉。
- **边界**：有命中的正常路径分毫不动；`recallFallback.enabled:false` 可完整回退到
  0.62.2 行为；余弦 0.40 的无关文本仍然不召回（有回归用例锁定）。
- **新增回归用例 5 例**：用假 OpenAI 兼容嵌入服务精确复现「0.4995 擦线」场景，覆盖
  向量保底 / 关闭开关 / 噪声地板 / 纯词法保底 / 无重叠不硬凑。

**测试**：1102 例 / 1101 pass / 1 skip / 0 fail。

## 0.62.2 — 修复端口回退误改外部端点（2026-11-13）

- **回归**：0.60 加的「端口冲突自动回退」没有判断「插件是否真的要托管子进程」。
  当用户用自己的本地服务（如本机 Ollama / 自建 llama-server）并把 `spawn.enabled`
  保持关闭时，插件仍会把**用户的 endpoint 端口**改掉（8078 被占 → 改成 8079），
  语义检索随即失效。
- 修复：`applyPortFallback()` 只在 `spawn.enabled === true` 时生效；外部端点、
  openai/ollama、用户显式端口一律不动。
- 新增回归用例：占住一个随机端口 + 外部 endpoint + spawn 关闭 → endpoint 必须原样保留。

**测试**：1097 例 / 1096 pass / 1 skip / 0 fail；`npm run verify:all` → PASS。

## 0.62.1 — 修复冻结参数导致的 memory_forget 短 id 失效（2026-11-13）

- 上一版（0.62.0）在 `memory_forget` 里把解析出的完整 id **回写进了参数对象**；
  宿主运行时会把工具参数冻结（防篡改），于是真机上短 id 删除直接抛
  `Cannot assign to read only property 'id'`。
- 改为解析结果放局部变量 `targetId`，不再写回 `args`；回归用例改为**冻结参数**
  （`Object.freeze`）执行，锁死这类「单测能过、真机才炸」的问题。

**测试**：1096 例 / 1095 pass / 1 skip / 0 fail；`npm run verify:all` → PASS。

## 0.62.0 — 收尾完善：CI 对齐 + forget 短 id + glibc 环境清理（2026-11-13）

**CI 对齐**
- `.github/workflows/ci.yml` 改为跑 `npm run verify:all`（测试 → 构建 → 面板 API 冒烟
  → 向量后端实测；CI 无后端时第 4 层自动 SKIP），不再硬编码 0.56.1 的旧构建命令；
  检索评测门禁保留。

**一致性修复**
- `memory_forget` 支持 8 位短 id（与 `memory_get` 一致）：检索结果里直接复制短 id 就能删；
  短 id 命中多条时报「歧义」而非误删，不存在时报 `RECORD_NOT_FOUND`。新增 3 条回归用例。
- Termux glibc 包装启动时同时清掉 `LD_LIBRARY_PATH`：避免 bionic 库路径被 glibc ld.so
  继承导致启动即崩（托管运行时场景）。

**文档**
- README「界面」一节标注：截图为 v0.56 界面，v0.57 起已移除知识图谱视图，新截图待补。

**测试**：1096 例 / 1095 pass / 1 skip / 0 fail；`npm run verify:all` → PASS。

## 0.61.1 — 文档版本对齐（2026-11-13）

- README：修正测试数字（1093 例）；顶部「本仓库」说明补 0.57–0.61 变更；功能表新增
  跨平台适配 / 零配置自举 / 端点发现 / 端口回退 / Linux GPU / 全功能验收 / 图谱已移除 七行。
- docs/architecture：版本对齐 0.61.1，新增「自举流程（0.58–0.60）」章节（端点发现 → 决策 →
  启动/回退），平台适配层描述补 `detectRuntimeEnvironment` 等，平台矩阵补 5 行能力。
- docs/comparison：快照时间更新到 2026-11-13，竞争力描述补「跨平台零配置自举」。
- IMPROVEMENTS：新增「0.57–0.61 变更总览」章节。
- GitHub 仓库简介/topics 同步更新。

**测试**：1093 例 / 1092 pass / 1 skip / 0 fail；`npm run verify:all` → PASS。

## 0.61.0 — 可重复的全功能验收（2026-11-13）

**`npm run verify:all`（新增）**
- 四层验收：全量测试 → 单包构建 → 面板 API 冒烟（16 个关键接口，临时记忆库）
  → 向量后端实测（探活 + 真算一次向量；无后端则 SKIP）。任何一层失败退出码非 0。
- 验收脚本自带闸门：不触发自举、不装包、不下载、不碰真实记忆库；
  临时库用 `mkdtemp`，跑完即删。

**文档**
- 新增 [docs/verification.md](docs/verification.md)：三层验收（自动 / 真机 16 项清单 /
  排障手册）、日志位置速查、CI 接法。
- README 增加「验收与自检」章节与导航入口。

**测试**：1093 例 / 1092 pass / 1 skip / 0 fail；`npm run verify:all` → PASS。

## 0.60.0 — 本机端点自动发现 + 端口回退 + Linux GPU 探测（2026-11-13）

**本机现成端点优先（零下载）**
- 自举前先扫 127.0.0.1：Ollama(11434) / LM Studio(1234) / llama.cpp(8080) /
  通用 OpenAI 兼容(8000)。列出模型 → 挑 embedding 模型 → 真算一次向量验证维度，
  「同模型 + 同维度」才采用；维度不符宁可不采用（防止向量空间混用）。
- 采用后 provider/endpoint 自动切过去，不下载运行时与模型；自检新增「本机现成端点」项。

**端口自动回退**
- 默认端口（8078）被占时自动扫描后续空闲端口并同步改写 endpoint；
  用户显式指定 `spawn.port` 时保持不动。`pickFreePort()` 可单测。

**Linux GPU 探测**
- nvidia-smi 之外补 `lspci -nn`：AMD/Intel 机器也能识别显卡并推荐 Vulkan 运行时；
  显存读不到时如实标「未知」，不会被当成充足。

**测试**：1093 例 / 1092 pass / 1 skip / 0 fail。

## 0.59.0 — 跨平台自动适配（2026-11-13）

**平台适配层（新增）**
- `detectRuntimeEnvironment()`：一次探清「平台 / 架构 / Termux / Linux 发行版
  （/etc/os-release）/ 包管理器（pkg/apt/apk/dnf/pacman/zypper/brew/winget/choco）/
  系统 llama-server」，是自动适配的唯一依据，不再是散落的 `=== 'linux'` 判断。
- `findSystemLlamaServer()` 扩展发现位置：`$PREFIX/bin`、`/opt/homebrew/bin`、`/usr/local/bin`、
  `/opt/local/bin`、`/snap/bin`、`~/.local/bin`、`~/llama.cpp/build/bin`、Windows scoop/winget 等，
  不再只依赖 GUI 进程里经常不完整的 PATH。
- 运行环境摘要（`describePlatform`）跨平台显示发行版/运行时来源；非 Termux 也如实展示。

**自举策略泛化**
- `retrieval.vector.autoBootstrap`：`auto`（默认）/ `always` / `off`。
  - 任意平台已有系统 `llama-server` → 只下载模型；
  - Termux + `pkg` → 自动装包；
  - `always` + 平台有托管资产 → 下载托管运行时 + 模型；
  - 桌面端默认不被悄悄下载几百 MB，只记录「该用什么命令装」的提示。
- 自举决策 `planVectorBootstrap()` 新增 `managed-install` 动作与对应回归用例。

**诊断**
- 面板「环境自检」新增「系统 llama-server」检查项与发行版/包管理器信息；
  glibc 检查只在「Termux + 托管运行时」时出现。
- `embed/status` 增加 `environment`（os/arch/distro/包管理器/系统 llama-server）。

## 0.58.0 — Termux 零配置自举（2026-11-13）

**自举：环境匹配就自己把向量后端搭起来**
- 新增 `retrieval.vector.autoBootstrap`（默认 `'auto'`）：在 Termux/Android 上
  检测到还没有向量后端时，自动
  1. 没有系统 `llama-server` → `pkg install -y llama-cpp`（bionic 原生，约 22MB）；
  2. 没有模型 → 只下载模型（默认 bge-m3 Q4_K_M，约 438MB，hf-mirror 优先）；
  3. 托管启动系统 `llama-server`，此后检索自动走语义通道。
- 边界：仅在 provider 为 `local`、且用户没有显式写 `endpoint` / `spawn` / 已安装
  时生效；非 Termux 平台一律不动；失败只记日志、退回词法，绝不挡住宿主启动。
- 决策是纯函数 `planVectorBootstrap()`，有专门回归用例。

**测试**：1077 例 / 1076 pass / 1 skip / 0 fail。

## 0.57.0 — 移除知识图谱 + Termux 原生运行时（本仓库维护，2026-11-13）

**移除：知识图谱（0.42~0.56 的实体共现图）**
- 后端删除 `cognitive/graph.ts`（建图 / 序列化 / 统计 / 关系查询）；实体抽取迁到
  `analysis/entities.ts`，「关系分析」继续复用，抽取行为与旧版逐字节一致。
- 服务：`entityGraph()` 与面板 `GET /graph` 路由移除；`analysis/graph.json` 不再写读，
  `GET /analysis/graph`（关系分析画布）改为每次即时构建，不会读到过期的图。
- 面板：记忆树标签页的「知识图谱 / 文件视图」、`.kg-*` 样式、类型图例、实体详情与
  拖动平移一并删除；**记忆树与关系分析页不受影响**（-692 行）。
- 文档：删除 `docs/graph.md`，README / architecture / comparison 同步清理。

**Termux / Android 原生运行时（新增）**
- 系统 llama-server 探测：`DSH_MEMORY_LLAMA_SERVER` → `LLAMA_SERVER` →
  `$PREFIX/bin/llama-server` → PATH。命中即走「只下模型」路径，不下载运行时、
  也不需要 glibc 兼容层（`pkg install llama-cpp` 提供 bionic 原生构建）。
- 新配置 `retrieval.vector.runtime`：`auto`（默认）/ `managed` / `system`。
- 修复 Android 平台判定：`process.platform === 'android'` 之前被所有 `=== 'linux'`
  闸门当成「非 Linux」——资产匹配报「暂不支持该平台」、glibc 包装被跳过（下载回来
  的 ubuntu 二进制必然 ENOENT）、孤儿清理与 `/proc` pid 校验静默失效。现统一走
  `isLinuxLike()` / `assetPlatform()`。

**修复（审计发现）**
- 冷启动超时后语义召回永久失效：`vectorWarming` 只看 `!ready && !unavailable`，
  而 60s 超时只记日志 → 给冷启动窗口加 180s 截止时间，超时后恢复尝试。
- 模型推荐按物理内存而非可用内存：Android 上 LMK 实际可用常 2–4GB，现优先用
  `availableRamMb`（cgroup / MemAvailable 取小值）。
- 系统运行时冒烟失败不再误删别人的 `llama-server`。

**加固（审计报告的 P2）**
- zip 解压加 `maxOutputLength` 与单条/总量上限：损坏或恶意归档不再能在低内存
  Android 上把进程撑爆（超限变成明确的解压错误）。
- `.vec` 边车重复追加有上界：同一 id 反复重嵌入累计超过阈值即整份重写，
  不再只增不减。
- 跨进程写锁：先看 pid 是否存活再看 age（活着的慢持有者不再被误判陈旧抢锁）；
  等锁上限 5s → 15s（大于 10s 陈旧阈值）。
- 安装后冒烟改异步 `spawn` + 定时强杀：不再阻塞宿主事件循环（Termux 两轮探测
  最多卡近 8s）。
- 安装器测试平台门改「注入值」：Termux(android) 上安装路径用例从 22 skip + 4 fail
  变成真实执行（解压 / 续传 / sha256 / 冒烟 / 磁盘预检全部覆盖）。

**测试**：1074 例 / 1073 pass / 1 skip / 0 fail。

## 0.56.1 — 文档版本对齐（本仓库维护，2026-11-11）

- README「现状与边界」/安装说明更新到 0.56.0，并补一段明确判断：它现在是**闭环的本地记忆系统**，
  同时如实列出不是通用 AGI 记忆平台的边界。
- docs/architecture、docs/analysis、docs/graph 标题版本同步 0.56.0；对比文档快照日期更新。
- 清理构建缓存 `.build/`（可重建，不入库）。

**测试**：1081 例 / 1080 pass / 1 skip / 0 fail。

## 0.56.0 — 图谱矢量缩放 + 记忆库垃圾清理（本仓库维护，2026-11-11）

**图谱放大不再模糊**
- 图谱 SVG 改为按 zoom 放大 width/height、viewBox 保持基准坐标：浏览器**矢量重新光栅化**，
  放大后文字与线条清晰（不再整层 CSS `transform: scale` 导致位图放大）。
- 语义缩放：zoom < 0.55 时收起大部分标签、zoom ≥ 1.4 时显示全部标签；滚动/双指/键盘缩放一致。
- 新增测试锁定「zoom=2 时 SVG 物理尺寸 ×2、viewBox 不变」。

**垃圾清理（先备份）**
- 记忆库：备份后清理 **12 条** agent 任务交付日志 / 自检记录（task-1/2/3/5/7/9/10/11、旧收尾快照、2 条自检墓碑）；
  清理后 31 条、健康 **100**、失效/墓碑 0；分析产物清空后全量重建（关系 500 / 冲突 200 / 1 簇 / 图谱 200 节点·417 边）。
- 仓库：删除 `.build/`（2.3M）、`tools/eval/out/`（17M）等可重建缓存。
- 工作区：删除临时脚本/预览图/历史 release notes。

**测试**：1081 例 / 1080 pass / 1 skip / 0 fail。

## 0.55.0 — 死代码清理 + UI 设计审计修复（本仓库维护，2026-11-11）

**审计发现并清理**
- 删除从未接入检索链路的死模块 `rerank-local.ts`（含对应测试与构建产物）；
  README/对比文档中“本地重排可用”的表述同步改为“未接入”。
- 删除两份过时审计文档（0.11/0.12 基线），避免与当前系统混淆。
- 全仓导出扫描：24 个导出无跨文件引用，多数为公开 API/测试辅助，保留；只删除真正死文件。

**UI 设计修复**
- 顶部标签页在窄屏可横向滚动（6 个标签不再挤出容器）。
- 关系分析概览卡片改为自适应网格（手机不再 3 列挤压）。
- 图谱搜索提示改为「搜索实体或记忆正文」（搜索确实覆盖正文）。
- 文件视图新增「全部展开 / 全部收起」，方便批量浏览。
- 文件行保持「类型 · 名称 + 记忆摘要」，避免只有缩写。

**测试**：1080 例 / 1079 pass / 1 skip / 0 fail。

## 0.54.0 — 文件视图标注清晰 + 仓库介绍全面更新（本仓库维护，2026-11-11）

- **文件视图每个文件都写清楚是什么**：
  - 标题 = `类型 · 名称`（如「端口 · 8080」「标识符 · API」），右侧显示记忆条数；
  - 第二行显示**关联记忆摘要**（首条记忆前 72 字），不再只有几个字母；
  - hover 显示完整值 + 摘要；展开仍是完整关联记忆列表。
- **搜索**继续匹配实体名称/值/类型 + 记忆正文，命中自动展开分组与实体。
- **画布提示**改为「点击节点看详情 · 名字不清楚时切文件」。
- **仓库介绍清理**：README 版本/描述/现状边界/测试数（1094）统一到 0.54.0；
  补上智能关系分析与知识图谱文件视图；docs/graph、docs/analysis、docs/architecture、
  docs/comparison 同步；删除/修正过时的 0.41/0.50/0.53 版本描述。

**测试**：1094 例 / 1093 pass / 1 skip / 0 fail。

## 0.53.0 — 知识图谱「文件视图」+ 搜索（本仓库维护，2026-11-11）

- **文件视图（默认）**：知识图谱不再只给一张图，而是像文件管理器一样：
  - 按实体类型分组为「文件夹」（端口 / 工具 / 路径 / 标识符 …），可展开/收起；
  - 每个实体一行「文件」：图标、名称、值、记忆数；点击展开该实体的关联记忆；
  - 行内显示记忆类型、内容（两行截断）、更新时间。
- **搜索**：顶部搜索框同时匹配实体（名称/值/类型）与记忆正文；命中时自动展开所在
  文件夹与实体，显示匹配记忆；无命中给出空状态提示。
- **「文件 / 图谱」切换**：保留原有 SVG 图谱视图，默认文件视图（本地记住选择）。
- 图谱文件（`analysis/graph.json`）继续自动维护，文件视图与画布读取同一份数据。

**测试**：1094 例 / 1093 pass / 1 skip / 0 fail。

## 0.52.0 — 图谱回归插件原生风格 + 以文件形式落盘（本仓库维护，2026-11-11）

- **撤掉 GitNexus 风格**：不再使用暗色宇宙背景、紫色光晕、等宽字体、力导向/类型环切换；
  改为与插件其它页面一致的浅色卡片风格（DSH 主题 token）。
- **保留真正好用的交互**：类型筛选、Top 30/60/120/全部、仅强关系、搜索、选中信息条、
  右侧详情（相关实体 + 关联记忆）、滚轮/双指/双击 + 键盘 `+ − 0 F` 缩放（无缩放条）。
- **图谱以文件形式存在**：分析完成后写入 `<storeDir>/analysis/graph.json`；
  关系确认/拒绝/手动创建后自动同步该文件；面板网络视图显示快照路径。
  文件原子写（tmp+rename），失败不影响主流程；`analysisGraph()` 文件优先、缺失时即时构建。

**测试**：1094 例 / 1093 pass / 1 skip / 0 fail。

## 0.51.0 — 知识图谱视觉升级（参考 GitNexus 设计语言，本仓库维护，2026-11-11）

参考 GitNexus（Sigma.js + 暗色宇宙风）的图谱设计，在**零依赖 SVG** 前提下重做视觉：

- **暗色宇宙画布**：`#0a0a10` 渐变 + 紫色（#7c3aed）光晕；节点类型配色、发光/描边、
  等宽字体标签、右下悬浮提示，整体与 GitNexus 的 graph explorer 风格一致。
- **视图模式**：顶部居中「力导向 / 类型环」切换；类型环按实体类型分弧段、双环排布，
  适合看知识分区；力导向适合看连接结构。
- **选中信息条**：顶部居中显示实体名 / 类型 / 记忆数 + 清除；选中时只高亮邻居、其余淡出。
- **玻璃详情面板**：右侧实体详情改为深色半透明（相关实体、关联记忆），悬停/选中不遮挡图。
- **细节**：mono 标签、选中紫色描边、hover 连线高亮、reduced-motion 尊重系统设置。
- 未引入 WebGL/Sigma.js/新依赖：全部仍是纯 SVG + 自研布局，移动端可用。

**测试**：1094 例 / 1093 pass / 1 skip / 0 fail。

## 0.50.3 — 移除全部缩放条，只保留手势与键盘（本仓库维护，2026-11-11）

- **记忆树也移除底部缩放条**（此前只移除了图谱的）。两处都不再遮挡内容。
- 缩放交互统一为：
  - 滚轮 / 双指捏合连续缩放（锚定指针/双指中点）；
  - 双击画布 = 适应画布；
  - 键盘 `+` / `−` 缩放、`0` 复位、`F` 适应（点击画布聚焦后生效）；
  - 焦点可见描边，便于键盘操作。
- 清理已无用的缩放条 DOM/CSS/滑块辅助函数；缩放比例仍本地记忆。

**测试**：1094 例 / 1093 pass / 1 skip / 0 fail。

## 0.50.2 — 知识图谱降噪 + 去掉遮挡的缩放条（本仓库维护，2026-11-11）

- **图谱不再"一坨"**：节点半径从 9–21px 降到 5–13px，光晕缩小；布局斥力加大、归一化留白收紧；
  标签字号 9px + 防重叠（60 节点约 56 个标签可见）；默认显示 **60** 个实体（可切 30/60/120/全部）。
- **移除图谱底部缩放条**（用户用手势/键盘即可，且它遮挡图谱）：
  - 滚轮 / 双指捏合 / 双击适应继续可用；
  - 新增键盘 `+` / `−` 缩放、`0` 复位、`F` 适应；点击图谱后可聚焦操作。
- 记忆树模式的缩放条保留（树仍需精确定位）。
- 关系分析页保持 0.50.0/0.50.1 的能力，无改动。

**测试**：1094 例 / 1093 pass / 1 skip / 0 fail。

## 0.50.1 — 分析快照落盘修复（本仓库维护，2026-11-11）

- 修复 `index.ts` 漏导入 `renameSync` 导致 `analysis/snapshot.json` 写失败：
  聚类/演化/推理路径读不到（真实库显示知识簇 0）。补回归测试断言快照文件存在。
- 真实库复跑验证：43 条记忆 → 关系 500（潜在）、冲突待确认 200、知识簇 1、演化轨道 5+、图谱 200 节点/209 边；
  快照包含 clusters/evolution/paths/stats。

**测试**：1094 例 / 1093 pass / 1 skip / 0 fail。

## 0.50.0 — 智能关系分析系统（本仓库维护，2026-11-11）

新增独立「关系分析」页与完整分析引擎，全部真实数据、零依赖、不调 LLM、推断与事实分离。

**引擎（`source/memory-local/src/analysis/`，36 例单测）**
- 六引擎：关系发现（实体共现 + 语义相似，confidence=0.45·cosine+0.25·Jaccard+0.15·时间+0.15·来源）、
  冲突检测（update/contradiction/context）、知识聚类（并查集 + 主题名）、演化时间线、2-hop 推理、
  结果校验；输出上限与确定性排序。
- 关系模型：status（suggested/confirmed/rejected/ignored/pending_review）、strength、confidence、
  evidence、sourceMemoryIds、inferred、analysis_version；推断关系单独存，不写事实记忆。
- 持久化：`<storeDir>/analysis/{relations,conflicts,events,tasks}.jsonl + state.json`，原子写；
  增量指纹 `sha256(content)|updatedAt`，未受影响建议保留；用户决策（确认/拒绝/忽略）不被重算覆盖。
- 任务：队列/运行/暂停/完成/失败状态、历史；provider 14 个 `analysis*` 方法。

**面板**
- 新增「关系分析」页：A 概览（已分析记忆/关系/潜在关系/待确认冲突/知识簇/分析时间）、
  B 控制台（增量/全量/暂停/历史/范围/实体类型/时间筛选 + 真实进度轮询）、
  C 关系发现中心（依据/强度/置信度/确认/拒绝/忽略/详情/批量审核）、
  D 冲突中心（new/pending_review/confirmed/resolved/ignored，新旧对比与处理）、
  E 可视化（关系网络 / 知识聚类 / 演化时间轴 / 多跳推理路径，可确认建立关系）。
- 服务端 14 条 `/analysis/*` API（15 例路由测试）；端到端集成测试覆盖 全量→概览→关系→确认→图谱。

**文档**：新增 [docs/analysis.md](docs/analysis.md)（架构/算法/数据模型/增量/限制）。

**测试**：1094 例 / 1093 pass / 1 skip / 0 fail。

## 0.44.1 — 图谱/面板交互修复（专项评审落地，本仓库维护，2026-11-11）

按 UI 专项评审的 P0/P1 逐条修复：

- **P0 重渲染动画抖动**：图谱展开动画原来依赖 `graph` 对象身份，任意 hover/选中/缩放都会让
  节点"吸回中心再飞散"；改为稳定签名触发，只在图谱内容真正变化时重播。
- **P1 首开图谱闪跳**：`kgSize` 初始改为 null，量到容器尺寸前显示骨架；无 DOM 的测试环境回退
  900×560；测量补 raf 二次校正，避免按错误尺寸先布局 127ms 再重算。
- **P1 拖动与点击冲突**：加了移动阈值（>4px 抑制 click）、`cursor:grab/grabbing`；触屏不再 JS 拖拽
  （交给原生滚动），避免与 pinch 双写。
- **P1 双指缩放**：锚点改为两指中点（原来跟第一指漂移）；双指始终阻止页面级 pinch；补 `touchcancel` 清理。
- **P1 滚轮**：画布上滚轮始终阻止页面滚动，到 5%/1000% 边界不再让浏览器接管。
- **P2 缩放记忆**：切图谱自动复位 100% 不再写回 localStorage（树的缩放比例不再被覆盖）。
- **P2 控件补回**：Top 30/60/120/全部、「仅强关系」、显示数量回到图例；文档去掉 3D 残留文案。
- **测试**：补 kgFilter（tag 去重/Top-N/仅强关系）、kgLayout（确定性/边界）、图例控件、无自动旋转断言。
  共 **1039 例 / 1038 pass / 1 skip / 0 fail**。

## 0.44.0 — 知识图谱回退 2D + 全向拖动 + 屏幕自适应（本仓库维护，2026-11-11）

按使用反馈调整：

- **知识图谱改回 2D**：保留类型分簇力导向、曲线边、标签防重叠、类型筛选/搜索/详情；
  移除 3D 球体与「自动旋转」（不需要自动旋转）。
- **上下左右拖动平移**：图谱放大后可按住拖动，任意方向移动（原来只能靠滚动条左右）。
- **屏幕自适应**：图谱布局按当前容器尺寸计算（ResizeObserver + 窗口 resize 兜底），
  不再固定 1100×820 导致手机上底部被裁；切到图谱自动复位到 100%。
- **记忆树底部适配**：容器高度改为 `clamp(300px, 48vh, 520px)`，手机上一屏内能看到底部边框，
  内容多时在容器内滚动（不再被页面裁掉）。
- 悬停提示改为「拖动平移 · 悬停看关系 · 点击看详情」。

**测试**：1037 例 / 1036 pass / 1 skip / 0 fail。

## 0.43.0 — 3D 知识球：可上下左右拖动旋转（本仓库维护，2026-11-11）

**知识图谱从平面图升级为「知识球」**
- **球面布局**：11 类实体用 Fibonacci 球面锚点分簇，同类型节点聚在球面帽区；
  节点大小仍按出现次数，前半球大、后半球小（透视 + 深度透明）。
- **任意方向旋转**：鼠标拖动 / 手机单指拖动，**上下左右都能转**（yaw + pitch）；
  自动缓慢旋转可开关（默认开，拖动时暂停）；「重置视角」一键回正。
- **绘制**：painter's algorithm 按深度排序、前后半球边淡化、球体轮廓 + 经纬示意环；
  标签只标前半球且防重叠（Top 节点优先）。
- **交互**：选中实体聚焦邻居、悬停高亮相连边、悬停信息条；节点投影限制在球内不"跑出"。
- **默认显示 120 个实体**（可切 30/60/120/全部），「仅强关系」、类型筛选、搜索、tag 同名去重保留。
- 流畅度：自动旋转 rAF 限频 ~20fps、拖动即时响应、`touch-action:none` 防页面误滚。

**测试**：1037 例 / 1036 pass / 1 skip / 0 fail。

## 0.42.2 — 知识图谱视觉重做（本仓库维护，2026-11-11）

**问题**：初版图谱在真实库上是一屏"小圆点 + 乱线"，节点小、无标签、图缩在左上角，
看不出知识结构。

**重做**
- **布局**：类型锚点力导向（11 类实体按角度分簇）+ 布局包围盒归一化铺满画布；
  加强类型引力、削弱跨簇弹簧、380 次迭代，簇与簇分得开。
- **节点**：半径 9–34（按出现次数对数缩放）、类型配色 + 柔光外圈、选中虚线环；
  **标签防重叠**（按次数优先放置，放不下就隐藏，悬停/选中仍显示）。
- **边**：改为**二次曲线**（稳定弯曲方向，减少直线糊团），粗细/透明度按共现次数；
  选中实体时只高亮邻居、其余淡出；悬停实体高亮相连边。
- **筛选**：默认只显示 Top 60 实体（可切 30/60/120/全部）、「仅强关系（共现≥2）」、
  类型图例、搜索、`tag` 与同名实体自动去重（`tag:Termux` 不再和 `os:Termux` 重复）。
- **信息**：左上角悬停信息条（类型/次数），点击实体打开详情与关联记忆。

**测试**：1037 例 / 1036 pass / 1 skip / 0 fail。

## 0.42.1 — 交互流畅度打磨（本仓库维护，2026-11-11）

**动画 / 过渡**
- 知识图谱节点：首帧聚在中心 → 30ms 后散开（展开动画）；换图/筛选时重播；节点位置变化走
  `transform .45s` 缓动，筛选/刷新不再"跳"。
- 悬停实体：节点微放大 + 相连边高亮（`lit`），便于看关系；键盘 Enter/Space 可选实体。
- 实体详情面板：从右侧滑入 + 淡入；加载中显示旋转 spinner 骨架。
- 面板主体 / 记忆树标签页淡入；tab、按钮、类型 chip 统一 0.15s 过渡 + 按下微缩。
- 记忆树画布缩放加 0.1s 缓动（滚轮连续缩放更跟手）。
- 尊重系统「减少动效」偏好（`prefers-reduced-motion` 下关闭全部动画/过渡）。

**易用性**
- 图谱类型筛选新增「全部类型」一键清空。
- 图谱加载保留旧图（不闪白），只显示 loading 态。

**测试**：1037 例 / 1036 pass / 1 skip / 0 fail。

## 0.42.0 — 记忆树任意缩放 + 知识图谱（本仓库维护，2026-11-11）

**记忆树任意缩放**
- 范围从 20%–300% 放宽到 **5%–1000%**；按钮改为乘性步进（×1.25/÷1.25），全程手感一致。
- **滚轮直接缩放**（锚定指针位置；到边界后放行页面滚动）；**手机双指捏合**缩放；**双击画布**适应画布。
- 新增**对数刻度滑块**（5%–1000%），拖动即缩放；比例继续本地记忆。

**知识图谱（零依赖规则式）**
- `cognitive/graph.ts`：11 类实体抽取（path/url/port/ip/version/date/arch/os/tool/tag/identifier），
  同义归一（aarch64→arm64、v 前缀版本、IPv4 前导零、日期三写法…），单条 ≤24 实体；
  实体共现建图（节点=实体、边=共现次数），确定性截断（count↓/weight↓），不做全库两两比较。
- Provider：`entityGraph()`；面板：`GET /graph`。
- 面板「记忆树 / 知识图谱」双视图：力导向布局（确定性、按签名缓存）、类型图例即筛选、
  节点大小=出现次数、边粗细=共现次数、点击实体看相关实体与关联记忆；复用同一套缩放。
- 文档：[docs/graph.md](docs/graph.md)。

**测试**：1037 例 / 1036 pass / 1 skip / 0 fail（新增 24 例：图谱 22 + 面板图谱 2）。

## 0.41.5 — 巩固不吃冲突事实 + 连写竞态重查（本仓库维护，2026-11-10）

**体检发现的两个隐患**
1. **巩固没有检查关键细节冲突**：`clusterRecords` 只按余弦聚簇；一旦冲突检测因时序/配置漏判，
   10.4GB vs 20GB 这类互斥事实会被巩固合并（比不巩固更糟）。
   → 巩固前对每一对做 `hasCriticalDetailConflict` 检查，冲突对直接返回相似度 0，绝不聚簇。
2. **连写竞态漏判**：同一轮里连续保存两条记录时，嵌入几乎同时完成，先完成的那条看不到
   对方的向量，导致冲突/合并漏判。→ 首轮无命中时延迟 300ms 重查一次（只重试一次，unref）。

**验证**：背靠背保存 8080/9090 已能打冲突标记、巩固不会合并；全量测试 1013 例 /
1012 pass / 1 skip / 0 fail。

## 0.41.4 — 冲突裁决收敛：同义/子集细节不再误判（本仓库维护，2026-11-10）

**体检发现**：`aarch64` vs `arm64`、或「设备是 arm64 Android」vs「设备架构是 arm64」这类
**同义/详细程度不同**的记录，会被当成"关键标识符冲突"，再被自动裁决把旧记录置为失效——
这是误判，会丢失本来正确的记忆。

**修复**
1. 标识符同义归一化：`aarch64/arm64`、`amd64/x86_64/x64`、`armv7/armhf`、`nodejs/node` 视为同一标识。
2. 关键细节判定改为**子集不算冲突**：只有双方细节集合互不为子集（8080 vs 9090、npm vs pnpm、
   /etc/a.conf vs /etc/b.conf）才判冲突；"一边多说了个细节"不再判矛盾。
3. 自动裁决只在**数值/路径差异**时触发；标识符差异一律「保留双方 + 打冲突标记」。
4. 删除旧的 `planValidityOnConflict` 兜底失效逻辑——它会在决议"保留双方"后仍把旧记录失效，
   等于绕过自动裁决（这也是之前冲突中心显示 0、但记录已被失效的原因）。

**验证**：新增回归测试（同义/子集不冲突、npm/pnpm 保留双方、端口/路径才自动裁决）；
E2E 功能验证 19/19 通过；全量测试 1012 例 / 1011 pass / 1 skip / 0 fail。

## 0.41.3 — 文档嵌入并发闸门（本仓库维护，2026-11-10）

**压测发现**：连续写入 20 条记忆后立刻查询，查询向量会排在文档嵌入后面，
首个查询可超过 1000ms 预算（llama-server 只有 4 个 slot，批量写会占满）。
**修复**：文档嵌入（save-time + 回填）加并发闸门，最多同时占 2 个 slot，给交互查询留余量。
**实测**：写入期间查询 5 次 = 703–734ms（无超时）；稳定检索 p95 148ms、热查询 p50 2ms；
冷启动（模型就绪）3.26s、首个嵌入 161ms；文档嵌入吞吐 4.57 条/s（batch≥4）。

**测试**：1010 例 / 1009 pass / 1 skip / 0 fail。

## 0.41.2 — 记忆树还原为画布模式（本仓库维护，2026-11-10）

- 按用户要求撤销 0.41.0 的「列表视图」：记忆树恢复原来的**画布模式**（缩放/滚轮/修正连线），
  移除视图切换按钮与相关状态；健康卡片「去重巩固」入口保留。
- 0.41.1 的两个修复（维护覆盖全部作用域、重复率排除历史版本）保留。
- 测试同步调整：1010 例 / 1009 pass / 1 skip / 0 fail。

## 0.41.1 — 维护/健康度覆盖全部作用域 + 重复率排除历史版本（本仓库维护，2026-11-10）

**修复 1：懒加载导致维护/体检漏算**
- `healthReport` / `runHousekeeping` / `listConflicts` / `consolidateNow` / `wipeAllRecords`
  之前只扫「本进程已加载」的 scope；没被本会话碰过的旧作用域会被漏掉（休眠/墓碑清理/巩固/体检全漏）。
  现在统一先 `discoverScopes()`，覆盖磁盘上全部作用域（有回归测试）。

**修复 2：重复率把历史版本算成冗余**
- 旧版 vs 新版（supersedes 链）天然高相似，原来被计入重复率，导致健康分误扣。
- `computeHealth` 新增 `excludeFromDuplicates`；provider 把「被取代的历史 id」排除。
- 真实库实测：健康分 **72.9 → 92.9**，重复率 **22% → 0%**（4 对全是历史版本）。

**测试**：1011 例 / 1010 pass / 1 skip / 0 fail。

## 0.41.0 — 记忆树列表视图 + 健康卡片去重入口（本仓库维护，2026-11-10）

**记忆树（解决手机屏幕下画布太空、节点挤在右侧的问题）**
- 新增**列表视图**：作用域 → 类型 → 记录 三级可折叠列表，行内显示内容（两行截断）、类型、时间、
  状态徽章（修正/删除/失效/休眠/冲突/隔离）与强度条；点击行打开右侧详情。
- **默认视图按屏幕宽度选择**（≥900px 画布，手机列表），可在工具栏「列表 / 画布」切换并持久化。
- 画布模式保留原有缩放/滚轮/修正连线。

**健康度**
- 重复率 >5% 时健康卡片出现「去重巩固」按钮，一键调用 consolidate 并刷新体检结果。

**测试**：1010 例 / 1009 pass / 1 skip / 0 fail。

## 0.40.2 — 并发查询不再互相抢 slot（本仓库维护，2026-11-10）

**实测根因**：llama-server 只有 4 个并发槽位；插件一步里可能同时发多个查询嵌入（自动召回 + 摘要等），
8 路短请求最慢 1.55s，而默认交互预算只有 300ms → 启动/并发时必超时（终端那串 300/1200/1500ms）。

**修复**
- **查询嵌入串行化**：插件内维护一条查询嵌入链，前一个完成再发下一个（热路径单条 ~130ms）；
  实测 5 路并发查询 459ms 内全部完成（之前 1.5s+ 且超时）。
- 默认交互预算 `timeoutMs`：300 → **1000ms**；自适应重试上限 4s → **8s**。
- 文档/写入嵌入仍按原批量/回写预算（长记录 4000 字约 10s 属于单条写路径，不进交互预算）。

**测试**：1009 例 / 1008 pass / 1 skip / 0 fail。

## 0.40.1 — 冷启动期不再刷屏超时（本仓库维护，2026-11-10）

**现象**：手动 `dsh web` 启动时，日志连续出现 `[embedding-provider:local] 嵌入请求超时（预算 300ms/1200ms/1500ms）`。
**根因**：本地 llama-server 还在加载 bge-m3（手机 CPU 上数秒），插件的召回/注入已经开始发查询嵌入，
300ms 预算必然超时；自适应重试把预算抬到 1.5s，仍可能落在加载窗口内。
**修复**：给本地托管服务加**冷启动闸门** —— `waitUntilReady` 成功前，`memory_search` 本轮跳过语义召回、
只走词法，并只打印一条「嵌入模型加载中」提示；就绪后自动恢复。外部 endpoint（openai/ollama/自建）
不受影响（没有模型加载阶段）。

**测试**：1009 例 / 1008 pass / 1 skip / 0 fail。

## 0.40.0 — P0–P4 全面完善：检索核心 / 健康度 / 冲突中心 / 评测 / 隔离（本仓库维护，2026-11-10）

**P0 检索**：正式 BM25（字段加权）+ RRF 多路融合 + 查询变体（`expandQueries`）；
RRF 默认只做 ≤10% 排序加成、不注入新候选（可用 `retrieval.bm25/fusion` 开关 A/B）。
**P1 健康度**：`computeHealth`（互斥分类 + 抽样重复率 + 0–100 分）→ provider `/health` → 面板健康卡片。
**P2 冲突中心**：`resolveConflict`（矛盾 0.6 + 优势 0.4：证据/来源/时间）→ 自动失效/合并/保留；
面板集中处理冲突（单条/全部自动解决）。
**P3 评测**：`tools/eval/run.mjs`（94 条合成集/48 查询/16 组矩阵，recall/MRR/nDCG/purity）+ 基准与竞品对比文档。
**P4 安全/运维**：可疑写入扫描与自动隔离（面板可解除）；本地备份/恢复（固定目录、防穿越）；记忆树隔离徽章。
**修复**：BM25-only 候选固定 0.5 相关度会挤掉真命中（改为默认不注入；开启时 0.2~0.35 衰减）。

**行为变更**：检索默认启用 BM25+RRF 加成（不改变召回集合与阈值语义）；隔离记录默认不进检索/注入。
**测试**：1009 例 / 1008 pass / 1 skip / 0 fail（新增 100 例）。

## 0.35.0 — 记忆树可视化升级（本仓库维护，2026-11-10）

**记忆树 v2（信息设计重做）**
- 节点状态直接可视化：**已删除（虚线）/ 已失效（橙框）/ 休眠（淡出）/ 冲突（红框）**，
  并新增对应徽章；删除/失效/休眠/冲突不再"看起来和正常记忆一样"。
- **记忆强度条**（1~3 格，按 stability 分档）+ 绿点（有取用效用）；hover 显示
  稳定天数 / 效用 / 取用次数。
- 工具栏新增 **「只看问题」** 过滤（只保留删除/失效/休眠/冲突），并带数量徽标。
- 新增**状态图例**：颜色与含义一眼可读。
- 树统计仍显示全量，过滤只影响画布布局。

**测试**：909 例 / 908 pass / 1 skip / 0 fail（新增：记忆树状态可视化与过滤）。

## 0.34.2 — 修复取用反馈污染：只有 memory_get 才算"用过"（本仓库维护，2026-11-10）

重启后实测发现：一条刚保存、从没被 `memory_get` 取过的记忆，`useCount` 已经是 1、
`utility` 已经 0.1875 —— 原因是注入层做"正文已注入"去重标记时也会调用
provider 的 `getByIds()`，而 0.33.0 把取用反馈写在了 `getByIds()` 里，导致
**每次注入去重都被记成一次"模型取用"**，utility/stability 被系统性高估。

修复：
- `LocalMemoryService.getByIds(ids, opts?)` 新增 `trackUse` 选项，**默认 false**；
  只有显式 `memory_get` 工具路径传 `{ trackUse: true }` 才更新 stability/utility/useCount。
- 注入层（内容去重标记）、删除校验、内部读取等一律不再产生取用信号。
- 回归测试：内部读取不涨分、显式取用恰好 +1。

**测试**：908 例 / 907 pass / 1 skip / 0 fail。

## 0.34.1 — 记忆树自由缩放 · 淘汰不误删墓碑（本仓库维护，2026-11-10）

- **记忆树画布自由缩放**：范围 20%~300%（原 45%~160%）；新增「100%」复位按钮；
  **Ctrl/⌘ + 滚轮连续缩放**（锚定鼠标位置，普通滚轮仍是滚动）；比例持久化到
  `localStorage`（`dsh-memory:tree-zoom`），下次打开保持。
- **修正 0.34.0 的缩放目标**：0.34.0 误把缩放做成了"整个面板"，本版撤销，
  改为只作用于记忆树画布。
- **容量淘汰不提前删墓碑**：`enforceLimit` 跳过 tombstone 记录，保证"删除后 30 天
  可恢复"的承诺不被容量压力破坏。
- **清空数据时丢弃 ANN 索引**：`wipeAllRecords` 同时清理 ANN 索引缓存，避免残留。

**测试**：907 例 / 906 pass / 1 skip / 0 fail（新增：墓碑不被淘汰 1、记忆树缩放 1）。

## 0.34.0 — 全链路不变量 · 单一可见性判定 · 面板缩放（本仓库维护，2026-11-10）

**架构收敛（根治"修一处断一处"）**
- 新增**单一可见性判定** `recordInvisibility / isRecordVisible`（cognitive/lifecycle.ts）：
  tombstoned / dormant / expired / invalid 四种原因集中判定；检索、列表、注入（listSync）、
  巩固、取用反馈、面板全部改走这一处，禁止各消费点再各写一套。
- 新增**全链路不变量测试** `test/pipeline-invariants.test.ts`：
  ① 四类不可见状态各归其位；② list / listSync / search 默认返回同一批记录；
  ③ 工具/面板/导入三种写路径落同一规范 scope；④ 删除→恢复→再删除往返一致；
  ⑤ 配置矩阵（强度排序/时间权重/整形/巩固 开与关）不崩且可见性一致。

**面板 UI**
- 面板整体缩放：A− / 百分比（点击重置 100%）/ A+，范围 70%~160%，
  记忆在浏览器 localStorage（`dsh-memory:panel-zoom`），记忆树画布仍有独立缩放。

**测试**：906 例 / 905 pass / 1 skip / 0 fail（新增：不变量 5 + 面板缩放 1）。

## 0.33.2 — 选择压力对齐：休眠与容量淘汰计入取用信号（本仓库维护，2026-11-10）

- 休眠判定 `lastSeenAt` 纳入 `lastUsedAt`：天天被 `memory_get` 取用、但没被检索命中的记忆
  不再被误判休眠（有回归测试）。
- 容量淘汰 `enforceLimit` 的适应度加入效用：`新鲜度 × (0.1+重要度) × (1+0.3·utility)`，
  与排序里的效用权重一致，避免"常被使用但很久没改写"的记忆被淘汰。

**测试**：900 例 / 899 pass / 1 skip / 0 fail。

## 0.33.1 — 全链路修复：注入过滤 / 面板软删恢复 / 安装验证（本仓库维护，2026-11-10）

**链路断点修复**
- `listSync`（规则 / 流程索引 / 摘要共用）此前不过滤休眠、软删、失效记录 —— 被删除的规则
  仍会注入系统提示；现在与 `search` 同口径过滤（有回归测试）。
- `getByIds` 的取用反馈会给软删/失效记录加分 —— 现在只对"活着的记录"更新 utility/stability。
- `save` 显式强度字段（导入/快照恢复）被初始值覆盖 —— 现在显式值优先。
- 面板 `/delete` 是物理删除（删了不可恢复），与工具 `memory_forget` 的软删语义不一致 ——
  现在统一为软删，并新增 `POST /restore` 恢复接口。

**面板 UI**
- 记录卡片显示状态徽章：已删除（可恢复）/ 已失效 / 休眠 / 冲突 / 第 N 版
- 显示记忆强度：稳定天数 · 效用 · 取用次数
- 已删除记录可直接「恢复这条记忆」；删除确认文案说明 30 天可恢复
- 维护区新增「立即巩固」按钮（手动触发 `consolidateNow`）

**架构一致性**
- `packages/` 构建产物与 `source/` 同步重新生成（0.33.1）
- 真机安装验证：构建产物原地升级本机 profile 插件并验证 provider 导入、软删/恢复、规则注入链路；
  备份保留在 `~/dsh-plugin-backup-*`（可回滚）

**测试**：899 例 / 898 pass / 1 skip / 0 fail（新增：listSync 过滤 1、面板软删/恢复 2）。

## 0.33.0 — 记忆强度算法 · 时间有效性 · 周期巩固（本仓库维护，2026-11-10）

**算法层**
- FSRS 式保持度：`R=(1+t/(9S))⁻¹`，`stability/difficulty/utility/useCount` 进记录（老记录零迁移）
- 取用反馈闭环：只有 `memory_get` 取用才更新 utility/stability（召回不计分）
- 可解释强度排序：相关度 × 保持度 × 效用 × 重要度 + breakdown；`strengthRanking:false` 可回退
- 动态混合权重（查询画像）+ Rocchio 查询扩展（默认关）
- 矛盾置信度：`sim × (0.65·数值/标识符差异 + 0.35·关键细节冲突)`
- 事实有效期：旧事实被推翻 → `validUntil=now` 失效但保留历史
- 周期巩固：余弦聚类 → 抽取式合并（supersedes 基底 + 其余时间失效 + consolidatedFrom/generation）

**接线 / 配置**
- search：有效期过滤、时间权重、动态融合、强度排序、可选扩展；历史浏览不整形
- save 初始化强度字段；memory_get 反馈；applyCognition 冲突失效；housekeeping 周期巩固
- ANN 热路径接线（后台建图、自动回退、增量更新；默认关）
- 新配置：`retrieval.strengthRanking/temporalWeighting/expansion`、`vector.ann`、`cognitive.consolidation`

**测试**：896 例 / 895 pass / 1 skip / 0 fail（新增 122 例）。

## 0.32.0 — 语义认知层 · 检索整形 · 嵌入性能（本仓库维护，2026-11-10）

> 本版把「档案式记忆」升级为**会整理、会遗忘、可回滚**的记忆系统，并把本地嵌入压到实际可用。

**认知层（写侧）**
- 语义近重复合并：余弦 ≥0.92 且关键细节一致 → `supersedes` 血缘 + `generation+1`（旧记录保留）
- 冲突检测：0.75~0.92 或数字/路径/标识符不一致 → `conflictWith` 标记，绝不自动改内容
- 谱系：`generation` / `supersedes` / `lineage(id)` 前后代遍历
- 生命周期：`dormant` 休眠、`tombstone` 软删（30 天可 `restore`）、`purgeTombstones`、`snapshot/restore`
- 维护任务统一：过期清理 + 容量淘汰 + 休眠标记 + 墓碑清理（归档会话作用域冻结）

**检索整形（读侧）**
- 地板分（作用于匹配强度，不误杀旧记忆）、同义结果合并（0.85）、MMR 多样性（λ=0.7）
- 查询长度自适应阈值 + 跨 scope 分数校准
- 离线评测：`recall@k / MRR / nDCG@k` + CSV

**嵌入性能**
- 批量嵌入 + 单条回退（识别 llama-server 超长输入的 HTTP 500 + body 特征）
- 文档向量持久缓存 + 查询 LRU：文档热命中 0.34ms、查询热 P50 0.03ms
- 启动预热 + 周期探活保活
- 纯 JS HNSW ANN 模块（可选 hnswlib-node，缺失自动退化；20k 查询 14.6×/召回 94%）
- 本地 chat 模型重排（可选，失败静默回退）

**行为变更（注意）**
- `memory_forget` 默认改为**软删**：记录进入墓碑，30 天内可用 `restoreRecord(id)` 恢复；到期由维护任务物理删除。
- 检索结果默认做地板分/去重/MMR；面板历史浏览不整形（看全部命中）。
- 既有 JSONL 数据零迁移（新字段全部可选）。

**测试**：771 例 / 770 pass / 1 skip / 0 fail（新增 137 例）。

## 0.31.0 — 平台适配 · 插件化 · 可靠性（本仓库维护，2026-11-08）

> 上游 `@hanpu5838/recallnest` 的 npm 最新版仍是 0.30.1；本版本是本仓库在其之上的完整改进，
> 详情见 [IMPROVEMENTS.md](IMPROVEMENTS.md) 与 [docs/architecture.md](docs/architecture.md)。

**平台适配**：symbolic-link 安全的 tar 解压（llama.cpp 的 SONAME 链）、Termux glibc 自动包装
（不再依赖仓库外猴补丁）、默认 `-b/-ub 2048`、查询嵌入预算自适应、`storeDir` 绝对路径、
CPU/内存/磁盘/权限探测统一到 `platform.ts`。

**插件化**：可插拔嵌入后端（`local` / `openai` / `ollama` / `off`，面板可运行时切换并持久化）；
记忆事件总线（`memory/record-saved` / `recalled` / `record-forgotten`，经宿主 `ctx.emit` 转发）；
面板「环境自检」；面板 provider 下拉。

**可靠性**：安装后 `llama-server --version` 冒烟；下载断点续传 + 大小/sha256 校验；
孤儿进程清理（SIGTERM→SIGKILL，cmdline 校验防误杀）；自愈重拉；端口预检；
`flush` 写盘异常不冒泡；只读目录锁死循环修复；`.vec` 维度校验与压缩；访问统计落盘。

**工程**：CI（ubuntu + Node 24，`node --test`）；发现索引（`scopes.index.json`，避免每 60s
全量读所有作用域文件）；既有压缩包按 sha256 复验；面板显示自愈重拉次数；测试 630+ 例。

## 2026-11-08（第三批）— 可靠性收尾：下载续传/完整性、安装冒烟、孤儿清理、provider 切换、CI

- **下载断点续传**：同源 `.part` 续传（`Range` + `If-Range`，206 追加 / 200 覆盖 / 416 重下，换源不续）；`Content-Encoding` 不影响校验基准。
- **完整性校验**：声明总长 vs 落地字节；可选 `modelSha256` / `runtimeSha256`（字符串或按资产名），不匹配即 error 并删残片。
- **安装后冒烟**：模型就位后 `llama-server --version`（Termux 自动 glibc 包装，4s 超时），失败 → error + stderr 尾部并摘掉 exe。
- **孤儿清理**：启动时清理「pid 存活 + cmdline 是 llama-server + /health 不通」的残留进程（SIGTERM → 3s 后 SIGKILL），cmdline 不符/非 Linux 不误杀。
- **面板切换 provider**：`POST /provider` + 服务卡片下拉，运行时切 local/openai/ollama/off，持久化 `<storeDir>/vector.json`（显式配置优先）。
- **CI**：`.github/workflows/ci.yml`，ubuntu + Node 24 直接跑源码测试。
- 测试：新增 22 例；全套 **629 例 / 628 pass / 1 skipped**。

## 2026-11-08（第二批）— 插件化改造：平台适配层 / 可插拔嵌入后端 / 事件总线

- **A. 平台适配层 `platform.ts`**：Termux 检测、`$PREFIX`、glibc loader、CPU 核数兜底（`os.cpus()` 为空时用 `availableParallelism`，再兜底 4）、可用内存（MemAvailable 与 cgroup 取小）、ELF `PT_INTERP` 解析、磁盘余量、目录可写性，统一出口。`embed-server` / `hardware` / 面板共用；面板「向量服务」新增**环境自检**（平台 / glibc / 后端 / 磁盘 / 权限，逐条 ✓·✗·—）。
- **B. 嵌入后端可插拔 `embedding-providers.ts`**：`local`（默认，本机 llama-server）/ `openai`（兼容 `/v1/embeddings`，自动 Bearer）/ `ollama`（`/api/embeddings`）/ `off`（纯词法，永不联网）。只有 `local` 创建子进程管理器；provider 未配置时按 endpoint 推断（回环 = local，远程 = openai）。
- **C. 记忆事件总线 `events.ts`**：对外发 `memory/record-saved` / `memory/recalled` / `memory/record-forgotten`，`apply.ts` 经宿主 `ctx.emit` 转发（不可用时降级进程内广播）；payload 只含元数据、emit 永不抛。
- 修复：`hardware.ts` 的核数探测在 Android 上可能为 0（→ NaN 推荐），改用平台适配层兜底。
- 测试：新增 `platform.test.ts`(4) / `embedding-providers.test.ts`(15) / `events.test.ts`(10) / `provider-config.test.ts`(3)；全套 **607 例 / 606 pass / 1 skipped**。

## 2026-11-08 — 平台适配与健壮性改进（本仓库维护，上游尚未收录）

> 这一批是本仓库对项目的**实质性完善**，不是临时补丁：安装器、服务生命周期、存储层、检索超时都有对应源码改动与回归测试。
> 上游 npm 包 `@hanpu5838/recallnest@0.30.1` 不含这些改动；清单与上游同步方法见 [IMPROVEMENTS.md](IMPROVEMENTS.md)。

**安装器（embed-install）**
- tar.gz 符号链接/硬链接：两遍写盘 + 多轮重试（链接可能互相依赖），软链建不出来（FAT/exFAT、共享存储）自动退化为复制真实文件；越界链接目标直接拒绝。llama.cpp 的 Linux 包靠两级 SONAME 软链，缺了就 `cannot open shared object file`。
- 解压后校验：跟随 `stat` 检查运行时目录里的 `*.so*` / `*.dylib` 链接是否都能解析，失败即 `phase:'error'` 并写明缺哪个库、原因。
- 磁盘预检：下载 400MB+ 之前检查可用空间（模型×1.25 + 运行时预留 + 200MB），不足直接报错并给出需释放的容量。

**后端生命周期（embed-server）**
- Termux/Android glibc 自动包装：Linux 上读 ELF `PT_INTERP`，若解释器（如 `/lib/ld-linux-aarch64.so.1`）不存在而 `$PREFIX/glibc/lib/` 下有对应 loader，则自动用 `loader --library-path ... <exe>` 启动。仓库内自给，不再依赖仓库外的猴补丁。
- 端口预检：spawn 前探测 host:port，被占则明确报「端口被占用」而不是 60 秒超时。
- 自愈：异常退出按 1s/5s/30s 退避重拉最多 3 次；`stop()` 后绝不重拉；耗尽后暴露 `unavailable` + 原因。
- 身份校验：Linux 上 adopt/kill 前读 `/proc/<pid>/cmdline`，PID 被复用则既不接管也不误杀。
- 默认参数：`-b 2048 -ub 2048`（默认 512 会拒绝 >512 token 的记录并静默熔断）；spawn 失败（`ENOENT/EACCES`）不再被 60 秒超时掩盖，`waitUntilReady` 立刻失败并打印真实原因。

**存储（store）**
- `flush()` 写盘异常不再冒泡：ENOSPC/EACCES 只 warn，增量保留下次重试（原来从 unref 定时器抛出成 uncaught，宿主会 `exit(1)` 带走整个 DSH）。
- 只读目录下的锁死循环：`openSync(lock,'wx')` 的 EACCES/EPERM 只有锁文件确实存在才按竞争处理，否则直接抛错（原实现 100% CPU 空转）。
- `.vec` 载入按身份头维度逐条校验，丢弃被截断的错维向量；边车写入时清理已删除记录的条目（不再只增不减）。
- 访问统计落盘：`accessCount` / `lastAccessedAt` 进入增量（它们是 recency / accessBoost 的排序输入）。

**检索与配置**
- 查询嵌入预算自适应：首查超时用更大预算重试一次，成功后把预算固定在「实测×3」（上限 4s），慢设备（ARM 手机）不再每次交互检索都降级成词法。
- `writeTimeoutMs` 10s→20s、`backfillTimeoutMs` 30s→60s、`backfillBatchSize` 32→8（CPU 上长内容/大批量更不容易整批超时）。
- `storeDir` 默认改为绝对路径 `~/.dsh-memory`：相对路径会跟着 cwd 走，换个目录启动就是一套空库，cwd 只读时 provider 还会静默消失。

**文档**：修正 7 处「五个模型工具」为「六个」；镜像横幅如实说明相对上游的改进。

测试：**575 例 / 574 pass / 1 skipped**（跳过的是需要真实 Windows 发行包的 fixture）。

---

## 附录：上游分支同期更新明细（0.31.0–0.39.0，已并入 0.64.0）

## 0.39.0 — 记忆图：新增 3D 星图，与 2D 星图并存

- **新增 3D 星图（Three.js）**：面板「记忆图」页签下现有三种视图——**记忆图**（原记忆树）/ **2D 星图** / **3D 星图**。2D 星图**保留原样**，3D 是纯增量；`buildMemoryGraph()` 的确定性布局逻辑一字未改，3D 坐标由它派生（`buildMemoryGraph3D()` 是纯函数，无随机量，同样输入必得同样输出）。
- **统一业务数据层**：`graph-layout.js` 持有布局算法与 `GRAPH_VIEW` 集中配置（缩放上下限 `0.08`–`5`、相机参数、手势灵敏度都在这里，不再散落在 `client.js`）；`graph-2d.js` / `graph-3d.js` 只负责各自渲染，互不知道对方存在。切换视图**不重新取数**、不丢搜索/筛选/选中、不重新随机布局、也不会让两个渲染器同时活着（非活动方 `pause()`）。
- **真实 3D 场景**：作用域轨道用 `TorusGeometry`（真厚度、有透视、会遮挡，旋转改 `quaternion` 不改 position，中心是作用域局部原点）；中心球 `SphereGeometry`；记忆星按种类着色，单作用域星数 ≥ 24 自动走 `InstancedMesh`；连线用 `BufferGeometry` 原地更新顶点，不每帧重建；标签是 HTML 覆盖层，随相机投影实时定位。光照 `AmbientLight` + 方向光 + `MeshStandardMaterial`，保持深空观感。
- **手势**（按规格书 §八）：左键拖空白=平移、`Space`+左键拖=整体旋转视角、拖作用域中心球=移动该星系、拖轨道环=只转该星系、拖记忆星=移动该节点、`Ctrl`+滚轮=缩放、双击星=聚焦、单击星=选中并开详情抽屉。轨道环另加了不可见的**拾取代理**（视觉上保持细，射线有足够粗的目标），否则细环几乎点不中。
- **2D 星图改进**：支持指针拖动平移、`Ctrl`+滚轮**以鼠标为锚点**缩放（锚点不漂）、`Fit` 同时算缩放与 `panX/panY`，且用户手动调过视角后重渲染不再自动 Fit 覆盖。
- **布局持久化**：`localStorage` 键 `dsh-memory:graph-layout`，结构 `{version, scopes, records, views}`，以稳定 ID 为键；坏数据静默回退不炸面板；「恢复默认」只清用户覆盖层再按确定性默认重算。三种视图的视角状态互相隔离。
- **降级**：无 WebGL 时明确报告不可用并自动退回 2D 星图，不留白屏。Three.js 走 `require.async('./client.three.js')` **懒加载**，只有第一次进 3D 才拉这 2.5 MB，绝不进入记忆树/2D 路径。
- **构建**：新增 `tools/vendor-three.mjs`（ESM → classic script chunk，保留 MIT 许可头）与 `tools/assemble-client.mjs`（把 `lib/*.js` 按标记装配回单文件 `client.js`）。`client.three.js` 是独立 chunk，满足宿主"每个包只有一个同步入口"的约束。Three.js 为 vendor 依赖（r187，MIT），未新增 npm 依赖、未引入 React Three Fiber 或额外状态库。
- 回归守卫：`client-render.test.ts` 从 67 例增到 69 例（2D 锚点缩放与上下限、Fit 不覆盖手动视角、3D 布局确定性、持久化坏数据容错、无 WebGL 降级）。全套 62 个测试文件 **664 例 0 失败**。

## 0.38.0 — 规则代码卡片重做：批准即开关、折叠、筛选、真实试跑输出

- **批准成为唯一开关，移除启用/停用**：provider 新增 `revokeHookApproval()`（清 `approvedHash`，代码保留、变回待批准），面板 API 加 `action:'revoke-approval'`，`memory_hooks` 加同名 action（`enable`/`disable` 降级为旧别名）。`HookStore.forRun` 不再看 `enabled`；老数据里 `enabled:false` 一次性迁成"未批准"（清指纹），不会突然开始运行。未批准不运行、批准后运行。
- **试跑结果按运行时机分开展示**：保存前校验显示"允许保存 / 拒绝保存"、保存后观察显示"观察 / 附注"、注入前解析显示"改写后正文 / 整条丢弃"；并新增 `HookOutcome.raw` 回显脚本**真实返回值**（连同 `log()` 输出），不再只给规范化结论。
- **面板规则代码卡片**：批准 / 撤销批准按钮替代启用停用；卡片**默认折叠**（点标题或箭头展开）；顶部按**时机 / 生效作用域 / 是否批准**筛选；试跑输出可点「×」手动关闭。试验新输出再次点试跑会重新打开。
- 回归守卫：`hooks.test.ts` 加撤销批准与 raw 两例，`hooks-tool.test.ts` 加 revoke 用例，`tools.test.ts` 加分时机渲染用例，`bundled-skills.test.ts` 静态守卫面板卡片四项交互。全套 62 个测试文件 0 失败，`client.js` 通过 node --check。

## 0.37.0 — 钩子可读设置数据 + memory_list 完整时间戳 + 去掉冗余 key

- **钩子沙箱可读设置（ctx.settings）**：`HookRunInput` 新增可选 `settings`（只读快照：`digestChars` / `impressionChars` / `recallChars`），经 `runHookCode` 序列化进沙箱 `ctx.settings`；`parseForInject` 从实时 `injectSettings()` 取值（摘要 160 字、印象字数面板可改、召回 300 字）传入，`memory_hooks run` 试跑也带默认快照。before-inject 规则代码从此能按"当前摘要字数限制"截断，不写死数字。
- **新增规则代码**：挂了一条 `before-inject` 钩子「注入摘要只取概括句」——注入摘要时只保留记忆里第一个全角冒号「：」前的内容，没有冒号就用全文，超长按 `ctx.settings` 里的摘要字数上限截断。已试跑验证。
- **memory_list fields=full_time**：`fields` 参数新增 `full_time`，传了就给每条记录 `fullTime:{createdAt,updatedAt,expiresAt?}`（ISO 8601 精确到秒，无毫秒），渲染文案同步显示「创建/更新/过期」。不传则不带时间字段，保持旧行为。
- **去掉 save 提示里冗余的作用域 key**：`memory_save` 结果文案此前既在头部 `@ <scope>`、又追加一行「保存到的目标作用域 key：」说同一件事；现在只在头部 `@ <原始 key>` 出现一次，开头格式不变（`memorySaveResultIds` 按 UUID 抽取不受影响）。
- 回归守卫：`hooks.test.ts` 加 ctx.settings 透传与跟随实时设置两例，`tools.test.ts` 加 full_time 数据与渲染一例，`apply-registration.test.ts` 守卫 key 不再重复。全套 62 个测试文件 0 失败。

## 0.36.1 — 删除钩子加二次确认

- **问题**：用户误点面板「删除」把「记忆内容规范（概括句：正文）」校验钩子删掉了——`memory_hooks delete` 与面板删除都是硬删除（`hooks.json` 直接 filter 后原子覆盖，没有回收站、没有 .bak），一次点击/一次调用代码就没了，且没有任何确认。
- **工具层**：`memory_hooks({action:'delete'})` 改成两步——第一次不带 `confirm` 只返回 `requiresConfirmation:true` + 待删预览（`removed:0`，钩子仍在），模型要把目标钩子的 `name` 或完整 `id` 回填到 `confirm` 再调一次才真删；`confirm` 写错或省略只会再拿一次预览，不会误删别的钩子。工具 description 与返回 `note` 都写明"不可逆、没有回收站"。
- **面板**：删除按钮加 `window.confirm()`，弹窗点名钩子名、说明不可逆，并提示"只是想让它停下请改用停用"。
- **文档**：随包技能 `memory-hook-scripts` 补「删除钩子要二次确认」一节；`bundled-skills.test.ts` 与 `hooks-tool.test.ts` 加守卫。全套 62 个测试文件 0 失败。
- **附注**：本次被删的钩子已从会话日志里找回（多帧 zstd 要先用 zstd.exe 全解，Node 内置 zstd 只解首帧），已重新挂回并试跑验证；恢复后是新 id、需用户重新批准一次才生效。

## 0.36.0 — supersedes 支持跨作用域修正，且必须显式带 scope

- **跨作用域修正**：此前 `memory_save.supersedes` 的旧记录按 id 精确查找时**只查新记录写入的那一个 scope**，旧记录在别的作用域一律报 `SUPERSEDES_UNKNOWN`（且文案与"id 不存在"完全一样）。现在改成跨全部作用域按完整 id 查找（`findById`）：新记录可以落在任意作用域去修正另一作用域里的旧记录（project / global / session / 自定义均可）。配套把"已修正/退役"标记也改成全局收集 —— `search` / `listSync` / 自动召回的 `excludedIds` 不再只看当前搜索的 scopes，否则 global 里的修正版挡不住 project 里的旧记录。
- **必须显式带 scope**：带 `supersedes` 时省略 `scope`（依赖默认作用域）一律拒绝（`SUPERSEDES_SCOPE_REQUIRED`），不静默落到默认作用域造成"修错地方"；`supersedes` / `scope` 两个参数的说明与常驻策略段都写清这条口径。
- **写权限硬门槛**：带 `supersedes` 时当前会话必须对目标作用域**已有写权限**，不足直接拒绝（`SUPERSEDES_SCOPE_NOT_WRITABLE`），不走范围外审批 —— 旧实现会把 `SCOPE_NOT_IN_RANGE` 误报成 `VISIBILITY_ABSOLUTE`。
- **返回提示统一带目标作用域 key**：所有 `memory_save` 的返回文案新增一行「保存到的目标作用域 key：<scope>」；`supersedes` 场景再补一条修正关系（含旧记录所在作用域）。返回值同时新增 `supersedes:{id,scope?}` 字段，文案仍以「已保存记忆 <uuid> @ <scope>」开头，`memorySaveResultIds` 按 UUID 抽取不受影响。
- 回归守卫：`service.test.ts` 加跨作用域修正与全局退役用例，`access.test.ts` 加缺 scope / 无写权限 / 返回值三个用例，`tools.test.ts` 与 `policy.test.ts` 锁住参数说明与常驻策略段，`apply-registration.test.ts` 静态锁住返回提示。全套 62 个测试文件在受限沙箱内逐文件跑通（0 失败）。

## 0.35.4 — 通用钩子 + 自动召回也走 before-inject

- **钩子不再必须挂到记忆上**：`memory_hooks` 的 `action:"save"` 新增可选 `ruleId` —— 不传就是**通用钩子**（不挂任何记忆，靠 `scopes` / `kinds` / `phase` 与脚本里的 `ctx` 决定何时自动执行；`scopes:[]`+`kinds:[]` 即对所有记忆生效）。传了则关联到规则记忆（报错带 id、可 memory_get 取全文）。更新时省略 = 保留旧关联。此前创建入口只有 `memory_save.hookCode`（强制关联一条规则），无法建通用钩子。
- **before-inject 覆盖自动召回**：此前只有规则段、摘要两条注入通道接了注入前解析，每轮按用户问题触发的自动召回没过钩子（三条通道里的漏网之鱼）。现在召回命中在渲染前过 `before-inject`：可返回 `{content}` 改写、 `{drop:true}` 丢弃（被丢的记录以 `reason:'hook'` 计入审计 omitted，不再凭空消失）。会话 id 由 injector 传给 transform；解析失败 = 没解析，记录原样进上下文，钩子坏掉不会吞掉记忆。
- **技能与文档同步**：`memory-hook-scripts` 补充"钩子一定要挂到记忆上吗"（两种创建方式）与三条注入通道说明。
- 回归守卫：`inject.test.ts` 加两条（transform 改写/丢弃 + 会话 id 传递、transform 抛错时原样注入），`hooks-tool.test.ts` 加两条（不传 ruleId 建通用钩子、显式 ruleId 关联）。全套 645 tests / 644 pass / 1 skipped。

## 0.35.3 — 钩子否决保存时自动带上关联规则 ID

- **问题**：钩子拒绝一条记忆写入时，报错只说「钩子『记忆内容规范（概括句：正文）』判定不符合要求」，模型看不到这条校验代码挂在**哪条规则记忆**上 —— 脚本的 `message` 往往只讲"缺什么"，模型想按规则全文改对却无从取起。
- **修法**：`HookOutcome.hook` 带上 `ruleId`（钩子创建时由 `memory_save.hookCode` 关联的规则记忆 id）；`before-save` 否决时报错自动追加一行「关联规则记忆：<完整 id>（用 memory_get("<8位短 id>") 取全文，按规则改好后重试）」。`memory_hooks run` 的判定说明、试跑 outcome 也带上同一个 ruleId。没有关联规则的手动钩子不会凭空造出这一行。
- 回归守卫：`hooks.test.ts` 加两条（报错带 ruleId + memory_get 提示 / 裸钩子不伪造 ruleId，试跑 outcome 带 ruleId），`bundled-skills.test.ts` 加一条静态守卫。全套 641 tests / 640 pass / 1 skipped。

## 0.35.2 — 修复「未批准的新脚本无法试跑」：试跑改按 id 精确执行

- **问题（再次实机验证发现）**：技能 `memory-hook-scripts` 的上手流程第一步就是「先 `memory_hooks run` 试跑样例，再上线」。但 0.35.0/0.35.1 的 `run` 走的是 `runHooks(phase, ...)`，而 `runHooks` 会在 `HookStore.forRun()` 里过滤掉**未批准**的钩子（审批门禁放在存储层是对的），于是刚保存、还没批准的新脚本试跑时永远报「脚本没有命中这次输入（作用域/类型过滤把它排除了）」—— 实际上是审批门禁挡的，报错还说错了原因。流程直接走不通。
- **修法**：新增 `runHookTrial(id, input)` —— 按 id 精确跑**指定的那一条**，绕过审批门禁，且不记统计（试跑不是真实运行）。它不写记忆、不改数据，只是把脚本跑一遍拿返回值，所以绕过门禁是安全的；真实运行（保存前 / 保存后 / 注入前）仍走原来的审批门禁。`memory_hooks run` 与面板「试跑」都改用它，不再用 phase+scope/kind 二次过滤。
- **附带修复**：`memory_save` 的结果渲染此前忽略了 `hook` 字段，带 `hookCode` 保存后只说「已保存记忆」，Agent 不知道脚本挂没挂上、是不是还在等批准。现在回传「随附规则代码 <id>（<时机>）：已获批准 / 用户拒绝·不会运行 / 等待批准超时·不会运行 / 当前环境无法审批·不会运行」。
- 回归守卫：`bundled-skills.test.ts` 加两条（run 走 runHookTrial、memory_save 渲染回传 hook），`hooks.test.ts` 加两条（未批准也能按 id 精确试跑且不记统计、不存在的 id 返回空）。全套 638 tests / 637 pass / 1 skipped。

## 0.35.1 — 修复 0.35.0 实机验证发现的两个问题

- **问题 1：随包技能 `memory-hook-scripts` 加载不到**。两个工具的描述都引导 Agent 用 `skill` 工具加载它，但实机 `skill("memory-hook-scripts")` 报 unknown。根因是冷启动丢注册：`mountBundledSkills` 在 apply 里用 `ctx.get('skills')` 一次性取样，而 `skills` 服务由宿主核心提供、常晚于本插件 apply 就绪 —— 取到 undefined 且不会重试，技能永久消失（与 0.8.x 那次插件冷启动丢注册同一个坑）。改为在 apply 里用 `ctx.inject(['skills'], scope => mountBundledSkills(scope))` 等服务就绪后再挂，且放在独立 inject 回调里，不把整条 entry 拖成 PENDING。
- **问题 2：hook 审批卡体验误导**。0.35.0 的 `mode='hook'` 审批复用普通"写入可见域外"的文案，既不说明"这是要在进程里运行的代码"，还把代码 `\n` 压成一行、只截 180 字 —— 用户看不清就难以判断该不该批准（实测提交钩子后等到 5 分钟超时）。现在审批卡有专属分支：标题「提交了一段规则代码，需要你批准后才能运行」、按钮「批准这段代码」、代码用 `<pre>` 原样展示（保留换行、最高 260px 可滚动）、标出「规则代码 / 待批准 · 批准后运行」，不再显示误导性的 `custom:*` 作用域。
- 回归守卫：`source/memory-plugin/test/bundled-skills.test.ts` 锁住「必须用 inject 注册技能」「frontmatter 合法」「工具描述点名技能」「审批卡有 hookMode 专属文案与 `<pre>` 代码展示」四条。全套 634 tests / 633 pass / 1 skipped。

## 0.35.0 — 规则记忆可附带可执行代码：保存前校验 / 保存后观察 / 注入前解析

- **规则从"写给模型看的话"变成"代码强制"**：`kind=rule` 的记忆此前只是常驻系统提示里的一段文字，模型可能记错、漏做、或压根不看。「记忆内容必须是『概括：正文』格式」这类**能写成检查**的规则，现在可以附带一段脚本，由插件在固定时机替你运行 —— 校验不通过就**直接拒绝这次保存**，不靠模型自觉。
- **三个运行时机**：`before-save`（落盘前校验，脚本返回 `{ok:false,message}` 拒绝写入并把理由原样回给模型，让它自己改对后重试）、`after-save`（落盘后观察，只附注、不阻断、不改写）、`before-inject`（进入上下文前解析，可返回 `{content}` 改写正文、`{drop:true}` 丢弃整条）。规则段与摘要都走注入前解析，改完真的生效。
- **代码不进记忆检索**：钩子存在 `<storeDir>/hooks.json`，与 `scopes.json` / `settings.json` 同级 —— 不是记忆记录、不进 JSONL、不进向量索引；`memory_search` / `memory_list` / 摘要 / 自动召回都看不到它，只有 `memory_hooks` 和面板能读。
- **node:vm 沙箱 + 硬超时**：新上下文、`codeGeneration.strings=false` 关掉 `eval` / `new Function`、没有 `require` / `process` / `fetch` / 定时器，数据以 JSON 文本在沙箱内 parse（宿主对象一个都不进上下文）；模块体与每次调用都套超时（默认 120ms，夹在 20~5000ms），死循环会被中断而不是挂住 DSH。编译按代码指纹缓存。
- **脚本崩了不等于校验不通过**：抛异常 / 超时只记一次告警并**放行**这次操作 —— 否则一段写坏的校验器会让整个记忆系统无法写入，等于丢数据。想拒绝就必须**正常返回** `{ok:false}`。错误计数进 `errorCount` / `lastOutcome`，面板上一眼可见。
- **带代码的规则要用户批准一次**：首次保存（或代码改动后）向用户弹一次审批（`mode='hook'`，展示完整代码与时机），批准记的是**代码指纹 sha256** —— 同一段代码不问第二遍，改一个字符就重新变回待批准。没有审批通道（老宿主 / 测试）时**保守拒绝**：代码保持未批准、永远不会执行，也不干等 5 分钟超时。
- **未批准 = 绝不执行**：审批闸门放在 `HookStore.forRun()` 里而不是各个调用点（调用点有保存前 / 保存后 / 注入前 / 试跑四处，漏一个就是绕过路径）。`requireApproval:false` 时视为自动批准。
- **两个新入口**：①`memory_save` 增加 `hookCode` / `hookPhase` / `hookName`，随规则一起登记；②第 8 个工具 `memory_hooks`（`list` / `get` / `save` / `delete` / `approve` / `enable` / `disable` / `run`），`run` 可拿一段样例正文试跑而不写记忆。两个工具的 description 都引导 Agent 先加载随包技能 `memory-hook-scripts`。
- **随包技能 `memory-hook-scripts`**：插件注册 skill provider（rank 600，可被用户技能覆盖），代码与文档同版本发布；`SKILL.md` 讲入口函数、`memory` / `ctx` 字段、返回约定、沙箱边界与上手流程，`references/examples.md` 给 8 个现成脚本（格式校验、指代检测、标签、凭据、注入前脱敏 / 截断 / 丢弃、保存后观察）。代码改完 SKILL.md 下一次加载即生效（注册表只缓存目录）。
- **面板新增「规则代码」标签页**：列表显示时机 / 适用范围 / 是否待批准 / 运行与拒绝 / 出错统计 / 最近结局，支持逐行编辑、启停、删除、拿样例试跑；设置区可关总开关、调超时、关掉"Agent 提交代码需我批准"。**用户本人保存的代码视为已批准**（否则改完还得再点一次批准），与 Agent 提交的审批路径分开。新增 `GET/POST /memory/api/hooks` 六个动作（save / approve / delete / run / settings / list）。
- **包装层转发**：新增的 11 个钩子方法全部在 `CordisMemoryService` 上显式转发（面板与工具拿的是包装实例，漏一个就是 undefined —— 0.32.0 的归档 / 屏蔽整体失效过），`service-delegation.test.ts` 锁死。
- 测试：新增 `source/memory-local/test/hooks.test.ts`（30 例：沙箱隔绝 / 超时 / JSON 边界 / 返回值归一化 / 指纹审批 / 三时机 / 崩溃放行 / 设置持久化）、`source/tool-memory/test/hooks-tool.test.ts`（12 例）。全套 630 tests / 629 pass / 1 skipped。

## 0.34.1 — 修掉首次安装必撞的 GitHub 匿名限流（issue #5）

- **问题（issue #5）**：第一次装向量后端就失败，提示「安装失败：GitHub API 限流（未认证请求每小时 60 次），请稍后重试」。用户照着「稍后重试」永远重试不好 —— 匿名额度是**按出口 IP** 算的，公司 / 校园网 / CI 里别人的进程随时会把它吃光；而且这条文案把**所有 403** 都当成限流，代理拒绝、区域策略、token 权限不足全被伪装成「等一会儿就好」。旧实现在一次 CUDA 安装里还会把发行版列表查两遍（主包一次、cudart 伴生包一次），多点几次按钮，60 次额度就没了。
- **判定改为看响应头，不看状态码**：只有 `x-ratelimit-remaining: 0`、429、或带 `retry-after` 的 403 才算限流；其余 403 按 `查询 llama.cpp 发行版失败：HTTP 403（url）` 照实报，不再把网络 / 权限问题误导成「限流」。
- **限流文案重写**：说清是谁的额度用完了、`x-ratelimit-reset` 换算成本地「几点恢复」、以及在匿名状态下直接给出解决办法 ——「设置 `GITHUB_TOKEN`（或 `GH_TOKEN`）后重试，额度升到 5000 次/小时」。有 token 仍被限流时报另一套口径（5000 次/小时），不再冤枉成「未认证」。
- **支持 token**：`InstallerOptions.token` 显式注入优先，否则读 `GITHUB_TOKEN` / `GH_TOKEN` 环境变量。**只发给 `api.github.com`** —— 模型下载源是 hf-mirror / modelscope / huggingface 这些第三方主机，把 GitHub token 发过去等于泄漏凭据（有测试锁住）。
- **一次安装只查一次发行版**：主包与 CUDA 伴生包共用同一份列表（此前 `resolveRuntimeAsset` 与 `resolveRuntimeCompanion` 各查一次）；换风味重装时缓存会重置，不会拿上一轮的结果。
- **加了降级通道**：发行版列表写到 `<root>/llamacpp/.releases-cache.json`（15 分钟 TTL，随运行时目录一起被卸载清掉）。接口失败时用它把安装走完，并在进度消息里明说「改用 N 分钟前的缓存结果」—— 限流不该让用户卡住，也不该让人误以为拿到的是最新构建。
- 测试：`embed-install.test.ts` 把「403 一律算限流」的旧用例改为按响应头判定，新增「403 但无限流头时不误判」「token 只给 api.github.com、第三方源不带」「CUDA 安装只查一次列表」「限流时退回缓存并说明」四例。全套 587 tests / 586 pass / 1 skipped。

## 0.34.0 — 让 Agent 真的会主动屏蔽：把 memory_block 写进常驻策略段与注入头部

- **问题**：0.32.0 就做出了 `memory_block`，工具、存储、审批矩阵、`blockFilter` 全链路都在，但**模型从来不用它**。实测现象是「明明有一堆与当前项目无关的记忆（别的项目、别的插件的发布流程与踩坑）反复被注入，Agent 一直忍着」。原因不在功能而在**可发现性**：模型每轮唯一必读的记忆文本是 `POLICY_TEXT`（常驻 `## 记忆系统` 段）加摘要 / 召回的头部，这三处**一处都没提过 `memory_block`** —— 策略段列了 `memory_search / memory_list / memory_get / memory_save / memory_forget / memory_scopes` 六个工具，唯独漏掉屏蔽；摘要头部和召回头部还都写着「删除用 memory_forget」，等于把唯一的降噪动作指到了**删除**上。工具自己的 `description` 写得再全也没用：不先调用它就看不到。
- **策略段补上工具与判断口径**：工具清单加入 `memory_block`；新增一段「记忆里出现与本次任务无关的条目时，主动降噪而不是忍着」，给出可执行的四条口径 —— ①一条记录连续两轮以上出现在注入里却对当前任务没用 → 按 `id` 屏蔽（会话级、不审批、不删数据、`action="unblock"` 可复原）；②只有整个作用域确实与本工作区无关时才按 `scope` 屏蔽（会弹审批、影响面大）；③不确定是否无关就先别屏蔽，**屏蔽是降噪不是清理**；④不要用 `memory_forget` 删别人的记忆。
- **摘要头部改口径**：`renderDigest` 的 HEADER 从「删除用 memory_forget」改为「无关条目用 memory_block 屏蔽，过时/写错的才用 memory_forget 删除」；标签索引的 HINT_FOOTER 同样补一句「与本轮无关的用 memory_block 屏蔽」。
- **召回头部改口径**：`renderRecallBlock` 的头部不再教「用 memory_forget 删除」，改为「与本轮无关的用 memory_block 屏蔽，可逆、不删数据」。
- **`memory_block` 计入记忆工具集**：`MEMORY_TOOL_NAMES` 补上 `memory_block`。它此前被当成普通工具，两个后果：①屏蔽调用不留轨迹锚点，审计里查不到「这次为什么突然安静了」；②`reason` / `description` 里一旦出现被监控的标签词（例如「与 release 流程无关」），会**反过来触发一次高风险召回** —— 降噪动作把噪声又拉回来。
- **工具描述同步**：`memory_block` 的 description 明确写出「**主动使用**：召回 / 摘要反复注入明显属于别的项目或技术栈的记录时，按记录 id 屏蔽而不是忍着或删掉」。
- 测试：新增 `source/memory-inject/test/policy.test.ts`（3 例：策略段必须含 `memory_block` / 无关 / 不删除 / unblock / 弹审批代价，摘要头部与召回头部各自的口径），`apply-audit.test.ts` 新增「memory_block 也被当成记忆工具：留轨迹锚点、不因参数里的标签触发高风险召回」。全套 583 tests / 582 pass / 1 skipped。

## 0.33.0 — 屏蔽不再在总面板折叠；会话面板拆成「记录 / 审计」两页

- **问题（0.32.0 的一处设计错位）**：屏蔽按**会话 / 工作区**生效，但总面板（侧栏 / 设置）没有 agent —— 服务端一直调 `scopeCatalog(undefined)`，只能拿到兜底项目键那一层。于是「显示已屏蔽」开关几乎永远无效：**会话级屏蔽在总面板里根本不存在**（它连自己的会话 id 都没有），工作区级屏蔽也只在兜底项目键恰好等于真实工作区时才冒出来。更糟的是它会把用户**本来想看的记录藏起来**，而开关上看不出这是"判不准"还是"真的没有"。
- **总面板改为老实列全部**：移除 `showBlocked` 状态、工具栏的「显示已屏蔽 N」、作用域行上的「已屏蔽 · 工作区级 / 会话级」徽标、每行的「解除屏蔽」按钮，以及 `unblockScope()`。`/status` 与 `/records` 也不再传 `blocked` / `blockedLevel` —— 与其给一份"半真"的状态，不如不给。**归档照旧**（它不依赖会话，总面板判得准）：默认折叠、「显示已归档 N」、徽标、「解除归档」全部保留。
- **会话面板的「记忆」页拆成两个标签页**（`conversation.view`，id 仍是 `memory`）：**记录**（在左，默认打开）与本会话的**审计**。日常真正要看的是"我这个会话记了什么"，所以记录在前；审计保持原样（真实空状态，不补造数据）。
- **「记录」页只列这个会话权限范围内的记忆**：新增 `GET /memory/api/session-records?session=<id>`，带着真实会话 id 走 `resolveReadScopes(agentLike)` 解析可见域（会话 + 项目 + global + 工作区绑定，显式「记忆范围」优先），归档作用域不列，记录按更新时间倒序。返回 `{ session, workspace, scopes, records, blockedCount }`。
- **屏蔽感知搬到这里**：`listBlocks(agentLike)` 一次算出该会话**生效**的屏蔽（会话链含父会话 + 工作区级），同一目标以工作区级为准，记录级按 `recordId` / 前缀匹配。默认折叠被屏蔽的记录并给出「显示已屏蔽 N」，勾上才列出来，卡片带「已屏蔽 · 工作区级 / 会话级」徽标与「解除屏蔽」。每条记录还带上**屏蔽自己的 id**（`blockedId`），解除时按 id 精确删那一条，不会顺手带走别的屏蔽。
- **修掉一处会让功能整体失效的漏转发**：面板通过 `ctx.get('memory')` 拿到的是 `CordisMemoryService` 包装实例，而 0.32.0 的归档 / 屏蔽方法只加在 `LocalMemoryService` 上、**包装层没转发**。真实 profile 里 `memory.listBlocks` / `unblock` / `archiveScope` 全是 `undefined`，面板的「解除归档 / 解除屏蔽」点了没反应，`/status` 的 `blocked` 字段永远是空 —— 而单测直接 `new LocalMemoryService`，所以完全看不见。现在 `archiveScope` / `restoreScope` / `archivedProjectScopes` / `blocksFor` / `listBlocks` / `sessionBlocks` / `workspaceBlocks` / `isScopeBlocked` / `isRecordBlocked` / `unblock` / `clearBlocks` / `requestBlock` 全部显式转发，并在 `service-delegation.test.ts` 里锁死。
- **记录卡新增可选 `onUnblock`**：只有会话面板的「记录」页传，主面板不传 —— 「解除屏蔽」从此只会出现在算得准层级的地方。
- 测试：`archive-blocks-api.test.ts` 改为锁新口径（`/status` 不再带 `blocked`、`/session-records` 默认折叠 + 计数 + `blocked=1` 列出 + `blockedId` + 解除后回到列表），新增「会话记忆视图：记录 / 审计 两个标签页，记录在左且默认打开」与「记录页：显示已屏蔽 才列出屏蔽项，解除走 `/blocks` restore」两例，`service-delegation.test.ts` 加一例锁转发，`记忆视图用 composer overlay 占满高度` 加一条 `.mem-recs-scroll` 滚动契约。全套 579 tests / 578 pass / 1 skipped。

## 0.32.0 — 作用域归档（会话 / 项目）+ Agent 主动屏蔽（会话级 / 工作区级）

- **两件不同的事，两个不同的机制**：**归档**是生命周期事实（会话被归档、工作区被从侧边栏移除），没有审批通道，恢复时自动复原；**屏蔽**是 Agent 主动降噪（「这条与本轮任务无关，别再出现」），可以随时解除。两者都不删除数据，都不改读写权限，但在检索、注入、目录里效果一样：**看不见**。代码里也刻意分成两套 deny reason（`SCOPE_ARCHIVED` / `SCOPE_BLOCKED`），因为它们该给用户的解释完全不同。
- **可归档的只有会话作用域与项目作用域**：会话作用域由宿主生命周期驱动（0.30.0 已有 `session/created` 自动建 + 归档冻结）；项目作用域绑定工作区路径，归档记录持久化在 `archive/project.json`（`ScopeArchiveStore`，原子写、坏文件容错）。`global` 与自定义作用域**拒绝归档**（`SCOPE_NOT_ARCHIVABLE`）—— 它们的生命周期不属于任何工作区，归档它们只会变成「悄悄藏起来」。
- **工作区删除 / 重加自动对账**：`setWorkspaceExistsLookup()` 注入对宿主 `workspaceRegistry` 的存在性查询，`reconcileArchivedScopesNow()`（5 秒节流，`force` 参数给测试与手动刷新用）在每次 `scopeStats()` / `scopeCatalog()` 前跑一次。工作区消失 → 归档条目标 `dormant`（**记忆继续保留、继续不参与检索**）；工作区重新出现 → **自动解除归档**。宿主查询返回 `undefined`（服务未就绪）时保持现状 —— 一个死掉的服务绝不能悄悄删掉用户的归档。
- **Agent 侧新增 `memory_block` 工具**（第 7 个工具）：`action: block | unblock | list`。屏蔽分两层——**会话级**（只影响本会话及其子 Agent）与**工作区级**（影响该工作区所有会话，含历史与将来）。目标可以是**作用域**（`scope`）或**记录**（`id` / 8 位前缀）。存储 `blocks/session/<id>.json` / `blocks/workspace/<sha1>.json`，每文件上限 500 条、原子写、空文件自动删除。
- **审批矩阵（用户口径，锁死在测试里）**：按**作用域**屏蔽 → 弹审批；**工作区级** → 弹审批；目标是**硬性规则**（`kind='rule'`）→ **一律弹审批，即使按 id、即使是会话级**（规则不能被静默丢弃）。只有「会话级 + 按记录 id / 前缀 + 不是规则」这一种不弹审批：影响面只有本会话的一条记录，模型自己就能撤销，弹卡只会打断工作流。审批卡的 `mode='block'` 有专属文案：「确认后它将不再出现在检索、注入与作用域目录里；数据不删除，随时可以解除。」
- **屏蔽真的生效**：`search` / `list` / `listSync` / `getByIds` / 注入 / 规则段 / 过程段 / 目录 `initialRecords` 全部走同一个 `blockFilter`（一次解析、多次判定，支持只给 `sessionId` + `scopes` 的注入链路）。被屏蔽的作用域**不再接受 Agent 写入**（`SCOPE_BLOCKED`）—— 写进去的记忆自己看不见，等于静默丢失；面板（不带 agent）不受此限。
- **面板**：「记录 → 作用域」默认**折叠**已归档与已屏蔽的行，工具栏给两个计数开关（「显示已归档 N」/「显示已屏蔽 N」），每行带徽标（「已归档」/「已屏蔽 · 工作区级」）与「解除归档」/「解除屏蔽」按钮；「记忆」列表默认同样不列这两类记录，`/records?archived=1&blocked=1` 才带上，且**用户显式选了一个作用域时不折叠**（那一刻他就是要看这一份）。新增 `GET/POST /memory/api/archive`（列出 / 归档 / 解除）与 `GET/POST /memory/api/blocks`（按层级列出 / 屏蔽 / 解除）；`/status` 透传 `archived` / `archivedKind` / `blocked` / `blockedLevel`。
- **面板解除不需要 agent 反推**：`unblock()` 新增 `key` 参数（会话 id 或 `project:<路径>`），面板直接指名哪一层的那一份；`workspaceBlocks()` 与 `unblock()` 都对 `project:` 键走 `canonicalScope` —— 否则 `project:D:/x` 与落盘的 `project:D:\x` 永远匹配不上，表现为「点了解除没反应」。
- **修掉的一处不一致**：`getByIds()` 原先把归档判定写死成 `archivedSessionScopes()`（只认会话作用域），项目作用域归档后 `memory_get` 仍能取回正文；改为 `archivedScopeKeys()`，与 `search` / `list` / `listSync` 同源。
- 测试：新增 `source/memory-local/test/block-archive.test.ts`（15 例：归档往返 / 幂等 / 非项目键拒绝 / 坏文件容错 / dormant 与自动恢复 / 宿主对账 / 屏蔽存储往返与 key 不匹配忽略 / 按 id 不审批 / 按作用域要审批 / 规则要审批 / 工作区级影响兄弟会话但不串工作区 / 会话级不串会话 / `blockFilter` 的 `sessionId`+`scopes` 形态）、`source/tool-memory/test/block-tool.test.ts`（11 例：参数校验 / 三种结局文案 / 规则提示 / 旧 provider 501 / 注册表 / 渲染）、`source/memory-panel/test/archive-blocks-api.test.ts`（6 例：归档往返与检索立即失效 / 非项目键报错 / 400 / 屏蔽后 `/status` 带层级 / 会话级与工作区级互不误伤 / 缺参数 400）。全套 576 tests / 575 pass / 1 skipped。

## 0.31.0 — 记忆树标签页新增「星图」视图（Obsidian 式，带纵深）

- **问题**：记忆条目上百条之后，记忆树的三层结构（作用域 → 类型 → 记录）依然清楚，但它只回答「这条挂在哪儿」，**看不出记忆堆在什么地方、哪个作用域已经膨胀**。用户要的是「参考 Obsidian 那种有点 3D 的、看起来高级且清晰」的第二视角。
- **二级切换**：记忆树标签页顶部新增「**记忆树** / **星图**」两个子标签，两个视图共用同一份状态 —— 搜索、作用域筛选、类型筛选、修正连线开关、选中记录、折叠的作用域、缩放全部共享，来回切换不会丢掉刚筛的那一半。
- **星图布局（纯函数，无随机量）**：每个作用域是一颗星，大小随记忆条数增长（`hubR + min(7, sqrt(n)*1.5)`）；它下面的记忆按**黄金角螺旋**（2.39996 rad）铺成同心环，第 i 个点落在 `hubR + hubPad + ring*sqrt(i+0.45)`，因此不需要物理模拟也不会互相压住，同样的数据永远得到同一张图（截图与测试都靠这一点）。
- **纵深感**：每个点带 `z ∈ [0,1]`，越靠外环越小（`nodeR*(1.42-0.62z)`）、越暗（`--z-op`）、越模糊（`--z-blur`），并用 `z-index` 排前后；簇之间用确定性斥力松弛 + 有界外扩收尾，保证簇与簇之间留出空隙而不是贴在一起。
- **星与轨道环**：每颗星画一圈轨道环（该簇记忆的真实外沿），外加一层柔光，让散点聚成有边界的「星团」；**点星心折叠 / 展开**它下面的记忆，和记忆树共用同一份折叠状态 —— 两边看到的永远是同一棵树。折叠后星变暗、轨道环消失。
- **标签克制**：默认只给「命中 / 邻域 / 选中 / 悬停」的点显示标签，全部常显会把星团糊成一片（这也是 Obsidian 图谱默认不标全节点的原因）；星名挂在轨道环上方，不压记忆点。
- **悬停聚焦**：只点亮「这个点 + 它的星 + 修正关系另一端」，其余淡出；修正关系画成金色虚线，与记忆树同一套语义。
- **样式**：只用宿主 `--dsw-alias-*` token + `color-mix()`，浅色 / 深色主题自动跟随；类型色是唯一硬编码的颜色（与记忆树一致），修正线仍是 `#D9A441`。
- **修掉的渲染坑**：① `.gnode .orb` 原为 `position:relative;display:block`，在定宽定高的 flex 盒里没有内在尺寸 → 圆点变 0×0，屏幕上只剩外发光；改为 `position:absolute;inset:0`。② `.graph-canvas` 以 `0 0` 为 transform-origin 且没有居中，缩小时整张图往左上角塌；改为居中定位 + `transform-origin:50% 50%` + 负半宽 margin。③ 簇布局原先用 `baseRadius*1.7` 往外拽，与斥力互相抵消，簇仍然相碰；改为纯斥力 + 有界外扩（`worst<=1.004` 退出）。
- 测试：新增「星图布局：每个作用域一颗星、记忆按同心环铺开、越靠外越远越小」（螺旋半径上限从 `GRAPH_METRICS` 推导而非硬编码、轨道环包住最远记忆、折叠 / 筛选 / 搜索只标记不裁剪、同输入两次结果 `deepEqual`）、「记忆树标签页：二级切换在记忆树与星图之间切，筛选状态跟着走」、「星图节点有实际尺寸、连线真的落在 svg 里」（三条 CSS 回归断言，对应上面三个渲染坑）。全套 544 tests / 544 pass。

## 0.30.1 — 修复 CUDA 运行时安装把 cudart 伴生包当成主包（issue #4）

- **问题（issue #4）**：面板选「CUDA（显卡）」点「下载并安装」，报「安装失败：解压完成但没找到 llama-server.exe：cudart-llama-bin-win-cuda-12.4-x64.zip 的目录结构可能变了」。根因是资产匹配正则**只锚了结尾、没锚开头**：CUDA 主包 `llama-b<构建号>-bin-win-cuda-12.4-x64.zip` 与伴生包 `cudart-llama-bin-win-cuda-12.4-x64.zip` 共享同一段 `-bin-win-cuda-12.4-x64.zip` 后缀，而 llama.cpp 的 release 资产顺序**不保证**主包在前（b12023 实测 cudart 一族排在 `llama-*` 之前）。安装器按数组顺序取第一个命中，于是把只有 cudart / cuBLAS 的伴生包当成运行时：约 267 MB 的 CUDA 主包没下，解压出来当然没有 `llama-server.exe`；随后 companion 正则又命中同一个文件，「复用」后错误信息里就出现了 cudart 包名。Linux 的 `cudart-…-bin-ubuntu-cuda-12.8-…tar.gz` 同理。
- **修复**：`runtimeAssetPattern` 所有主包分支补开头锚定（win32 / linux / darwin × cpu / vulkan / cuda，如 `/^llama-.*-bin-win-cuda-12.4-x64\.zip$/`），伴生包保持 `/^cudart-.*…/`，两类正则从此互不重叠；构建号仍写在中间、不硬编码。只有 cudart、没有主包的发行版会走既有的「找不到风味包 → 退回 CPU 包并说明原因」分支，而不是装出一个缺 exe 的目录。
- **已踩过坑的用户**：旧版误下的 `cudart-llama-bin-…zip` 正好就是新版要用的伴生包，重试时按「已存在，跳过下载」直接复用（不再白下约 373 MB），主包另下后两个包一起解压，`llama-server.exe` 落地即装完。
- 测试：`test/model-install.test.ts` 用 b12023 的 38 个真实资产名做回归——cudart 排在主包前时 CUDA 主包仍选中 `llama-*`、companion 选中 `cudart-*`；4 个受支持平台组合（win32 / linux × x64 / arm64）全覆盖；名单倒序不影响结果；6 平台 × 4 风味遍历全名单验证主包 / 伴生包正则互斥。`test/embed-install.test.ts` 的正则逐字断言同步为首尾锚定，并新增**离线全流程**用例：把 cudart 放在资产列表最前，用注入 fetch 跑完「查发行版 → 下主包 + 伴生包 → 解压 → 下模型」，断言真正请求的是 `llama-*` 主包且最终 `phase=done`、`llama-server.exe` 落地（旧代码在这个用例上必红）。另用 b12023 线上 release JSON 实跑确认 win32-x64 CUDA → `llama-b12023-bin-win-cuda-12.4-x64.zip` + `cudart-llama-bin-win-cuda-12.4-x64.zip`。全套 541 tests / 540 pass / 1 skipped（`multiprocess.test.ts` 需真起子进程）。

## 0.30.0 — 会话作用域绑定会话生命周期（创建自动建 / 归档即冻结 / 恢复即复原）

- **问题**：会话作用域此前只在第一次写记忆时才懒创建，且与宿主的会话生命周期完全脱节 —— 会话归档后，它的 `session:<id>` 作用域与记忆仍然"存在"，跨作用域检索、面板、`memory_get(id)` 都能碰到；恢复 / 归档也没有任何可见语义。用户想要的是：会话创建时作用域就已存在，归档时连同记忆一起冻结，恢复后原样回来。
- **创建**：`provider/apply.ts` 订阅宿主 `session/created`（顶层会话；子 Agent 沿用父会话作用域），调用新增的 `ensureSessionScope(sessionId)` —— 只写 `scope-meta`（用途：「会话作用域：仅本会话可见的过程记忆；随会话归档与恢复（系统自动创建）」/ `createdBy: system` / `status: ready`），**不写任何记忆**，幂等、不覆盖用户改过的用途。监听器全程 try/catch：`session/created` 抛错会回滚会话创建，记忆侧失败绝不能影响宿主。启动时 `ctx.inject(['sessions'])` 给已存在的会话补建。
- **归档 = 冻结（实时判定，不复制状态）**：`LocalMemoryService.setArchivedSessionLookup()` 注入对宿主 `workspaceRegistry.archivedSessionIds` 的**实时**读取（不缓存、不落盘）。`authorize()` 新增 `archivedScopes` 上下文：归档作用域 `discover` 仍允许（目录/面板要能看出「已归档」），`read` / `write` / `delete` 一律 `SCOPE_ARCHIVED`（`requestable=false`，没有审批放行路径）。`search` / `list` / `listSync` / `getByIds` 直接跳过归档作用域 —— 不是过滤结果，而是根本不加载它的 store，所以恢复时无需重建索引。
- **归档期间不清理**：小时级 housekeeping（过期记录清理 + 容量淘汰）与 dispose 时的清理都跳过归档作用域（新增 `runHousekeeping()` 作为定时器与测试共用的入口）；数据文件 `.jsonl` / `.vec` 原样保留。
- **目录与面板**：`scopeCatalog` 每项新增 `archived?: boolean`，`accessStatus` 新增 `'archived'`；归档作用域的 `records` 仍返回（归档不是权限边界，条数可见），`readable/writable/canRequest*` 恒 false。`memory_scopes` 渲染成「N 条 · 已归档 · 恢复会话后自动恢复读写」；面板「记录 → 作用域」每行显示「已归档」徽标（`/status` 透传 `archived`）。
- **恢复**：宿主归档集合移除该 id 后，下一次判定就恢复正常 —— `search` / `list` / `getByIds` 立即可用，`memory_get` 按原 id 可取，`authorize` 回到普通策略。没有任何"恢复动作"需要执行。
- 测试：新增 `source/memory-local/test/session-archive.test.ts`（3 个用例：自动创建与幂等 / 归档冻结与恢复复原 / 冻结期间不清理），覆盖 `search`、`listSync`、`getByIds`、`authorize`、`scopeCatalog`、`save` 拒绝与数据文件保留；全套本地 / 工具 / 注入 / 面板测试通过（`multiprocess.test.ts` 需真起子进程，在受限沙箱里 EPERM，与本改动无关）。

## 0.29.0 — 作用域用途 / 别名可编辑（用户 + Agent）

- **问题**：0.28.0 之后「作用域用途」成了检索范围外清单里唯一的信息来源，但它**只能写不能改**——Agent 想补一句用途只能靠 `memory_save` 的 `scopeDescription`（还要顺带写一条记忆），面板则完全没有编辑入口；别名更只在 `memory_save({ path })` 那一瞬间能设，设错了只能改文件。于是第一次随手写的用途会一直错下去。
- **Agent：`memory_scopes` 新增 `action="edit"`**：`scope` 必填，`scopeDescription` / `scopeName` 至少给一个（省略 = 这次不动它，空串 = 清空用途 / 移除别名）。写权限与写入记忆同一把锁（`write` 开关 / 绝对限制 / 范围外），**范围外不弹隐式审批**——编辑元数据不是一条可勾选的记忆，改为明确提示先用 `action="request", permissions:["write"]` 申请。结果只回「改成了什么」（`{ scope, description?, name? }`），渲染成「用途：… / 别名：…」，空串分别渲染成「已清空（回退到按类型的默认描述）」「已移除」。
- **用户：面板「记录 → 作用域」每行「编辑」**：用途 textarea + 别名输入框（global / session 不显示别名字段，并说明原因）+ 保存 / 取消；保存走新增的 `POST /memory/api/scope-meta`，成功后重新拉 `/status`（别名会影响展示名与下拉）。用途编辑框**只预填手写的那句**：`/status` 新增 `descriptionSource: 'custom' | 'default'`，按类型补的默认描述不预填（否则一保存就把默认文案固化成手写内容）；别名留空保存即移除。
- **provider**：`describeScope` 的空白描述从「报错」改成「清空」（写空串，**保留 createdAt / generation / createdBy** —— 删元数据会让按 generation 绑定的会话授权失效）；`scopeCatalog` 对空描述回退到按类型的默认描述，与「从没写过」展示一致。新增 `renameScope(scope, name)`：非空走 `ScopeNames.claim`（统一校验、重名 `SCOPE_NAME_TAKEN`），空串 / undefined = 移除；`global` / `session` 拒绝（`SCOPE_NAME_UNSUPPORTED`，显示名跟随类型与会话 id）；别名仍可当作用域参数用（`scopeKeyForName`）。
- **接口**：`POST /memory/api/scope-meta { scope, description?, name? }`——只允许改目录里看得见的作用域（未知作用域 404，避免把用途写到一条永远读不到的元数据上），什么都没给 400，旧 provider 501；`/memory/api/status` 每项新增 `descriptionSource` 与 `name`（别名），「删光记录但写过用途」的行也带别名。
- **讲清楚**：注入的「记忆系统」常驻段新增一条「用途与别名可以改」；`memory_scopes` 的工具说明与三个 editing 参数的说明同步。
- 测试：新增 provider「清空保留 generation / 目录回退默认描述」「别名设置 / 移除 / 重名 / 非法名 / global、session 拒绝」、工具「edit 更新两项 / 只改一项 / 空串清空 / 两个都没给报错 / 范围外要求先申请写权限」、面板「POST /scope-meta 往返 / 404 / 400 / 501」「作用域页编辑保存与默认描述不预填」等用例；全套 533 tests / 532 pass / 1 skipped（`multiprocess.test.ts` 需真起子进程）。

## 0.28.0 — 范围外命中只列作用域；面板「记录」页拆成记忆 / 作用域两个子标签页

- **问题（真机工具结果）**：0.27.0 的 `outOfScope` 给的是**条目索引**（id / score / 类型 / 标签 / 短摘要），于是 `memory_search` 的结果里会跟出一大段范围外记忆的摘要——它们既不是可见结果的延续，又长得跟普通命中一样，模型很容易把这段摘要当成「已经读到的内容」直接引用。同一段文字还出现两次：清单头写「范围外命中：…（各几条）」，末尾的 `withheld` 说明又写「另有 N 条…索引已列在**下方**」——实际它排在最后，结构和顺序都是乱的。
- **检索只给作用域**：`outOfScope` 收窄成 `{ scopes: [{ scope, records, description, requestable }] }`。**不再返回任何条目级信息**（连 id / 摘要都没有）——范围外只暴露「命中了哪个作用域、几条、这个作用域是干什么的、能不能走审批」。`description` 与 `memory_scopes` 目录同源（`scope-meta` 手写优先，没写过按类型补 0.27.0 的默认描述），`requestable=false`（用户关掉可读 / 作用域被关闭）的条目标成「不可申请」，避免模型去走一条走不通的审批。
- **渲染不再重复**：清单单独成块，一行一个「名称（条数 · 可申请性）：用途」，头部写「只列作用域与用途，不含条目内容：N 个作用域 / M 条」，尾部只留一条取正文的路径说明；有清单时**不再叠加** `withheld` 的 `out-of-scope` 那段（同一件事说两遍），旧文案里「索引已列在下方」的错序也消失。
- **面板记录页拆两个子标签页**：`记录` 里新增「**记忆** / **作用域**」二级切换。记忆侧保持原样（统计 / 工具栏 / 语义检索 / 新建 / 列表）；作用域侧列出每个作用域的名字（带 `global:` / `project:` / `session:` / `custom:` 前缀）、**用途**、记忆条数、待嵌入与最近更新时间，支持按名称 / 用途 / 键筛选，点「查看记忆」直接切回记忆子标签页并按该作用域过滤。`/memory/api/status` 每项新增 `description`（来自 `scopeCatalog`；没写过用途的作用域按类型补默认描述），并补上「删光记录、但写过用途」的作用域（0 条也列出）；默认三路里尚未落盘的 global / 当前项目不会凭空多出来。
- **讲清楚**：注入的「记忆系统」常驻段与可见域等级文案同步（范围外只剩作用域用途，没有摘要可引用）；`memory_search` 工具说明与 `requestApproval` 参数说明同步。
- 测试：改写 8 处旧断言（`outOfScope.records` → 作用域级 `scopes`），新增「用途取自 scope-meta 目录 / 不可申请标注」「`/status` 带用途」「删光记录但写过用途的作用域仍列出」「记录页记忆 / 作用域子标签页与「查看记忆」过滤」等用例；全套 526 tests / 525 pass / 1 skipped（`multiprocess.test.ts` 需真起子进程）。

## 0.27.0 — 范围外命中「先索引后审批」：检索不再自动弹审批；作用域目录默认描述

- **问题**：普通限制下 `memory_search` 撞到范围外命中会**立刻弹审批**，Agent 完全没有判断依据——它还不知道范围外有什么、值不值得读，用户就要先回答一次「允许 / 拒绝」。一次跨作用域的检索动辄打断用户；而审批卡上列的正文快照又太重，多数时候用户看完只是拒绝。反过来，`scopeCatalog` 里的作用域描述全靠创建者手写，没写过的目录条目一律「（未填写用途）」，Agent 想靠目录判断「这个域是干什么的」时没有信息。
- **检索默认只给索引**：范围外命中不再触发审批，改为在结果里新增 `outOfScope` 字段——命中了哪些作用域、各几条（`scopes` 聚合），加上每条的**记忆索引**（`records`：id / score / 作用域 / 类型 / 标签 / 更新时间 / 短摘要，**不含正文**）。渲染上索引独立成块，尾部注明这是「目录印象」并给出取正文的路径。`withheld` 的口径同步细分：未发起审批的范围外命中报 `out-of-scope`（新原因，提示「索引已列出，确认后再显式申请」），审批后的结局（partial / rejected / timeout）与 absolute / read-disabled / scope-disabled 沿用原口径。
- **审批改为显式发起**：`memory_search` 新增 `requestApproval` 参数（默认 false）。Agent 看完索引确认确有需要的内容后，带 `requestApproval=true` 重发同一次查询——这时才向用户发起审批，允许的条目照旧并入 `records`（0.26 行为），没被允许的继续留在索引里。`memory_get` 拿范围外 id 读正文**本来就是显式访问**，审批路径不变；`memory_scopes request` 申请作用域会话权限的路径也不变。绝对限制下**不返回任何索引**（没有审批放行路径，索引只会引诱越权尝试）；普通限制下的 description 必填校验照旧——校验的是「这次调用的用途」，与要不要弹审批无关。
- **作用域目录默认描述**：`memory_scopes list` 里没写过用途的作用域不再显示「（未填写用途）」，按类型给一句默认说明——global「跨项目共享的通用事实与偏好」、project「绑定当前工作区路径的共享记忆」、session「仅本会话可见的过程记忆」、custom「按名字聚合的跨会话记忆（建议创建时写明用途）」。Agent 手写过的 `scopeDescription` 永远优先，默认描述不落盘、不写进 scope-meta。
- **讲清楚**：注入的「记忆系统」常驻段新增两步口径（先看索引 → 确认后再 requestApproval=true / memory_scopes request，并提醒「不要凭索引摘要直接引用范围外内容」）；可见域等级说明里 normal 的描述同步改写；`memory_search` 的工具说明与参数说明同步。
- 测试：改写 4 处断言旧行为的用例（tools / access / scope-service / session-visibility），新增「默认只给索引不弹审批」「requestApproval=true 恢复审批」「absolute 无索引」「拒绝后索引保留」「默认描述 + 手写优先」等用例；`source/memory-local/test/multiprocess.test.ts` 按惯例未在受限沙箱跑（需真起子进程）。

## 0.26.0 — 作用域参数接受 `custom:` 展示前缀：自动归一，不再写「幽灵授权」

- **问题（真机复现）**：0.25.10 / 0.25.11 把所有工具输出、注入摘要与面板统一改成展示名 `<类型>:<名字>` 后，自定义作用域在 Agent 眼里只以 `custom:dsh-plugin-dev` 出现；但参数层只放行 `project:` / `session:` 两种前缀，`custom:` 属于键空间之外。于是 `memory_scopes request({ scopes: ['custom:dsh-plugin-dev'] })` 被 `canonicalScope` 原样收下、`grants.add` 只校验权限不校验键形态 —— 一条永远匹配不到记录的 grant 就这样落盘：申请结果渲染成 `custom:custom:dsh-plugin-dev → 已授予`（`scopeDisplayName` 对未知键无条件补 `custom:`），目录里又查不到（`scopeCatalog` 不含 grants），下一次 `memory_search` 重新弹审批。本机 `grants/session-91f4b9f7….json` 里同时躺着 `custom:dsh-plugin-dev` 与 `dsh-plugin-dev` 两条，相隔 35 秒。根因还包括：`memory_scopes request` 是唯一跳过 `normalizeScopeInput` 的作用域入口（其余工具都过 `resolveScope`）。
- **输入层归一**：`normalizeScopeInput` 新增 `custom:` 分支 —— 剥一层前缀后仍按自定义名严格校验（`custom:` / `custom:foo:bar` / `custom:global` 仍 `SCOPE_INVALID`，错误文案提示 `pass the bare scope name`）。`memory_scopes request` 现在和其他工具一样走 `resolveScope`：`custom:handbook` 与 `handbook` 合并成一条申请，`all` 与非法名在弹审批前就明确报错。
- **兜住旧数据**：`canonicalScope` 与 grants 解析用 `normalizeScopeKey` 把 `custom:` 折回裸键，0.25.x 写下的幽灵授权读取时自动生效，不用手工清理；`SessionGrantsStore.add` 落盘前用 `isWellFormedScopeKey` 卡形态；`scopeDefaultName` 对已带前缀的键幂等，不再渲染成 `custom:custom:...`。
- **讲清楚**：注入的「记忆系统」常驻段新增作用域写法说明；`scope` / `memory_scopes.scopes` 的参数说明补「自定义作用域传裸名，展示名会自动归一」；`scope name must not contain ':'` 的错误补可操作提示。README 第 4 节补同口径说明。
- 测试：新增 scope 归一 / 展示幂等 / grants 形态守卫 / 旧数据折回 / 工具端到端归一 / 非法名与 `all` 拒绝等 8 个用例；全套 518 tests / 517 pass / 1 skipped（`multiprocess.test.ts` 需真起子进程）。

## 0.25.14 — 侧边栏给等待记忆审批的会话显示黄点 /「待审批」

- **问题**：范围外记忆审批以前只是插件自己画在 `conversation.input.dock` 的卡片；宿主的侧边栏会话列表并不认识它，所以工具在等审批时，那一行没有系统审批 / ask 工具那样的黄点，也不会被「待审批」水线自动顶出来。宿主这两类阻塞都来自 `ctx.uiSession` 的 pending-interaction 注册表（`dsh-client-ui-approval` 发 `kind:'approval'`，`dsh-client-ui-user-questions` 发 `kind:'question'`）。
- **做法**：客户端新增 `installApprovalPresence`，通过 `ctx.inject(['uiSession'], …)`（等 `uiSession` 就绪，不在 apply 里一次性取样）注册一个 pending-interaction domain；轮询轻量审批摘要，为每条待审批发布一个**合成 interaction** `{ sessionId, kind:'approval', key:'memory-approval:<id>', toolName }`，回答 / 超时后撤销。它**不是** `PendingApproval` 实例，所以宿主的审批卡不会抢着渲染，我们自己的审批卡仍是唯一 UI；但侧边栏黄点、紧凑文案「待审批」、悬停「等待审批」、会话水线提升、以及其它插件对 `uiSession.sessionStatus` 的读取，都和系统审批完全同构。按审批 id 增删，同一会话多条审批互不顶掉；点「拒绝 / 允许」后立即同步一次，不必等下一次轮询。
- **轻量接口**：`GET /memory/api/approvals?summary=1` 新增摘要口径，只回 `id / sessionId / tool / action / mode / createdAt / expiresAt`，不复制条目正文与查询语句；provider 新增 `pendingVisibilityApprovalPresence()`。旧 provider 没有该方法时回退完整列表，客户端只读 id + sessionId，兼容不破。
- **测试**：客户端新增「待审批发布成 approval 类型、空 sessionId 跳过、同一会话多条、回答一条只撤一条、卸载清空」用例；面板新增 `/approvals?summary=1` 的「无正文 / 按会话过滤 / grant mode / 旧 provider 回退」用例。

## 0.25.13 — 「绑定」点一下立即保存；绑定不再往上下文注入提示

- **绑定即存**：记忆权限浮窗里每个作用域的【绑定】按钮以前只是草稿，必须再点「保存」才落盘——用户点完绑定看不出任何反馈，很容易以为没生效。现在点一下就走新接口 `POST /memory/api/bindings` 立即保存（再点一次 = 解除绑定），按钮先乐观更新、失败回滚原状态并把错误显示在浮窗里；「绑定」按钮的 `title` 与浮窗提示行都写清「点一下就保存」。绑定是工作区级设置（本工作区新会话的默认可见范围），与浮窗里「勾选范围 / 可读 / 可写」那份会话级草稿无关，所以**不需要**先设草稿；点「保存」时仍会幂等带上一次绑定，旧客户端 / 老服务端按原逻辑照旧生效。
- **绑定不再注入上下文提示**：`setWorkspaceBindings` 以前会给当前会话排一条「记忆权限已更新」通知。但绑定只影响本工作区**新会话**的默认范围，当前会话自己读什么并没有变，这条通知只会让 Agent 误以为自己刚被重新授权 / 撤销。现在绑定变化**不注入任何提示**；可见范围 / 会话授权的变更照旧通知（`renderPermissionNotice` 不变）。
- **服务端**：`/bindings` 只写工作区绑定，**不动**会话可见范围（这和 `POST /visibility` 带 `bindings` 的语义不同——那条会同时重置 / 写入覆盖）。绑定校验抽成 `normalizeBindings`：只接受具体作用域键（拒绝 `all` / 当前项目 / 当前会话别名）、会话作用域不能绑到工作区、重复项去重，非法输入 400 `SCOPE_INVALID`，缺 `session` 400 `SESSION_REQUIRED`。
- 测试：客户端新增「点绑定即 POST /bindings（不点保存）、再点解除、失败回滚并报错」用例，改写原有「保存带绑定」用例（绑定 POST 与可见范围 POST 分开断言）；面板新增 `/bindings` 路由用例（立即落盘、不改会话覆盖、不排提示、空数组清除、非法输入 400）；`memory-local` 的工作区绑定用例补「绑定变化不往上下文注入提示」断言。全套 507 tests / 506 pass / 1 skipped（`memory-local/test/multiprocess.test.ts` 需真起子进程）。

## 0.25.12 — `memory_save.supersedes` 明确要求传「完整 id」

- **问题**：`supersedes` 的参数说明只有一句英文 `Record id this corrects/replaces`，没说要传完整 id。而检索 / 列表 / 摘要 / 规则索引里显示的 id 全是 **8 位短 id**（`shortId`），`memory_get` 也接受 8 位前缀 —— 模型很容易把短 id 直接塞给 `supersedes`；provider 那边是按 id **精确查找**目标记录（`records.get(id)`），短 id 必然查不到，只会得到 `SUPERSEDES_UNKNOWN`，报错里也没有提示「你用了短 id」。
- **口径**：`supersedes` 的 schema 说明改成明确的中文说明 —— 必须传**完整 id（36 位 UUID）**，不能传 `memory_search` / `memory_list` / 摘要 / 规则索引里的 8 位短 id；手头只有短 id 时先用 `memory_get` 取回（它结果里每段首行的 `[id]` 就是完整 id）。同时把语义写清楚：旧记录标记为「已修正」，默认退出检索 / 规则 / 自动召回，`memory_get` 仍可查历史。
- README 第 2 节「存一条记忆」补同一段说明；`SaveArgs.supersedes` 的注释同步（行为不变，仍是精确 id 查找，不会静默接受短 id）。
- 测试：`source/tool-memory/test/tools.test.ts` 增加守卫用例 —— `supersedes` 的说明里必须出现「完整 id」「8 位短 id」「memory_get」，防止以后再被改回一句模糊英文。全套 505 tests（新增 1）/ 504 pass / 1 skipped（`memory-local/test/multiprocess.test.ts` 需真起子进程）。

## 0.25.11 — 「记忆权限」浮窗里能直接看到真实键；摘要里的自定义作用域补 `custom:` 前缀

- **浮窗露出完整键**：显示名与真实键不一致时（项目别名 → 完整路径、会话短 id → 完整 uuid、自定义名 → 裸键），作用域行的名字下面多一行等宽小字，就是完整键。**不做手工截断**——键保持原样，放不下由 CSS 按容器宽度省略（`text-overflow:ellipsis`），窗口变宽就多显示几个字符。名义上相同（例如没有别名的项目作用域 `project:D:\w` 显示名就是键）则不再重复一行。
- **`title` 统一成「显示名 → 真实键」**：记录卡作用域徽标、记忆树节点、审批卡的作用域 pill、浮窗行名称的悬停提示都按这个格式（显示名与键相同时只给键）。项目作用域因此一眼能看出「别名是哪，路径是哪」。
- **摘要里的自定义作用域**：会话第一步注入的摘要 / 标签索引里，作用域是**紧凑分类词**（全局 / 项目 / 会话）；自定义作用域以前直接吐裸名字（`· handbook`），和分类词混在一起分不清，现在是 `custom:handbook`。
- **不改真实键**：键仍是 `global` / `project:<路径>` / `session:<完整 uuid>` / 自定义裸名，存储、配置、授权、绑定与历史记忆都不迁移，无需重建向量。
- 测试：新增「只有显示名与键不同才渲染键行」「键行靠 CSS 省略、不手工截断」「`scopeTitle` 的显示名 → 键格式」用例与 `.mem-scope-key` 的 CSS 断言；摘要标签用例补 `custom:` 断言；全套 504 tests / 503 pass / 1 skipped。

## 0.25.10 — 作用域名字统一带类型前缀（`global:` / `project:` / `session:` / `custom:`）

- **背景**：作用域名此前是「裸名字」——项目显示成 cwd、会话显示成短 id、global 显示成「全局」、自定义作用域显示成它自己的名字。列表里几种作用域混在一起时看不出种类；尤其 `global:` 与 `custom:` 完全没有前缀可依，因为这两种 scope 的**键本身就不带前缀**（`global` 是个关键字，自定义就是裸名字）。
- **口径**：展示名一律 `<类型>:<名字>` —— `global:全局`、`project:D:\repositories\dsh-memory`、`session:session-1a2b3c4d`、`custom:handbook`。前缀由**类型**决定（`memory-local` 的 `scopeTypePrefix` / `scopeDisplayName`），不猜键的形状；别名与标题只替换冒号后面那一段：`project:<别名>`、`custom:<别名>`、`session:<标题>(session-1a2b3c4d)`。
- **覆盖范围**：`/status` 的 label（面板作用域下拉、记录卡作用域徽标、记忆树）、`/visibility` 与 `/grants` 的作用域标签、「记忆权限」浮窗的每一行（本会话那行现在是 `session:当前会话`）、审计页的会话筛选与锁定会话 pill、审批卡上的作用域 pill（精确键退到 `title`）、以及 `memory_save` / `memory_search` / `memory_list` / `memory_get` / `memory_scopes` 的工具输出（`memory_scopes` 目录里自定义作用域此前渲染成 `自定义「handbook」`，现在是 `custom:handbook`）。
- **保持不变**：注入摘要里的作用域分类标签仍是「全局 / 项目 / 会话」（那是紧凑分类而不是名字）；面向 Agent 的「记忆权限已更新」通知仍用**真实 scope 键**（Agent 要拿它当键用）。
- 测试：新增 `scopeTypePrefix` / `scopeDisplayName` 的四类型单测（global 与自定义的键没有前缀、别名与标题只换名字段）、客户端 helper 用例；`/status` 的四种 label 断言与浮窗「当前会话」断言改成带前缀；全套 503 tests / 502 pass / 1 skipped。

## 0.25.9 — 会话作用域的短 id 改成前 16 位（以前全显示成「会话 session-」）

- **问题**：真机会话 id 以 `session-` 开头，那正好是 8 个字符。以前展示会话作用域时取「id 前 8 位」，于是每个会话作用域都渲染成同一个「会话 session-」——用户无法区分是哪个会话，等于没给 id。
- **口径**：统一改成会话 id 的**前 16 位**，形如 `会话 session-1a2b3c4d`；有会话标题时是 `标题(session-1a2b3c4d)`。规则集中在 `memory-local` 的 `sessionShortId` / `sessionScopeLabel`，服务端与客户端同口径。
- **覆盖范围**（凡是显示会话作用域名字的地方）：`/status` 的 label（面板作用域下拉、记录卡与记忆树）、审计页的会话筛选选项与悬停提示、审计页锁定会话的 pill、以及 `memory_save` / `memory_search` / `memory_list` / `memory_get` / `memory_scopes` 的工具输出。
- **保持不变**：「记忆权限」浮窗里本会话那一行仍是「当前会话」（0.25.8），标签里的裸 scope 键仍留在 `title`；注入摘要里的 scope 分类标签仍是「会话」（那是分类不是名字）。
- 测试：新增 `sessionShortId` / `sessionScopeLabel` 的单测（含 `session-` 前缀的真实 id、两个会话必须不同名、异常输入不抛错）、`/status` 真实前缀 id 的回退标签用例、以及客户端 helper 用例；改写三个受口径影响的既有断言。全套 502 tests / 501 pass / 1 skipped。

## 0.25.8 — 记忆权限浮窗不再被「回到底部」按钮盖住；本会话作用域叫「当前会话」

- **层级修正（浮窗曾被「回到底部」圆钮压住）**：宿主会话在 active 阶段给输入框所在的 composer seat 上了 `position:sticky + z-index:7`，那是一个独立的层叠上下文；浮窗写在它里面，`position:fixed` 也只在那个上下文里比较层级，永远压不过兄弟层 z-index:8 的「回到底部」按钮。现在浮窗通过 `react-dom` 的 `createPortal` 挂到 `document.body`，直接参与根层叠上下文的排序；`z-index` 从 80 提到 900（会话里的浮动件都在 100 以内，宿主自己的对话框 / 提示层是 1000 起，所以压得过前者、盖不住后者）。拿不到 `react-dom` 的宿主退回原地渲染，功能一致。
- **点外面关闭仍然正确**：portal 之后浮窗不再长在按钮那棵树里，outside-click 判定补了浮窗自己的 ref，点浮窗内部（搜索框、勾选框、保存）不会被当成「点外面」。
- **本会话作用域改名「当前会话」**：作用域列表里 `session:<本会话 id>` 那一行不再显示会话标题 + 短 id（或「会话 1a2b3c4d」），统一显示「当前会话」——面板本来就是给这个会话设权限，用户不需要对号入座。**只改本会话那一条**：目录里别的会话的 scope（有记录就会被发现）仍按标题 / 短 id 显示。搜索也走显示名，输入「当前会话」能直接筛到这一行；原始 `session:<id>` 仍留在名称的 `title` 提示里。
- 测试：新增「浮窗 portal 到 document.body」与「本会话作用域显示为当前会话、别的会话照旧」两个用例，并断言浮窗 `z-index:900`（高于会话浮动件 8 / 100、低于宿主弹窗 1000）；改写两个受显示名与排序影响的既有断言。`source/memory-panel/test/*` 53/53 通过，全套 54 个文件里仅 `memory-local/test/multiprocess.test.ts` 因沙箱禁止 spawn 子进程失败（真机全权限可过）。

## 0.25.7 — 记忆权限里整张作用域卡片都能点选

- **卡片整体可点**：「记忆权限」浮窗的作用域列表里，以前只有 16px 的勾选框和名称文字能点，点计数或行内留白没反应。现在整张卡片都能点——点名称、记录数、留白等同点勾选框（选中 / 取消勾选），鼠标移到卡片上就是可点击形态。行内的【绑定】/【可读】/【可写】按钮与勾选框仍各管各的：按钮点击不会再把卡片切换第二次（事件冒泡被拦掉），勾选框也不会被切换两下。
- **配套样式**：卡片 `cursor:pointer` + `user-select:none`，拖动卡片不会误触勾选或选中文字。
- 测试：新增用例覆盖「点卡片空白处勾选 / 取消勾选」「点按钮冒泡上来不重复切换」「点勾选框或名称只切换一次」「点绑定按钮不改勾选」，并断言卡片的 `cursor` / `user-select`；`source/memory-panel/test/*` 全绿。

## 0.25.6 — 按钮数字实时跟着授权变；关浮窗即丢弃草稿

- **数字不再要「开一次浮窗」才对**：0.25.5 把输入框按钮的数字改成「可见范围 ∪ AI 授权」，但授权只在浮窗打开时按 3 秒轮询，浮窗关着 Agent 刚审批到的权限进不了这个数字（表现为「数字没有实时变化」，要手动打开面板才更新）。现在会话在就轮询（3 秒一次、`document.hidden` 时跳过），按钮数字与 `title` 随授权自己变；换会话时先清空上一个会话的授权快照，避免数字串台。
- **草稿不跨「关闭浮窗」**：点浮窗外面 / Esc / 再点按钮关掉时，取消勾选留下的「AI·待撤销」标记、`grantError` 与勾选草稿一律丢弃，重开只显示服务端真值（没保存就还原，不记住草稿）。之前 `pendingRevoke` 留在内存里，重开后 AI 行仍挂着「AI·待撤销」，与「没保存就该还原」不符。
- 测试：新增两个用例——浮窗从未打开时按钮数字也从 1 变 2（挂载即拉 `/grants`，授权到位后数字自己更新）；取消勾选标「AI·待撤销」后不保存直接关掉、重开时勾选与气泡回到真值且计数回到 2。`source/memory-panel/test/*` 全绿；全套 496 tests（`multiprocess` 需真实子进程，沙箱内 EPERM，全权限下 4/4 通过）。

## 0.25.5 — AI 授权行用自己的样式；按钮数字与「已选」都把授权算进去

- **视觉区分**：AI 授权勾上的行不再套用用户选中行的实心蓝底 + 蓝边 —— 行用虚线边框 + 中性底色（`.mem-scope-item.ai`），勾选框用虚线描边、透明底、蓝色对勾（`.mem-scope-check.on.ai .box`），一眼能看出「这条是 AI 申请来的」而不是你自己勾的。
- **计数口径**：输入框按钮上的数字改为「可见范围 ∪ AI 授权」的作用域数（`accessibleCount`），按钮 `title` 同步；弹窗头部「已选」也改成当前勾选数（含 AI 授权，标「待撤销」的不算）。上一版把 AI 授权排除在计数外，和实际可读作用域不一致。
- 测试：用例断言有 AI 授权时按钮数字为 2、已选为 2、AI 行带 `ai` class；新增 CSS 断言（虚线边框 / 中性底 / 描边勾选框）。全套 494 tests / 493 pass / 1 skipped。

## 0.25.4 — 授权撤销与列表重排都改到「保存」之后；已选计数只算可见范围

- **取消勾选只是草稿**：勾选 AI 授权的行后取消勾选，不再立刻调用 `POST /memory/api/grants`；改成标记「AI·待撤销」气泡，点「保存」时才先撤销授权、再保存可见范围。再勾回去会恢复原状。
- **保存后才重排**：列表的「已勾选在上」按**保存过的状态**排序，草稿勾选 / 取消勾选期间顺序不动，保存后（重开面板）才按新状态重排。
- **计数口径**：面板头部的「已选」只统计你自己勾选的可见范围（与输入框按钮的范围数字同口径），AI 授权不算进去；授权只以勾选 + 气泡体现。
- **取消全选**：把可撤销的授权标记为待撤销，不立即撤销；继承自父会话的授权给出提示。
- 测试：改写两个面板用例——取消勾选不触发 `/grants`、气泡变「AI·待撤销」、顺序与计数不变；点保存后才 `POST /grants` + `POST /visibility`，且重开后按新状态重排；全套 494 tests / 493 pass / 1 skipped。

## 0.25.3 — Agent 授权改用「勾选 + AI 气泡」呈现，取消勾选即撤销

- **授权结果 = 勾选**：作用域被 Agent 申请并审批通过后，该作用域直接显示为**已勾选**（即使它不在你设置的可见范围内），列表里同样排在已勾选分组。浮窗打开期间每 3 秒刷新授权，Agent 刚拿到的权限不用重开面板就能看到。
- **「AI」气泡**：授权来的作用域在名称右边挂一个「AI」气泡，`title` 写明只读 / 可写；继承自父会话的标「AI·继承」。
- **取消勾选 = 撤销**：用户取消该作用域的勾选时，面板调用 `POST /memory/api/grants` 撤销这条授权，勾选与气泡一起消失，Agent 下一次 pre-step 收到「记忆权限已更新」。「取消全选」会一并撤销可撤销的授权；继承的授权撤销不了，会明确提示到父会话操作。
- **目录里已不可见的作用域**仍保留一行（「目录中已不可见」），取消勾选即可撤销对应授权。
- **保留 0.25.2 的收敛**：仍没有独立的「Agent 授权」行与浮窗上方解释文本；勾选、`可读 / 可写`（自己勾选的作用域才可调）与授权气泡并列在同一行。
- 测试：新增用例断言授权行显示为勾选 + AI 气泡、title 含权限文案、授权行参与「已勾选在上」排序，取消勾选走 `POST /grants` 且气泡消失；全套 494 tests / 493 pass / 1 skipped。

## 0.25.2 — 记忆权限浮窗只留「勾选作用域 + 可读 / 可写」，列表按勾选与字母排序

- **移除 Agent 授权 UI**：「记忆权限」浮窗不再显示「Agent 授权：只读 / 可写」行，作用域行只剩勾选 + 【绑定】/【可读】/【可写】；继承标记、「到父会话撤销」与「目录中已不可见」的保留授权行一并去掉。
- **移除多余解释文本**：删掉浮窗上方「勾选作用域 +『可读 / 可写』= …；行内『Agent 授权』= …」那段说明。
- **列表排序**：已勾选的作用域排在列表上方、未勾选的排在下面，组内按名称字母排序（中英文走同一份 key，用 `localeCompare` + 数字比较）；勾选 / 取消勾选后立即重排。
- **客户端减负**：面板不再请求 / 轮询 `GET /memory/api/grants`，也不再提供撤销入口，相关状态、定时器与样式全部删除；服务端 `GET/POST /memory/api/grants`、`grants/<session>.json` 与审批授予逻辑保持不变，授权仍按会话（含子 Agent 继承）生效并注入告知。
- 测试：client 浮窗断言不再出现「Agent 授权」「范围外例外」等文本、不请求 `/grants`，作用域行仍有勾选框 + 绑定 / 可读 / 可写三个状态按钮；新增排序用例（勾选的在上一组、组内字母序、取消勾选后沉下去）。全套 493 tests / 492 pass / 1 skipped。

## 0.25.1 — Agent 授权不再单列，直接标在作用域行内

- **复用同一条作用域记录**：去掉「记忆权限」浮窗里独立的「Agent 会话授权」区块。同一作用域只有一条，Agent 授权直接显示在对应作用域行的下方（`Agent 授权：只读 / 可写` + `撤销`），与勾选、`可读 / 可写` 并列，不再出现同一条作用域两处显示。
- **明确区分两种权限**：勾选 + `可读 / 可写` = 用户为本会话设置的**可见范围**（保存后生效）；行内「Agent 授权」= Agent 主动申请、用户审批过的**范围外例外**（仅本会话、可单独撤销、不影响勾选）。浮窗提示同步说明这层区别。
- **撤销体验不变**：行内撤销仍走 `POST /memory/api/grants`，撤销后行内立即消失；继承自父会话的授权标「继承」「到父会话撤销」；目录中已不可见的作用域以一行「目录中已不可见」保留授权，仍可撤销。
- 服务端接口与数据格式不变（仍为 `GET/POST /memory/api/grants`、`grants/<session>.json`）。
- 测试：client 浮窗断言授权与可读 / 可写状态按钮在同一作用域行内、撤销后行内实时消失；全套 492 tests / 491 pass / 1 skipped。

## 0.25.0 — 记忆范围面板改名「记忆权限」：Agent 授权实时可见、可撤销、统一注入

- **改名**：输入框按钮、浮窗标题、`title` / `aria-label` 与注册 label 统一从「记忆范围」改为「记忆权限」。
- **面板实时显示 Agent 授权**：浮窗新增「Agent 会话授权」区块，列出本会话由 `memory_scopes request` 审批得到的授权（作用域 / 只读或可写 / 授予时间 / 是否继承）。新增 `GET /memory/api/grants?session=`；浮窗打开期间每 3 秒轮询，Agent 刚申请到的权限无需重开面板即可看到。
- **支持撤销**：新增 `POST /memory/api/grants { session, id }` → `provider.revokeGrant()`，撤销后列表实时刷新；继承自父会话的授权标「继承」且在本会话不可撤销，避免误伤父会话。重复撤销返回 `GRANT_NOT_FOUND`（404），不会对历史条目重复写审计。
- **统一权限变更注入**：provider 新增 `takePermissionNotice()`（沿 `parentSession` 链取走，附当前有效授权快照）；`memory_scopes request` 授予与面板撤销各记一条变更，注入半边用 `renderPermissionNotice()` 把「可见范围变化 + 本次授权变更 + 当前会话授权」合并成一条「【记忆权限已更新】」user 消息（含撤销后需重新申请的说明，只描述权限、不含记忆正文）。原来的「记忆可见域已更新」通知并入这条消息。
- 测试：provider 的 `sessionGrants` / `takePermissionNotice` / 撤销幂等与父链继承；面板 `/grants` GET/POST 与 inherited；client 浮窗授权区块、3 秒轮询与撤销请求载荷；注入文案与 pre-step 渲染。全套 492 tests / 491 pass / 1 skipped。

## 0.24.1 — 修复 memory_scopes 注册失败导致 memory_get 一起消失

- **现象**：升级到 0.24.0 后，模型侧看不到 `memory_scopes`，连原本正常的 `memory_get` 也变成 `unknown tool`；`memory_search` / `memory_list` / `memory_save` / `memory_forget` 仍在。
- **根因**：`memory_scopes` 的 `requests` 参数用了嵌套对象 schema。DSH `defineTool` 的 authoring DSL 要求对象类型必须显式写 `additionalProperties`（嵌套对象的 `required` 也不在允许关键字里），注册期抛错 → 整个 tool-memory apply 中断，排在 `memory_scopes` 后面的 `memory_get` 没有注册。
- **修复**：`action="request"` 改为扁平参数 `scopes: string[]` + `permissions: ["read"|"write"][]`（作用于本次所有 scopes），不再使用 `object` / `properties` 参数；provider 的内部请求结构不变。
- **回归守卫**：新增测试，禁止任何 `memory_*` 工具参数出现 `type:"object"` / `properties`，避免同类 schema 再次把后续工具注册带崩。
- 验证：484 tests / 483 pass / 1 skipped；`npm run verify` BUILD OK。

## 0.24.0 — 作用域目录与用途元数据；自定义作用域原子初始化

- **作用域元数据（`<storeDir>/scope-meta/<sha1(scope)>.json`）**：每个作用域可以带一句话用途，独立于记忆记录——删光记录、记录被 supersede / 过期都不会丢。旧作用域没有元数据时按「未填写用途」处理，不做迁移、不要求补齐。项目别名仍以 `scopes.json` 为准。
- **自定义作用域创建（Agent 路径）必须说明用途**：`memory_save` 新增可选 `scopeDescription` / `scopeRule`。Agent 首次写入一个不存在的自定义作用域时缺 `scopeDescription` → `SCOPE_DESCRIPTION_REQUIRED`；提供后在同一次调用里原子完成：元数据先写 `pending`、写入初始事实（带 `initial: true`）、可选写一条初始规则（`kind: rule`，也带 `initial`）、最后转 `ready`。中途失败保留 `pending`，下次保存继续完成。面板 / 导入等没有 agent 上下文的路径不受强制。
- **新工具 `memory_scopes`（本版仅 `action="list"`）**：返回作用域名字 / 用途 / 来源 / 当前可读可写状态；范围外条目不返回记录数、不返回任何正文。`includeOutOfScope: false` 只看范围内，`limit` 默认 50。
- **统一授权判定（D2）**：新增纯函数 `authorize(request, context)`（`source/memory-local/src/authorize.ts`），`discover / read / write / delete` 共用一套规则；provider 的 `visibilityFilterFor`、`isRecordVisible`、`isScopeReadable`、`isScopeWritable`、`assertOperable` 与目录工具全部改为走它，工具层通过 `accessEvaluator(agent)` 一次解析、逐条判定，不再自己解释 `absolute / normal / none`。工具层只在 `requestable=true` 时发起审批；`absolute`、显式 `read:false` / `write:false`、作用域类型关闭都不产生审批卡，并给模型真实原因（新增 `withheld.reason='scope-disabled'`）。
- **会话授权 + 主动申请（D3）**：
  - 新增独立存储 `grants/<session>.json`（每个会话一个文件、原子写），与 `visibility/<session>.json` 的策略分开：只读 / 可写独立、可撤销、带 `scopeGeneration`（作用域删除重建后旧授权自动失效）、子 Agent 沿 `parentSession` 链继承。
  - `memory_scopes` 新增 `action="request"`：按统一授权判定逐条筛，已允许 / 已有授权 / 不可申请（`absolute`、显式 read/write 关闭、作用域关闭）都不弹卡；只有普通限制下的范围外条目进入审批。
  - 审批卡新增 `mode="grant"`：按 scope + 权限逐条勾选，**默认只勾只读**，写权限必须用户主动勾选；批准后写入本会话 grants，工具返回 `granted / already-allowed / already-granted / not-requestable / denied / timeout` 等逐项状态。
  - 一次性访问仍走 `memory_*` 的隐式 `allowed-once` 审批，不塞进申请工具；`workspace` / `global` 长期授权留给后续版本。
- **绝对限制语义写死**：`absolute` 下范围外作用域**目录可见**（名字 / 用途），但正文永不可读、不可写、`canRequestRead/Write` 恒为 false——**没有任何审批放行路径**；普通限制下范围外条目才标记「可申请」。
- **initial 正文（D5）**：`normal / none` 下 `memory_scopes list` 会带上每个作用域的初始化记录正文（`initial: true`，最多 3 条、每条截到 800 字），Agent 不必先申请就能读到“这个作用域主要放什么”；`absolute` 下连初始正文也不返回（用途仍可见）。
- **审批审计（D6）**：新增 `<storeDir>/approvals.jsonl`，记录 `requested / approved / denied / timeout / granted / revoked`，只写 scope、权限、工具、会话与理由，**不写记忆正文**；provider 暴露 `approvalAuditList()` 与 `revokeGrant()`，面板与诊断可直接消费。作用域显式删除的生命周期留到后续版本（当前没有“删除作用域”操作，grant 已用 `scopeGeneration` 防止同名重建复活）。
- **`initial` 来源标记全链路**：`memory_get` 的 `fields` 新增 `initial`，导出 / 导入、`reviseRecord` 修正版都会保留；旧记录缺省 = 非初始，绝不当作公开或授权凭据。
- **测试**：作用域元数据生命周期、目录在 normal / absolute / `customEnabled=false` 下的行为、缺失用途拒绝、原子初始化的初始事实与规则、`initial` 的 get / 导出 / 导入、目录工具契约与渲染。全套通过。

## 0.23.1 — 默认作用域显示为已绑定；绑定保存后可恢复

- **修复「绑定后重开又变成未绑定」的观感与保存范围**：
  - 默认可见范围自带的 **会话 + 项目 + global** 现在由 provider 的 `defaultScopes()` 明确返回，面板把它们显示为「绑定已开」且不可取消（`defaultBound`），只有额外作用域才需要点「绑定」。这解决了「默认的那几个作用域本来就是默认可见，却显示成未绑定」的困惑。
  - 客户端保存时**只提交额外绑定**（`bound && !defaultBound && !session:`），不会把默认作用域或会话作用域写进 `bindings`；服务端仍拒绝会话作用域绑定。
  - `GET /memory/api/visibility` 新增 `defaultScopes` 与每个目录项的 `defaultBound`；`bindings` 仍是显式绑定的额外作用域。旧服务端没有 `defaultScopes` 时客户端按会话 / 项目 / global 兜底。
- **注意（本次「保存后又变未绑定」的根因）**：0.23.0 安装后，客户端 bundle 已更新（所以能看到绑定按钮），但宿主进程仍是 14:05 启动时加载的旧服务端代码，旧 `POST /visibility` 会忽略 `bindings`，只保存会话可见范围。**升级到 0.23.1 后需要重启一次 DSH**（或让插件管理器真正重载服务端），绑定才会落盘到 `<storeDir>/bindings/<hash>.json`；之后重开面板会从 `GET /visibility` 恢复。
- 测试：默认 / 额外绑定的服务端载荷、客户端按钮默认锁定、只提交额外绑定、`defaultScopes` 不包含额外绑定。全套通过。

## 0.23.0 — 修正版编辑与记录页筛选；作用域绑定 / 可读 / 可写状态

- **编辑记忆 = 新建修正版（不再原地修改）**：
  - 面板 `POST /memory/api/update` 改为调用 provider 的 `reviseRecord()`：新建一条记录、把 `supersedes` 指向旧记录，旧记录内容与元数据保持原样。
  - 内容、类型、标签、重要度、触发词、过期时间都按提交值写入新记录；内容为空 / 超长 / 命中凭据扫描时的行为与 `memory_save` 一致。
  - 返回 `{ record, superseded }`；`/records` 反查 `supersededBy`，旧记录仍可 `memory_get` / 面板历史查看，检索默认隐藏。
- **记录页「是否被修正」筛选**：默认「隐藏已修正」；可切到「显示全部」「只看已修正」。审计 / 审批跳转过来的目标记录即使被隐藏也会补一张卡并展开。
- **每个作用域的【绑定 / 可读 / 可写】状态按钮**：
  - **绑定**是工作区级：写入 `<storeDir>/bindings/<hash>.json`；同一工作区里没有显式覆盖的会话，默认范围额外包含已绑定作用域（`resolveReadScopes` / `visibilityPolicy` 同口径）。会话作用域不可绑定。
  - **可读 / 可写**是会话级、独立生效：`read:false` 的作用域不进入读取集合，搜索命中 / `memory_get` 返回 `withheld.reason='read-disabled'` 且不会发起审批；`write:false` 的保存 / 删除直接拒绝并返回 `SCOPE_READ_ONLY`。
  - 状态按钮与 `Scope visibility` 一起提交：`visibility.scopes[{ scope, read?, write? }]` + `bindings: string[]`；只落 `false`，旧文件 / 旧客户端默认都可读可写。
- **失败回复讲真实原因**：绝对限制下被挡住的读取 / 写入 / 删除不再伪装成「不存在」。
  - 读：`memory_search` / `memory_list` / `memory_get` 返回 `withheld.reason='absolute'`；被挡住的 id 不再进 `missing`，渲染层提示「绝对限制，不会发起审批」及调整方式。
  - 写 / 删：工具返回 `VISIBILITY_ABSOLUTE`（绝对限制）或 `SCOPE_READ_ONLY`（可写开关关闭）；普通限制的拒绝 / 超时 / 无法审批保持原有真实原因。
- **测试**：provider 的 read/write 开关、工作区绑定持久化与默认范围、`reviseRecord` 修正链、`/update` 旧记录保留、记录页筛选、状态按钮与 POST 载荷、绝对限制 `withheld` / 删除错误原因。全套通过（441 tests / 0 fail）。

## 0.22.3 — 审批卡高度与宿主同口径，矮窗口也给列表留空间

- 0.22.2 把详情行锁成 `flex:none` 后，矮窗口里 `max-height: min(--dsh-composer-text-max-height, 46vh)` 那层 `46vh` 会让头部占满高度、条目列表只剩十几像素（437px 高窗口实测 ~18px）。
- 审批卡 body 改为只受 `--dsh-composer-text-max-height` 约束（与宿主 `dsh-client-ui-approval` 同一口径），不再叠 `46vh`；同样窗口下列表恢复到 ~181px（headless Chrome 实测）。
- 测试：CSS 断言锁定 `max-height:var(--dsh-composer-text-max-height,…)` 且不再出现 `46vh`。

## 0.22.2 — 修复审批卡不显示 Agent 查询 / 说明

- **现象**：审批条目一多（例如 18 条）时，审批卡里只看到标题、提示和条目列表，`Agent 查询` 与 `Agent 说明` 两行完全消失。
- **根因**：`.mem-approval-command` / `.mem-approval-desc` 带 `overflow:auto`。在 flex 列布局里，非 `visible` 的 `overflow` 会把自动最小尺寸变成 0；条目列表的自然高度很大，把 `.mem-approval-body` 顶到 `max-height` 后，flex 按基准尺寸分配收缩量，这两行被压成 ~1px（headless Chrome 实测 1.06px / 1.02px）。
- **修复**：给 `.mem-approval-headline` / `-hint` / `-command` / `-desc` / `-bulk` 全部加 `flex:none`，只允许 `.mem-approval-list` 收缩并滚动。headless Chrome 实测修复后两行高度 20px / 19.4px。
- **测试**：CSS 回归断言锁定五行 `flex:none` 与列表 `min-height:0`；面板渲染用例照旧。全套通过。

## 0.22.1 — 审批卡可折叠、整行点击选中

- **审批卡可折叠**：strip 右侧新增「折叠 / 展开」按钮。折叠只收起详情（标题、说明、查询、条目列表），strip 与「拒绝 / 允许」动作行保留，折叠状态在 strip 上显示「已选 N/总数」，不必展开就能审批。切换会话或新审批进来时默认展开。
- **整行点击选中**：读审批的记忆条目整行可点 —— 点勾选框、记忆 ID 以外的任何位置都会切换该条选中状态，不需要精确点中小勾选框。点记忆 ID 仍是跳转面板「记录」页；勾选框与 ID 按钮都 `stopPropagation`，不会误触选中。条目 hover 有边框 / 底色反馈与「点击选择 / 取消」提示。
- **测试**：整行点选、折叠后详情隐藏但动作行可用、再次展开恢复。全套通过。

## 0.22.0 — 审批卡全选/取消全选、点 ID 跳面板记录页、工具新增 description

- **审批卡支持批量勾选**：逐条勾选之外新增「全选 / 取消全选」，并显示「已选 N / 总数」；全选后按钮仍是「允许一次」（提交时不带 `allowedIds`），取消全选后允许按钮禁用（要拒绝请点「拒绝」）。
- **点记忆 ID 跳面板**：审批卡里的记忆 ID 变成按钮，点击后打开记忆面板「记录」标签页、选中并滚动到该条、自动展开（复用 `dsh-memory:record-focus` 焦点总线；列表里没有该条时用审批载荷里的快照补一张卡）。写 / 删审批的合成条目不是真实记录，ID 保持纯文本。
- **工具新增 `description`（普通限制下必填）**：五个 `memory_*` 工具都新增 `description` 参数（一句话说明这次调用要做什么）。当本会话生效的「记忆范围」限制等级为**普通限制**（默认）时，省略或空白会被 `DESCRIPTION_REQUIRED` 拒绝；绝对限制 / 无限制下可省略。拿不到会话上下文的调用（老宿主 / 面板直调）不强制。
  - 审批弹窗展示 `Agent 说明：<description>`，与查询关键词一起给用户判断依据。
  - `requestOutOfScope` 的输入与 pending 视图新增 `description`；`/memory/api/approvals` 原样返回；系统提示策略段同步说明这条口径。
- **`memory_search` 去重 ID 单独成块**：上下文去重导致只回记忆 ID 时，这些裸 ID 与带摘要的条目之间空一行（不再看起来像上一条的续行）；末尾仍保留「摘要因上下文去重被省略」提示。
- **测试**：审批卡全选/取消全选、description 展示与 ID 跳转焦点；普通限制下缺 `description` 拒绝 / 提供后随审批载荷传递；绝对限制 / 无限制不强制；去重 ID 与摘要条目之间的空行。全套通过。

## 0.21.0 — 审批卡进会话内、逐条允许；memory_search / memory_list 上下文去重

- **范围外审批卡重做（行为 + 样式对齐系统权限审批弹窗）**：
  - 注册位置从 `shell.overlay`（全局 fixed 浮层）改为 `conversation.input.dock`（会话作用域的输入框上方）。审批**只在发起它的那个会话里显示**：切到别的会话看不到，也不会盖住设置页 / 别的会话；组件按标准 `sessionId` prop 轮询 `/memory/api/approvals?session=…`。
  - 版式照抄宿主 `dsh-client-ui-approval` 的审批卡：警告色 strip（「等待审批」+ 工具名）、`mem-approval-body` 标题 / 查询语句、右对齐的「拒绝 / 允许」动作行；卡片宽度、圆角、底色、阴影、strip 配色都使用与系统审批卡同一批主题 token（`state-warn-secondary` / `state-warn-tertiary` / `dsw-radius-xl` / `specific-input-major` / `dsw-shadow-lv2`，缺变量时带同色回退）。Enter = 允许、Esc = 拒绝（焦点在卡片内）。
  - **逐条允许**：读审批默认全选，可以取消其中一条或多条，按钮变成「允许选中的 N 条」；全选时仍是「允许一次」。工具侧按 `{ outcome: 'allowed-once', allowedIds }` 只放行勾选的 id，其余条目计入 `withheld: { count, reason: 'partial' }` 并渲染真实原因；写 / 删审批是单条，不显示勾选框。
  - provider：`requestOutOfScope()` 返回 `{ outcome, allowedIds? }`（老的字符串返回仍兼容）；`answerVisibilityApproval(id, outcome, allowedIds?)` 会丢弃不属于本次请求的 id；全选退化为不带 `allowedIds`（= 全部允许，包括超过浮层展示上限的条目）；空勾选按拒绝处理。面板 `POST /memory/api/approvals` 接受 `allowedIds`，非数组报 `APPROVAL_IDS_INVALID`。
- **memory_search / memory_list 的上下文去重**：
  - 注入半边的会话去重状态新增 `summary_injected`（`memory_search` 返回摘要 / `memory_list` 返回正文分别记 `summary_injected` / `content_injected`），持久化状态 code = 3；`markHint` 不再把摘要 / 正文降级成标签。
  - 注入半边新增 `memoryContextDedup` 服务（`ctx.provide`）：`seen` / `markSummary` / `markContent`。工具半边在**每次执行时**惰性 `ctx.get`（不在 apply 里取样），拿不到就自然退化为不去重。
  - 规则：同一条记忆、同一 `updatedAt` 版本已经以摘要或正文进入过上下文 → `memory_search` / `memory_list` 只回记忆 ID；内容更新（版本变化）→ 照常返回摘要 / 正文并记住新版本。
  - 返回文本在去重发生时追加固定提示：「本次请求部分记忆摘要因上下文去重机制被省略，若要获取完整内容请使用 memory_get」。`memory_get` 不去重（显式取正文）。系统提示策略段同步说明这条口径。
- **测试**：InjectionState 的 summary/seen/降级保护；工具层 search/list 的二次去重、版本更新重新返回、逐条允许与 `partial`；面板 `allowedIds`（部分 / 全选 / 空）；客户端审批卡按会话过滤 + 逐条勾选 + 提交 `allowedIds` + 样式 token 断言。全套 429 通过 / 1 跳过。

## 0.20.0 — 写入护栏、真实失败原因、默认记忆范围、按钮边框表达限制等级

- **默认记忆范围（新会话）**：以前没有显式覆盖 = 完全不限制；现在没有显式覆盖时按默认设置生效：**当前会话 + 当前项目 + global** 三个作用域 + **普通限制**。`visibilityPolicy()` 因此永远返回一份策略，并带 `source: 'explicit' | 'inherited' | 'default'`。
  - 默认策略下普通检索只搜这三个作用域，不会每次都弹审批；显式 `scope:'all'` 或 `memory_get` 命中范围外记录时才发起审批。
  - `visibleScopes()` 语义不变（只代表**显式**覆盖），注入半边的 `inject.extraScopes` / fork 父会话召回不受默认策略影响。
- **写入护栏（可见范围 = 可操作范围）**：`memory_save` / `memory_forget` 与读取共用同一份可见域。
  - `absolute`：范围外写入报「作用域 … 不存在或不可写」，范围外 id 删除按「不存在」处理，范围外按 query 删除静默无匹配 —— 都不暴露可见域配置。
  - `normal`：范围外写入 / 删除先向用户发一次审批（浮层区分读 / 写 / 删）；拒绝、超时、无法审批各自返回真实原因（`VISIBILITY_REJECTED` / `VISIBILITY_TIMEOUT` / `VISIBILITY_UNAVAILABLE`）。
  - `none`：不限制。没有会话上下文的调用（老宿主 / 无 `exec`）不启用护栏。
  - provider 层同样守一道：有 `agent` 且未审批时 `save` 直接拒绝（`SCOPE_NOT_WRITABLE` / `VISIBILITY_APPROVAL_REQUIRED`）；面板写入不带 agent，仍是用户本人的操作。
- **失败信息讲真实原因**：工具结果里的 `withheld` 改为 `{ count, reason: 'rejected' | 'timeout' | 'unavailable' }`，渲染层把原因写进模型可见文本（「用户拒绝了本次访问」「审批在 5 分钟内没有得到答复」「当前环境无法发起审批」）。
  - `absolute` 不再产生 `withheld`，也不再把显式询问范围外 scope 变成 `SCOPE_NOT_VISIBLE` 报错 —— 一律视为不存在。
  - 审批超时与用户主动拒绝已区分：provider 的超时返回 `'timeout'`（以前和拒绝一样）。
- **记忆范围按钮**：数字 = 生效作用域数量；边框样式 = 限制等级：**绝对限制 = 橙黄（`state-warn-primary`）实线**、**普通限制 = 蓝色（`state-business-primary`）实线**、**无限制 = 灰色虚线**；`title` 里写明「已设置 / 使用默认 / 继承父会话 + 数量 + 等级」。
- **审批浮层**：区分读取 / 写入 / 删除三种动作（标题、说明文案），写入审批直接展示将被写入的内容。
- **可见域通知**：恢复默认的注入文案改成「默认 = 会话 + 项目 + global + 普通限制」，并说明写入 / 删除也受同一份可见域约束。
- 测试：默认策略与默认检索不弹审批、显式 all 的审批 / 拒绝 / 超时、写入与删除护栏（三档 × 工具层与 provider 层）、`withheld` 渲染文案、按钮三档边框与数字。

## 0.19.2 — 深色模式下勾选框 / 保存按钮配色修正，浮窗再收紧

- **根因**：宿主深色主题里 `--dsw-alias-brand-primary` 是近白色；0.19.1 把它当填充色，导致选中的勾选框变成白块（勾不可见）、保存按钮变成白底白字。
- **修正**：勾选框选中态、保存按钮、限制等级选中态改用 `--dsw-alias-state-business-primary`（亮色 #4176e6 / 暗色 #7aaaff）；勾/按钮文字用可翻转的 `--dsw-alias-label-primary-foreground`（亮色白、暗色深），两种主题下都有足够对比度。
- 未选中勾选框：底色用 `label-primary` 5% 的轻填充，边框用 `label-secondary` 52% 混 `border-l1`，深色下不再是几乎看不见的空框。
- 选中行 / 等级卡的边框与底色也统一成 business-primary 的淡色，避免深色主题里出现白色描边。
- **高度收紧**：滚动列表 `max-height` 从 `min(300px,40vh)` 降到 `min(220px,32vh)`；浮窗整体从 `min(600px,80vh)` 降到 `min(520px,72vh)`，padding 14→12。
- 测试：CSS 断言锁定 business-primary + primary-foreground 的组合与新的高度上限；用 headless Chrome 在深色 token 下渲染确认勾选框、保存按钮、等级卡的对比度。
- 重新构建并发布；0.19.1 的结构与行为不变。

## 0.19.1 — 记忆范围按钮常驻数字、默认范围预选、取消类型限制、深色模式与阴影收敛

- **按钮只显示数字**：去掉「记忆可见域」文字，保存/继承后只显示当前生效的作用域数量；有显式覆盖时仍然高亮，完整说明放在 `title` 里。
- **打开会话就加载**：按钮挂载时（以及 `sessionId` 变化时）就请求 `GET /memory/api/visibility`，不再需要先点一次按钮才知道这个会话的范围。
- **默认范围预选**：没有显式覆盖时，面板按服务端返回的 `defaults`（会话 + 项目 + global）预选；服务端目录里缺这些 scope 时客户端会自己补齐，不会再出现「一打开什么都没选」。
- **取消记忆类型限制**：移除浮窗里的类型 chips；`POST /visibility` 不再写入 `kinds`，provider 在规范化 / 读取旧配置时也忽略 `kinds`。0.19.0 的 v2 文件仍可读，只是类型白名单不再生效；同一作用域下所有类型都可读。
- **深色模式**：浮窗、等级按钮、勾选框、类型说明、审批卡的背景 / 边框 / 文字全部走宿主主题 token；去掉只在浅色下协调的白色内阴影，深色主题下对比度正常。
- **阴影收敛**：浮窗与审批卡的投影从 `0 22px 60px` 级别收紧为 `0 10px 26~28px`，去掉明显的大面积阴影；面板宽度从 360 收到 340。
- **测试**：按钮挂载即加载、只显示数字、默认范围预选（含服务端目录缺失时的补齐）、保存只带 scope、后端忽略 kinds、类型限制取消后的 search/get 行为、旧配置兼容。

## 0.19.0 — 记忆可见域 2.0：按类型收窄 + 三档限制 + 范围外审批 + 浮窗重做

- **可见域从「作用域白名单」升级为「作用域 × 记忆类型 × 限制等级」**：每个作用域可以只允许部分 `kind`（例如 `global` 仅 `rule`、当前项目仅 `fact`）；限制等级三档：
  - `absolute` 绝对限制：范围外一律查不到，工具内部命中也不返回；
  - `normal` 普通限制（新默认）：范围外命中时由工具向用户发起一次审批；
  - `none` 无限制：不做范围过滤（选择保留，供下次切换）。
- **会话级持久化保持并升级**：`<storeDir>/visibility/<session>.json` 改为 v2（`scopes: [{ scope, kinds? }] + level`）；0.18 的 v1 文件按「绝对限制 + 全部类型」读取，升级不放开旧范围。「恢复默认」删除文件。
- **范围外访问审批**：
  - `memory_search` / `memory_list` / `memory_get` 在普通限制下把范围外命中交给用户审批；工具等待期间会在界面底部显示审批浮窗（查询关键词、工具名、范围外记忆摘要）。
  - 浮窗里的记忆 ID 悬浮 350ms 显示完整内容浮窗（复用审计详情的 `.audit-tip` 行为与样式）；点击 ID 跳到「记录」页并展开卡片。
  - 「拒绝 / 允许一次」二选一；允许一次只对本次调用生效；拒绝或 5 分钟超时按拒绝处理；调用被中止时立即释放，不留下悬浮的待审批。
  - 工具结果新增 `withheld: { count, reason }`（不泄露正文），让模型知道有命中被可见域挡住。
- **可见域变更注入上下文**：面板保存后，下一次 `agent/pre-step` 以 user 消息注入「记忆可见域已更新」，列出作用域 / 类型 / 限制等级与后续行为要求；子 Agent 也会收到父会话的变更。
- **注入侧按类型收窄**：摘要、每轮召回、硬性规则、流程索引都按可见域的类型白名单过滤，避免「只允许 global 的 rule」之后又从别的类型召回正文。
- **浮窗面板 UI 重做**：
  - 按钮在保存过范围后显示「记忆可见域 n」；
  - 毛玻璃背景（半透明 + `backdrop-filter`，不支持时退回实心底），不再透出底下的输入框；
  - 自定义勾选框与类型 chips（不再使用原生 checkbox）；
  - 作用域搜索、全选 / 取消全选；列表最大高度 `min(300px, 40vh)`，超出在浮窗内滚动；
  - 「恢复默认」与「保存」按钮重新设计（次级描边 / 品牌渐变主按钮），并保留三档限制等级的说明文字。
- **面板 API**：`GET/POST /memory/api/visibility` 返回/接受 v2 结构（同时兼容 0.18 的 `{ scopes: string[] }`）；新增 `GET /memory/api/approvals?session=` 与 `POST /memory/api/approvals { id, outcome }`；`GET /visibility` 额外返回每个作用域的类型统计与已知类型目录。
- 测试：v1→v2 兼容、按类型过滤（search / list / get / 注入）、三档限制（绝对 / 普通审批 / 无限制）、审批队列与回答幂等、可见域变更通知、浮窗按钮渲染与保存请求、审批浮层注册。

## 0.18.0 — 会话级「记忆可见范围」+ 规则注入带 ID / 摘要说明

- **输入框新增「记忆范围」按钮**：挂在宿主 `conversation.input.right` 槽（会话输入框工具行右侧），点开按当前会话列出可选作用域（当前会话 / 当前项目 / global / 自定义），勾选后立即生效。有覆盖时按钮显示「记忆 N」并高亮。
- **可见范围是会话级白名单**：本会话的 Agent 及其子 Agent 只检索、只注入、只 `memory_get` 勾选范围内的记忆。
  - `memory_search` / `memory_list` 的默认集合与 `scope:'all'` 都收窄到白名单；显式询问范围外的 scope 返回 `SCOPE_NOT_VISIBLE`。
  - `memory_get` 按 id 取正文时也会过滤：范围外记录的正文不会被取出（`missing` 里照常报告）。
  - 召回 / 摘要 / 规则 / 流程索引 / 行为召回都走同一份 `resolveReadScopes`，不需要分别改。
  - 显式可见范围设置后，`inject.extraScopes` 与 fork 父会话都不再撑大读取集合；空数组保持为空。
- **子 Agent 继承**：子 Agent 的 session scope 继续映射到父会话；可见范围沿真实会话 id + `parentSession` 链向上查找，根会话设置一次即可覆盖整棵子 Agent 树。子 Agent 自己再设置只影响它自己。
- **持久化**：覆盖按会话写到 `<storeDir>/visibility/<session>.json`（临时文件 + rename），与记忆数据同目录；没有文件 = 使用默认三路集合。「恢复默认」删除文件。
- **面板 API**：新增 `GET /memory/api/visibility?session=<id>` 与 `POST /memory/api/visibility { session, scopes: string[] | null }`，返回自己的覆盖 / 实际生效集合 / 是否继承 / 可勾选目录；`scopes` 必须是具体作用域键，空数组与 `all` / 裸 `project` / 裸 `session` 会被拒绝。
- **硬性规则带 ID 并标注摘要**：系统提示「硬性规则」段与新规则增量块每行改为 ``- `<8位id>` <正文摘要>``；段头明确说明注入的是摘要，需要完整规则时用 `memory_get` 按 ID 取全文。规则去重仍按整行比对，格式变更会在旧会话触发一次全量提醒（带上了 ID，属于预期的一次性迁移）。
- 测试：provider 覆盖解析 / 子 Agent 链式继承 / scope 开关过滤 / 落盘重读、工具层白名单（search / list / get / all / 显式 scope）、面板 GET/POST /visibility、输入框按钮渲染与保存请求、规则行格式与段头文案、注入范围不被 extraScopes 撑大。

## 0.17.1 — memory_save 成功即把这条记忆记为「正文已注入」

- **现象**：在同一个会话里 `memory_save` 成功后，下一轮（或同一轮后续步骤）的召回会把刚保存的那条记忆再注入一遍，然后再被会话级去重标记。实况样本：某会话 turn 1 末尾保存一条发布记录，turn 2 第一步的召回又把它作为「相关记忆」塞回上下文，之后同一条再也不出现。
- **根因**：0.16.1 只把 `memory_get` 取正文记成 `content_injected`；`memory_save` 的正文其实也进了上下文 —— 写入语句就是模型产出的 `tool/call` 参数 —— 但保存路径没有写会话注入状态，于是下一次召回把它当成「还没注入过的新记忆」。
- **修复**：`session/event` 里跟踪 `memory_save` 的 `callId`；`tool/result` 成功、且能从结果里解析出记录 id 时（`getByIds` 再校验存在性），把该记录按 `updatedAt` 记为 `content_injected`。
  - 只按 UUID 形态解析记录 id，不依赖结果文案，本地化 / 措辞改动不会让去重失效。
  - 保存失败 / 被拒绝不标记；记录之后被更新（`updatedAt` 变化）仍会重新评估并重新注入。
  - 去重标记独立于 `autoRecall` 开关，和 `memory_get` 的口径一致；compaction 时随会话状态一起清空。
- **审计**：保存成功时写一条 `kind=lifecycle / stage=content_pinned / reasonCode=saved_in_context` 事件（带 `operationId` = 这次 save 的 callId、`selected.contentIds`），面板按记忆 id 能查到「它为什么后面被去重跳过」。
- 回归测试：结果解析（保存 / 去重命中 / 非中文文案 / 无 id）、成功后下一次召回被去重且审计可见、保存失败不标记、版本变化重新注入、去重命中同样标记。

## 0.17.0 — 会话去重状态持久化到工作区 `.dsh/dsh-memory`

- **状态现在可以跨插件重载 / 宿主重启恢复**：`InjectionState` 可按会话挂一个持久化 store，首次接触会话时读一次盘，之后写入由 store 合并。
- **位置**：`<会话工作区>/.dsh/dsh-memory/sessions/<session>.jsonl`。只存记录 id、状态、版本（`updatedAt`）和时间戳；**不存正文，也不存查询**（避免把凭据写进状态文件）。
- **运行效率**：JSONL 增量日志 + 默认 250ms 合并窗口，一次召回/摘要的多次标记只 append 一行；写延迟与状态大小无关。轮末与插件卸载会强制 flush。
- **存储效率**：行数 / 字节超过阈值时 compact 成一行快照，用临时文件 + rename 原子替换；每个工作区默认保留 30 天、最多 1000 个会话文件，首次接触该工作区时清理一次。
- **容错**：目录不可写、文件损坏、写盘失败都只退化为内存去重并告警一次，绝不阻断注入链路；`compaction` 清空状态时同步删掉对应文件。
- **接线**：`session/event` 与 `agent/pre-step` 都会在第一次拿到 `header.cwd` 时挂载 store；拿不到工作区时保持纯内存。配置项 `sessionState.{enabled,dir,debounceMs,maxAgeDays,maxFiles}` 可覆盖，默认开启并写到工作区。
- 回归测试：JSONL 往返、合并写一行、阈值 compact、evict 同步、remove/坏行容错、30 天清理、异常 sessionId 安全文件名；以及 `apply` 层“重载后仍去重、记录更新后重新注入”的端到端用例。

## 0.16.2 — memory_get 去重的审计与端到端覆盖

- **补审计缺口**：所有候选都被会话级去重时，`renderRecallBlock` 返回 `null`，`dedupIds` 没有写进结果，审计只能看到 `dedupSkipped` 数量、看不到具体跳过了哪些 id。现在 `dedupIds` 在“全部去重”和“预算省略”路径上也会返回。
- **端到端测试**：新增真实 `session/event` 链路测试（`tool/call` → `tool/result` → `injectionState` → 下一次 pre-step）：
  - `memory_get` 取正文后，下一次普通召回不再追加同一条消息，审计能列出被去重的 id；
  - 记录 `updatedAt` 变化后，下一次召回重新注入新版本；
  - 只取 `summary` 时不算正文，仍可通过召回补全文；
  - 自动召回关闭时去重标记仍然生效。
- 语义保持不变：`memory_get` 默认和显式 `fields: ["content"]` 都显示完整正文；只有正文进入上下文才记为 `content_injected`。

## 0.16.1 — memory_get 取正文也参与会话级去重

- **补上去重缺口**：0.16.0 把正文入口从 `memory_search` 移到 `memory_get` 后，工具读到的正文没有记进会话注入状态，后续普通召回 / 摘要 / 自动召回仍可能把同一条记忆再塞一遍。
- 现在 `memory_get` 的 `tool/result` 会被解析：`fields` 省略或包含 `content` 时，把结果里的记录 id 记为 `content_injected`（按 `updatedAt` 版本去重）。只取 `summary` / `tags` / 元数据时不标记，正文仍可被召回。
- 去重标记独立于「自动召回」开关：即使行为信号召回关闭，普通每轮召回也会跳过已取过正文的记录。
- 解析同时兼容渲染文本（`[id]` 行首）和结构化 JSON（`records[].id`）；正文里普通的方括号文本不会被误认成 id，最终还会用 `getByIds` 校验一次。
- 回归测试：`fields` 是否含 content 的判定、文本/JSON 两种结果解析、写入 `content_injected` 后同会话召回被去重、版本变化允许重注入、另一会话不受影响。

## 0.16.0 — memory_search 只回印象，memory_get 按字段取

- **`memory_search` 不再返回正文**：每条结果只给 8 位 id、作用域、类型、标签和一段短摘要（默认 160 字），避免一次检索把整篇记忆塞进上下文。摘要长度可用 `summaryChars` 调整（20~2000）。返回结构从 `content` 改为 `summary`，正文统一走 `memory_get`。
- **`memory_get` 新增 `fields`**：可选择性地取 `content` / `summary` / `scope` / `kind` / `tags` / `importance` / `createdAt` / `updatedAt` / `expiresAt` / `triggers` / `supersedes`。省略时保持旧视图（`content + scope + kind + tags`）；`id` 始终返回。未知字段明确报 `FIELDS_INVALID`，空列表报 `FIELDS_EMPTY`。`summary` 支持 `summaryChars`（默认 160，20~2000）。
- 渲染逻辑抽到不依赖宿主的 `tool-memory/src/render.ts`：检索一行一条、取记录时按 fields 拼元数据，只取元数据时不输出正文行；单测直接断言模型看到的文字。
- 提示文案同步：系统提示的「记忆使用策略」、会话摘要页脚、旧式召回头部都改为“先 `memory_search` 定位、再 `memory_get` 取正文”，不再让模型去 `memory_search` 里找原文。
- 回归测试：搜索不带正文、摘要截断与上下界；`fields` 的选择性取用 / 逗号字符串 / 未知字段 / 空列表 / missing；默认视图不变；搜索与取记录的文本渲染格式。

## 0.15.2 — 导出 / 导入保留流程触发词与状态过期时间

- 0.15.0 / 0.15.1 新增的 `triggers` 与 `expiredAt` 之前没有进入 `exportAll`，导出再导入会把流程触发词丢掉、把状态记忆重新当成新状态（TTL 重算）。现在两者都随纯文本导出往返；`expiredAt` 导入时作为绝对时间写回，不再重算 TTL。
- 回归测试：状态记录的 `expiredAt` 与流程的 `triggers` 导出 → 导入到另一个 store 后逐字段一致。

## 0.15.1 — 流程索引：procedure 目录进入系统提示

0.15.0 的流程记忆只能等模型主动 `memory_search`。这一版把「这个工作区有哪些流程」提前放进系统提示，
但仍不复制正文：

- 新增 `kind=procedure` 的**触发词** `triggers`（工具名 / 关键词 / 路径；缺省用 `tags`），`memory_save` 与面板新建 / 编辑都可写。
- 系统提示新增 `memory:procedures` 段：当前工作区的流程总是可见；其他作用域的流程必须命中
  本轮用户消息、本会话最近用过的工具名或当前项目路径。每行只写 `id · 触发词 → 标题`，
  模型需要细节时用 `memory_get` 取全文。
- 条数（默认 10）与 token 预算（默认 500）可调；没有命中项时不注入；退役 / 过期流程不出现。
- 面板设置新增「流程索引」开关；记录详情展示触发词。
- 回归测试：工作区流程无条件出现、全局流程按 query/tool 触发、无关流程不出现；条数 / 预算 / 空结果；退役与过期过滤；系统提示 section 与 pre-step 的查询上下文连通。

## 0.15.0 — 去重与时效：退役记录默认隐藏、规则不进摘要、信号每轮一次、状态记忆

这一版先解决评审里最扎眼的两件事：**旧结论仍在注入**和**同一批记忆从多个通道重复进入上下文**。

- **退役记录默认隐藏**：被 `supersedes` 指向的旧记录不再进入 `memory_search`、`memory_list`、摘要、规则段和自动召回。检索层直接过滤，而不是只靠分数降权。
  - `memory_search` 新增 `includeSuperseded`（默认 `false`）；历史核对时显式打开。
  - `memory_get(id)` 与面板「记录 / 记忆树」仍能查看旧版本，数据不删除。
  - 面板的语义检索按历史浏览器处理，内部允许返回退役与过期记录。
- **摘要与规则跨通道去重**：摘要现在排除 `kind=rule`（规则已经常驻系统提示），并把每条被排除记录归入 `rule` 统计；规则段和规则增量实际渲染的 id + 版本会写进会话注入状态，后续 `recall` 不会再重复注入同一条规则。
- **行为信号降噪**：同一轮最多触发一次 signal 驱动召回；同 tag / 同 query 的重复信号只落一条 `signal_dropped` 审计，不再重复检索。工具失败信号与 0.14.7 的「必须有 description、`memory_*` 除外」规则保持不变。
- **新增 `kind=state`（状态记忆）**：
  - 写入时默认 7 天 TTL（`memory_save` 可传 `ttlMs` / `expiresAt`，显式 `expiresAt` 优先；设置项 `state.ttlMs` 可改默认值）。
  - 过期后默认从检索 / 摘要 / 召回 / 列表隐藏，但**不自动删除**；`memory_get` 和面板仍可取到正文。
  - 注入与摘要行带「状态，使用前验证」前缀，避免把临时状态当成持久事实。
  - 面板新建 / 编辑支持 `state` 与有效期，记录卡与详情显示「已过期」和剩余时间。
- 回归测试：默认检索不含退役/过期记录、`includeSuperseded` 可取历史；摘要不含规则；同轮第二个信号不检索；规则正文不会在 recall 里重复；状态过期隐藏但 `getByIds` 可取。

## 0.14.7 — memory_search / 无 description 的工具不再触发自动召回

- **根因**：`tool/call` 的高风险召回信号不看 `description` 是否存在，直接把工具名 + 参数拼进匹配文本。`memory_search` 的 `query` 一旦含标签（包括默认的记忆标签），就会排队一次 `before_high_risk_tool` 信号；下一步强制召回，和已经注入的摘要/正文重复。
- **修复**：只有带非空 `description` 的工具调用才允许触发高风险召回；`memory_*` 工具一律跳过（它本身就在读记忆）。工具失败信号保持原行为，不受此限制。
- 记忆工具调用仍保留一条 `stage: tool_call` 的审计锚点，只用于轨迹关联，**不会排队召回**。
- 回归测试：`memory_search`、无 `description` 的 `write` / `ops_bash` 都不产生 `signal_queued`；`memory_search` 的轨迹锚点仍在。

## 0.14.6 — 审计记忆 ID 跳转后自动展开并滚到目标记录

- **现象**：在审计详情里点某个记忆 ID，会切到记录页，但目标记录没有展开，看起来像没跳成功。
- **原因**：`openRecord` 只设置了 `focusRecord`，没有把目标记录滚进可视区；目标记录如果不在当前筛选/已加载结果里，列表里甚至没有这张卡，自然也无法展开。
- **修复**：`RecordCard` 在 `focus` 时先展开，再用 `scrollIntoView({block:'center'})` 把卡片滚到视口中央；`openRecord` 同时接收记录对象，目标不在当前列表时把它补到列表最前面，保证跳过去一定能看到并展开。
- 回归测试：带 `focus` 的记录卡自动展开。

## 0.14.5 — 修复记忆面板审计「在轨迹中定位」不生效

- **根因**：主面板把 `jumpAuditEntryToTrajectory`（签名是 `(entry) => Promise`）当成 `openTrajectory(focus)` 回调传给 `AuditTab`。按钮把 `callId` 字符串传进去，`jumpAuditEntryToTrajectory` 读不到 `entry.sessionId`，直接按 `no_session` 返回，实际什么都没发生；UI 还误报“已定位到轨迹”。
- **修复**：主面板不再传 `openTrajectory`，`AuditTab` 走模块内的 `jumpAuditEntryToTrajectory(selected)`：先 `openSession`，等 per-session store 可用后 `openView('trajectory', callId)`，Trajectory 会选中该记录并自动打开右侧详情面板。会话内「记忆」视图仍走 `openView` 回调，回调现在返回 `{opened, focused}`，提示文案按真实结果展示。
- 回归测试：主面板路径断言 `openSession('s1')` + `openView('trajectory','call-9')`。

## 0.14.4 — 轨迹行图标同时按 composer 上沿裁剪

- **根因**：0.14.3 只用 `_tablePane` 的底边做下界。Trajectory 的表格会一直延伸到浮动 composer 后面，`_tablePane` 的底边在 composer 下方；行滚到底部、被 composer 遮住时，fixed 图标仍在表格底边以内，所以继续显示。
- **修复**：可见区域下界取 `min(tablePane.bottom, composerSeat.top)`（composer 隐藏/高度为 0 时退回 tablePane 底边）；行不完全落在上下界内就不渲染标记。选中行徽标同样裁剪。
- 回归测试：表头上方的 call-3、composer 后面的 call-4 即使有审计也不标记；完全可见的 call-1 正常标记。

## 0.14.3 — 轨迹行图标按滚动容器裁剪

- **根因**：行左侧的年轮图标是 `shell.overlay` 里的 `position:fixed` 元素，不受轨迹表格 `overflow` 裁剪。行滚到表头/工具栏上方后，它的 `getBoundingClientRect()` 仍可能落在浏览器视口内，图标就留在原地，看起来“超出范围还显示”。
- **修复**：用 `row.closest('[class*="_tablePane"]')` 的上下边界，再扣掉 sticky 表头（`thead.getBoundingClientRect().bottom`）作为可见界；行不完全落在界内就不渲染标记。选中行的「记忆 N」徽标同样做这个裁剪。
- 回归测试：表头上方的 call-3 即使有审计也不标记；完全可见的 call-1 正常标记。

## 0.14.2 — 修复轨迹 callId 解析，审计页签不再全空；行内有审计图标

- **根因**：Trajectory 把 `trajectoryVirtualRecordKey()` 的结果写入 `data-trajectory-row-key`，而该函数会先 `encodeURIComponent`，DOM 上实际是 `tool%00call%00<callId>`。旧解析按原始 `\0call\0` 分隔符找，永远拿不到 callId，详情页签就用空锚点查询，所以无论点哪条记录都没有审计内容；行徽标也因此从不出现。现在先 `decodeURIComponent` 再解析，并剥掉 `\0summary\0<kind>` 后缀；未编码的旧格式也继续兼容。
- **轨迹行图标**：有记忆审计的调用行左侧显示产品年轮线条图标（12px、`fill:none`、1.3 描边、跟随 currentColor），点击直接打开该调用的记忆审计；没有审计的行不显示。图标用 `shell.overlay` 固定定位，不插轨迹表格 DOM。
- 回归测试：编码 key / 未编码 key / collapsed summary 后缀；详情页签能拿到 call-1；行标记只命中 call-1、不命中 call-2。

## 0.14.1 — 移除头部入口，记忆视图内滚，轨迹详情加审计页签

- **移除会话头部的「记忆审计」按钮**：入口收敛到会话内的「记忆」视图和轨迹详情页签，不再占用标题行。
- **记忆视图不再撑高外层**：视图声明 `data-conversation-composer-overlay`，与 Trajectory 用同一套壳层机制把 viewArea 压成固定高度；审计列表在自己的滚动容器里滚动，外层会话界面不需要跟着滚。底部为浮动 composer 预留高度。
- **轨迹详情新增「记忆审计」页签**：Trajectory 没有页签级 slot，所以页签按钮和面板放在 `shell.overlay` 里，用 fixed 定位贴着右侧详情面板（页签行预留 96px，不改 React 管理的 DOM）。点击后展示该记录的 callId 对应审计事件，底部按钮跳到本会话记忆审计面板；没有 callId 的记录明确提示无法精确过滤。选择器用 CSS Modules 稳定后缀（`_details` / `_detailTabs` / `_detailBody`），失配时静默隐藏。

## 0.14.0 — 记忆审计与会话轨迹互相精准跳转

- **审计可定位到轨迹**：审计详情新增「在轨迹中定位」。条目上的 `operationId`（记忆工具调用、触发召回的工具调用）直接作为 Trajectory 的 callId 深链；没有 `operationId` 的按轮/步事件请求新增的 `GET /memory/api/anchor`，由 Host 在会话事件窗口里找该 turn/step 的第一个 `tool/call`。找不到时只切到轨迹页，不伪造锚点。
- **轨迹行可回到审计**：新增 `shell.overlay` 徽标，只读观察 Trajectory 选中行的 `data-trajectory-row-key`，按 callId 查出相关审计并在行右侧显示「记忆 N」；点击打开记忆面板「审计」页并按 `op:<callId>` 过滤。会话标题行同时提供固定入口「记忆审计」。
- **会话内新增「记忆」视图**：与 Chat / 轨迹同一个 view ring，按当前会话展示审计；使用宿主传给每个 view 的 `openView` 完成跳转，属于官方扩展路径。主面板不在 view ring 内，通过 `conversation.session` 的 per-session store 调同一个 action（拿不到时退化为只打开会话/轨迹页）。
- **记忆工具调用入审计**：`memory_save/search/list/get/forget` 的每次调用都会记一条 `stage: tool_call` 的锚点（`operationId` = callId，带 turn/step），即使自动召回关闭也保留；信号事件同步写入 `operationId`、`turn`、`step` 与 `signal.callId`，便于把审计和轨迹对上。
- 新增 Host 纯函数 `findTrajectoryAnchor` 与回归测试；客户端新增锚点解析、焦点总线、主面板 store 桥、审计详情跳转的渲染测试。

## 0.13.2 — 修复检索分数全部相同

- **根因**：`search()` 组装最终分数时写成了 `c.id`，而候选对象只有 `c.record`，于是所有候选都落到
  `finalScores` 的同一个 `undefined` 键上 —— 每条命中拿到的都是**最后一个候选**的分数。召回顺序
  一直是对的（排序用的是 `shape`），所以只有分数是错的：工具返回的 `score`、记录页语义检索的
  「得分」全都一样。
- 同一处 `c.id` 还让传给 LLM 重排的候选 id 全变成 `undefined`，重排永远匹配不上；另外重排成功后
  只改了分数、没有重排数组，即使匹配上也不会改变结果顺序。现在两处都修好：候选用
  `c.record.id`，重排成功后按混合分数重新排序（无重排时该排序与原顺序完全一致）。
- 记录页结果卡的「相关度」改名为「得分」：这是排序分（向量/词法命中 × 重要度 × 时效 × 访问次数），
  不是 0~1 的概率，访问次数多时可能大于 1；结果顺序与它一致。
- 回归测试（`search-scores.test.ts`）：只有重要度不同的两条记录必须拿到不同分数（≈0.95 / ≈0.60）；
  重排 prompt 必须包含真实 record id，且重排能把结果顺序翻转（混合分 ≈0.84）。

## 0.13.1 — 语义检索改成 toggle 开关

- 记录页的「语义检索」从普通文字按钮改成真正的 **toggle 开关**：轨道 + 圆点 + 可见的
  「已开启 / 已关闭」，`role="switch"` + `aria-checked`，不再只靠按钮高亮表示状态。
- 造型与「向量服务」开关完全一致，配色全部走宿主主题 token：关闭态轨道 `--dsw-alias-border-l3`
  （不是几乎透明的 border-l1）、圆点 `--dsw-alias-switch-thumb`；开启态轨道
  `--dsw-alias-brand-primary`、圆点 `--dsw-alias-label-primary-foreground`。深色主题下
  轨道与圆点都有足够对比度，没有写死任何色值。
- 向量未配置时开关保持可见但禁用（半透明、轨道仍可辨认），`aria-checked` 仍如实报告 `false`。
- 测试补充：语义控件必须是 `role="switch"`、含 `toggle-track` / `toggle-knob`、开启态带 `.on`，
  状态文案随开关变化；并断言开关文字颜色来自主题 token、不含硬编码色值。

## 0.13.0 — 记录页语义检索与测试内存修复

- **记录页可以主动做语义检索**：搜索框旁边新增「语义检索」开关。开启后搜索不再做关键词过滤，
  而是走 `GET /memory/api/search`，用与 `memory_search` 同一套召回排序（向量 + 词法 + 可选重排）
  返回按相关度排好的结果，卡片上带「相关度」得分；作用域下拉、新建 / 编辑 / 删除照常可用。
- **如实标注检索出处**：结果说明会写明是「语义排序」还是「关键词回退」，并给出向量覆盖率
  （`已嵌入 / 总记录数`）；向量未启用、记录还没嵌入、向量服务无响应、旧 provider 四种情况分别说明原因，
  不把词法结果冒充成语义结果。嵌入完成后面板会自动重跑并刷成语义结果。
- **语义检索是只读浏览**：新增 provider 方法 `searchForPanel`，复用 `search()` 的召回与打分，
  但不写 `accessCount` / `lastAccessedAt`（这两个值是召回排序的输入，面板里看一眼不该把排序带偏），
  并在结果里报告向量通道是否真的参与。`search()` 新增两个内部开关（`vector` / `touch`），
  工具与注入的调用路径不受影响。
- **面板 `/search` 路由**：`q` 为空或 `topK` 非法返回 400；非法 scope 与 `/records` 同口径返回 400；
  不存在的 scope 返回空结果且不创建任何文件；旧 provider（只有 `search` 或只有 `store`）有明确的降级路径。
- **修复 client 渲染测试的堆爆炸**：测试脚手架的 `useEffect` 会跨多轮渲染累积，`runEffects()`
  把历史轮次的 effect 全部重放，效应量级按轮数指数增长（审计页自动刷新后约 100MB/测试，
  在默认 2GB 堆上直接 OOM）。改为每轮渲染只保留本轮 effect（更贴近 React 的提交语义），
  用例从 45 秒 / OOM 降到 3 秒内跑完。
- 测试：新增 provider `searchForPanel`（向量 / 词法 / 无向量 / 嵌入失败）、面板 `/search`
  （校验、作用域、降级、只读、不建文件）、客户端（开关、请求、结果说明、相关度、禁用态与回退文案）
  与包装层转发用例；全量 337 项 336 通过 1 跳过。

## 0.12.7 — 审计详情滚动与锚定浮窗

- **详情底部不再被裁切**：审计页高度收紧到 `100vh - 210px`；详情面板改为 `height:auto` +
  `max-height:calc(100vh - 340px)` + `overflow-y:auto`，并加 20px 底部内边距；「原始结构化事件」
  等底部内容可以完整滚入视口。
- **浮窗不再跟随鼠标**：浮窗改为根据 ID 气泡的 `getBoundingClientRect()` 固定定位（下方优先，
  空间不足自动翻到上方），不再随 mousemove 移动。
- **hover 延迟 + 可移入浮窗**：进入 ID 气泡后等待 350ms 才显示；显示后鼠标移到浮窗内不会隐藏，
  离开气泡/浮窗 220ms 后隐藏；不再需要重新 hover 才能看到完整 ID（浮窗标题/内容已含完整 ID）。
- 浮窗改为 `pointer-events:auto` 且可滚动，长正文可以直接在浮窗内查看/滚动。
- **点击直接跳转**：点击 ID 气泡或浮窗本身都直接执行跳转（记忆 → 记录页并展开，会话 → 打开会话）。
- 测试更新：hover 延迟后显示完整 ID、记忆原文/会话标题，点击回调仍正确。

## 0.12.6 — 审计详情分类、滚动与关联跳转

- **详情完整可滚动**：审计页采用固定视口高度 + `grid-template-rows:minmax(0,1fr)`，详情面板 `height:100%` 独立滚动，长内容可以滚到底部；整页不滚动。
- **选择与省略分类展示**：详情里按组显示「选中正文 / 本次新增 / 标签索引 / 省略（按原因分组）/ 去重跳过」，每组有数量；候选与可枚举 ID 的关系有说明，不再混成一排。
- **记忆 ID 浮窗**：hover 显示记录类型、作用域、重要度、标签与原文摘要；点击跳到「记录」页并自动展开该记录（`RecordCard` 新增 focus 展开）。记录不在当前列表时通过 `/records?id=` 精确补查。
- **会话 ID 浮窗与跳转**：hover 显示会话标题/cwd/更新时间/运行状态；点击通过宿主 `uiWorkspace.openSession` 打开会话（旧宿主退回 hash 路由）。
- 面板 `/records` 新增 `id`（精确或前缀）过滤，供审计详情按 ID 补查。
- 测试补充：详情 ID 分组、记忆/会话 ID hover 浮窗与点击回调、记录页自动展开；全量 323 项 322 通过 1 跳过。

## 0.12.5 — 审计表头与行严格对齐

- 表头移入滚动容器内部并设为 sticky：表头与行共享同一个内容宽度（含滚动条），不再出现标题比内容偏左。
- 表头与行统一 `box-sizing: border-box`，使用相同的 1px 透明/实线边框与 9px 水平内边距，列起点逐像素一致。
- 重新分配列宽：通道 140、触发/阶段 `minmax(150px,1.3fr)`、候选 `minmax(110px,.8fr)`、预算 112、
  投递 `minmax(108px,.9fr)`、结果 92；总宽度仍自适应，触发和投递不再被截断。
- 行内预算改为紧凑条（flex：进度条 + `used/budget`），不再套用详情页的三列预算网格，避免数字被裁切。
- 测试新增：表头存在、行内预算为紧凑条、表头列名可见。

## 0.12.4 — 审计页自动刷新与窗口内布局

- **自动刷新**：默认开启，间隔 0.5 秒；可关闭，并可在 0.5 / 1 / 2 / 5 / 10 秒之间切换。
  刷新在页面隐藏时跳过；静默刷新不显示加载态、不影响当前筛选与选中详情。
- **精简顶部**：移除“记忆审计”标题、解释文本和右侧“内存模式”气泡；保留带边框的内存模式提示。
- **窗口内布局**：审计页固定为视口高度，整页不再上下滚动；只有事件列表与详情各自滚动。
- **列表标题栏**：新增与行对齐的表头（时间 / 通道·事件 / 触发·阶段 / 候选·选中·省略 / 预算 / 投递 / 结果）；
  收窄触发/阶段列，放宽结果列，数值列自适应。
- **操作反馈就地显示**：“已复制”显示在复制按钮旁，导出结果显示在导出按钮旁，不再固定在顶部。
- 测试补充：审计页无标题/解释文本、自动刷新开关可见、列表位于滚动容器、筛选用自绘控件、两行筛选布局。

## 0.12.3 — 审计页筛选与滚动布局优化

- 筛选区改为两行紧凑布局：会话/通道/结果/时间范围/搜索/仅看问题/刷新在第一行，
  触发源、自定义日期、清空筛选与导出在第二行；搜索框自适应占满剩余宽度。
- 时间范围改为自绘下拉（全部 / 15 分钟 / 1 小时 / 24 小时 / 7 天 / 30 天 / 自定义）；
  “仅看问题”改用与设置页一致的自绘开关，不再使用原生 checkbox/date 控件。
- 审计事件列表放入独立纵向滚动容器（`max-height: min(58vh, 620px)`，细滚动条，
  `overscroll-behavior: contain`），筛选/详情区域保持固定，不再让整页随事件变长。
- 补充渲染测试：审计列表必须位于滚动容器、筛选分两行、筛选区不含原生 date/checkbox。

## 0.12.2 — 修复面板审计接口未转发

- **根因**：审计方法加在 `LocalMemoryService` 上，但面板通过 `ctx.get('memory')` 拿到的是
  `CordisMemoryService` 包装实例；包装层没有转发 `injectAudit / injectAuditPage /
  injectAuditStats / attachInjectAudit / detachInjectAudit`，所以 0.12.1 的「审计」页显示
  “provider 未提供注入审计接口”。
- 在 `CordisMemoryService` 上补齐五个转发方法；新增 `service-delegation.test.ts` 直接断言
  包装层暴露这些方法，防止再次“实现了但服务上看不到”。
- 升级后需要重启 DSH（或让宿主重新加载 provider），只刷新页面仍会命中旧的服务实例。

## 0.12.1 — 审计 v2 收尾

- 审计详情键值对使用唯一 key；补充日期/搜索/触发源输入的可访问标签；会话选择器回填当前选择。
- 工具栏增加「导出 JSON」（与 JSONL 同样走当前筛选）；导出仍只包含脱敏字段。
- 摘要渲染抛错也记 `source_load` 失败（`render_failed`），不再把异常带进 pre-step。
- 召回有正文但有省略时 outcome 记为 `partial`（`injected_partial`），避免把“部分注入”当成完全成功。

## 0.12.0 — 注入审计 v2

- **审计 schema v2**：事件统一带 `schemaVersion / id / seq / at / kind / channel / stage / outcome / reasonCode`，
  区分 `evaluation / delivery / signal / lifecycle / error`；新增 `filter`、`sourceLoad`、`limits`、`scopes`、
  `delivery`、`rules.injectedIds/omittedIds` 等可核对字段。旧字段仍保留兼容。
- **评估与投递分离**：评估先收集，最终消息通过保护检查后再写 `delivery`。宿主没有回执时记
  `delivery.status="unknown"`（面板显示“已准备（投递未确认）”），不把评估中的“选中”说成“已投递”；
  被重复保护/格式保护拦下时记 `suppressed` / `rejected` 与原因。
- **失败与跳过可见**：摘要加载失败、规则加载失败、无候选、全部超预算、标签过滤、退役排除、同一 query 跳过、
  关闭开关、空 query、compaction 都留下事件或明确计数，不再静默消失。
- **安全边界统一**：信号观察也走 `sanitizeAuditText`；先限制扫描长度再脱敏，最后截 200 字。审计不再保存原始
  `signal.query`。面板仍只暴露脱敏后的文本/哈希/字符数。
- **有界存储**：全局容量 2000、每会话 200，优先保留 digest / rules / delivery / error；暴露
  `capacity / dropped / writeErrors / persistence`，容量淘汰可解释。仍为内存模式，重启后丢失，文档与 UI 均明确提示。
- **类型化 sink / 生命周期**：provider 支持 `injectAuditPage / injectAuditStats / detachInjectAudit`；
  注入半边 dispose 时按 sink 身份解绑，provider 退出时释放，避免面板读到已停止更新的旧 store。
- **面板 API**：`GET /audit` 支持 `session / trace / operation / memory / channel / trigger / outcome / problem /
  since / until / limit / cursor`，稳定 `seq` 游标分页；新增 `/audit/stats` 与 `/audit/export`（JSON/JSONL，
  导出当前筛选）。旧的 `?session=` 调用保持兼容。
- **独立「审计」标签页**：事件流、概览统计、筛选工具栏、分页、详情抽屉（作用域/限制/过滤/省略/预算/投递/错误/
  原始 JSON）、复制 ID/JSON、导出、真实空状态与内存模式/丢弃/写入失败提示。
- **测试**：新增 apply 审计链路测试（stub 宿主 `createUserMessage`）、store v2 / 分页 / 副本 / 脱敏测试、
  API v2 / 导出 / store 解耦测试、provider 解绑与透传测试、审计标签页渲染测试。全量 322 项中 321 通过（1 跳过）。

## 0.11.1 — 项目作用域路径写法统一

- **事故**：0.7.0 引入 `memory_save({ path })` 时只削掉末尾分隔符，于是 Windows 上 `D:/repo` 与
  `D:\repo` 算成两个 `project:` 键、落成两个 scope 文件（sha1 不同）。写入用的是正斜杠，
  而会话读路径用的是宿主给的 `header.cwd`（反斜杠），那份记忆在工作区里**永远读不到**，
  面板/清单里还会出现两个同名绝对路径。
- **写路径统一**：`canonicalWorkspacePath()` 只做"绝不可能指向另一个目录"的改写 ——
  Windows 绝对路径统一分隔符、消掉 `.`/`..` 与末尾分隔符、盘符大写；POSIX 路径原样；
  非绝对路径不动（不拿 profile 目录去猜）。工具 `path` 参数、显式 `project:<路径>`、
  宿主会话 cwd 三处都过这一遍，读写口径一致。
- **历史数据自愈**：启动（Cordis 装配）时 `reconcileScopes()` 按 `projectScopeIdentity()`
  把"同一目录的不同写法"并到规范键：记录按 id 迁移（向量维度匹配时一起搬）、别名跟着走、
  迁空的 scope 文件由 flush 删除。只有变体存在时也会改名，否则会话读规范键仍然看不到。
  每进程只跑一次；多进程并发由 flush 的"锁内重读 + 只合并本进程增量"兜底。
- **读路径**：`listSync`（注入用）也过规范化，避免"工具读得到、注入读不到"。
- 新增 `scope-path-variants.test.ts`（写法归一、`path` 参数、历史分叉合并、`discoverScopes` 顺带合并）
  并调整既有导入/导出测试到规范写法。
- 已知限制：仅大小写不同的项目键（`D:\Repo` vs `D:\repo`）不会在写入时折叠，按记录数归到同一个
  scope 后，下次启动若出现新的写法差异仍会再合并一次；分隔符差异（本次事故）已完全统一。

## 0.11.0 — 更名「记忆系统」+ README 重写

- 插件显示名从「长期记忆」改为「记忆系统」（en: **Memory System**），覆盖插件列表、设置侧栏、左侧栏入口与面板标题。
- README 重写并补齐新截图：记录、记忆树、设置、向量服务。图片改为绝对地址，npm 页面也能正常显示。
- 无 API、配置项或数据格式变更；从旧版升级后重启一次 DSH 即可看到新名字。

## 历史版本

- **0.10.1** —— 修复深色模式下开关看不清:
  - 设置卡片的 `.switch` 与向量服务的 `.toggle` 都把圆点写死成 `#fff`,而深色主题的 `--dsw-alias-brand-primary` 是近白色(`#f9fafb`),开启态白点直接融进白轨道(对比度约 1.05:1);关闭态轨道用 `--dsw-alias-border-l1`(约 6% 透明度),在深浅色下都几乎不可见。
  - 两套开关改为跟随宿主 `[role=switch]` 的 token:关闭态轨道 `--dsw-alias-border-l3`、圆点 `--dsw-alias-switch-thumb`;开启态圆点 `--dsw-alias-label-primary-foreground`。浅色模式行为不变,深色模式轨道和圆点都可辨。
  - 新增回归测试:断言两套开关使用上述 token,不再出现 `#fff` 与 `border-l1`。
- **0.10.0** —— 存储层可多进程共用 + 向量身份带上 pooling(issue #3):
  - **跨进程安全**:不再"每个 scope 只读盘一次 + 内存快照整份重写"。每个 scope 一把锁文件(`openSync(…, 'wx')`,Windows 上 `EPERM`/`EACCES` 也按"已存在"处理),`flush()` 在锁内**重新读盘**、只把本次的增量(新增/更新/删除)合并进去;tmp 文件名带 pid + 随机后缀,两个进程并发写不会撞名破坏原子性。陈旧锁(持有者已死或 10s 未动)会被接管。
  - **读路径能看见别的进程的写入**:每 1s 限流 stat 一次,`mtime:size` 变了就重新读盘,不用重启。
  - **向量边车同样先读后写**:整份重写前先合并磁盘上同身份的条目,不覆盖别人刚追加的向量。
  - **`pooling` 进身份头**:`.vec` 首行从 `#model\tdims` 变成 `#model\tdims\tpooling`。同一个模型换 `--pooling` 就是一个新的向量空间(实测 qwen3-embedding 上 `last` 与 `cls` 的余弦只有 0.35),以前校验会静默放行。**老边车(两段)按兼容接受**,不做全量重嵌;下一次写向量时自动升级成三段。
  - **删空 scope 的判定改成"合并之后"**:别的进程写进去的记录不会被误判成"删空"而连文件一起删掉。
  - 顺手修掉 `wipeAllRecords()` 里的 `store.flushSync()`(MemoryStore 没有这个方法,异常被 catch 吞掉,实际没有同步落盘)。
  - 新增测试:`multiprocess.test.ts`(两实例交错写、删除不复活、跨实例可见性、**4 个真实子进程并发写零丢失**、不留 `.lock`/`.tmp`)与 `pooling-identity.test.ts`(三段身份、旧头兼容与升级、换 pooling 作废、无头边车丢弃)。
- **0.9.10** —— 修复 `memory_get` 没有注册:
  - `memoryTools()` 一直有 `memory_get` 的实现，但工具注册层漏了 `register(tools.memory_get, …)`，所以模型侧只能看到 save/search/forget/list 四个工具。
  - 现在注册完整五个工具；`memory_get` 输出完整 id、作用域、类型、标签和全文，找不到的 id 单独列出。
  - 新增静态守卫测试：`memoryTools` 里的每个工具都必须在 `apply.ts` 注册，防止再次“实现了但没注册”。
- **0.9.9** —— 收敛自动召回作用域与相关性:
  - 自动召回只检索 **global + 当前会话 + 当前工作区** 三个标准作用域。
  - 不再把 `inject.extraScopes` 的自定义作用域或 fork 父会话带进自动召回;普通每轮召回仍按原配置。
  - 标签触发的召回要求命中记录真的带该标签(或同义词);一个泛标签不会再靠向量相似度把完全无关的全局记忆带进来。
  - `pickQueryText` 只取**人类 user 消息**,跳过 memory / runtime / time / skill 等合成上下文,避免把上一块召回摘要当成下一轮查询。
  - `autoRecallScopes()`、合成消息过滤、标签过滤都有单元测试。
- **0.9.8** —— 设置页重写为卡片式:
  - 每个开关都有可见 label、说明和「已开启 / 已关闭」状态,不再只靠 tooltip;数值项也有独立 label 与提示。
  - 分组改成卡片:每轮召回 / 印象形态 / 会话摘要 / 记忆使用策略 / 硬性规则 / 自动召回 / 轮末提醒 / 侧栏入口;规则卡显示当前规则条数与作用域数。
  - 自动召回标签编辑器并入「自动召回」卡,保存按钮与说明同屏;数据导出 / 导入独立成卡。
  - 窄面板自动单列;新增回归测试,断言每个开关都有可见 label、hint 和状态文案。
- **0.9.7** —— 行为召回从“固定发布/部署模式”改成**标签匹配**:
  - `autoRecall.tags` 是可编辑标签列表,不再要求写正则;默认并入记忆库里已有的标签(`useMemoryTags`),所以不需要把每个标签抄进设置。
  - 匹配源扩到可见 `assistant/message` text 块、`todo/write` 任务清单、`command/run`、`goal/change`、`tool/call` 的 name/description/参数,以及 `tool/result` 失败描述;不读取 hidden reasoning。
  - 工具失败始终用该调用自己的 `description` 做检索查询;取不到才退回错误类别。
  - 标签支持中英最小同义词(`deploy` ↔ 部署、`database` ↔ 数据库等);词法检索把记录标签并入可检索文本。
  - 面板新增自动召回设置与标签编辑器;审计 signal 记录命中标签与来源。
  - 测试覆盖标签触发、description 优先、assistant text/todo/command/goal 提取、跨语言标签、标签检索与设置归一化。
- **0.9.6** —— 注入可靠性改造:
  - 摘要默认正文预算 400 → 800;旧版 `settings.json` 里仍是 400 且没有 `hintBudget` 的配置会在加载时迁移到 800,显式带 `hintBudget` 的配置不动。新增候选/正文/`top_k`/预算/退役/过期互斥统计,任何截断都有原因。
  - 被截断记录生成独立标签索引(id + 标签/主题 + 类型 + 作用域),标签有独立预算与条数上限;mandatory/pinned 与发布/部署/凭据类标签优先保留。
  - `supersedes` 旧记录统一从摘要、规则段、自动召回中退役;`memory_search` / `memory_get` 仍保留历史。
  - 规则段支持 `mandatory` / `pinned` 标签,超出预算时输出警告;规则溢出不再静默。
  - 按会话 + 记忆 id/版本去重,区分 `hint_injected` 与 `content_injected`;只给过标签的记忆可在任务命中后补正文,内容更新会重新评估;compaction 后重置摘要与去重状态。
  - 监听 `session/event` 的 `tool/call` / `tool/result`,对 `npm publish`、`git push`、部署和工具失败做定向增量召回;失败按 `MISSING_CREDENTIAL` / `PERMISSION_DENIED` / `TIMEOUT` / `ABORTED_UNKNOWN` 分类。
  - 新增内存审计环与 `GET /memory/api/audit`;记录触发原因、阶段、候选、正文、标签、去重、省略原因和各通道预算,不记录凭据。
  - 测试新增摘要截断/标签索引/退役/mandatory/会话级状态/审计/行为信号,以及一次完整的「摘要标签 → 高风险工具 → 正文召回 → 工具失败诊断」链路。
- **0.9.5** —— 新增「记忆树」标签页:
  - 所有作用域的记忆按 **作用域 → 类型 → 记录** 分层展示,根节点是总数;记录卡按类型着色(事实 / 决策 / 偏好 / 流程 / 笔记 / 规则),修正/被修正各有徽标。
  - `supersedes` 是点对点关系、不是层级,所以不改树结构:金色虚线从修正版弯到旧版的右缘,悬停或选中任意一端时,两端与整条修正链一起点亮;关闭「修正连线」可只看结构。
  - 交互:搜索(命中高亮、其余淡出)、按类型逐个开关(带计数)、作用域筛选、折叠作用域 / 类型、全部展开 / 只看作用域、缩放 / 适应;点记录打开详情抽屉(全文、标签、重要度、时间、id、双向修正链,关系项可直接跳到另一端)。
  - 布局用固定三层列 + 父节点在子树高度里居中,首次进入按画布宽度自动缩放并把根节点滚到视口中央;记录多时纵向滚动,不把面板撑长。
  - 测试:布局纯函数(分组、折叠、类型筛选、修正边只连两端都可见的记录)+ 面板标签切换冒烟;README 增加预览图。
- **0.9.4** —— 侧栏图标改回单色线稿:
  - 0.9.3 把彩色年轮瓦片放进了左侧栏入口和设置侧栏,和那一列 16px 单色线稿图标不一致。现在两处都画成**年轮线稿**:圆角瓦片轮廓 + 1.75 圈螺旋,16 网格、`fill:none`、`stroke:currentColor`、1.3 描边,深浅主题自动跟随文字色。
  - 插件列表的彩色 `icon.svg` 不变 —— 那是插件的品牌美术,只服务 30/36px 的插件卡片/行,不参与侧栏。
  - 冒烟测试改成断言侧栏图形是两条描边(`currentColor` / 1.3)、没有渐变,且 React 与 DOM 两条渲染路径的路径数据一致。
- **0.9.3** —— 侧栏图标统一成插件美术:
  - 左侧栏「记忆」入口和设置侧栏那一行原来各画各的(单色线稿芯片 / 宿主回退的齿轮),和插件列表里的年轮对不上。现在两处都直接使用 **`icon.svg` 的年轮瓦片本体**,按 `viewBox` 缩放到 16px(瓦片约 12.4px、年轮约 1.13px),三个入口是同一只图形。
  - 设置侧栏仍是把宿主那颗 16px `svg` 的孩子换掉、`viewBox` 改到 36 网格,不动布局;两处渐变的 id 分开(`logo` / `nav`),同页同时出现也不会撞 id。
  - 渲染冒烟测试新增几何/配色对账:侧栏路径必须逐字等于 `icon.svg` 的螺旋,深咖/香槟金四种颜色必须一致 —— 防止以后又退回线稿。
- **0.9.2** —— 规则增量的去重口径改成「**上一轮开始时的规则快照**」:
  - 以前按「历史里出现过的规则行」去重,而系统提示是每步重渲染的:一条规则被编辑后,如果系统提示在同一步里已经刷新成新文本,下一轮就**不会再补**,编辑等于被吞掉。
  - 现在每个会话记住每条规则 id 在**上一轮开始时**的渲染行:新增 → 补;同一 id 的行变了(编辑)→ 补,即使系统提示已经刷新;没变 → 不补。编辑回旧文本也算"变了",会补一次。
  - 宿主重启 / 第一次见到某个会话时没有快照,用「系统提示 + 历史增量块」里已经出现的规则行做种子,所以不会整批重提醒。
- **0.9.1** —— 插件列表只显示包名的问题:**加了显示名与图标**。
  - 宿主 `readPluginMeta` 只读包内 `locale/<lang>.json` 的 `meta.title` / `meta.description`(且必须能通过 `exports` 解析),缺失就回退成包名 —— 所以插件列表里一直是 `@hanpu5838/recallnest` + 一长串 `package.json` 描述。现在 `locale/zh.json` 显示「**长期记忆**」,`locale/en.json` 显示「Long-term Memory」,描述也压成一行。
  - 图标从蓝色芯片换成**年轮**:深咖 `#3B2D20 → #120E0A` 圆角瓦片 + 香槟金 `#F8E2B4 → #BF8230` 螺旋(记忆是时间累积出来的年轮)。刻意避开插件列表里扎堆的蓝/白底,30px 行高下仍是一条完整的线。
  - **升级后需要重启一次 DSH**:宿主的 Node 进程会缓存 `package.json` 的 `exports` 映射。如果宿主启动时解析过**没有 locale 导出**的旧版,原地更新后列表会暂时仍显示包名(图标/描述已经是新的 —— 它们直接读文件);重启一次桌面端就恢复,之后的版本更新不再需要。
  - 构建与产物测试补了护栏:`locale` 两个文件 + `exports` 放行 + `icon.svg` 体积/格式,任何一项缺失都会构建失败(否则只会静默显示成包名)。
- **0.9.0** —— **规则变更会跟进旧会话**:
  - 以前在别的会话里新加一条 `kind=rule`,旧会话继续聊时只有系统提示段的文本会刷新 —— 不产生对话消息,模型未必会重读;而且规则段有 300 token 预算,新规则可能被更重要的旧规则挤出常驻段。
  - 现在每轮第一步比一次「该系统提示里的规则行 ∪ 历史里注入过的增量行」与当前规则,把新增/改过的补成一条 `source.kind='memory'` 消息(与召回/摘要同一条卡片来源),只提醒没出现过的;新会话第一步不补(系统提示本来就全有)。
  - 面板「设置 → 硬性规则」新增**变更提醒**开关(`rules.delta`,默认开);关掉只停这条提醒,常驻段与检索不受影响。
- **0.8.0** —— 「服务 → 维护」新增**重建全部向量**:
  - 一键把所有记录的向量(内存 + 磁盘)作废、重新排队并按当前模型重嵌,用于换过模型或怀疑向量与内容对不上时修复;只显示在两个条件都满足时(配置了后端且启用),两步确认,后台执行、不阻塞请求。
  - 进度看「待嵌入向量」:面板在有待嵌入时每 **1.5s** 自动刷新列表徽标与计数(上限 300 次);从其它标签切回「记录」也会立即刷新一次。
  - 重建期间向量检索暂时只用词法,完成一条恢复一条。
- **0.7.3** —— 修复「编辑一条记忆后一直显示待嵌入」:
  - 面板 `/update` 改内容时只删了内存里的向量、**没有把 `.vec` 标脏**,重启后旧向量仍在磁盘上,会被当成“已嵌入”继续用(而且内容已经变了)。现在旧向量在内存与磁盘上一并作废。
  - 编辑后**立即重建这一条**的向量(不再等 60s 的定时回填);重建失败才留在队列里由重试兜底。
  - 面板在有「待嵌入」时每 2s 自动刷新列表与统计(最多 30 次),徽标与计数会自己归零,不用切标签/重进面板。
- **0.7.2** —— Star / issue 那行改为居中展示。
- **0.7.1** —— 「服务」页底部加了 Star / issue 入口:「觉得好用？⭐ 去 GitHub 点个 Star · 💬 反馈建议 / 提 issue」,两段都是外链(仓库主页 / 新建 issue)。
- **0.7.0** —— 作用域语义:**`path` 指定工作区,`scope` 用作作用域显示名(别名)**。
  - `memory_save({ path: "D:/proj", scope: "我的项目" })` 写入 `project:D:/proj`;省略 `scope` 时名字就是路径。
  - 项目作用域的身份仍是 `project:<绝对路径>`,别名只是显示/引用层,不迁移数据;别名支持在读路径直接使用。
  - 同一路径同名幂等,不同路径同名**拒绝保存**(`SCOPE_NAME_TAKEN`);只有项目作用域可重命名(`global`/`session` 报 `SCOPE_NAME_UNSUPPORTED`);`path` 与 `scope:"global"/"session"` 组合报 `PATH_SCOPE_CONFLICT`。
  - 相对 `path` 按会话 cwd 解析,末尾分隔符会被归一,别名落盘 `<storeDir>/scopes.json`。
- **0.6.7** —— 记录卡展开后显示**完整 id**(等宽字体,点击复制)与**标签**;折叠时只保留预览与徽标,列表更安静。
- **0.6.6** —— 记录卡显示**标签气泡**(之前标签只存不显示,新建后看不到,容易误以为没保存);“修正”关系双向标注:修正版显示「修正自 <旧 id 前 8 位>」,被覆盖的旧记录显示「已被修正」(旧记录仍可检索,只是排序降权 0.3×);面板 `/records` 补齐 `supersededBy` 反查;新建表单的标签输入加了标签名与示例。
- **0.6.5** —— 统计卡从「服务」移到「**记录**」页顶部(和记忆列表放在一起),滚动容器高度相应扣掉统计卡那一档。
- **0.6.4** —— 标签命名对齐:概览页改名「**服务**」,记忆列表页改名「**记录**」(默认打开);从侧栏入口打开时,记录列表的滚动容器跟着窗口高度长高,不再停在设置面板那档 62vh。
- **0.6.3** —— 面板拆成三个标签:服务(统计 / 向量服务 / 维护)、**记录**(记忆列表,默认打开;列表放进独立滚动容器,滚动条为自定义细圆头样式,记忆再多也不把面板撑长)、设置(注入开关与导入导出)。
- **0.6.2** —— 设置页**去掉「保存设置」按钮**:开关拨动、数值改动即保存(连续调数值会合并成一次请求),页内只留一行“已保存”提示;顶部说明改成与行为一致的一句话(“设置保存在记忆数据目录的 settings.json”),不再写“保存后生效/无需重启”这类与实际操作不符的描述。
- **0.6.1** —— 面板与工具打磨:
  - **标签页**改成分段式按钮(选中项浅底 + 品牌色),记录页各区块之间补上间距。
  - **设置项**统一成开关按钮(不再用复选框 + “启用”文字),每条提示压到一行。
  - **侧栏入口**:新增设置开关(默认关),开启后在左侧栏「插件」下方出现「记忆」,点击在主界面打开面板;设置页里的入口不变。
  - **`memory_get`**:召回 / 摘要每行开头带 8 位 id 前缀,可按 id 或前缀直接取全文,省掉一次检索(检索耗时随模型/配置浮动)。
  - **提示词**:策略段改成“更新过时的记忆并明确告诉用户哪些过时记忆已变更”;会话摘要去掉“省得你重复摸索”;召回提示改为“以下是与你这次请求可能相关的记忆摘要”。
  - **规则可见性**:关闭「硬性规则」只影响系统提示常驻段,`memory_search` / `memory_list` / `memory_get` 仍能拿到 `kind=rule` 的记录(开关是注入开关,不是数据访问开关;面板里已写明)。
- **0.6.0** —— 注入分层,面板加「设置」标签页:
  - **印象形态召回**:每轮召回默认只给每条记忆的开头(默认 120 字)+「需要细节用 memory_search」的指引,不再一次灌 300 字全文;面板可关掉退回长文。
  - **会话摘要**:会话第一步注入一次概览 —— 项目 + global 按「新鲜度(30 天半衰期)× 重要度」挑 8 条,同分时会话 > 项目 > 自定义 > 全局。
  - **记忆使用策略**:系统提示常驻段,写清什么时候该查、查到怎么复用、查不到时低风险推断 / 高风险先问用户、什么时候该写。
  - **硬性规则**:新增记忆类型 `rule`,`kind=rule` 的记忆进系统提示常驻段(限量 10 条 / 300 token);能机械校验的规则建议做成钩子。
  - **轮末提醒**:可选(默认关),本轮跑过多步时,下一轮开头提醒「若产生了可复用结论先 memory_save」。
  - **面板设置页**:以上逐项开关 + 数值(条数 / 预算 / 每条字数),保存即生效;落盘 `<storeDir>/settings.json`。
  - **新建记忆 / 规则**:记录页「新建」,作用域可选现有作用域或直接填 `project:<路径>` / `session:<id>` / 自定义名,类型含 `rule`。
  - **导入 / 导出**:导出纯文本 JSON(不含向量),导入时按当前模型重新嵌入,按「作用域 + 内容」去重,单次上限 5000 条。
  - 摘要 / 召回 / 提醒合并成**同一条** `source.kind='memory'` 消息,不再一步两张卡片;注入按内容幂等,重复激活也不会出现两份。
- **0.5.6** —— **`project:` 作用域此前是失效的**。项目键本应跟着工作区走,但代码把 `project:${process.cwd()}` 当"显式配置"抢先传进解析函数,而 `process.cwd()` 在 DSH 里是**服务进程的启动目录 = profile 目录**(`~/.dsh/profiles/<name>`),不是工作区。后果:该 profile 下**所有项目的项目级记忆挤进同一个桶**(`project:C:\Users\…\.dsh\profiles\desktop`),互相被检索到,而真正的 `project:<工作区>` 永远是空的;面板「当前项目」也指向那里。三处同一份逻辑(服务解析、装配层默认、工具层各算一份)全部统一:**会话 `cwd` > 显式配置 `projectScope` > `process.cwd()`**,工具层改为向服务端要解析结果(`projectKeyFor`),不再自己算。显式配置现在会正确脱掉 `project:` 前缀,不再拼出 `project:project:/x`。之前写进错误桶里的数据不会自动搬家(那需要判断哪条属于哪个项目),受影响的话请手动重存。
- **0.5.5** —— 侧栏图标改成**与那一列同风格**的线稿芯片。0.5.4 虽然修好了"空一格",但画的是"蓝色瓦片 + 深墨蓝芯片"的实心方块,那是**插件管理器卡片/行**(36/30px,`icon.svg`)那套插件美术;而设置侧栏这一列全是 16px 单色细线图标(宿主内置 `Icon*OutlineMedium`:16 网格、`fill:none`、`stroke:currentColor`、线宽 1.3),实心蓝块混在里面格格不入。现在只用宿主渲染的那颗 svg 的**子节点**画线稿芯片(圆角方 + 内方 + 四引脚,1.3 描边、跟随主题),尺寸/对齐/行高仍由宿主保证。三条被验证过走不通的路都写进了代码注释:`::before` 补一个(盒子不成形 → 空一格)、给 svg 上背景(画不出描边线稿)、`content: url(...)` 替换 svg 内容(SVG 不支持 content 替换)。
- **0.5.4** —— 修 0.5.3 的图标空洞。0.5.3 是"把齿轮 `display:none` 藏掉、再用 `::before` 在同一格补一个记号",真机上出现**齿轮没了、记号也没画出来**,只剩一个空位。改成**就地覆盖**那颗 svg(不再隐藏、不再插节点)。同时删掉 0.1.0 遗留的空壳目录 `packages/recallnest-panel`(0.4.0 起已被单包取代),免得它继续干扰"哪个子包才是可安装的"这类判断。
- **0.5.3** —— 设置页侧栏「记忆」那一行的图标。宿主 `dsh-client-ui-settings-general` 把导航图标写死在 `navIcon(id)` 里:只有 `account` / `models` / `agent-presets` / `plugins` / `archived-sessions` 五个 id 有专属图标,其余(含 `memory`)一律回退成**齿轮**;`settings.section` 的注册契约里没有 icon 字段,宿主也不读包的 `icon`(那个只用于插件管理器)。所以插件侧按宿主的类名约定做了一次**定向覆盖**。标记只打在"文案等于「记忆」"的那个按钮上,其它区块不受影响;宿主类名约定一旦改变,规则匹配不到就自动退回齿轮。
- **0.5.2** —— 新图标:插件图标换成"芯片"记号(内存条的直白隐喻)。仍是宿主内置插件美术那套规范(36×36 画布、蓝色渐变圆角瓦片 `#69B9FF → #324DE2`、外层统一缩到 26/28),但记号改用**深墨蓝 `#0E1C58` 的圆角方 + 中心点**,而不是白色细描边 —— 这个图标同时出现在**浅色主题**下(插件管理器的卡片/行、设置导航),瓦片顶部是亮蓝,白描边在 36px 就糊成"蓝方块+白点";深墨蓝在整块渐变上都够暗,缩到 16px 仍可辨。同时去掉 SVG 里的固定 `width/height`,显示尺寸交给宿主(行 30 / 卡片 36)。
- **0.5.1** —— 清理空作用域文件:作用域被删空后(删掉最后一条、或 `POST /data/wipe`),它的 `.jsonl` 与 `.vec` 会在下一次落盘时一起移除,不再留 0 字节文件与只剩身份头的边车;下次写同一个名字会重新创建。`global.jsonl` 是唯一例外(保留作用域只清内容、留文件)。同版本的旧文件行为不变,无数据迁移。
- **0.5.0** —— 作用域重构:
  - **默认作用域 = 当前会话**:`memory_save` 省略 `scope` 时写进 `session:<会话 id>`(子代理共享父会话;拿不到会话信息或 `scopes.session: false` 时回退当前项目,不报错)。
  - **读写默认一致**:0.4.x 的写路径默认是 `project:<cwd>`、而 provider 的读路径默认是 `global` —— 写进去的记忆默认检索不到。现在两边都是「会话 + 项目 + global」合并去重(同分时 session > project > 自定义 > global)。
  - **自定义作用域**:`scope` 可以填任意名字(如 `handbook`、`项目笔记`),首次写入时自动创建;新增 `scopes.custom.enabled` / `scopes.custom.max`(默认 200,只统计自定义的)与 `SCOPE_LIMIT` / `SCOPE_INVALID` 明确报错 —— **取消了"认不出的 scope 静默回退默认值"**。
  - **`scope: 'all'`**(或 `*`)跨所有已发现作用域读取;写入路径明确报错。`memory_forget({query})` 默认只作用于当前会话,`all` + query 直接拒绝,防批量误删。
  - **读路径不再创建文件**:`memory_search` / `memory_list` / `memory_forget` / 面板对不存在的 scope 返回空结果;只有 `memory_save` 才会建文件。
  - 面板:作用域下拉与「作用域数」动态枚举现存作用域,会话 scope 显示会话标题(拿不到就「会话 <id 前 8 位>」)。
  - **不迁移、不重命名任何文件**:旧的 `global.jsonl` 与 `projects/<sha1>.jsonl` 仍按原路径原样读写;`tools.defaultScope` 保留,新增取值 `session` 并作为默认。
  - 要完全保持 0.4.x 的写行为:`tools.defaultScope: project`。
- **0.4.0** —— 单包合并里程碑:面板并入主包(一条 entry)、模型清单与硬件推荐、自定义 GGUF、运行时风味、"一次只保留一份"。
- **0.3.x 及更早** —— 拆分结构(provider / tools / inject / panel 各自独立 entry)。从 0.3.x 升级请按上面的单行 entry 重新挂载,并把旧的多条 entry 删掉。
