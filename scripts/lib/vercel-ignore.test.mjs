import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync, execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { root } from './tokens.mjs'

// Vercel construye si el comando sale con 1 y se salta el despliegue si sale con 0.
function repoWith(versions) {
  const repo = mkdtempSync(join(tmpdir(), 'vercel-'))
  const git = (...args) => execFileSync('git', args, { cwd: repo })
  git('init', '-q')
  git('config', 'user.email', 'test@example.com')
  git('config', 'user.name', 'test')
  versions.forEach((version, i) => {
    writeFileSync(join(repo, 'package.json'), JSON.stringify({ version, n: i }))
    git('add', '.')
    git('commit', '-qm', `c${i}`)
  })
  return repo
}
const run = (repo) => spawnSync('node', [join(root, 'scripts', 'vercel-ignore.mjs')], { cwd: repo }).status

test('sin cambio de versión no se despliega', () => {
  assert.equal(run(repoWith(['1.0.0', '1.0.0'])), 0)
})

test('con versión nueva se despliega', () => {
  assert.equal(run(repoWith(['1.0.0', '1.1.0'])), 1)
})

test('si no hay commit anterior, se despliega', () => {
  assert.equal(run(repoWith(['1.0.0'])), 1)
})
