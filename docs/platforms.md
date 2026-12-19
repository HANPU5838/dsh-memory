# 平台与设备支持（v0.0.4）

> 本文件是 RecallNest 的**支持矩阵与实测口径**；README 的平台表与本文件不一致时，以本文件为准。

## 三层支持模型（先看这个）

1. **核心记忆能力（存储 / 词法检索 / 工具 / 面板 / 审计 / 加密）**  
   只要平台能运行 **DSH Web + Node ≥ 22.13**，核心能力就完整可用。**与 CPU 架构无关**：x86_64、arm64、armv7、ppc64le、s390x 等都可以；没有 GPU、没有本地模型也能用。
2. **本地向量检索（可选加速）**  
   需要 `llama-server` + bge-m3。官方**托管运行时自动安装**只覆盖下面矩阵里的 x64/arm64 组合；其他架构用系统 `llama-server`、远程 OpenAI 兼容端点、Ollama，或直接 `vector.off` 走词法。
3. **GPU 加速（可选）**  
   CUDA / Vulkan / Metal 自动匹配；匹配失败自动回退 CPU，不影响可用性。

## 运行要求

| 项 | 要求 |
|---|---|
| DSH | Web profile（`dsh web`），通过 `dsh plugin --profile web add` 安装 |
| Node | **≥ 22.13.0**（`package.json` engines） |
| CPU 架构 | **不限**（x86 / x86_64 / arm64 / armv7 / ppc64le / s390x…，取决于 Node 是否提供该架构构建） |
| 外部数据库 | 不需要；JSONL + 本地向量缓存，单机自包含 |
| 网络 | 默认不需要（本地嵌入）；远程端点 / npm 安装依赖时才需要 |
| 进程模型 | 单进程本地服务；同一数据目录多实例会通过 `instance.lock.json` 警告 |

## 平台矩阵

| 平台 | 架构 | 本机 llama-server 自动安装 | 本地向量 | 核心功能 |
|---|---|---|---|---|
| Android / Termux | arm64 / x86_64 | ✅（映射 linux 资产 + glibc loader 包装） | ✅ | ✅ |
| Android / Termux | armv7 / 其他 | ❌（用系统 llama-server / 远程端点 / 关向量） | 可选 | ✅ |
| Linux | x86_64 (x64) / arm64 | ✅（ubuntu 资产） | ✅ | ✅ |
| Linux | x86 (32 位) / armv7 / ppc64le / s390x | ❌（系统 llama-server / 远程端点 / 关向量） | 可选 | ✅ |
| macOS | arm64 / x86_64 | ✅（macos 资产） | ✅ | ✅ |
| Windows | x86_64 (x64) / arm64 | ✅（win 资产 zip） | ✅ | ✅ |
| Windows | x86 (32 位) | ❌（系统 llama-server / 远程端点 / 关向量） | 可选 | ✅ |

> “本机 llama-server 自动安装”失败不代表插件不能用：核心检索会退回词法通道，或改用你指定的远程嵌入端点。

## 加速后端

| 后端 | 平台 | 说明 |
|---|---|---|
| CPU | 全部 | 无 GPU 时自动回退，最稳 |
| CUDA 12.x / 13.x | Linux / Windows x64、arm64 | 自动匹配 llama.cpp 资产 |
| Vulkan | Linux / Windows | 无 CUDA 时的 GPU 选项 |
| Metal | macOS arm64 | Apple Silicon 默认 |

## 数据规模实测

| 规模 | 稳态召回 | 冷构建 | 说明 |
|---|---|---|---|
| 100,000 条 | **2–36 ms** | 219 ms 加载 / 455 ms 首查（有快照） | 日常推荐规模 |
| 1,000,000 条 | **p50 59.6 ms / p95 101 ms** | 首次建库 ~74 s、首查 ~21 s | 高多样性合成语料、仅词法、向量关闭；之后快照复用 |

## 已验证设备

- Android / Termux，ARM64，8 核，15 GB 内存，无独立 GPU；
- Node 26（宿主要求 ≥22.13）；
- 本机 llama-server + bge-m3（1024 维）本地嵌入；
- `doctor` 12 项全 PASS，启动日志 0 条忽略错误。

> 未实机验证：Linux / macOS / Windows 的端到端实机（托管资产匹配、平台探测、安装冒烟已有单元/集成测试覆盖）；其他架构以“系统 llama-server / 远程端点 / 词法”组合运行，核心功能不依赖 GPU 或本地模型。

## 面板与客户端

- 管理面板只在 **DSH Web** 注册（`/memory/api`），移动端浏览器可访问；
- 面板包含 7 个标签页：服务 / 记录 / 记忆图 / 关系分析 / 规则代码 / 设置 / 审计；
- 桌面端 / 移动端原生壳不在本插件范围内，由 DSH 宿主提供。
