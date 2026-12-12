import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { LocalMemoryService } from '../source/memory-local/src/index.ts'
import { buildReplaySamples, evaluateReplay } from '../source/memory-local/src/eval/real-replay.ts'
import { isRecordVisible } from '../source/memory-local/src/cognitive/lifecycle.ts'
const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const index = args.indexOf(name)
  return index >= 0 && args[index + 1] !== undefined ? args[index + 1] : fallback
}
const store = flag('--store', join(homedir(), '.dsh-memory'))
const limit = Number(flag('--queries', '40'))
const writePath = flag('--write', undefined)
const baselinePath = flag('--baseline', undefined)
const tolerance = Number(flag('--tolerance', '0.02'))
if (!existsSync(store)) {
  console.error(`记忆库不存在：${store}`)
  process.exit(2)
}
const svc = new LocalMemoryService({
  storeDir: store,
  scopes: { global: true, project: true },
  retrieval: { vector: { enabled: true, endpoint: flag('--endpoint', 'http://127.0.0.1:8078/v1/embeddings'), provider: 'local' } },
})
svc.discoverScopes()
const records = []
for (const scopeStore of svc.store.allScopes()) {
  for (const record of scopeStore.records.values())
    records.push(record)
}
const now = Date.now()
const byId = new Map(records.map((record) => [record.id, record]))
const retired = new Set(records.map((record) => record.supersedes).filter((id) => typeof id === 'string' && id !== ''))
const samples = buildReplaySamples(records, limit).filter((sample) => {
  const record = byId.get(sample.id)
  return record !== undefined && !retired.has(sample.id) && isRecordVisible(record, { now })
})
const report = await evaluateReplay(async (text, scopes) => (await svc.search({ text, scopes })).map((hit) => ({ id: hit.record.id })), samples)
const summary = {
  store,
  queriedAt: new Date().toISOString(),
  sampled: report.sampled,
  recallAt1: Number(report.recallAt1.toFixed(4)),
  recallAt5: Number(report.recallAt5.toFixed(4)),
  mrr: Number(report.mrr.toFixed(4)),
  cases: report.cases.map((item) => ({ id: item.id, rank: item.rank })),
}
const invalidated = records.filter((record) => typeof record.validUntil === 'number' && record.validUntil <= now).length
const retiredCount = retired.size
console.log(`真实回放评估：${store}`)
console.log(`  库内 ${records.length} 条 · 已退役 ${retiredCount} · 被自动失效(/validUntil) ${invalidated}`)
console.log(`  样本 ${summary.sampled} · Recall@1 ${(summary.recallAt1 * 100).toFixed(1)}% · Recall@5 ${(summary.recallAt5 * 100).toFixed(1)}% · MRR ${summary.mrr.toFixed(3)}`)
const misses = report.cases.filter((item) => !item.hitAt5)
if (misses.length > 0)
  console.log(`  未命中 ${misses.length} 条：${misses.slice(0, 5).map((item) => item.id.slice(0, 8)).join(', ')}`)
let failed = false
if (writePath !== undefined) {
  mkdirSync(dirname(writePath), { recursive: true })
  writeFileSync(writePath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8')
  console.log(`  基线已写入：${writePath}`)
}
if (baselinePath !== undefined) {
  const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'))
  const floor = Number((baseline.recallAt5 - tolerance).toFixed(4))
  const ok = summary.recallAt5 >= floor
  console.log(`  基线 Recall@5 ${(baseline.recallAt5 * 100).toFixed(1)}%，当前 ${(summary.recallAt5 * 100).toFixed(1)}%，容忍下限 ${(floor * 100).toFixed(1)}%`)
  if (!ok)
    failed = true
}
if (summary.sampled === 0) {
  console.error('  没有可评估样本')
  process.exit(2)
}
if (summary.recallAt5 < 0.8)
  failed = true
process.exit(failed ? 1 : 0)
