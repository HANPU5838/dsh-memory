# 架构说明（本仓库独立维护版 0.0.3）

> 本文说明这套记忆插件「为什么是插件」：哪些属于宿主、哪些属于插件、平台差异放在哪里。
> 本仓库 **[pu-han/recallnest](https://github.com/pu-han/recallnest)** 是 DSH 记忆系统的独立维护版
> （基于原作者 RestRegular 的 MIT 代码，版权与署名保留）：平台适配层、可插拔嵌入后端、事件总线、
> 语义认知层、检索整形（BM25/RRF/MMR/cross-encoder 重排）、记忆强度算法、健康度/冲突中心、可疑写入隔离与**智能关系分析**
> 都在本仓库持续演进（清单见 [IMPROVEMENTS.md](../IMPROVEMENTS.md)，分析架构见 [analysis.md](analysis.md)）。
> 安装、发布、更新**只以本仓库为准**，不依赖 npm 或第三方仓库。

## 1. 三层结构

```
┌──────────────────────────────────────────────────────────────┐
│  宿主桥接层（host bridge）—— 只用 DSH 官方扩展点              │
│  · Cordis service：ctx.memory                                │
│  · 工具：save/search/list/get/forget/scopes/block/hooks/core/   │
│          insight/maintain/repair/link/timeline/diff/pin（共 16）│
│  · 面板：client slot + 服务端路由 /memory/api/*               │
│  · 生命周期：ctx.inject / ctx.on('session/created') / ctx.effect │
│  · 事件出口：ctx.emit('memory/record-saved' …)                │
├──────────────────────────────────────────────────────────────┤
│  记忆内核（core）—— 与平台无关                                │
│  · 存储：JSONL（记录）+ .vec（向量边车，身份头 model/dims/pooling）│
│  · 检索：BM25（中文 unigram+bigram）+ 向量余弦 + RRF 融合 + 强度排序 │
│  · 作用域：session / project / global / custom（含授权与归档冻结）│
│  · 注入：自动召回、规则常驻段、流程索引、上下文去重            │
├──────────────────────────────────────────────────────────────┤
│  平台适配层（platform）—— 所有环境差异都在这里收敛             │
│  · detectPlatform：Termux / $PREFIX / glibc loader / CPU 兜底  │
│    / 可用内存（MemAvailable 与 cgroup 取小）/ TMPDIR           │
│  · detectRuntimeEnvironment：平台 / 发行版 / 包管理器   │
│    / 系统 llama-server —— 自举与自检的唯一依据                 │
│  · isLinuxLike / assetPlatform：Android 与 Linux 同语义归一    │
│  · readElfInterpFromFile：判断二进制是否需要 glibc loader 包装 │
│  · freeDiskBytes / canExecute：磁盘余量、目录可写性            │
│  · describePlatform：日志与面板自检共用的一行摘要              │
└──────────────────────────────────────────────────────────────┘
```

**零宿主改动**：不修改 DSH 源码、不注入 `NODE_OPTIONS`、不 patch `node_modules` 以外的
宿主文件。插件缺失时 DSH 只是没有这几个工具与面板，不会报错或阻塞启动。

## 2. 嵌入后端是可插拔的

```
retrieval.vector.provider
  ├─ local   : 本机 llama-server（插件下载/托管子进程）—— 默认
  ├─ openai  : 任意 OpenAI 兼容 /v1/embeddings（自动 Bearer）
  ├─ ollama  : /api/embeddings（逐条）
  └─ off     : 纯词法，永不联网
```

- `embedding-providers.ts` 是唯一构造入口；`EmbedClient` 只负责 OpenAI 兼容传输。
- 只有 `local` 会创建 `EmbedServerManager`，其生命周期（spawn/adopt/自愈/清理）与
  provider 无关的路径完全解耦。
- `provider` 未配置时按 endpoint 推断（回环 = local，远程 = openai）；面板可运行时切换，
  选择持久化在 `<storeDir>/vector.json`，**配置文件显式写 provider 时优先**。

## 3. 数据布局

```
<storeDir>/                    默认 ~/.dsh-memory（绝对路径，不随 cwd 漂移）
  global.jsonl / global.vec
  projects/<sha1(scope)>.jsonl / .vec
  scopes.index.json            # 文件名 → scope 索引（discovery 加速）
  scope-meta/<sha>.json        # 作用域用途/别名/创建代次
  settings.json / grants/ / visibility/ / bindings.json
  vector.json                  # 面板选的 provider（覆盖用）
<installRoot>/                 默认 ~/.dsh/memory-vector
  llamacpp/…                   # llama-server 与运行时库（SONAME 软链）
  models/*.gguf                # 嵌入模型
  llama-server.log[.pid]       # 子进程日志与 pid
```

不变量：

- 向量边车第一行必须是 `#<model>\t<dims>[\t<pooling>]`，身份不符 → 整份作废重嵌；
- 每条向量长度必须等于身份维度（截断行会被丢弃并 warn）；
- 记录与向量的删除一起发生（边车不会只增不减）；
- `flush` 写盘失败只 warn、增量保留（绝不把异常抛出定时器）。

## 4. 自举流程

**默认自动执行**：`autoBootstrap` 默认 `'auto'` —— 启动时自动探测本机端点、
按平台补齐运行时与模型（`'off'` 可完全手动）。下面是自动流程：

```
1. 本机端点发现（endpoint-discovery.ts）
   127.0.0.1: Ollama 11434 / LM Studio 1234 / llama.cpp 8080 / 通用 8000
   → 列模型 → 挑 embedding 模型 → 真算一次向量 → 维度与当前模型一致才采用（零下载）

2. 若没有现成端点，按环境决策（planVectorBootstrap，纯函数可测）
   系统已有 llama-server（任意平台）→ 只补模型
   Termux + pkg                 → pkg install -y llama-cpp → 只补模型
   autoBootstrap: 'always'      → 托管下载运行时 + 模型（桌面端 'auto' 不走这条）
   autoBootstrap: 'off'         → 全部跳过（手动模式）
   Termux 无系统运行时 + 无 glibc → 走 pkg 装 bionic 运行时（绝不下载 glibc 托管运行时）

3. 启动托管服务
   端口被占 → 自动回退到下一个空闲端口（显式 spawn.port 除外）
   失败 → 只记日志，检索退回词法，绝不挡住宿主启动
```

产物与日志：`<installRoot>/bootstrap.log`（决策 + 发现 + 安装进度）、
`<installRoot>/llama-server.log`（后端输出）。相关模块：
`platform.ts` / `endpoint-discovery.ts` / `embed-install.ts` / `embed-server.ts` /
`index.ts` 的 `runBootstrapFlow`。

## 5. 平台矩阵

| 能力 | Linux (x64/arm64) | Termux (Android, glibc) | macOS | Windows |
|---|---|---|---|---|
| 本机 llama-server | ✅ | ✅（自动 `$PREFIX/glibc/lib/ld-linux-*` 包装） | ✅ | ✅（zip 发行包） |
| 无 glibc loader 时 | 直接执行 | 明确报错（提示装 glibc 或 `glibcWrap:'off'`） | — | — |
| CPU 核数探测 | `os.cpus()` | 为空时兜底 `availableParallelism`→4 | 同 Linux | 同 Linux |
| 磁盘/权限自检 | ✅ | ✅ | ✅ | ✅ |
| 孤儿清理 / pid 身份校验 | ✅ `/proc` | ✅ `/proc` | 不启用（保持旧行为） | 不启用 |
| 安装后冒烟 | ✅（Termux 走 loader） | ✅ | ✅ | ✅ |
| 系统 llama-server 自动发现 | ✅ | ✅ | ✅ | ✅ |
| 自动装 llama.cpp | 提示命令 | ✅ `pkg install` | 提示 `brew install` | 提示 winget/choco |
| 本机端点发现 | ✅ | ✅ | ✅ | ✅ |
| 端口冲突回退 | ✅ | ✅ | ✅ | ✅ |

> 托管运行时资产矩阵（CPU/CUDA/Vulkan/Metal）与 1M 实测见 [`docs/platforms.md`](platforms.md)。

## 6. 对外事件（可组合点）

```
memory/record-saved      { scope, id, kind, chars, deduped }
memory/recalled          { query, hits, topScopes, vector, graphExpanded? }
memory/record-forgotten  { scope, ids }
memory/consolidated      { scope, ids, from }
```

- 经宿主 `ctx.emit` 转发；拿不到 `ctx.emit` 时降级为进程内广播。
- payload 只含元数据（不含正文），emit 永不抛，监听器异常不影响主流程。

## 7. 排障入口

1. 面板「向量服务 → 环境自检」：平台 / glibc loader / 后端 / 磁盘 / 权限逐条 `✓ ✗ —`。
2. `~/.dsh/memory-vector/llama-server.log`：子进程真实日志（秒退时末尾会带进主日志）。
3. 状态字段：`lastError`、`restarts`、`unavailable`、`wrapped`（是否 glibc 包装）。
4. 测试：`node --test source/*/test/*.test.ts`（CI 在 ubuntu + Node 24 上跑同一命令）。

## 8. 版本与发布（本仓库为唯一源头）

本仓库是唯一维护源：代码、Release、Issue、安装与更新都在
**[pu-han/recallnest](https://github.com/pu-han/recallnest)**。
发布同时走 **npm 与 GitHub Release**；日常改动走分支/PR，不直推 main：

```bash
# 1) 版本号：package.json 的 version + build 脚本的 --version + CHANGELOG/README/IMPROVEMENTS 新条目
# 2) 构建与验收（缺一不可）
npm run build
npm test
npm run verify:all        # 五段：测试 / 构建 / 安装验证 / 面板冒烟 / 向量后端
npm run check:docs        # 版本/badge/CHANGELOG/链接/文档引用的命令与工具路径
# 3) 发布分支合入 main 后打 tag 推送；release.yml 从 CHANGELOG 创建 GitHub Release，
#    publish-npm.yml 将 @pu-han/recallnest@<版本> 发布到 npm（需 NPM_TOKEN + vars.NPM_PUBLISH=true）
git tag -a v<新版本> -m "v<新版本>"
git push origin v<新版本>
# 4) 复核 npm/GitHub Release 可见性
npm view @pu-han/recallnest@<新版本> version
```

安装 / 更新：优先 `dsh plugin --profile web add @pu-han/recallnest@<版本>`（npm）；
也可用 GitHub tag spec。升级后重启一次 DSH，记忆数据不受影响。

## 9. 图增强检索

词法通道只看字面重合，向量通道只看整句语义相似度 —— 两者都看不到「记忆之间共享实体」
这层关联。系统提供了一条**图增强通道**（GraphRAG / HippoRAG 风格）：

```
候选（词法 + 向量）
   ↓ 取 top-N 作为种子
建图（当前可见记录）:
   节点 = 记录；边 = 共享实体（idf 加权）/ 修正谱系（supersedes）
   ↓
Personalized PageRank（带重启随机游走，alpha=0.85，最多 24 次幂迭代）
   ↓
相对分 ≥ 8% 的未命中节点 → 补充候选（低相关度 0.22–0.60，不压过真命中）
   ↓
作为 RRF 的额外通道参与融合（权重 0.8）→ 结果整形
```

约束：
- **纯函数、确定性**：节点/边按 id 排序，无随机数；同输入逐位相同。
- **不越权**：只对通过本次全部过滤（可见性 / 归档 / 过期 / 类型 / 屏蔽）的记录建图，
  补召回不会绕过权限与屏蔽。
- **有界**：实体数 ≤24/条、边 ≤24/条、迭代 ≤24 次，手机毫秒级。
- **可关**：`retrieval.graphExpansion.enabled: false` 完全回到旧行为；参数见 README 配置示例。
- **可观测**：`memory/recalled` 事件新增 `graphExpanded`（本次图增强进入结果的条数）。
- **实体消歧**：抽取层支持反斜杠/重复分隔符路径；图节点键经 `canonicalEntityKey()`
  统一 path / url / tag / version 写法，不同写法的同一实体共享节点与多跳边。
- **语义层偏好**：巩固产物（tag=consolidated）终态分乘 `1+retrieval.semanticLayerBoost`
  （默认 0.04），semantic 记录在与 episodic 记录相关度接近时优先。
- **注入冲突消解**：`resolveInjectionConflicts()` 在渲染前淘汰同批命中的冲突败者
  （重要度→更新时间→id 确定性），败者保留不删、审计 reason=conflict。
- **图边权与社区**：边权乘实体类型因子（具体对象 > 泛标签）；`detectCommunities()`
  标签传播划分主题社区，补充候选按社区限流（`maxPerCommunity`，默认 3）。
### 0.0.3 当前能力（自研内核版）

- **MDK 认知内核**：激活场 v1（保持/效用/重要度/置信/联想/时间/退役分解 + 侧抑制）、Hebbian 联想可塑性（共激活/取用强化、30 天半衰期、邻接索引与持久化）、惊奇门控编码（预测误差/目标相关性/证据强度）、回放巩固调度、元认知控制器（Brier/ECE/来源可靠性；selfTune 健康基线验证/回滚）。
- **事件图谱**：Episode→Event→Fact（`episodeId`/`eventAt`/`causes`/`validFrom`/`validUntil`），检索按同情景、因果与类比补召回；`eventGraph`/`eventTimeline` 服务方法。
- **归约与结构**：重复 episode 按共享标签/类型聚类，LLM 归纳规则/流程候选（默认关）；LLM 抽取自动产出结构化字段（默认关）。
- **记忆结构**：显式关系边（related/supports/contradicts/supersedes/caused_by/before/part_of）、双时态（validFrom/validUntil/asOf）、版本链、层级巩固、抽象巩固、睡眠重放、工作集、元记忆覆盖度。
- **隐私与安全**：写入侧提示注入/凭据/PII 检测；含 PII 新写入默认 `pii` 标签 AES-256-GCM；`secret` 标签加密，`security.encryptAll` 可选全量加密；存量迁移工具；记忆信任边界（数据不是指令）。
- **可复现评测**：`eval:cognition`、`eval:security`、`eval:scale`、`eval:latency`、`eval:longmem`、`eval:llm`（无端点自动 SKIP），以及 `eval:graph`/`eval:tune`/`eval:summarize`/`eval:real`。
- **持久化**：JSONL 追加 + 压实、lex 快照、实体/ANN 索引、查询向量缓存、runtime-state（抽取计数/selfTune/回放/归纳间隔）。

### 可解释性

图增强补召回的记忆在检索结果里带 `graphExpanded: true`；注入侧汇总成 `RecallResult.graphExpanded`
与具体 `graphExpandedIds`，写进召回审计条目的 `graph.expanded` / `graph.ids`；面板「审计」展示
「图增强多跳：N」并单独列出「图增强联想（补召回）」的 ID。
链路：`search() → MemoryHit.graphExpanded → injector 统计/ID → audit.graph → 面板详情 → 工具/注入「联想」标记`。

### 自适应权重与评测

图增强的 RRF 通道权重不再是固定值：`graphWeightFactor(queryProfile)` 按查询画像返回
0.5–1.05 的系数（代码/标识符型查询降权、自然语言提权），乘在 `retrieval.graphExpansion.weight` 上。
`npm run eval:graph` 用合成「实体桥接」语料对比开关（桥接召回 0% → 100%、无关记录 0.00），
作为回归参考进 CI，不对外承诺跨语料分数。

## 10. 检索与存储内核

- **倒排索引**：`retrieval/lexical-index.ts`，每 scope 一份增量倒排 + BM25；写入时维护 postings/df/标签倒排/内容 hash，查询只扫命中文档。
- **快照**：`<scope>.lex.json.gz`、`<scope>.entity.json.gz` 带文件 stamp + 记录数；stamp 未变直接复用，外部改动自动回退到 hash 对账。
- **写入**：追加式 JSONL（last-wins）；新增/更新/touch 都追加，行数达 2×活记录才整写压实（`canAppend/noteAppend/noteRewrite`）。
- **图增强**：只在「命中候选 + 显式关联邻居 + 标签邻居 + 实体桥接邻居」子图上跑 PPR；实体倒排按 store.version 缓存。
- **认知层**：typed memory（`memoryType` 正交字段、保持度按类型缩放）、使用反馈（注入登记 → `memory_get` 取用才 `trackUse`）、层级巩固（日/主题摘要 + `part_of` 溯源）。
- **安全**：`secret` 标签记录 AES-256-GCM；密钥默认 `store.key`（0600），可用 `security.keyFile` 或环境变量 `DSH_MEMORY_KEY_FILE` 外置；账本 `ledger.anchor.json` 记录链头，`verifyLedger(file, anchor)` 可发现尾部截断。

### 复现性能数据

```bash
npm run bench:retrieval -- --n 10000 --queries 20
npm run bench:retrieval -- --n 10000 --queries 20 --json
```

高多样性合成语料比“30 词循环”微基准更接近真实，报告数值以该工具为准。

## 11. 预算与审计口径（P2 审计结论）

- **注入预算（分层，不混算）**：
  - `recall.tokenBudget`（默认 500）只约束召回正文；
  - `digest.tokenBudget`（默认 800）约束摘要正文、`digest.hintBudget`（默认 160）单独约束 hint 行；
  - 注入整体另有 **300 ms 时间预算**（`AbortSignal.timeout`），超时返回空而非拖住回合。
  三者是并列预算，不存在「同一段文本被两个 budget 重复扣费」。
- **热路径读文件审计**：`settings.json` 仅在加载/更新设置时读取；`fusion-weights.json` 经 `ensureFusionStats` 缓存（`fusionStatsLoaded`）只读一次；每轮注入用内存态 `injectSettings()`。因此「每次查询 readFileSync」不成立。
- **JSON.parse 审计**：对 `source/**` 的非测试代码做上下文扫描，未发现不在 try/catch 上下文内的 `JSON.parse`（0 处候选）；解析失败走降级/警告，不崩进程。
- **摘要时间口径**：日摘要所属日与 30 天窗口优先用 `validFrom`（事件时间），缺省回退 `createdAt`。
