import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pendingLevel, stampSince, verdict, versionLevel } from './changesets.mjs'

const temp = () => mkdtempSync(join(tmpdir(), 'notas-'))
const note = (dir, name, level) => writeFileSync(join(dir, `${name}.md`), `---\n"@robur-ds/react": ${level}\n---\n\nTexto para quien consume.\n`)

test('pendingLevel da el mayor de las notas', () => {
  const dir = temp()
  note(dir, 'una', 'minor')
  note(dir, 'otra', 'patch')
  writeFileSync(join(dir, 'README.md'), '---\n"x": major\n---\n')
  assert.equal(pendingLevel(dir), 'minor')
})

test('pendingLevel sin notas es null', () => {
  assert.equal(pendingLevel(temp()), null)
})

test('versionLevel dice qué salto hay entre dos versiones', () => {
  assert.equal(versionLevel('1.2.3', '2.0.0'), 'major')
  assert.equal(versionLevel('1.2.3', '1.3.0'), 'minor')
  assert.equal(versionLevel('1.2.3', '1.2.4'), 'patch')
  assert.equal(versionLevel('1.2.3', '1.2.3'), null)
})

test('stampSince cambia next por la versión en piezas y props', () => {
  const root = temp()
  const dir = join(root, 'src', 'components', 'Badge')
  mkdirSync(dir, { recursive: true })
  const path = join(dir, 'Badge.contract.json')
  writeFileSync(path, '{\n  "name": "Badge",\n  "since": "next",\n  "props": [{ "name": "tone", "since": "next" }, { "name": "x", "since": "1.0.0" }]\n}\n')
  assert.equal(stampSince(root, '1.4.0'), 2)
  const text = readFileSync(path, 'utf8')
  assert.ok(!text.includes('"next"'))
  assert.equal(JSON.parse(text).props[0].since, '1.4.0')
})

test('stampSince también encuentra los contratos en carpetas con otro nombre (Angular y WC: confirm-sheet/)', () => {
  const root = temp()
  const dir = join(root, 'src', 'patterns', 'confirm-sheet')
  mkdirSync(dir, { recursive: true })
  const path = join(dir, 'ConfirmSheet.pattern.json')
  writeFileSync(path, '{\n  "name": "ConfirmSheet",\n  "since": "next",\n  "props": []\n}\n')
  assert.equal(stampSince(root, '1.4.0'), 1)
  assert.equal(JSON.parse(readFileSync(path, 'utf8')).since, '1.4.0')
})

const d = (level, errors = []) => ({ level, changes: [], errors })

test('verdict: sin etiqueta es la primera publicación', () => {
  const v = verdict({ tag: null })
  assert.equal(v.ok, true)
  assert.match(v.messages[0], /primera publicación/)
})

test('verdict: los errores de la comparación fallan', () => {
  const v = verdict({ tag: '1.0.0', version: '1.0.0', diff: d('major', ['Badge: se quita sin haberse marcado obsoleta antes']), pending: 'major' })
  assert.equal(v.ok, false)
  assert.ok(v.messages.includes('Badge: se quita sin haberse marcado obsoleta antes'))
})

test('verdict: la nota pide menos de lo que exige el cambio', () => {
  const v = verdict({ tag: '1.0.0', version: '1.0.0', diff: d('major'), pending: 'minor' })
  assert.equal(v.ok, false)
  assert.match(v.messages[0], /exige major y la nota dice minor/)
})

test('verdict: cambio sin nota falla; sin cambio y sin nota pasa', () => {
  assert.equal(verdict({ tag: '1.0.0', version: '1.0.0', diff: d('patch'), pending: null }).ok, false)
  assert.equal(verdict({ tag: '1.0.0', version: '1.0.0', diff: d(null), pending: null }).ok, true)
})

test('verdict: major de más solo avisa', () => {
  const v = verdict({ tag: '1.0.0', version: '1.0.0', diff: d('minor'), pending: 'major' })
  assert.equal(v.ok, true)
  assert.match(v.messages[0], /no lo justifica/)
})

test('verdict: since next sin nota falla', () => {
  assert.equal(verdict({ tag: '1.0.0', version: '1.0.0', diff: d(null), pending: null, hasNext: true }).ok, false)
})

test('verdict: en la PR de versión manda el salto entre versiones', () => {
  assert.equal(verdict({ tag: '1.0.0', version: '1.1.0', diff: d('minor'), pending: null }).ok, true)
  const v = verdict({ tag: '1.0.0', version: '1.1.0', diff: d('major'), pending: null })
  assert.equal(v.ok, false)
  assert.match(v.messages[0], /la versión dice minor/)
})
