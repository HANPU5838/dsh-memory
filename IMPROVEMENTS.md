# 本仓库的改进清单

> 原作者：**RestRegular**（原始项目 [RestRegular/dsh-memory](https://github.com/RestRegular/dsh-memory)，MIT，版权与署名保留）。
> 本项目 **[HANPU5838/recallnest](https://github.com/HANPU5838/recallnest)** 是独立维护版；安装、发布、更新**只以本仓库为准**。

## 3.7.0（当前正式版）

- 1M 稳态召回 p50 59.6ms / p95 101ms；超大库候选上限、图扩展 O(picked)、融合去全库扫描、结构/链接版本拆分；新增 bench:gate。

## 3.6.1（历史）

- 面板审计轮转入锁；doctor 校验面板审计锚点；重启 rechain 后同步账本锚点。

## 3.6.0（历史）

- 检索：增量倒排 + BM25 postings 化 + 候选邻域图 + ANN 默认开；100k 稳态 2–36 ms。
- 存储：追加式 JSONL + 按垃圾比压实；lex/entity 快照 stamp 信任；100k 更新 1 ms。
- 认知层：typed memory、层级巩固、使用反馈、实体/数值归一、冲突证据与可信度表。
- 安全：摘要继承 `secret` 并加密；账本/面板审计双锚点；密钥可外置；实例锁；威胁模型已文档化。
- 工程：1537 测试、verify:all 五段、check-docs 47 项、bench:retrieval；P2 加固（信号解析、事件时间分组、实例锁）。
- 已知限制：1M 未实测；高频词 100k 最差约 300 ms；npm 未发布；锚点为本地文件。
