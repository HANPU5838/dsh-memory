# 本仓库的改进清单

> 原作者：**RestRegular**（原始项目 [RestRegular/dsh-memory](https://github.com/RestRegular/dsh-memory)，MIT，版权与署名保留）。
> 本项目 **[pu-han/recallnest](https://github.com/pu-han/recallnest)** 是独立维护版；安装、发布、更新**只以本仓库为准**。

## 0.0.4（文档与元数据一致性修正）

- GitHub 仓库描述/homepage、README、官网、架构/对比/平台/验证文档统一到 0.0.4；清理旧版本与过期结论；deleted 旧审计快照；npm 包描述与包内 README 随本版刷新
- 补作用域隔离回归测试（显式 scope 不重试、不跨域）

## 0.0.3（自研内核版）

- MDK 四原语：激活场 v1、Hebbian 联想可塑性、惊奇门控编码、回放巩固调度、元认知控制器（Brier/ECE/来源可靠性、selfTune 验证与回滚）
- Episode→Event→Fact 事件图谱（同 episode/因果/类比补召回、有效期）、重复经历归纳候选人
- 运行时状态持久化；LLM 真实模型端到端评测；PII 写入侧检测与安全/加密评估；规模/性能基准与存储演进评估
- 新头像、settings/hooks 恢复默认修复、记忆信任边界

## 0.0.2（第一版正式版）

- 版本号重置为 0.0.2（npm 旧测试版本号不可复用），启动源码级全量重构（零死代码、最小注释）；历史版本记录/标签已删除，npm 早期测试版本保留为历史记录
- 本地向量依赖预检（issue #9）：下载运行时与模型前检查 `libssl.so.3` / `libcrypto.so.3`，缺失提前失败并给发行版提示；冒烟测试前置
- 前瞻记忆（`todo` + `dueAt`）、候选记忆队列（`candidate:true` + 面板批准/拒绝）、反思/目标候选自动入待确认、待办强制并入注入
- LLM 自动抽取（默认关，`runExtraction`，mock 模型流测试，`maxPerDay`，`extract` 审计通道）
- LLM 自动调参（默认关，白名单参数 + 夹紧 + 间隔 + 上限，即时生效，`tune` 审计与面板 `ai-tune` 审计）
- 候选批准/拒绝接入 ledger、事件与面板审计
- `settings.json` / `hooks` 热加载；保存注入设置不丢 `hooks`
- 设置页「检查更新」、抽取/调参分组与作用域下拉
- 性能：图构建实体权重 Map 化、addEdge 去重写入、查询扩展邻居分词缓存
- 工程：零引用导出、架构边界、产物 sourceDigest 门禁接入 CI；测试 1559 例 / 1558 通过 / 1 跳过 / 0 失败
