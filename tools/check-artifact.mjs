import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'

const root = process.cwd()
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const out = mkdtempSync(join(tmpdir(), 'recallnest-artifact-'))

function walk(dir, base = dir, map = new Map()) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    const stat = statSync(path)
    if (stat.isDirectory()) walk(path, base, map)
    else map.set(relative(base, path).split('\\').join('/'), path)
  }
  return map
}

let exitCode = 1
try {
  const built = spawnSync(process.execPath, [
    'tools/build-single-package.mjs',
    '--scope', '@hanpu5838',
    '--version', pkg.version,
    '--repo', pkg.repository?.url ?? '',
    '--out', out,
    '--no-place',
  ], { cwd: root, encoding: 'utf8' })
  if (built.status !== 0) {
    console.error(built.stderr || built.stdout)
    process.exit(1)
  }
  const fresh = walk(out)
  const committed = walk(join(root, 'packages/recallnest'))
  const diffs = []
  for (const [name, path] of fresh) {
    const other = committed.get(name)
    if (other === undefined) {
      diffs.push(`缺失：${name}`)
      continue
    }
    if (!readFileSync(path).equals(readFileSync(other))) diffs.push(`内容不同：${name}`)
  }
  for (const name of committed.keys()) {
    if (!fresh.has(name)) diffs.push(`多出：${name}`)
  }
  if (diffs.length > 0) {
    console.error('packages/recallnest 与源码构建结果不一致（请重新构建并提交产物）：')
    for (const line of diffs) console.error(`  ${line}`)
  }
  else {
    console.log(`产物与源码同步：${fresh.size} 个文件`)
    exitCode = 0
  }
}
finally {
  rmSync(out, { recursive: true, force: true })
}
process.exit(exitCode)
