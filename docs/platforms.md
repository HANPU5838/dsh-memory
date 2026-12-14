# 平台与设备支持（v3.7.0）

> 本文件是 RecallNest 的**支持矩阵与实测口径**；README 的平台表与本文件不一致时，以本文件为准。

## 运行要求

| 项 | 要求 |
|---|---|
| DSH | Web profile（`dsh web`），插件通过 `dsh plugin --profile web add` 安装 |
| Node | **≥ 22.13.0**（`package.json` engines） |
| 外部数据库 | 不需要；JSONL + 本地向量缓存，单机自包含 |
| 网络 | 默认不需要（本地嵌入）；只有配置远程端点 / npm 安装依赖时才需要 |
| 进程模型 | 单进程本地服务；同一数据目录多实例会通过 `instance.lock.json` 警告 |

## 操作系统 / 架构

| 平台 | 架构 | 本机 llama-server 自动安装 | 本地嵌入 | 备注 |
|---|---|---|---|---|
| Android / Termux | arm64 / x86_64 | ✅（映射到 linux 资产 + glibc loader 包装） | ✅ | 实测环境；无 glibc loader 时需系统 `llama-server` |
| Linux | x64 / arm64 | ✅（ubuntu 资产） | ✅ | 服务器 / 桌面均可 |
| macOS | arm64 / x64 | ✅（macos 资产） | ✅ | Apple Silicon 支持 Metal |
| Windows | x64 / arm64 | ✅（win 资产 zip） | ✅ | 需要 Node ≥22.13 |

不支持 / 未验证：分布式多机、共享同一数据目录的多实例协同（仅警告，不阻断）、云托管。

## 加速后端

| 后端 | 平台 | 说明 |
|---|---|---|
| CPU | 全部 | 无 GPU 时自动回退，最稳 |
| CUDA 12.x / 13.x | Linux / Windows x64、arm64 | 自动匹配 llama.cpp 资产 |
| Vulkan | Linux / Windows | 无 CUDA 时的 GPU 选项 |
| Metal | macOS arm64 | Apple Silicon 默认 |

嵌入服务不可用时会降级为纯词法召回，检索不中断。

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

## 面板与客户端

- 管理面板只在 **DSH Web** 注册（`/memory/api`），移动端浏览器可访问；
- 面板包含服务 / 记录 / 记忆图 / 设置 / 审计五个视图；
- 桌面端 / 移动端原生壳不在本插件范围内，由 DSH 宿主提供。
