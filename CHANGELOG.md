# 更新日志

本文件只保留**当前正式版**的记录；历史版本记录与标签已删除（GitHub Releases / 标签仅保留最新版）。

## 3.7.0 — 百万级检索达标（2026-12-14）

**1,000,000 条实测（高多样性合成语料、仅词法、向量关闭）**
- 稳态召回：**p50 59.6 ms / p95 101 ms**（目标 ≤150 ms）；
- 冷启动：首次建库加载 ~74 s、首查 ~21 s（倒排/实体索引首次构建）；之后快照复用；
- 100k 稳态仍为 2–36 ms。

**改动**
- 超大库（>20 万条）候选生成改为“df 最小词优先 + 上限 limit×50”，避免常见词把候选并集拉到几十万；≤20 万条保持原全并集语义，既有召回与测试不变；
- 图扩展的 eligible 构建从“遍历全库”改为“只遍历候选邻域 id”，O(picked)；
- 融合阶段不再每轮构建全库 visible 数组/Map，可见性在命中项上按需判断；
- 新增 `viewVersion` 拆分：`structureVersion`（内容/标签）与 `linkVersion`（supersedes）分别驱动实体索引与撤销集缓存，touch 访问统计不再让 1M 级缓存每轮失效；
- 新增 CI 性能门禁 `npm run bench:gate`（灾难级回归才失败，阈值可环境变量覆盖）；
- 新增 `docs/platforms.md`：Android/Termux、Linux、macOS、Windows 的架构/加速后端/实测设备/规模口径全量说明；README 中英、官网、验证文档同步；
- 验收：1537 例 / 1536 pass / 1 skip / 0 fail；verify:all PASS；check-docs 53 PASS。

