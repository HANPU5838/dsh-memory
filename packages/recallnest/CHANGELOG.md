# 更新日志

本文件只保留**当前正式版**的记录；历史版本记录与标签已按项目要求删除（GitHub Releases / 标签仅保留最新版）。

## 3.6.0 — P2 加固：实例锁 / 面板审计锚点 / 信号解析（2026-12-14）

- **实例锁**：`instance-lock.ts` 数据目录锁（pid/host/at/version）；存活实例占用时启动打警告、不阻断；`flushSync` 退出时仅释放自己持有的锁；陈旧/损坏锁自动接管；
- **面板审计锚点**：`panel-audit.anchor.json` 每次追加写链头；`verifyPanelAudit` 合并锚点校验，可发现尾部截断/末条改写；
- **memory_get 结果解析**：兼容被截断/重排的 JSON 片段（只认显式 "id":"..."），仍不误扫正文中出现的 id；
- **层级摘要时间口径**：优先用 `validFrom`（事件时间）决定所属日与 30 天窗口，没有时回退 `createdAt`；
- 新增 18+ 个回归（实例锁、面板锚点、信号解析）；
- 验收：1537 例 / 1536 pass / 1 skip / 0 fail。

## 3.5.0 — 安全与审计修复版（2026-12-14）

**定位**：单机本地长期记忆，10 万条规模可用；数据不出版机，检索与写入在毫秒/几十毫秒级。

### 能力清单

- **工具与技能**：16 个记忆工具、4 个随包技能、自动召回注入、硬规则/流程/工作集、digest、记忆图、审计面板。
- **检索**：增量倒排 + BM25 + 本地 bge-m3 向量（ANN 默认开）+ 候选邻域图 PPR + PRF + RRF + MMR；注入路径 300 ms 硬预算。
- **索引**：`lex` / `entity` / `ann` 三份快照；stamp 信任 + 内容 hash 兜底，外部改文件自动回退对账。
- **写入**：追加式 JSONL（last-wins）；新增/更新/touch 都追加，行数达 2×活记录才整写压实。
- **认知层（默认开启）**：
  - typed memory：episodic / semantic / procedural / preference，保持度按类型缩放；
  - 层级巩固：episodic → 日摘要 → 主题摘要，`part_of` + `consolidatedFrom` 溯源，不写 supersedes，幂等；
  - 使用反馈：注入后真正被 `memory_get` 取用才回写 utility/stability，审计记 `usage_recorded`；
  - 实体/数值归一、冲突证据与可信度表统一。
- **安全（3.5.0）**：
  - 层级摘要继承成员敏感标签（`secret` 摘要同样加密）；主题摘要用 `sourceIndexes` 溯源；
  - 账本外部锚点 `ledger.anchor.json`，`verifyLedger(file, anchor)` / doctor 可发现尾部截断或末条改写；
  - 密钥可外置：`security.keyFile` 或 `DSH_MEMORY_KEY_FILE`（默认 `store.key` 0600；文档已写威胁模型）。

### 性能实测（同机、合成库、仅词法、向量关闭）

| 指标 | 数值 |
|---|---|
| 100k 稳态召回 | **2–36 ms** |
| 100k 冷加载 / 重启首查 | 219 ms / 455 ms |
| 100k 新增 + flush | 42–51 ms |
| 100k 更新/touch + flush | **1 ms** |
| 20k 首查 | 131 ms（实体快照） |

### 验收

- 测试：**1519 例 / 1518 pass / 1 skip / 0 fail**
- `verify:all`：PASS（5 段）
- `check-docs`：PASS（47 项）
- CI / Release / Pages：全 success
- 真机 `doctor`：PASS（12 ok / 0 warn / 0 fail）

### 已知限制（如实标注）

- 1M 规模未实测；100k 下高频词查询最差约 300 ms。
- 账本锚点仍在本地目录：能防误截断/误改，不能防整机失陷（需外发锚点）。
- 新旧插件并存共用同一数据目录的实例锁未做；建议只保留一个 profile 实例。
- 查询变体、向量 PRF 扩展、LLM 重排默认关闭（延迟/成本原因，可显式开启）；官方应用内市场一键安装依赖 npm 发布（当前未发布）。
- 全量测试在高负载下偶发单例 flake（单跑通过）。
