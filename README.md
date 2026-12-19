<div align="center">

# 拾忆 · RecallNest

**RecallNest · 拾忆 —— 给 DeepSeek Harness 的本地长期记忆：16 个工具 · 4 路召回 · 会衰减会巩固 · 数据不出版机**

[![version](https://img.shields.io/badge/version-v0.0.3-4B9CD3.svg)](https://github.com/pu-han/recallnest/releases)
[![ci](https://github.com/pu-han/recallnest/actions/workflows/ci.yml/badge.svg)](https://github.com/pu-han/recallnest/actions/workflows/ci.yml)
[![stars](https://img.shields.io/github/stars/pu-han/recallnest?style=flat&color=DAA520)](https://github.com/pu-han/recallnest/stargazers)
[![issues](https://img.shields.io/github/issues/pu-han/recallnest)](https://github.com/pu-han/recallnest/issues)
[![license](https://img.shields.io/badge/license-MIT-3DA639.svg)](LICENSE)
[![node](https://img.shields.io/badge/node-%E2%89%A522.13-3C873A.svg)](package.json)

**[安装](#快速开始) · [能力](#它为什么是真正的记忆系统) · [配置](#配置参考) · [评测](#评测与验收) · [横向对比](docs/comparison.md) · [支持](#支持这个项目) · [更新日志](CHANGELOG.md)**

**中文** · [English](README.en.md) · [官网](https://pu-han.github.io/recallnest/)

</div>

**当前版本：v0.0.3（正式版）** · [Release](https://github.com/pu-han/recallnest/releases) · [更新日志](CHANGELOG.md)

> 本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

<div align="center">

<img src="https://raw.githubusercontent.com/pu-han/recallnest/main/preview/sponsor-qr.png" width="280" alt="赞赏码 · 随手支持一下">

**觉得好用，就随手扫一下，请作者喝杯奶茶 🧋**  
不扫也完全没关系，点个 Star 一样是支持 🙂 随缘就好～

</div>


## 30 秒安装

```bash
dsh plugin --profile web add @pu-han/recallnest@0.0.3
# 或从 GitHub tag 安装：
dsh plugin --profile web add "github:pu-han/recallnest#v0.0.3"
```

> npm 上早期的 `0.0.0-stage` / `0.0.1` 是测试构建（旧版本号按 npm 规则不可复用），请使用 **0.0.3**（`0.0.2` 为上一版）。

> 升级/更新插件后请重启 `dsh web` 并刷新浏览器页面；若页面提示 `client-modules` 同步失败，硬刷新页面即可（旧页面不会执行新客户端脚本）。

装完重启一次 `dsh web` 即生效。**零配置可用**（没有向量后端时自动退化为纯词法检索，不联网）；
要语义检索，在面板「服务 → 向量服务」点一次一键安装即可（Termux 走 `pkg install llama-cpp` + 自动下载 bge-m3）。

<img src="preview/memory-records.png" width="880" alt="DSH 记忆系统面板 · 记录页">

---

> **本仓库是 DSH 记忆系统的独立维护版，也是唯一维护源。**
> 代码、Release、Issue、安装与更新都只认 `pu-han/recallnest`；包名 `@pu-han/recallnest`
> 是本仓库的独立包名，与上游 `@restregular/dsh-memory` 区分开，避免插件市场条目重名。
> 原作者与 MIT 版权声明完整保留（见 [LICENSE](LICENSE) 与文末致谢）。

## 这是什么

**给 Agent 装一个不会忘、会整理、会自我检查的长期记忆库，数据默认只存在你本机（启用 LLM 自动抽取、LLM 自动调参或远程向量端点时除外）。**

Agent 用 16 个工具读写记忆；插件每一轮把相关记忆检索出来、压缩成上下文注入；记忆有强度、会衰减、
会合并、会裁决冲突——不是只进不出的文本堆。

| 事实 | 具体数字 |
| --- | --- |
| 模型工具 | **16 个**：save / search / list / get / forget / scopes / block / hooks / core / insight / maintain / repair / link / timeline / diff / pin |
| 检索通道 | **4 路**：BM25 词法 + bge-m3 向量 + PPR 图增强多跳 + PRF 查询扩展，RRF 融合，可选 cross-encoder 重排 |
| 记忆类型 | **10 种**：fact / decision / preference / procedure / note / rule / state / profile / reflection / todo（前瞻记忆，可带 dueAt） |
| 作用域 | global / project / session / 自定义，按作用域授权与审批 |
| 面板 | **7 页**：服务 / 记录 / 记忆图 / 关系分析 / 规则代码 / 设置 / 审计 |
| 激活场 / 联想可塑性 | 激活场统一打分与侧抑制；共激活/使用强化联想边，时间衰减，跨重启持久化 |
| 惊奇门控 | LLM 抽取前按预测误差×目标相关性×证据强度门控；候选持久化 evidence / confidence / trust / encoding |
| 回放巩固 | 按 utility×不稳定×冲突×新鲜度采样，LLM 合并/抽象只产出候选（带 derivedFrom，可审计回滚） |
| 元认知 / 状态持久化 | 候选审批形成 Brier/ECE/来源可靠性校准；selfTune 变更带健康基线、健康分下降自动回滚；extract/selfTune/replay 运行状态跨重启保存；来源可靠性反哺激活场 confidence 因子与抽取惊奇门控 |
| 事件图谱 | Episode→Event→Fact（`episodeId`/`eventAt`/`causes`）+ `validFrom`/`validUntil`；检索按同情景/因果补召回，`memory_save` 支持这些字段；LLM 抽取自动产出结构化字段，未指定时同批共享自动 episode |
| 归纳 / 类比检索 | 重复 episode 按共享标签/类型聚类为模式，LLM 归纳出规则/流程候选；检索按 episode 标签/类型相似度跨情景类比补召回 |
| 安全扫描 / 加密 | 写入侧识别提示注入、凭据与 PII（邮箱 / 手机号 / 身份证 / 银行卡 Luhn）；含 PII 的新写入默认自动加 `pii` 标签并 AES-256-GCM 落盘（`security.encryptPii=false` 可关）、读取自动解密；存量明文 PII 用 `npm run migrate:pii -- --store <dir> [--dry-run]` 显式迁移加密；`security.encryptAll=true` 可选全量内容加密并用 `npm run migrate:encrypt -- --store <dir> [--dry-run]` 迁移 |
| 自动化验收 | **1600 例测试 0 失败**（1599 通过 / 1 例按设计跳过）、面板 16 接口冒烟、真实库 e2e、`verify:all` 五层、doctor 12 项体检 |
| 网络 | 默认零配置：不装向量后端就退化为纯词法，不发请求；**启用 LLM 自动抽取 / 自动调参**或配置远程向量端点时才会调用对应模型服务（抽取发对话内容，自动调参发设置摘要与统计） |
| 数据 | JSONL + 本地向量缓存，可读、可 diff、可迁移，卸载插件也不丢 |

## 它解决什么

| 你遇到的 | 它怎么处理 |
| --- | --- |
| 换个说法就想不起来 | 词法 + 向量双通道，RRF 融合；同义改写、口语提问也能命中 |
| 字面搜不到但确实相关 | PPR 图增强按共享实体（路径 / URL / 版本 / 标签）桥接补召回，结果标「联想」 |
| 越写越多、越搜越乱 | FSRS 强度排序 + 语义合并（0.92）+ 单域 2000 条上限 + 周期巩固 |
| 新旧记忆打架 | 相似度 0.75 起标冲突，按重要度 / 证据 / 时间裁决；败者保留但不进上下文 |
| 注入太长挤爆上下文 | 动态 token 预算（500/轮）+ TextRank 抽取式摘要，只抽原文不编造 |
| 不知道它为什么召回这条 | 工具输出带来源标记；面板「审计」能看每次注入的完整决策链 |
| 多项目互相污染 | 四类作用域 + 用途 / 别名 + 范围外审批 |
| 记忆被乱写 / 写进凭据 | 规则代码钩子三阶段（保存前可直接拒绝）+ 凭据命中即拒绝 |
| 不知道系统健不健康 | `memory_insight` 七类信号 + 健康分；`memory_maintain` 一键维护 |
| 想让系统自己从对话里提炼记忆（默认关） | 设置 →「LLM 自动抽取」启用；模型留空 = 当前接入的默认模型，也可填 `provider/model`；每轮只产生候选，进待确认队列批准后才生效 |
| 让 AI 自动调参（默认关） | 设置 →「LLM 自动调参」启用；按间隔读取健康报告、审计统计与候选积压，调整召回/摘要/抽取等白名单数值参数，越界夹紧，改动写入审计 |

| 场景 | 用法 |
| --- | --- |
| Agent 记住偏好 / 事实 / 流程 / 决策 | `memory_save` 写入；下次相关任务自动召回 |
| 主动查历史结论 | `memory_search` 只回印象，需要正文再 `memory_get` |
| 多项目 / 多会话隔离 | `global` / `project:` / `session:` / 自定义作用域，按作用域授权 |
| 大库管理 | 面板记录页、知识树、关系分析、审计、备份恢复、导入导出 |
| 让别的插件感知记忆变化 | 订阅 `memory/record-saved` / `recalled` / `record-forgotten` / `consolidated` |

## 它为什么是“真正的记忆系统”

不是把所有东西塞进向量库就完事。这个插件把「记忆」拆成四个互相约束的层：

```
写入层   作用域 / 类型 / 重要度 / 标签 / 有效期 / 密钥脱敏
   ↓
检索层   词法(BM25) + 向量(bge-m3) + 图增强(PPR 多跳) + PRF 查询扩展 → RRF 融合 → cross-encoder 重排
   ↓
上下文层 动态 token 预算 → TextRank 摘要 → 冲突消解 → 注入
   ↓
生命周期 强度(FSRS)/保持度 → 语义合并 → 冲突裁决 → 周期巩固 → 休眠/软删
```

每一层都有对应的评测和回归测试（见 [评测与验收](#评测与验收)），默认值尽量由数据决定，而不是拍脑袋。

### 检索：多路召回，各管各的

| 通道 | 作用 |
| --- | --- |
| **词法 BM25** | 精确 token、代码标识符、路径、版本号的强命中 |
| **向量 bge-m3** | 换个说法也能找到（语义相似） |
| **图增强多跳（PPR）** | 记忆之间共享实体（路径/URL/版本/标签）时互相桥接，补召回「字面搜不到」的相关记忆 |
| **PRF 查询扩展** | 无向量时也能用首轮命中记忆自己的措辞补全查询（如「上线失败」→ `deploy.sh --dry-run`） |
| **RRF 融合** | 多路结果按排名融合，只做排序加成，不覆盖相关度 |
| **Cross-encoder 重排** | 本地小模型（bge-reranker 等）对 (查询,候选) 逐对打分，纠正「召回对但排序错」；没有重排端点时自动回落到 LLM 重排或原顺序 |

补充设计：

- 图增强预算自适应（0.86.0）：结果已满 topK 时**最多补 2 条**；记录数 < 4×`minRecords` 的小库
  **最多补 3 条、门槛 +50%、种子 ≤4**——避免小库上联想噪声稀释真命中；
- 图增强只用**当前可见**记录建图（屏蔽/归档/过期/类型过滤全部继承），补召回候选拿合成低分，不压过真命中；
- 边权按实体类型区分：共享路径/URL/版本号（具体对象）比共享泛标签更可信；社区检测（标签传播）给补充候
  选加**同社区限流**，避免单一热门主题刷屏；
- 实体先做归一化：`/srv//app`、`\srv\app\`、`/srv/app/` 是同一个 path；`Deploy`=`deploy`；`v1.2.3`=`1.2.3`；
- PRF 只在首轮候选稀疏（≤2 条）时触发，并只选 df≤3 的稀有共现词，防止扩大噪声；
- 分词与实体提取按记录缓存（0.91.0，`updatedAt` + 内容长度失效）：1200 条库实测检索
  图关 75→31ms、图开 181→121ms；100/400 条分别约 5/13ms（图关）与 6/21ms（图开）。

### 上下文：预算 + 摘要 + 冲突消解

- **动态预算**：每条记忆的字数按它和本轮最高分的相对相关度伸缩（高相关 0.55×–1.30×，低相关收紧，
  下限 48 字），总 token 预算不变；
- **抽取式摘要（TextRank）**：长记忆不再只截开头 N 字，而是先切句、做近重复去重、算句子中心性、
  再按查询相关性加权，最后选信息量最高的句子（只抽原文，不编造）。**0.87.0 起 L1 会话摘要
  （新会话概览）也走同一内核**——上下文只保留一套摘要实现，不再"召回是摘要、摘要是截断"；
- **冲突消解**：同一轮召回里互相矛盾的记忆（`conflictWith`）只保留重要度更高 → 更新的一条，
  败者不进上下文（记录保留不删，审计记为 `reason=conflict`）；
- **可解释标记**：图增强补召回的结果带 `graphExpanded: true`，**工具输出与注入正文都会标「联想」**
  （0.94/0.96）；注入审计能看到候选/过滤/省略/预算。

### 生命周期：会衰减、会巩固、会遗忘

- **强度排序（FSRS 式）**：相关度 × 保持度（retention）× 效用提升（utility）× 重要度 × 退役惩罚，
  排序过程可解释（面板/日志能看每个因子）；
- **事实时间权重**：新近更新加权、临近失效减权；
- **语义合并**：写入时近重复（余弦 ≥0.92 且关键细节一致）自动合并，旧版本经 `supersedes` 保留可溯源；
- **冲突裁决**：0.75–0.92 或数字/路径/标识符不一致先打冲突标记，再按矛盾度 + 证据 + 来源 + 时间自动裁决；
- **周期巩固**：同作用域、高相似的活跃记忆做抽取式合并（基底 + 簇内独有要点），产物带 `consolidated`
  语义标记并发 `memory/consolidated` 事件；冲突/退役/休眠/失效记录不参与。**0.88.0 起没有向量也能巩固**：
  向量缺失时用 token Dice 相似度保守聚类（`cognitive.consolidation.lexicalFallback`，默认开、
  阈值 0.8）——纯词法部署不再"永不巩固"；
- **语义层偏好**：巩固产物在相关度接近时优先于原始记录（`retrieval.semanticLayerBoost`，默认 0.04）；
- **休眠 / 软删 / 恢复**：低重要度长期不用会休眠；删除走软删（可恢复），30 天后才物理清理。

### 组织：作用域、屏蔽、归档、规则代码

| 能力 | 说明 |
| --- | --- |
| 作用域 | `global`（全局）/ `project:<工作区>` / `session:<会话>` / 自定义（如 `handbook`）；每个作用域可写「用途」和别名 |
| 权限与审批 | 会话级记忆权限（绝对限制/普通限制/无限制）；范围外读写走审批；审批来自用户，不来自 Agent |
| 主动屏蔽 | `memory_block` 把无关记忆**藏起来**而非删掉：会话级/工作区级，按作用域或记录 id；可逆 |
| 作用域归档 | 会话/项目归档后冻结读写、退出检索；重新加入自动解冻 |
| 规则代码钩子 | `kind=rule` 的记忆可附带脚本（保存前校验 / 保存后观察 / 注入前解析），代码在面板逐行审查后才能启用 |
| 事件 | 写入/召回/删除/巩固四类旁路事件（只带元数据，绝不含正文），其他插件可订阅 |

## 十六个工具

| 工具 | 用途 |
| --- | --- |
| `memory_save` | 写入一条记忆（内容 / 作用域 / 类型 / 标签 / 重要度 / 有效期 / 触发词；todo 可带 `dueAt` 到期时间；`candidate:true` 写入候选，需在面板「记录」页的「待确认候选记忆」里批准后才进入检索/注入） |
| `memory_search` | 检索：只回印象（8 位 id / 作用域 / 类型 / 标签 / 短摘要），需要正文用 `get` |
| `memory_list` | 按作用域 / 类型列出记忆 |
| `memory_get` | 取正文与元数据（`fields` 按需选择；同一会话已出现过的条目只回 id） |
| `memory_forget` | 删除（软删/物理删按参数，规则与作用域受审批保护） |
| `memory_scopes` | 作用域目录：`list` / `edit`（用途、别名）/ `request`（申请范围外权限） |
| `memory_block` | 主动屏蔽：`block` / `unblock` / `list`（会话级或工作区级） |
| `memory_hooks` | 规则代码钩子：`list` / `get` / `save` / `delete` / `approve` / `revoke-approval` / `enable` / `disable` / `run`（试跑不写记忆，且只对已批准脚本生效） |
| `memory_core` | 核心记忆块：`get` / `set` / `history` / `restore`（identity / profile / goal 三个常驻槽位，版本链可回滚） |
| `memory_insight` | 元认知：`report`（只读自省）/ `reflect`（写反思候选）/ `tick`（按节律自省与目标提案）/ `associate`（不用查询的自发联想） |
| `memory_maintain` | 立即维护：过期清理 / 容量回收 / 休眠标记 / 巩固 / 空作用域回收，返回健康分；`purgeTombstones` 可物理清除软删记录 |
| `memory_repair` | 巡检 / 修复 JSONL：坏行隔离到 `.bad-时间戳` 并重写文件，同时校验 ledger 哈希链 |
| `memory_link` | 建立显式关联（related / supports / contradicts / supersedes），参与图增强召回 |
| `memory_timeline` | 按时间线浏览创建 / 更新 / 修正 / 删除事件 |
| `memory_diff` | 沿 supersedes 追版本链，看每次修正改了什么 |
| `memory_pin` | 钉住记录：免容量淘汰、免休眠 |

## 面板

侧栏/插件面板打开「记忆系统」，七个标签页：

- **服务**：向量后端状态、环境自检、一键安装运行时/模型、记忆健康度；
- **记录**：记忆 / 作用域两个子标签，浏览、搜索、语义检索、新建/编辑（生成修正版）、删除、导入导出；
- **记忆图**：**知识树**（作用域 → 类型 → 记录，含修正关系连线；支持搜索/筛选/缩放/详情抽屉）；
- **关系分析**：潜在关系发现、冲突检测、知识聚类、演化时间线（带证据，推断与事实分离）；
- **规则代码**：规则附带的脚本审查、启用/禁用、试跑；这里是**唯一**能看/改代码的地方；
- **设置**：召回/摘要/印象/策略/规则/自动召回/图增强/动态预算逐项开关，改完即存 `settings.json`；
- **审计**：每次注入的触发原因、候选、过滤、省略、预算、投递状态，可定位到会话轨迹。

![记忆列表](https://raw.githubusercontent.com/pu-han/recallnest/main/preview/memory-records.png)
![知识树](https://raw.githubusercontent.com/pu-han/recallnest/main/preview/memory-tree.png)
![设置](https://raw.githubusercontent.com/pu-han/recallnest/main/preview/memory-settings.png)

## 快速开始

要求：**DSH + Node ≥ 22.13**。插件通过 GitHub 安装，不依赖 npm 发布。

### 安装

```bash
dsh plugin --profile web add "github:pu-han/recallnest#v0.0.3"
```

或者用面板的插件管理器：添加 bundle → `github:pu-han/recallnest`。

### 更新到最新版（只走本仓库）

面板「服务」页底部有「检查更新」会对比本仓库最新的 Release Tag；也可以手动升级：

```bash
dsh plugin --profile web remove @pu-han/recallnest
dsh plugin --profile web add "github:pu-han/recallnest#v0.0.3"
```

面板插件管理器同理：先移除 `@pu-han/recallnest`，再安装上面的 GitHub 地址。升级不会动
`~/.dsh-memory` 里的记忆数据。

### 零配置使用

不写任何配置就能用：检索退化为词法，不联网。要继续用语义检索，在面板「服务 → 向量服务」点一键安装即可
（Termux/Android 走 `pkg install llama-cpp` + 只下模型；Linux/macOS/Windows 下载托管运行时 + 模型）。
默认自动检测本机已有 llama-server / Ollama / LM Studio 等兼容端点，可用时零下载直接采用。

### 可选：本地 cross-encoder 重排（1.1.0）

召回准了但排序未必对。加一层本地重排不需要云端、不占 LLM token：

```bash
# 在另一个端口起一个重排服务（llama.cpp 自带 --rerank，模型换成 bge-reranker-v2-m3 等）
llama-server -m bge-reranker-v2-m3-Q4_K_M.gguf --rerank --host 127.0.0.1 --port 8081
```

```yaml
config:
  retrieval:
    rerank:
      enabled: true
      endpoint: 'http://127.0.0.1:8081'   # 只写 host:port 会自动补 /v1/rerank
      weight: 0.7                          # 终态分 = 0.3×召回分 + 0.7×重排分
```

优先级：**cross-encoder → LLM 重排 → 原顺序**。重排端点超时/非 2xx/返回坏 JSON 时自动
降级，绝不阻断检索；同一 (查询, 候选集, 模型) 的结果会进缓存。

### 最小配置（可选）

把下面的键放在插件 entry 的 `config` 里（宿主 cordis 配置；运行时开关也可以在面板改）：

```yaml
config:
  storeDir: '~/.dsh-memory'
  scopes:
    global: true
    project: true
    session: true
    custom: { enabled: true, max: 200 }
  retrieval:
    topK: 5
    recallN: 30
    vector:
      enabled: true
      autoBootstrap: auto        # auto | off | always
    lexicalPrf: { enabled: true, maxTerms: 2 }          # 词法查询扩展
    graphExpansion: { enabled: true, maxPerCommunity: 3 } # 图增强多跳 + 社区限流
    semanticLayerBoost: 0.04     # 巩固产物优先（0 = 关闭）
  cognitive:
    merge: { enabled: true, threshold: 0.92 }
    conflict: { enabled: true, minSimilarity: 0.75 }
    consolidation: { enabled: true, threshold: 0.9 }
  limits: { maxRecordsPerScope: 2000, maxRecordChars: 4000 }
  secrets: { enabled: true, mode: refuse }   # refuse | redact
```

## 平台与设备支持

| 平台 | 架构 | 本机嵌入（llama-server） | 状态 |
|---|---|---|---|
| Android / Termux | arm64 / x86_64 | 自动安装（glibc loader 包装）或系统 llama-server | ✅ 实测 |
| Linux | x86_64 (x64) / arm64 | 自动安装 / 系统发现 | ✅ |
| macOS | arm64 / x86_64 | 自动安装（Metal / CPU） | ✅ |
| Windows | x86_64 (x64) / arm64 | 自动安装（CPU / Vulkan / CUDA） | ✅ |
| 其他架构（x86 32 位 / armv7 / ppc64le / s390x…） | 任意 Node 支持的架构 | 系统 llama-server / 远程端点 / 关闭向量 | ✅ 核心功能可用 |

- Node **≥ 22.13**；DSH **Web profile**；单进程本地服务、无需外部数据库；**核心功能与 CPU 架构无关**（x86/x86_64/arm64/armv7/ppc64le/s390x 等，取决于 Node 构建）；
- 加速：CPU / CUDA 12.x–13.x / Vulkan / Metal，失败自动回退 CPU；嵌入不可用时降级为词法召回；
- 规模实测：100k 稳态 2–36 ms；**1M 稳态 p50 59.6 ms / p95 101 ms**（冷构建 ~74 s，之后快照复用）；
- 完整矩阵与实测设备见 [docs/platforms.md](docs/platforms.md)。

## 配置参考（常用项）

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `storeDir` | `~/.dsh-memory` | 记忆库根目录（JSONL + 向量缓存 + 备份） |
| `scopes.*` | 全开 | 关闭某类作用域后对应写入返回 `SCOPE_DISABLED` |
| `retrieval.topK` / `recallN` | 5 / 30 | 注入条数 / 候选召回深度 |
| `retrieval.vector.provider` | `local` | `local`（llama-server）/ `openai` / `ollama` / `off` |
| `retrieval.vector.endpoint` | `127.0.0.1:8078/v1/embeddings` | 兼容 OpenAI `/v1/embeddings` |
| `retrieval.vector.ann.enabled` | `true` | HNSW ANN（`minSize=500` 起生效） |
| `retrieval.rerank.enabled` | `false` | cross-encoder 重排（本地 `llama-server --rerank` / Cohere / Jina），优先于 `llm` 重排 |
| `retrieval.rerank.endpoint` | — | 重排端点；只写 `host:port` 时自动补 `/v1/rerank` |
| `retrieval.rerank.weight` | `0.7` | 终态分 = (1-w)×召回分 + w×重排分 |
| `retrieval.llm.enabled` | `false` | 可选 LLM 重排（调用你自己的模型端点），cross-encoder 不可用时兜底 |
| `retrieval.lexicalPrf.enabled` | `true` | 词法伪相关反馈（候选 ≤2 时触发） |
| `retrieval.graphExpansion.enabled` | `true` | 图增强多跳召回 |
| `retrieval.activationField` | `true` | 自研激活场内核：统一打分 + 字段化分解（写入命中 `activation`）+ 侧抑制选择（替代纯 MMR） |
| `retrieval.semanticLayerBoost` | `0.04` | 巩固产物优先系数（0–0.2） |
| `retrieval.strengthRanking` | `true` | FSRS 强度排序（false 回退旧公式） |
| `retrieval.temporalWeighting` | `true` | 事实时间权重 |
| `retrieval.typedScoring` | `true` | typed memory 意图加成（仅显式 `memoryType` 的记录） |
| `cognitive.hierarchy.enabled` | `true` | 层级巩固：日/主题摘要（随 replay 运行，受 consolidation 门控） |
| `security.encryptSecrets` | `true` | `secret`/`pii` 标签 AES-256-GCM 落盘（摘要继承敏感标签） |
| `security.encryptPii` | `true` | 含 PII 的新记录自动加 `pii` 标签并加密落盘；设 `false` 保留旧行为（PII 不自动加密） |
| `security.encryptAll` | `false` | 全量内容加密（所有记录无论标签均 AES-256-GCM 落盘） |
| `security.keyFile` / `DSH_MEMORY_KEY_FILE` | `store.key` | 密钥外置（威胁模型见架构文档） |
| `cognitive.consolidation.lexicalFallback` | `true` | 无向量时的词法巩固兜底（Dice 阈值 0.8） |
| `cognitive.lifecycle` | 30 天 | 休眠/软删周期 |
| `inject.recall.tokenBudget` | 500 | 每轮召回注入 token 预算 |
| `inject.impression.chars` / `dynamic` | 120 / true | 每条印象字数 / 按相关度动态分配 |
| `inject.extract.*` | 关 / 空 / project / 3 / 300 / 20 | LLM 自动抽取：`enabled`（默认 false）、`model`（空 = 当前接入模型，也可写 `provider/model`）、`scope`（project/global）、`maxItems`、`minChars`、`maxPerDay`（每日调用上限） |
| `inject.selfTune.*` | 关 / 空 / 24 / 5 | LLM 自动调参：`enabled`（默认 false）、`model`、`intervalHours`、`maxChanges`；只改白名单数值参数，改动即时生效并写入审计 |
| `inject.replay.*` | 关 / 空 / 24 / 3 / 8 | LLM 回放巩固：`enabled`、`model`、`intervalHours`、`maxItems`、`batchSize`；只产出候选 |
| `inject.induction.*` | 关 / 空 / 24 / 3 / 2 | LLM 重复经历归纳：`enabled`、`model`、`intervalHours`、`minEpisodes`、`maxItems`；只产出候选 |
| `limits.maxRecordsPerScope` | 2000 | 单作用域容量上限（淘汰最弱） |
| `secrets.mode` | `refuse` | 命中凭据时拒绝写入或 `redact` 脱敏 |

面板「设置」里能改的项会写入 `<storeDir>/settings.json`，优先级高于配置文件；删掉 `settings.json`
里的对应小节即回到配置值。外部直接编辑 `settings.json` 也会在下一次读取时自动热加载（按 mtime+size），无需重启。

## 核心记忆块与用户画像

三个常驻槽位（`identity` / `profile` / `goal`）单独存放在 `<数据目录>/core.json`，
不进检索、不参与合并；写入走版本链，可回滚：

| 槽位 | 内容 | 上限 |
| --- | --- | --- |
| `identity` | 这个 Agent 是谁、怎么工作 | ≤ 55 token |
| `profile` | 用户是谁、偏好与约束 | ≤ 150 token |
| `goal` | 当前要完成什么 | ≤ 40 token |

用 `memory_core` 读写（`get` / `set` / `history` / `restore`，`set` 支持 `expectedVersion`
乐观并发）。非空槽位会作为「核心记忆」段常驻每一轮系统提示。

**用户画像**用 `kind=profile` 记录：一条 = 一个可复用的画像单元，结构化元数据放 `profile`
字段（type / topic / statement / confidence / evidence），正文保持人类可读。

## 自发联想

`memory_insight action="associate"` 不问问题，直接以「目标 + 画像 + 身份」为种子召回 2–3 条，
回答“没被问的时候会想起什么”。会话首步还会自动注入一次「可能相关」段（每会话仅一次，预算 3×100 字）。

> 种子来自核心块：**核心块为空时联想必然为空**。先写一个 `memory_core` 槽位，联想才跑得起来；
> 空态会直接给出这条提示，而不是只回一句“没有结果”。

## 元认知自省

记忆系统能观测自己的运行状态，而不只是被动存取：

| 信号 | 来源 | 用途 |
| --- | --- | --- |
| 近期修正 | supersedes 链 | 同类记忆是否被反复版本化 |
| 待裁决冲突 | 冲突标记 | 新旧版本是否同时在召回 |
| 低价值未用 | utility + accessCount | 是否该提高写入门槛或清理 |
| 陈旧规则 | kind=rule + 更新时间 | 规则是否已过期，应降级或删除 |
| 长期未检索 | createdAt + accessCount | 注入噪声排查 |
| 钩子否决率 | 钩子运行统计 | 规则是否过严 |
| 健康分 | 生命周期统计 | 总览 |

`memory_insight` 的 `report` 只读；`reflect` 会把结论写成 `kind=reflection` **候选**，
人工确认后才进主库。它**不会自动改任何记忆**——自我修正的主动权留在人这一侧。

## 认知节律（自省与目标提案）

系统不再只能被动等人触发：

- `memory_insight action="tick"`：按节律执行——默认**每 24h** 自省一次（维护 + 信号报告，
  有需要关注项就落一条反思候选），**每 72h** 从近期 decision/state/procedure 里提取
  「下一步 / 待办 / 需要 / 计划」等线索，落成 `reflection(kindHint=goal)` 候选。
- 状态记在 `<数据目录>/proactive.json`，到点才执行，不会每轮重复。
- 候选只落 `reflection(status=candidate)`，**不会改核心 goal 块**——采纳权仍在人这一侧。

## 配置与生效

| 配置 | 位置 | 生效方式 |
| --- | --- | --- |
| 注入开关（recall / digest / rules / procedures / turnEnd / sidebar） | `~/.dsh-memory/settings.json`，或面板「设置」 | 面板改立即生效；手改文件需重启 `dsh web`（插件只在启动时加载一次） |
| 写入裁决（ADD/UPDATE/NOOP） | 插件配置 `cognitive.arbiter`（profile 的 cordis 配置） | **默认开启**；设 `enabled: false` 关闭，改后重启 |
| 生命周期（休眠 / 墓碑保留天数） | `cognitive.lifecycle` | 同上 |
| 向量后端 | 面板「服务」一键安装，或 `retrieval.vector` | 装完即用 |

> 为什么默认值不写进 `settings.json`：`settings.json` 只存**用户显式改过**的注入开关，
> 其余取代码默认值，避免“文件里一堆与代码重复的默认值”漂移。裁决与生命周期属于
> provider 配置，不在 `settings.json` 里，改它们要动 profile 配置。

## 评测与验收

### 真实库全链路验收

```bash
npm run e2e:real                  # 复制 ~/.dsh-memory 到临时目录，跑检索/注入/doctor 后删除副本
npm run e2e:real -- --store /path # 指定其它库
```

证明「代码通过」与「这台机器的真实数据能用」是同一件事：复制真实库 → 加载真实作用域 →
抽样真实内容检索 → 渲染注入块并跑一次 MemoryInjector → 对副本跑 doctor；**不修改线上数据**。
本机实测：**71 条记录 / 5 条查询 25 条命中 / 注入 4 行 / doctor PASS**。

### 一键体检真实记忆库

```bash
npm run doctor                  # 体检 ~/.dsh-memory
npm run doctor -- --store /path # 指定其它库
```

只读检查，逐项报告：目录/JSONL 完整性（坏行会 FAIL）、settings.json 可解析与新键齐全、
健康度分数、冲突中心、规则代码（含待审批钩子）、向量服务可达性、备份数量；退出码在有数据损坏时为 1。
本机实测：**10 ok / 0 warn / 0 fail（PASS）**。

### 发布链路检查

```bash
npm run release:check   # 产物版本 = 仓库版本；npm pack 清单齐全；tag/Release/本地插件已同步
```

发布前最后一道：确认「这次发布能被用户装到」——而不是 tag 打了、Release 却缺失，或
本地插件还停在旧版本。网络/gh 不可用时降级为警告，`--strict` 可把警告当失败。

### 文档一致性守门

```bash
npm run check:docs   # 版本 / badge / CHANGELOG / IMPROVEMENTS / 文档链接 / build 版本
```

在任何一次发版前，保证 README 徽章、package.json、CHANGELOG 顶部条目、architecture 标题完全同步；
`npm test` 与 CI 都会跑它，漂移会直接失败。

### 一条命令验收

```bash
npm run verify:all
npm run probe:flake -- 10   # 怀疑偶发失败时：同一套测试连跑 N 轮并列出失败项
```

`verify:all` 五段分别归因（测试 / 构建 / **打包产物安装验证** / 面板冒烟 / 向量），某段失败不会把其它段误报成
「构建失败」；测试失败时完整输出落盘到 `.verify-last-tests.log` 便于回看。

四层：全量测试 → 单包构建 → 面板 API 冒烟（16 接口）→ 向量后端实测（没有后端时 SKIP 不算失败）。
失败退出码非 0，可直接当 pre-push hook / CI 步骤。

当前状态（0.0.3）：**1600 例 / 1599 pass / 1 skip / 0 fail**，`verify:all` 五段全过，
面板 API 16/16，向量后端实测通过。

### 检索质量评测（本地、确定性、进 CI）

| 脚本 | 测什么 | 参考结果 |
| --- | --- | --- |
| `npm run eval:graph` | 图增强多跳：合成「实体桥接」语料对比开关 | 桥接召回 **0% → 100%**，平均无关记录 0.00 |
| `npm run eval:tune` | 参数扫描：图权重/种子数/门槛/语义层 boost/PRF，单因子扫描；含 18 条小库场景 + **设置开关对比** | 默认值区间内桥接/精确/巩固/PRF 均 100%，无关命中率 42.9%；小库图关 0%→开 100%；设置：图增强关闭桥接 100%→0%，动态预算最高行 156 字 vs 固定 130 |
| `npm run eval:summarize` | 召回摘要：关键结论都在正文后半段，对比前缀截断 vs TextRank | 关键结论保留 **0% → 100%**，平均输出字数 80 → 67.5 |
| `npm run eval:real` | 真实回放：用真实库记录正文当前缀查询，度量自命中 Recall@1/@5 与 MRR；`--write` 存基线、`--baseline` 比对退化 | 真机库 33 样本 Recall@5 **100%** / MRR 1.000（`tools/eval/real-baseline.json`） |
| `npm run eval:cognition` | 认知基准 v1：干扰/延迟/冲突/时间/候选/前瞻/语义改写/联想/惊奇/回放/元认知/事件图谱/类比/归纳/自动结构化抽取/元认知反哺；`--check` 回退才失败 | 除语义改写 recall@5 **0.3333** 外均 1/通过（基线 `tools/eval/cognition-baseline.json`） |
| `npm run eval:llm` | 真实模型端到端：抽取（惊奇门控→候选）+ 自动调参（白名单补丁→生效）；需要 `DSH_EVAL_LLM_ENDPOINT` / `DSH_EVAL_LLM_MODEL` | 未配置端点自动 SKIP；OpenAI 兼容 mock 端点验证通过（抽取保存 1 条候选、调参 `recall.topK` 5→6） |
| `npm run eval:security` | 写入侧安全评估：提示注入/PII/凭据检测 + 默认 PII 自动加密与 `encryptPii=false` 兼容；用例失败即 exit 1 | 注入 3/3、PII 4/4、干净文本零误报、凭据 2/2；加密 2/3 条、明文 PII 0 条、自动 PII 加密/读回解密通过；`encryptPii=false` 时 1 条明文 PII；`encryptAll=true` 普通记录加密且读回解密通过 |
| `npm run eval:scale` | 规模/性能基准：合成 N 条记录测载入/冷热检索/内存，并做 SQLite 微基准对照（`--records`、`--queries`、`--no-ppr`、`--baseline`） | 2k：热查 p50 ~7.5ms；10k：p50 ~18.5ms（PPR/词法/邻接优化后）；`--warm-index` 测持久化索引二次载入（10k 1830→524ms）；详见 [docs/scale.md](docs/scale.md) |
| `npm run eval:latency` | 向量/真实 LLM 延迟：嵌入端点查询延迟（可 SKIP）、真实 chat 延迟（可 SKIP）、合成 1024 维向量的 brute vs HNSW-lite 构建/查询 | 本机 bge-m3 查询嵌入冷启动 p50 2.3s，热身后 p50 ~50ms/p95 300–560ms；2k×1024 brute 查询 p50 22.8ms、HNSW-lite 构建 15s/查询 13.4ms |
| `npm run eval:longmem` | LongMemEval/LoCoMo 风格长记忆评测：单会话/多会话/时间窗/知识更新/拒答；`--dataset` 可接外部 JSON，`--write`/`--check` 基线 | 合成集 R@1 1 · R@5 1 · MRR 1 · evidence@5 1 · 拒答 1（基线 `tools/eval/longmemeval-baseline.json`） |

这些脚本中本地确定性项已进 CI（`eval:cognition -- --check` 为回退门禁）；`eval:llm` 无端点自动 SKIP，`eval:real` 需真实库手动运行。
存量明文 PII 迁移：`npm run migrate:pii -- --store <记忆库目录> [--dry-run] [--json]`（默认 `~/.dsh-memory` 或 `DSH_MEMORY_DIR`）；迁移会给命中 PII 的旧记录补 `pii` 标签并整写压实，确保旧明文行从 JSONL 移除。
全量加密迁移：`npm run migrate:encrypt -- --store <记忆库目录> [--dry-run] [--json]`（需在配置中启用 `security.encryptAll`；工具以 encryptAll 打开库，对所有作用域整写加密）。
更详细的方法与口径见 [docs/verification.md](docs/verification.md)。

## 架构与文档

| 文档 | 内容 |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | 模块划分、数据布局、检索/注入/认知层管线 |
| [docs/verification.md](docs/verification.md) | 五层验收（测试/构建/安装/面板/向量）+ 真实回放 + 排障手册 |
| [docs/analysis.md](docs/analysis.md) | 关系分析（关系发现/冲突/聚类/时间线）设计与证据口径 |
| [docs/comparison.md](docs/comparison.md) | 与 Mem0 / Zep / Letta / Cognee 等记忆系统的对照 |
| [docs/benchmark.md](docs/benchmark.md) | 检索质量基准（合成语料上的 recall/nDCG 对比）；吞吐压测见 `tools/bench/` |
| [docs/audit-0.108.md](docs/audit-0.108.md) | 0.108.0 历史审计快照（当前状态以 CHANGELOG 为准） |
| [CHANGELOG.md](CHANGELOG.md) | 逐版本变更记录 |

实现上是一个包 + 一条 Loader entry，四个半边（provider / tools / inject / panel）组合在
`lib/index.js`，任何一半失败都只记日志、绝不让 DSH 启动失败。

## 数据与隐私

- 记忆、向量缓存、备份全部在 `<storeDir>` 下；不配置向量后端时**零网络请求**；
- 写入时默认拒绝保存疑似凭据（API key/token/密码），可改为 `redact` 脱敏后保存；识别覆盖
  `sk-`/GitHub/AWS/Slack/Bearer/私钥、**JWT、HuggingFace、Google API、Stripe、npm、Basic-Auth 连接串、
  Telegram bot token 与中文「密码/令牌：…」表述**（0.90.0 补齐）；
- 范围外访问需要用户审批（会话级权限 + 审批卡），Agent 不能绕过；
- `memory_block` 是“隐藏”不是删除；软删记录可在 30 天内恢复；
- **长期运行有界**：审批旁路日志 `approvals.jsonl` 超过 1MB 自动轮转（保留最近 2000 行）；
  备份**纯手动**：插件不会自动创建或删除备份；需要时显式调用 `pruneBackups()` 清理旧快照；doctor 会对日志/备份增长给出提示；
- 升级插件只替换代码，不迁移/不重写记忆数据。

## 常见问题

**插件列表里显示包名，没有“记忆系统”？**
确认版本 ≥ 0.11.0 且包里有 `locale/`；宿主会缓存 `exports`，更新后重启一次 DSH。

**没有自动召回？**
检查 `inject.recall` / `autoRecall` 是否开启、当前作用域是否在召回范围；在面板「审计」里按会话看
触发原因、候选与省略原因。

**向量服务装不上 / 一直 SKIP？**
面板「服务 → 环境自检」逐项看：运行时、glibc/bionic、磁盘、模型；Termux 用 `pkg install llama-cpp`，
桌面端可用一键托管安装；也可以配 `endpoint` 指向你自己的兼容端点。

**数据怎么备份？**
复制整个 `<storeDir>`；或用面板「设置 → 导出」（导入会按当前模型重新嵌入，不携带旧向量）。

**改了设置没生效？**
`settings.json` 优先级高于配置文件；面板改完是即时生效的，进程重启也会保留。

## 版本与发布

本仓库用 **tag + GitHub Release** 发布（不向 npm 发布）：推送 `v*` tag 后
`.github/workflows/release.yml` 自动从 [CHANGELOG.md](CHANGELOG.md) 提取对应版本段落创建 Release。
当前最新：**v0.0.3**（自研记忆内核版）—— 自研 MDK 四原语（激活场 v1、Hebbian 联想可塑性、惊奇门控编码、回放巩固调度、元认知控制器）、Episode→Event→Fact 事件图谱、重复经历归纳与类比检索、LLM 真实模型端到端评测、写入侧 PII/注入检测与加密评估、规模/存储评估；含熊猫娘新头像与热加载/信任边界修复。详见 [CHANGELOG.md](CHANGELOG.md)。
v0.82.0 图增强（类型边权 + 社区限流）；v0.81.0 召回 TextRank 摘要；v0.80.0 词法 PRF；
v0.79.0 记录卡长作用域 UI 修复。

## 支持这个项目

这个项目免费、本地、没有付费墙。

觉得好用就**随手扫一下上面那个码**，请作者喝杯奶茶 🧋；不想扫也完全没关系，
点个 **Star**、把仓库转给同样在用 DSH 的人、遇到问题时提一个能复现的 **Issue**，
一样是支持。**扫一点是一点，随缘就好～**

---

## 致谢与许可

- **原作者**：RestRegular（原始项目 [RestRegular/dsh-memory](https://github.com/RestRegular/dsh-memory)，MIT）。
  本项目在其基础上独立维护，MIT 版权与署名完整保留（[LICENSE](LICENSE)）。
- **当前维护**：[pu-han/recallnest](https://github.com/pu-han/recallnest)。
- 本机向量检索由 [llama.cpp](https://github.com/ggml-org/llama.cpp) + bge-m3 提供。

MIT License © RestRegular（原始版权）与 pu-han（本仓库维护）
