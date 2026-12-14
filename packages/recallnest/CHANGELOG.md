# 更新日志

本文件只保留**当前正式版**的记录；历史版本记录与标签已删除（GitHub Releases / 标签仅保留最新版）。

## 3.6.1 — 审计收尾：面板审计并发与 doctor 锚点校验（2026-12-14）

- 面板审计写路径：`rotateLegacyIfNeeded()` 移入文件锁内，避免并发追加时旧格式轮转与 append 竞争；
- `doctor` 的面板审计检查合并 `verifyAnchor()`：尾部截断/末条改写会直接报 fail，而不是只看链内自洽；
- 本地重启脚本在 rechain 后同步重写 `ledger.anchor.json`，修复后不会误报「账本被改写」；
- 全量验收：1537 例 / 1536 pass / 1 skip / 0 fail；`verify:all` PASS；`check-docs` 47 项 PASS。

