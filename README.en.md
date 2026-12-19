<div align="center">

# RecallNest

**RecallNest — local long-term memory for DeepSeek Harness: self-developed MDK kernel · event graph · 16 tools · 4 recall channels · decays, consolidates, self-audits · data never leaves your machine**

[![version](https://img.shields.io/badge/version-v0.0.4-4B9CD3.svg)](https://github.com/pu-han/recallnest/releases)
[![ci](https://github.com/pu-han/recallnest/actions/workflows/ci.yml/badge.svg)](https://github.com/pu-han/recallnest/actions/workflows/ci.yml)
[![stars](https://img.shields.io/github/stars/pu-han/recallnest?style=flat&color=DAA520)](https://github.com/pu-han/recallnest/stargazers)
[![license](https://img.shields.io/badge/license-MIT-3DA639.svg)](LICENSE)

**[Install](#install-in-30-seconds) · [Features](#why-it-is-a-real-memory-system) · [Configuration](#configuration) · [Tools](#the-sixteen-tools) · [Comparison](docs/comparison.md) · [Changelog](CHANGELOG.md)**

[中文](README.md) · **English** · [Website](https://pu-han.github.io/recallnest/)

</div>

**Current version: v0.0.4 (self-developed kernel release)** · [Release](https://github.com/pu-han/recallnest/releases) · [Changelog](CHANGELOG.md)

> This project is authorized to be listed by [DSH Plugin](https://dsh-plugin.org/), and its plugin information may be displayed on that site.

<div align="center">

<img src="https://raw.githubusercontent.com/pu-han/recallnest/main/preview/sponsor-qr.png" width="280" alt="Donation QR · buy the author a coffee">

**If it helps, scan the code and buy the author a boba tea 🧋**  
No pressure at all — not scanning is totally fine. A Star is just as good 🙂
</div>


> This is the independently maintained edition of DSH Memory — the only source for code, releases,
> issues, installs and updates. The package name `@pu-han/recallnest` exists to give this fork its own identity apart from the upstream `@restregular/dsh-memory`; it also satisfies the
> DSH loader entry. The original author and the MIT license are preserved in full (see [LICENSE](LICENSE)).

## Install in 30 seconds

```bash
dsh plugin --profile web add @pu-han/recallnest@0.0.4
# or from the GitHub tag:
dsh plugin --profile web add "github:pu-han/recallnest#v0.0.4"
```

> Early npm builds `0.0.0-stage` / `0.0.1` were test builds (npm never allows reusing a version number); use **0.0.4** (`0.0.3` is the previous release).

> After upgrading, restart `dsh web` and refresh the browser page; if the page reports a `client-modules` sync failure, hard-refresh (the old page does not execute the new client bundle).

Restart `dsh web` once. It works with **zero configuration**: without a vector backend it falls back to
pure lexical retrieval and makes no network requests. For semantic retrieval, open the panel →
"Service" → "Vector service" and run the one-click installer (on Termux: `pkg install llama-cpp`,
then the bge-m3 model is downloaded automatically).

<img src="https://raw.githubusercontent.com/pu-han/recallnest/main/preview/memory-records.png" width="880" alt="DSH Memory panel · records">

## What it is

**A memory store for your agent that does not forget, keeps itself organized, and checks its own health —
with all data staying on your machine by default (unless you enable LLM extraction, LLM auto-tuning or a remote embedding endpoint).**

The agent reads and writes memories through 16 tools. On every turn the plugin retrieves the relevant
ones, compresses them, and injects them into context. Memories have strength, decay, merge and settle
conflicts — it is not an append-only pile of text.

| Fact | Number |
| --- | --- |
| Model tools | **16**: save / search / list / get / forget / scopes / block / hooks / core / insight / maintain / repair / link / timeline / diff / pin |
| Retrieval channels | **4**: BM25 lexical + bge-m3 vectors + PPR graph expansion + PRF query expansion, fused with RRF, optional cross-encoder rerank |
| Memory kinds | **10**: fact / decision / preference / procedure / note / rule / state / profile / reflection / todo |
| Scopes | global / project / session / custom, with per-scope grants and user approval |
| Panel | **7 pages**: Service / Records / Memory graph / Relations / Rule code / Settings / Audit |
| Activation field / plasticity | unified activation with lateral inhibition; Hebbian edges strengthen on co-activation/use, time-decay and persist across restarts |
| Surprise gate | LLM extraction is gated by prediction error × goal relevance × evidence strength; candidates persist evidence / confidence / trust / encoding |
| Replay consolidation | samples by utility × instability × conflict × recency; LLM merge/abstraction only produces candidates (derivedFrom, auditable rollback) |
| Metacognition / state | candidate approvals feed Brier/ECE/source-reliability calibration; selfTune changes carry a health baseline and roll back on health drop; extract/selfTune/replay runtime state persists across restarts; source reliability feeds the activation-field confidence factor and extraction surprise gate |
| Event graph | Episode→Event→Fact (`episodeId`/`eventAt`/`causes`) + `validFrom`/`validUntil`; retrieval expands by shared episode/causal links and `memory_save` accepts these fields; LLM extraction auto-fills structured fields and shares a default episode per extraction batch |
| Induction / analogy | repeated episodes are clustered by shared tags/kinds into patterns and LLM-inducted into rule/procedure candidates; retrieval expands across episodes by tag/kind similarity |
| Security scan / encryption | write-side detection of prompt injection, credentials and PII (email / phone / ID card / Luhn bank card); new writes containing PII are auto-tagged `pii` and AES-256-GCM encrypted by default (`security.encryptPii=false` opts out), with read-back decryption; legacy plaintext PII migrates explicitly via `npm run migrate:pii -- --store <dir> [--dry-run]`; optional full-content encryption via `security.encryptAll=true` with `npm run migrate:encrypt -- --store <dir> [--dry-run]` |
| Verification | **1595 tests, 0 failures** (1601 passed / 1 skipped by design), 16-endpoint panel smoke test, real-store e2e, 5-layer `verify:all`, 12-item doctor |

## Why it is a "real" memory system

Memory is split into four layers that constrain each other:

```
Write    scope / kind / importance / tags / TTL / secret redaction
   ↓
Retrieve BM25 + bge-m3 vectors + PPR graph expansion + PRF → RRF → cross-encoder rerank
   ↓
Context  dynamic token budget → TextRank extractive summary → conflict resolution → injection
   ↓
Lifecycle FSRS strength → semantic merge → conflict arbitration → consolidation → dormancy / soft delete
```

| Problem you have | What it does |
| --- | --- |
| "I know I noted this somewhere" | Lexical + vector channels fused with RRF; paraphrases and casual questions still hit |
| Literally not found but clearly related | PPR graph expansion bridges via shared entities (paths, URLs, versions, tags); results are marked "associated" |
| The pile grows and search gets noisy | FSRS strength ranking + semantic merge (0.92) + 2000 records per scope + periodic consolidation |
| Old and new memories contradict each other | Conflicts flagged from 0.75 similarity, arbitrated by importance / evidence / time; the loser stays stored but never enters context |
| Injected context blows the window | Dynamic token budget (500/turn) + TextRank extractive summaries; it only extracts, never invents |
| No idea why a memory was recalled | Tool output carries provenance markers; the Audit page shows the full decision chain |
| Projects pollute each other | Four scope classes + purpose/alias + out-of-scope approval |
| Memories get junk or secrets written in | Three-phase rule hooks (before-save can reject) + credential detection rejects on match |
| No idea whether the system is healthy | `memory_insight` with seven signal classes + health score; `memory_maintain` for one-shot maintenance |

## The sixteen tools

| Tool | Purpose |
| --- | --- |
| `memory_save` | Write a memory (content / scope / kind / tags / importance / TTL / triggers) |
| `memory_search` | Retrieve impressions only (8-char id / scope / kind / tags / short summary); use `get` for content |
| `memory_list` | List by scope / kind |
| `memory_get` | Fetch content and metadata (`fields` on demand) |
| `memory_forget` | Delete (soft delete by default; rules and scopes are approval-protected) |
| `memory_scopes` | Scope catalog: `list` / `edit` (purpose, alias) / `request` (out-of-scope grant) |
| `memory_block` | Hide irrelevant memories: `block` / `unblock` / `list`; session or workspace level |
| `memory_hooks` | Rule code hooks: `list` / `get` / `save` / `delete` / `approve` / `revoke-approval` / `run` |
| `memory_core` | Core blocks: `get` / `set` / `history` / `restore` for identity / profile / goal, always in system prompt |
| `memory_insight` | Metacognition: `report` (read-only) / `reflect` (candidate) / `tick` (rhythm) / `associate` (query-free recall) |
| `memory_maintain` | Run maintenance now: expiry, capacity, dormancy, consolidation, empty-scope cleanup, health score |
| `memory_repair` | Check / fix JSONL files: quarantine bad lines to `.bad-<ts>`, verify the ledger hash chain |
| `memory_link` | Explicit relations (related / supports / contradicts / supersedes / caused_by / before / part_of), used by graph recall |
| `memory_timeline` | Browse create / update / correct / delete events by time range |
| `memory_diff` | Follow the supersedes chain and show what each revision changed |
| `memory_pin` | Pin a memory: exempt from capacity eviction and dormancy |

## Scopes and permissions

| Scope | Key | Visibility |
| --- | --- | --- |
| Global | `global` | Facts and preferences shared across projects |
| Project | `project:<path>` | Shared by every session opened on that workspace path |
| Session | `session:<id>` | This session only; archived and restored with it |
| Custom | bare name, e.g. `handbook` | Your own domain library, with purpose and alias |

Out-of-scope access shows only the scope catalog (name, count, purpose) — never content. The agent cannot
grant itself access; approval always comes from the user.

## Platforms & devices

| Platform | Arch | Local embedding (llama-server) | Status |
|---|---|---|---|
| Android / Termux | arm64 / x86_64 | auto-install (glibc loader wrapper) or system llama-server | ✅ tested |
| Linux | x86_64 (x64) / arm64 | auto-install / system discovery | ✅ |
| macOS | arm64 / x86_64 | auto-install (Metal / CPU) | ✅ |
| Windows | x86_64 (x64) / arm64 | auto-install (CPU / Vulkan / CUDA) | ✅ |
| Other Node-supported arches (x86 32-bit / armv7 / ppc64le / s390x…) | any Node build | system llama-server / remote endpoint / vector off | ✅ core works |

- Node **≥ 22.13**, DSH **Web profile**, single local process, no external database. **Core memory is CPU-arch independent** (x86/x86_64/arm64/armv7/ppc64le/s390x…, subject to Node builds).
- Acceleration: CPU / CUDA 12.x–13.x / Vulkan / Metal with CPU fallback; lexical-only fallback if embeddings are unavailable.
- Measured: 100k steady 2–36 ms; **1M steady p50 59.6 ms / p95 101 ms** (cold build ~74 s, snapshots reused afterwards).
- Full matrix and tested device: [docs/platforms.md](docs/platforms.md).

## Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| `storeDir` | `~/.dsh-memory` | Store root (JSONL + vector cache + backups) |
| `retrieval.vector.provider` | `local` | `local` (llama-server) / `openai` / `ollama` / `off` |
| `retrieval.vector.endpoint` | `127.0.0.1:8078/v1/embeddings` | OpenAI-compatible `/v1/embeddings` |
| `retrieval.rerank.enabled` | `false` | cross-encoder rerank (local `llama-server --rerank`, Cohere, Jina) |
| `retrieval.graphExpansion.enabled` | `true` | PPR graph expansion |
| `retrieval.activationField` | `true` | Self-developed activation field: unified score + breakdown on hits + lateral-inhibition selection |
| `retrieval.strengthRanking` | `true` | FSRS-style strength ranking |
| `inject.recall.tokenBudget` | `500` | Injection budget per turn |
| `inject.extract.*` | off / empty / project / 3 / 300 / 20 | LLM auto-extraction: `enabled` (default false), `model` (empty = current default model, or `provider/model`), `scope` (project/global), `maxItems`, `minChars`, `maxPerDay` (daily call cap) |
| `inject.selfTune.*` | off / empty / 24 / 5 | LLM auto-tuning: `enabled` (default false), `model`, `intervalHours`, `maxChanges`; only whitelisted numeric settings, clamped and audited |
| `inject.replay.*` | off / empty / 24 / 3 / 8 | LLM replay consolidation: `enabled`, `model`, `intervalHours`, `maxItems`, `batchSize`; candidates only |
| `inject.induction.*` | off / empty / 24 / 3 / 2 | LLM repeated-experience induction: `enabled`, `model`, `intervalHours`, `minEpisodes`, `maxItems`; candidates only |
| `limits.maxRecordsPerScope` | `2000` | Per-scope capacity |
| `secrets.mode` | `refuse` | Refuse to write credentials, or `redact` |

Runtime toggles live in `settings.json` and can be changed from the panel; changes apply immediately.
External edits to `settings.json` are hot-reloaded on the next read (mtime+size), no restart needed.

## Panel

Seven pages: **Service** (vector backend, environment check, one-click install, health), **Records**
(browse/search/edit/delete/import/export), **Knowledge tree** (scope → kind → records with lineage),
**Relations** (potential links, conflicts, clustering, timeline), **Rule code** (review and test hook
scripts), **Settings** (recall / summary / impression / policy / rules / auto-recall / graph / LLM extraction / LLM auto-tuning / budget),
**Audit** (the full decision chain of every injection).

## Data and privacy

- Memories, vector cache and backups live entirely under `<storeDir>`; without a vector backend the plugin
  makes **zero network requests**;
- Writes that look like credentials (API keys, tokens, passwords, private keys, JWTs, connection strings)
  are refused by default, or redacted if you set `secrets.mode: redact`;
- Out-of-scope access requires user approval; `memory_block` hides rather than deletes; soft-deleted
  records are recoverable for 30 days;
- Updating the plugin replaces code only — it never migrates or rewrites your memories.

## Comparison

There is no shortage of memory frameworks. This project is deliberately **not** a memory platform: it is a
single-process DSH plugin with no runtime dependencies, fully offline, and it ships the lifecycle
(strength, decay, merge, conflict arbitration, consolidation) that most frameworks leave to you.
Read the detailed, sourced comparison — including where this project is weaker — in
[`docs/comparison.md`](docs/comparison.md), and the reproducible retrieval benchmark in
[`docs/benchmark.md`](docs/benchmark.md).

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first; for security
reports use [SECURITY.md](SECURITY.md). Translation help for this English README is especially welcome.

## Credits and license

- **Original author**: RestRegular — the original project is
  [RestRegular/dsh-memory](https://github.com/RestRegular/dsh-memory) (MIT). This repository is an
  independently maintained edition; the MIT copyright and attribution are preserved.
- **Maintained by**: [pu-han](https://github.com/pu-han).
- Local embeddings are served by [llama.cpp](https://github.com/ggml-org/llama.cpp) with bge-m3.

MIT License © RestRegular (original copyright) and pu-han (this repository)
