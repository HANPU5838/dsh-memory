# 更新日志

## 0.0.1 — 版本重置 + 源码级全量重构起步（2026-12-19）

- 版本号从 3.7.3 重置为 0.0.1；本次起按「全量重构 / 零死代码 / 最小注释」重新整理源码。
- 依赖预检：本地向量运行时安装前检查 `libssl.so.3` / `libcrypto.so.3`，缺失时在下载运行时与模型之前失败并提示（Fedora `openssl3-libs`、Ubuntu/Debian `libssl3`）；冒烟测试也提前到模型下载之前（issue #9）
- 面板「服务」页新增「检查更新」（GitHub Release，失败回退 npm registry）
- 前瞻记忆（`kind=todo` + `dueAt`）与候选记忆待确认队列（`candidate:true` + 面板批准/拒绝）；反思候选自动进待确认
- LLM 自动抽取（默认关闭，设置页配置，留空用当前接入模型，只产出候选）
- 性能：图构建实体权重 Map 化、addEdge 去重写入、查询扩展邻居分词缓存
- 工程：零引用导出门禁、架构边界门禁、产物 sourceDigest 同步门禁接入 CI

## 3.7.3 — 启动期嵌入 503 重试（2026-12-16）

- `source/memory-local/src/embed.ts`：EmbedClient 遇到 HTTP 503 且响应含 `Loading model`（llama-server 启动加载期）时最多重试 60 次 × 0.5s，不再把加载中判为故障/下线；新增 `embed-warmup-retry.test.ts` 覆盖。
- 与 OpenWrite 联动：本地 bge-m3 服务启动瞬间的首次召回不再失败。
- 此前版本要点：3.7.2 赞赏码移到 README 顶部 + 文案改轻松；3.7.1 修复外部 Embedding 端点状态（Issue #8）；3.7.0 百万级检索达标。

---

本文件只保留**当前正式版**的记录；历史版本记录与标签已删除（GitHub Releases / 标签仅保留最新版）。
