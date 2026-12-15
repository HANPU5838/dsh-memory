# 本仓库的改进清单

> 原作者：**RestRegular**（原始项目 [RestRegular/dsh-memory](https://github.com/RestRegular/dsh-memory)，MIT，版权与署名保留）。
> 本项目 **[HANPU5838/recallnest](https://github.com/HANPU5838/recallnest)** 是独立维护版；安装、发布、更新**只以本仓库为准**。

## 3.7.1（当前正式版）

- 外部 Embedding 端点面板状态修复：真实探测可达性（10s 缓存）；modelLabel 使用配置模型而非本地预设。
- 1M 稳态 p50 59.6ms / p95 101ms；100k 2–36ms；平台支持见 docs/platforms.md。
