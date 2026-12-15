# 更新日志

本文件只保留**当前正式版**的记录；历史版本记录与标签已删除（GitHub Releases / 标签仅保留最新版）。

## 3.7.1 — 外部 Embedding 端点状态修复（2026-12-16）

- 修复：使用自建 OpenAI 兼容 Embedding（provider=openai/ollama 等外部端点）时，面板「向量服务」恒显示未连接且模型标签为本地预设（如 Qwen3-Embedding-8B）；
- `embedServerStatus()` 在无托管服务实例时对外部端点做健康探测（带 10 秒缓存，避免面板轮询打爆端点），返回真实可达状态；
- 外部提供者的 `modelLabel` 改用实际配置的 `model`，不再显示本地预设模型名（修复 Issue #8）；
- 新增回归：本地假 OpenAI 兼容服务，断言 mode=external、reachable=true、modelLabel=配置模型；
- 验收：1538 例 / 1537 pass / 1 skip / 0 fail；verify:all PASS；check-docs 53 PASS。

