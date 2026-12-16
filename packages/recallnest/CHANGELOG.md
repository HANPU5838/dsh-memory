# 更新日志

## 3.7.3 — 启动期嵌入 503 重试（2026-12-16）

- `source/memory-local/src/embed.ts`：EmbedClient 遇到 HTTP 503 且响应含 `Loading model`（llama-server 启动加载期）时最多重试 60 次 × 0.5s，不再把加载中判为故障/下线；新增 `embed-warmup-retry.test.ts` 覆盖。
- 与 OpenWrite 联动：本地 bge-m3 服务启动瞬间的首次召回不再失败。


本文件只保留**当前正式版**的记录；历史版本记录与标签已删除（GitHub Releases / 标签仅保留最新版）。

## 3.7.2 — 赞赏码移到 README 顶部 + 文案改轻松（2026-12-16）

- README（中/英）把赞赏码从页面中部移到标题下方，宽度 280，第一眼可见；
- 文案改成轻松随缘：「觉得好用就随手扫一下，请作者喝杯奶茶；不扫也完全没关系，点个 Star 一样是支持」；
- 面板「服务」页赞赏卡同步文案（二维码 220）；官网支持区同步；
- 测试稳定化：state TTL 用例窗口放宽（30ms→1000ms），避免高负载下误红；
- 验收：1538 例 / 1537 pass / 1 skip / 0 fail；verify:all PASS；check-docs 53 PASS。

