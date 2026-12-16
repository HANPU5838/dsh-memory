# 更新日志

## 3.7.3 — 启动期嵌入 503 重试（2026-12-16）

- `source/memory-local/src/embed.ts`：EmbedClient 遇到 HTTP 503 且响应含 `Loading model`（llama-server 启动加载期）时最多重试 60 次 × 0.5s，不再把加载中判为故障/下线；新增 `embed-warmup-retry.test.ts` 覆盖。
- 与 OpenWrite 联动：本地 bge-m3 服务启动瞬间的首次召回不再失败。
- 此前版本要点：3.7.2 赞赏码移到 README 顶部 + 文案改轻松；3.7.1 修复外部 Embedding 端点状态（Issue #8）；3.7.0 百万级检索达标。

---

本文件只保留**当前正式版**的记录；历史版本记录与标签已删除（GitHub Releases / 标签仅保留最新版）。
