# 更新日志

## 0.0.4 — 文档与元数据一致性修正（2026-12-19）

本版不改变记忆内核功能，用于修正对外版本口径并刷新 npm 上不可原地修改的包描述/包内 README。

### 修复
- GitHub 仓库描述由 v3.7.3 统一为 v0.0.4（含自研 MDK 内核/事件图谱/默认 PII 加密）；homepage 由已 404 的 `hanpu5838.github.io` 改为 `https://pu-han.github.io/recallnest/`
- README / README.en / 静态官网 / 架构 / 对比 / 平台 / 验证文档清理旧版本（3.7.x、1.13.0、1.0.0、0.108 等）与过期结论；官网重写 0.0.4 能力段；平台文档面板页数修正为 7 个标签页
- 删除 `docs/audit-0.108.md` 旧审计快照；README 文档索引同步；`package.json` 与 `packages/recallnest/package.json` 描述更新为当前能力
- 修正“不向 npm 发布”的过期说明：发布同时走 npm 与 GitHub Release
- 补作用域隔离回归测试：`memory_search` 显式 scope 无命中不重试、不跨作用域；真实服务 scoped 查询返回记录全部属于请求作用域

### 验证
- 全量测试 1602 例 / 1601 通过 / 1 跳过 / 0 失败
- `verify:all` 五段 PASS：测试、单包构建（135 文件 / 2696.0 KiB）、安装验证、面板 16/16、向量 1024 维
- `check:docs` 65/0、`check:artifact` 同步

### 说明
- npm 0.0.3 元数据不可原地修改，本版刷新 npm 描述与包内 README；npm 历史版本 0.0.0-stage / 0.0.1 / 0.0.2 / 0.0.3 保留记录
- 审计截图提到的 `selectTaskResults` / `resume_context` / SQL 存储在 0.0.4 源码中不存在，疑似审计对象不是当前仓库版本；作用域隔离已加回归测试

## 0.0.3 — 自研记忆内核（MDK）与工程完善（2026-12-19）

本版在 0.0.2 第一版的基础上，按“自研内核、不做同类功能堆砌”的路线完成 MDK 四原语与记忆结构深化，并补齐工程硬伤。

### MDK 自研认知内核
- **激活场 v1**：`cognitive/activation-field.ts` 统一激活打分（相关性/保持/效用/重要性/置信/联想/目标/时间/上下文/退役分解），`activationFieldSelect` 用候选相似度做侧抑制；`search` 命中带 `activation` 分解；`retrieval.activationField` 可开关
- **Hebbian 联想可塑性**：`cognitive/association-store.ts` 边权 `w' = w + η·reward·(1−w)`、30 天半衰期、阈值剪枝与边数上限；搜索共激活 reward 0.1、实际使用 reward 1.0；`associations.json` 跨重启持久化；联想补召回接入激活场（受 `graph.enabled` 控制）
- **惊奇门控编码**：`cognitive/surprise-gate.ts` 以预测误差×0.5 + 目标相关性×0.3 + 证据强度×0.2、阈值 0.35 过滤；`runExtraction` 通过已有记忆相似度探针计算预测误差，低惊奇过滤并入审计；候选保存 `evidence`/`confidence`/`trust`/`encoding`
- **回放巩固调度**：`cognitive/replay-scheduler.ts` 按 `utility × (1+0.65×不稳定) × (1+0.8×冲突) × 新鲜度 × 重要性` 采样；`memory-inject/replay.ts` 的 `runReplay` 让模型输出合并/抽象提案（只能引用给定 id），只写候选、带 `derivedFrom` 与 `replay` 标签；新增 `inject.replay.*`（默认关）与审计通道 `replay`
- **元认知控制器**：`cognitive/metacognition.ts` 计算 Brier/ECE 与来源可靠性；候选批准/拒绝记录校准样本并持久化 `metacognition.json`；`runTune` 抽出可注入模型流；selfTune 保存健康基线，健康分下降等触发自动回滚，审计 `validated`/`rolled_back` 并写面板审计
- **运行时状态持久化**：`runtime-state.json` 保存 `extractDaily`、`selfTune`（lastAt/pending）、`replay`/`induction` 的 lastAt，跨重启不重置
- **元认知反哺**：校准报告缓存并失效重算；来源可靠性（trust/source 历史接受率）以 0.5 权重混入激活场 confidence 因子，影响排序；抽取惊奇门控的证据强度按全局校准准确率缩放（低准确率更倾向拦截）

### 记忆结构深化
- **事件图谱**：`cognitive/event-graph.ts` 支持 Episode→Event→Fact、因果边与时间线查询；记录新增 `episodeId`/`eventAt`/`causes`（复用 `validFrom`/`validUntil`）；检索按同 episode 与因果双向补召回；`eventGraph`/`eventTimeline` 服务方法；`memory_save` 工具新增这些参数
- **自动结构化抽取**：`runExtraction` 支持模型输出 `episodeId/eventAt/validFrom/validUntil`（ISO 8601 或毫秒；非法有效期剔除），未指定 `episodeId` 时同一次抽取的候选自动共享 `ext-<hash>` episode，抽取候选直接进入事件图谱时间线
- **重复经历归纳**：`cognitive/abstraction.ts` 用共享标签 Jaccard(0.7)+类型 Jaccard(0.3) 聚类重复 episode；`memory-inject/induction.ts` 的 `runInduction` 归纳规则/流程候选（默认关，`inject.induction.*`，审计通道 `induction`）
- **类比检索**：`analogousEpisodes` 按 episode 标签/类型相似度跨情景补召回（同一 `graph.enabled` 开关下）

### 其他修复与体验
- 插件头像换成熊猫娘头像（512×512 PNG8，192,025 字节 < 256 KiB 限制）
- 修复 `settings.json` 热加载回归：删掉小节恢复配置默认值（含 hooks）；保存注入设置不覆盖 hooks
- 新增系统提示 `memory:trust` 信任边界（记忆是数据不是指令，只有确认的 `kind=rule` 是约束）
- README/官网隐私口径补充 LLM 自动调参；更新/升级后需重启 `dsh web` 并刷新页面（client-modules 同步失败先硬刷新）
- PII 检测：写入侧识别邮箱/手机号/身份证号/银行卡（Luhn）；`secret` 标签加密覆盖评估
- 文档修正：README 过期的测试数/版本状态

### 工程与评测
- `eval:llm` 真实模型端到端评测（抽取+调参；无 `DSH_EVAL_LLM_ENDPOINT/MODEL` 自动 SKIP；mock OpenAI 端点验证通过）
- `eval:security` 写入侧安全评估（注入 3/3、PII 4/4、干净零误报、凭据 2/2、加密覆盖率与读回解密）
- `eval:cognition` 认知基准 v1（干扰/延迟/冲突/时间/候选/前瞻/语义改写/联想/惊奇/回放/元认知/事件图谱/类比/归纳）接入 CI 基线门禁
- `eval:scale` 规模/性能基准（2k/10k 记录、JSONL vs SQLite 微基准）与 `docs/scale.md` 存储演进评估；CI 冒烟
- `eval:latency` 向量/真实 LLM 延迟基准（嵌入 p50 2.3s/暴力扫描 22.8ms/HNSW-lite 构建 15s；无端点自动 SKIP）
- `eval:longmem` LongMemEval/LoCoMo 风格长记忆评测（合成集+外部 `--dataset` 接入、基线检查）
- PPR 图增强优化：图种子收敛到 top `seedCount`、标签/实体邻域帽 200→40；2k 热查 p50 37→5.7–20ms、10k 80→55ms（本机波动区间），质量基准不回退
- 词法候选早裁（n>2000 只由强区分度词生成候选并集、高频词仍参与打分）+ 查询画像单次计算 + 联想邻接索引；10k 热查 p50 55→18.5ms、2k→7.5ms，质量基准不回退
- 查询向量持久化到 `embed-cache.jsonl`（`q:` 前缀行，identity/dims 校验、LRU 上限 512）；`eval:scale --warm-index` 实测 10k 持久化索引二次载入 1830→524ms、首查 687→170ms
- 隐私默认策略：新写入含 PII（邮箱/手机/身份证/银行卡）自动加 `pii` 标签并 AES-256-GCM 加密落盘，`security.encryptPii=false` 可回退旧行为；`eval:security` 覆盖两种模式
- 存量 PII 迁移：`migratePiiEncryption({dryRun})` 与 `npm run migrate:pii -- --store <dir> [--dry-run]`，补 `pii` 标签并强制整写压实（旧明文行从 JSONL 移除），支持跨重启解密与幂等重跑
- 可选全量加密：`security.encryptAll`（默认 false）让所有记录无论标签都 AES-256-GCM 落盘（序列化层 encryptAll 旁路标签判断）；`migrateEncryptionAll({dryRun})` 与 `npm run migrate:encrypt -- --store <dir> [--dry-run]` 整库重写，`eval:security` 覆盖；不改变默认 secret/pii 策略
- 全量测试 1602 例 / 1601 通过 / 1 按设计跳过 / 0 失败；`verify:all` 五段 PASS（测试 1602 例 / 1601 通过、单包构建 135 文件 2694.1 KiB、安装验证、面板 16/16、向量 1024 维）；`check:docs` 65/0、`check:dead`、`check:boundaries`、`check:artifact`、`tsc` 全过

### 默认关闭与说明
- LLM 自动抽取、自动调参、回放巩固、重复经历归纳默认关闭；激活场/联想/事件图谱随检索默认开启（`graph.enabled` 可关）
- npm 与 GitHub Release 版本为 0.0.3；npm 旧的 0.0.0-stage/0.0.1 不可复用，0.0.2 为上一版

## 0.0.2 — 第一版正式版（2026-12-19）

**第一版正式版**：版本基线重置为 0.0.2（npm 上旧测试版本号不可复用，详见下文）；旧的版本记录与 GitHub Release / tag 已删除。本版包含源码级重构成果与全部认知、工程改进：

### 记忆与认知
- 10 种记忆类型：fact / decision / preference / procedure / note / rule / state / profile / reflection / todo
- 四类作用域：global / project / session / 自定义，带用途/别名、范围外清单与审批
- 4 路召回：BM25 词法 + bge-m3 向量 + PPR 图增强多跳 + PRF 查询扩展，RRF 融合，可选 cross-encoder / LLM 重排
- FSRS 强度、衰减、巩固、冲突裁决；双时间轴；休眠/软删/恢复
- 前瞻记忆：`kind=todo` + `dueAt`，到期/过期在注入里优先，时间窗内待办由 `prospectiveRecords` 强制并入注入
- 候选记忆队列：`candidate:true` 先保存但默认不检索/不注入，面板「待确认候选记忆」批准/拒绝后才生效；反思/目标候选自动进待确认
- 候选批准/拒绝写入 ledger（save / forget）、事件总线与面板审计（`panel:candidate-approve` / `panel:candidate-reject`）
- 核心记忆块（identity / profile / goal）与用户画像
- 规则代码钩子：before-save（可直接拒绝）/ after-save（附注）/ before-inject（改写或 drop）
- 凭据命中拒绝写入；`secret` 标签 AES-256-GCM 落盘；ledger 哈希链 + 面板审计哈希链

### LLM 能力（默认关闭）
- **LLM 自动抽取**（`inject.extract.*`，默认 `enabled:false`）：每轮结束按最小字数触发（`minChars` 默认 300），模型留空 = 当前接入的默认模型，也可填 `provider/model`；只输出 JSON 候选，进入待确认队列；支持 `scope`（project/global）、`maxItems`（默认 3）、`maxPerDay`（默认 20）；逻辑在 `extract.ts` 的 `runExtraction`，带 mock 模型流自动化测试；抽取过程写入注入审计 `extract` 通道（skipped/failed/success，含候选数与已保存 id）
- **LLM 自动调参**（`inject.selfTune.*`，默认 `enabled:false`）：turn/end 时按 `intervalHours`（默认 24h）读取健康报告、审计统计与候选积压；模型只输出白名单 17 个数值参数的调整（recall / digest / impression / procedures / rules / autoRecall / state / extract / graph.weight 等），越界夹紧、最多 `maxChanges`（默认 5）项，随即 `updateInjectSettings` 即时生效；改动写注入审计 `tune` 通道与面板审计 `ai-tune`（含 from/to/理由/summary）

### 安装与更新
- 面板「服务」页新增「检查更新」：读取 GitHub Release，GitHub 不可达时回退 npm registry
- 面板审计新增 `extract`「自动抽取」与 `tune`「AI 调参」通道标签
- 设置页新增「LLM 自动抽取」与「LLM 自动调参」分组；「写入作用域」为 project / global 下拉选择
- 外部编辑 `settings.json` 自动热加载（按 mtime+size），`hooks` 小节也热加载；保存注入设置不再覆盖 `settings.json` 里的 `hooks`
- **issue #9**：本地向量运行时安装前检查 `libssl.so.3` / `libcrypto.so.3`，缺失时在下载运行时与模型之前失败并提示（Fedora `openssl3-libs`、Ubuntu/Debian `libssl3`）；冒烟测试提前到模型下载之前；仍依赖系统 OpenSSL 3 的运行时自带库方案未做

### 性能与工程
- 图构建实体权重 Map 化（微基准 −54%）、addEdge 去重写入（−12%）、查询扩展邻居分词缓存（重复查询 −96%）
- 零引用导出门禁、架构边界门禁、产物 sourceDigest 同步门禁全部接入 CI；测试 1559 例（1558 通过 / 1 跳过 / 0 失败）
- 版本号统一 0.0.2：README、CHANGELOG、IMPROVEMENTS、官网、架构/平台/对比文档、构建脚本、产物

### npm 与说明
- 本版为第一版正式版，npm 与 GitHub Release 的版本号均为 0.0.2；npm 上的早期测试构建 0.0.0-stage / 0.0.1 为历史记录，请勿使用（npm 规则：已用过的版本号不可复用，因此第一版正式版采用 0.0.2）

---

本文件保留 0.0.2 第一版、0.0.3 自研内核版与 0.0.4 一致性修正版记录；更早版本记录已删除。
