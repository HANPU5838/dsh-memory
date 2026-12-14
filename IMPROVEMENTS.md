# 本仓库的改进清单

> 原作者：**RestRegular**（原始项目 [RestRegular/dsh-memory](https://github.com/RestRegular/dsh-memory)，MIT，版权与署名保留）。
> 本项目 **[HANPU5838/recallnest](https://github.com/HANPU5838/recallnest)** 是独立维护版；
> 安装、发布、更新**只以本仓库为准**。

## 3.5.0（当前正式版）

- 层级摘要继承敏感标签（加密）、主题摘要 sourceIndexes 溯源；账本外部锚点；密钥外置；文档计数与架构/基准同步；清理悬空 workspace 依赖。

## 3.4.0（历史）

- 检索内核：增量倒排 + BM25 postings 化 + 候选邻域图 + ANN 默认开；100k 稳态召回 2–36 ms。
- 存储：追加式 JSONL + 按垃圾比压实；倒排/实体快照带 stamp 信任；100k 更新 1 ms。
- 认知层：实体/数值归一、冲突证据、使用反馈闭环、typed memory、层级巩固（日/主题摘要）。
- 默认开启：hierarchy、typedScoring（显式类型）、encryptSecrets；仍默认关闭的只有高成本可选通道（查询变体、向量 PRF、LLM 重排）。
- 工程：1500+ 测试、verify:all 五段、check-docs 45 项、CI 性能基准工具 `npm run bench:retrieval`。
- 已知限制：1M 未实测；高频词查询 100k 最差约 300 ms；npm 未发布。
