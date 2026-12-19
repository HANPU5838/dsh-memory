# 本仓库的改进清单

> 原作者：**RestRegular**（原始项目 [RestRegular/dsh-memory](https://github.com/RestRegular/dsh-memory)，MIT，版权与署名保留）。
> 本项目 **[HANPU5838/recallnest](https://github.com/HANPU5838/recallnest)** 是独立维护版；安装、发布、更新**只以本仓库为准**。

## 0.0.1（当前正式版）

- 版本号重置为 0.0.1，启动源码级全量重构（零死代码、最小注释）。

## 3.7.3

- 嵌入客户端对 llama-server 启动期 HTTP 503「Loading model」自动重试（最多 60 次 × 0.5s），本地 bge-m3 加载瞬间的召回/写入不再失败；新增 embed-warmup-retry 测试。
- 此前版本要点：赞赏码移到 README/面板/官网顶部并改轻松文案（3.7.2）；外部 Embedding 状态修复（3.7.1）。
- 1M 稳态 p50 59.6ms / p95 101ms；100k 2–36ms；平台支持见 docs/platforms.md。
