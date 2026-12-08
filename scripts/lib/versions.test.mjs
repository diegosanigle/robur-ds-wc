import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, cpSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { diff, lastTag, snapshot, snapshotAt } from './versions.mjs'
import { root } from './tokens.mjs'

const deprecation = (removeIn = '2.0.0') => ({ since: '1.1.0', replacement: 'Chip', removeIn, reason: 'Se solapa con Chip.' })
const button = (extra = {}, props) => ({
  name: 'Button',
  kind: 'component',
  since: '1.0.0',
  description: 'Lanza una acción.',
  props: props ?? [{ name: 'variant', type: 'enum', values: ['primary', 'text'], since: '1.0.0' }],
  ...extra,
})
const badge = (extra = {}) => ({ name: 'Badge', kind: 'component', since: '1.0.0', description: 'Etiqueta.', props: [], ...extra })
const shot = ({ pieces = [button()], tokens = { 'light:color.text.primary': '#000' }, classes = ['text-primary'], version = '1.2.0' } = {}) => ({
  version,
  pieces: Object.fromEntries(pieces.map((p) => [p.name, p])),
  tokens,
  classes,
})

test('quitar una pieza marcada obsoleta es major', () => {
  const result = diff(shot({ pieces: [button(), badge({ deprecated: deprecation() })] }), shot())
  assert.equal(result.level, 'major')
  assert.deepEqual(result.errors, [])
})

test('quitar una pieza sin marcarla antes es un error', () => {
  const result = diff(shot({ pieces: [button(), badge()] }), shot())
  assert.ok(result.errors.includes('Badge: se quita sin haberse marcado obsoleta antes'))
})

test('quitar una pieza antes de su removeIn es un error', () => {
  const result = diff(shot({ pieces: [button(), badge({ deprecated: deprecation('3.0.0') })] }), shot())
  assert.ok(result.errors.includes('Badge: se quita antes de 3.0.0'))
})

test('prop nueva: opcional es minor, obligatoria es major', () => {
  const extra = (prop) => [{ name: 'variant', type: 'enum', values: ['primary', 'text'], since: '1.0.0' }, prop]
  assert.equal(diff(shot(), shot({ pieces: [button({}, extra({ name: 'icon', type: 'string', since: 'next' }))] })).level, 'minor')
  assert.equal(diff(shot(), shot({ pieces: [button({}, extra({ name: 'icon', type: 'string', since: 'next', required: true }))] })).level, 'major')
})

test('cambiar el tipo de una prop es major', () => {
  const before = shot({ pieces: [button({}, [{ name: 'size', type: 'string', since: '1.0.0' }])] })
  const after = shot({ pieces: [button({}, [{ name: 'size', type: 'number', since: '1.0.0' }])] })
  assert.equal(diff(before, after).level, 'major')
})

test('valores de enum: añadir es minor; quitar uno obsoleto es major', () => {
  const props = (values, extra = {}) => [{ name: 'variant', type: 'enum', values, since: '1.0.0', ...extra }]
  assert.equal(diff(shot(), shot({ pieces: [button({}, props(['primary', 'text', 'danger']))] })).level, 'minor')
  const before = shot({ pieces: [button({}, props(['primary', 'text'], { deprecatedValues: { text: deprecation() } }))] })
  const result = diff(before, shot({ pieces: [button({}, props(['primary']))] }))
  assert.equal(result.level, 'major')
  assert.deepEqual(result.errors, [])
})

test('quitar un valor de enum sin marcarlo antes es un error', () => {
  const props = (values) => [{ name: 'variant', type: 'enum', values, since: '1.0.0' }]
  const result = diff(shot(), shot({ pieces: [button({}, props(['primary']))] }))
  assert.ok(result.errors.some((e) => e.startsWith('Button.variant=text:')))
})

test('marcar algo obsoleto es minor; cambiar textos es patch', () => {
  assert.equal(diff(shot(), shot({ pieces: [button({ deprecated: deprecation() })] })).level, 'minor')
  assert.equal(diff(shot(), shot({ pieces: [button({ description: 'Otra frase.' })] })).level, 'patch')
  assert.equal(diff(shot(), shot({ pieces: [button({ rules: ['Una regla nueva.'] })] })).level, 'patch')
})

test('tokens y clases: nuevo es minor, quitado es major, otro valor es patch', () => {
  const base = { 'light:color.text.primary': '#000' }
  assert.equal(diff(shot(), shot({ tokens: { ...base, 'light:color.text.muted': '#888' } })).level, 'minor')
  assert.equal(diff(shot(), shot({ tokens: {} })).level, 'major')
  assert.equal(diff(shot(), shot({ tokens: { 'light:color.text.primary': '#111' } })).level, 'patch')
  assert.equal(diff(shot(), shot({ classes: [] })).level, 'major')
  assert.equal(diff(shot(), shot({ classes: ['text-primary', 'text-muted'] })).level, 'minor')
})

test('fotos iguales no piden versión', () => {
  assert.equal(diff(shot(), shot()).level, null)
})

test('snapshot lee el sistema de verdad', () => {
  const current = snapshot(root)
  assert.ok(current.pieces.Button && current.pieces.ConfirmSheet)
  assert.equal(current.pieces.ConfirmSheet.kind, 'pattern')
  // En Web Components lo que usan los productos son variables CSS, no clases.
  assert.ok(current.classes.includes('--background-color-surface'))
  assert.ok(current.classes.includes('--text-title'))
  assert.ok(current.classes.includes('--radius-lg'))
  assert.ok(Object.keys(current.tokens).some((k) => k.startsWith('dark:')))
})

test('snapshotAt lee una etiqueta y lastTag la encuentra', () => {
  const repo = mkdtempSync(join(tmpdir(), 'versiones-'))
  const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' })
  git('init', '-q')
  git('config', 'user.email', 'test@example.com')
  git('config', 'user.name', 'test')
  cpSync(join(root, 'tokens'), join(repo, 'tokens'), { recursive: true })
  mkdirSync(join(repo, 'src', 'components', 'Badge'), { recursive: true })
  writeFileSync(join(repo, 'package.json'), JSON.stringify({ version: '1.0.0' }))
  writeFileSync(join(repo, 'src', 'components', 'Badge', 'Badge.contract.json'), JSON.stringify(badge()))
  git('add', '.')
  git('commit', '-qm', 'uno')
  assert.equal(lastTag(repo), null)
  git('tag', 'v1.0.0')
  writeFileSync(join(repo, 'package.json'), JSON.stringify({ version: '1.1.0' }))
  git('commit', '-qam', 'dos')
  assert.equal(lastTag(repo), 'v1.0.0')
  const old = snapshotAt(repo, 'v1.0.0')
  assert.equal(old.version, '1.0.0')
  assert.ok(old.pieces.Badge)
  assert.ok(old.classes.includes('--background-color-surface'))
})
