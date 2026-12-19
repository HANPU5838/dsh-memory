# 更新日志

## 0.0.2 — 第一版正式版（2026-12-19）

**第一版正式版**：版本基线从 3.7.3 重置为 0.0.2（npm 上旧测试版本号不可复用，详见下文）；旧的版本记录与 GitHub Release / tag 已删除，本文件只保留当前正式版记录。本版包含源码级重构成果与全部认知、工程改进：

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

本文件只保留**当前正式版**的记录；历史版本记录与标签已删除（GitHub Releases / 标签仅保留最新版）。
