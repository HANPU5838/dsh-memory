# 更新日志

本文件只保留**当前正式版**的记录与详细说明；历史版本已按项目要求删除（GitHub Releases 与标签仅保留 v3.4.0）。

## 3.4.0 — 首个“开箱即用”正式版（2026-12-14）

**定位**：单机本地长期记忆，10 万条规模可用；数据不出版机，检索与写入在毫秒/几十毫秒级。

### 能力清单

- **工具与技能**：16 个记忆工具、4 个随包技能、自动召回注入、硬规则/流程/工作集、digest、记忆图、审计面板。
- **检索**：增量倒排 + BM25 + 本地 bge-m3 向量（ANN 默认开）+ 候选邻域图 PPR + PRF + RRF + MMR；注入路径 300 ms 硬预算。
- **索引**：`lex` / `entity` / `ann` 三份快照；stamp 信任 + 内容 hash 兜底，外部改文件自动回退对账。
- **写入**：追加式 JSONL（last-wins）；新增/更新/touch 都追加，行数达 2×活记录才整写压实。
- **认知层（默认开启）**：
  - typed memory：episodic / semantic / procedural / preference，保持度按类型缩放，旧记录行为不变；
  - 层级巩固：episodic → 日摘要 → 主题摘要，`part_of` + `consolidatedFrom` 溯源，不写 supersedes，幂等；
  - 使用反馈：注入后真正被 `memory_get` 取用才回写 utility/stability，审计记 `usage_recorded`；
  - 实体/数值归一、冲突证据与可信度表统一。
- **安全**：`secret` 标签记录 AES-256-GCM 落盘（默认开启）；审计链可校验；数据不出版机。

### 性能实测（同机、合成库、仅词法、向量关闭）

| 指标 | 数值 |
|---|---|
| 100k 稳态召回 | **2–36 ms** |
| 100k 冷加载 / 重启首查 | 219 ms / 455 ms |
| 100k 新增 + flush | 42–51 ms |
| 100k 更新/touch + flush | **1 ms** |
| 20k 首查 | 131 ms（实体快照） |
| 快照体积（100k） | lex 30 KB / entity 1 MB |

### 验收

- 测试：**1515 例 / 1514 pass / 1 skip / 0 fail**
- `verify:all`：PASS（5 段）
- `check-docs`：PASS（45 项）
- CI / Release / Pages：全 success

### 已知限制（如实标注）

- 1M 规模未实测；100k 下高频词查询最差约 300 ms。
- 查询变体、向量 PRF 扩展、LLM 重排默认关闭（延迟/成本原因，可显式开启）。
- 官方应用内市场一键安装仍依赖 npm 发布。
- 全量测试在高负载下偶发单例 flake（单跑通过）。
