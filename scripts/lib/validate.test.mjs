import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { validate } from './validate.mjs'
import { root } from './tokens.mjs'

const deprecation = { since: '1.1.0', replacement: 'Chip', removeIn: '2.0.0', reason: 'Se solapa con Chip.' }
// Los datos reales del MCP, con una pieza obsoleta, una prop obsoleta y un valor obsoleto inventados.
function data() {
  const real = JSON.parse(readFileSync(join(root, 'mcp', 'data.json'), 'utf8'))
  real.components.Badge = { name: 'Badge', tag: 'robur-badge', attributes: { tone: 'tone' }, native: [], since: '1.0.0', deprecated: deprecation, props: [{ name: 'tone', type: 'string', since: '1.0.0' }] }
  const button = real.components.Button
  button.props = button.props.map((p) =>
    p.name === 'variant' ? { ...p, deprecatedValues: { text: { ...deprecation, replacement: 'variant=secondary' } } } : p.name === 'fullWidth' ? { ...p, deprecated: { ...deprecation, replacement: null } } : p,
  )
  return real
}
const warnings = (code, rule) => validate(code, data()).filter((i) => i.rule === rule)

test('usar una pieza obsoleta da un aviso con su sustituto y cuándo desaparece', () => {
  const issues = validate('<robur-badge tone="ok"></robur-badge>', data())
  const found = issues.filter((i) => i.rule === 'deprecated-component')
  assert.equal(found.length, 1)
  assert.equal(found[0].severity, 'warning')
  assert.match(found[0].message, /Chip/)
  assert.match(found[0].message, /2\.0\.0/)
  assert.equal(issues.filter((i) => i.severity === 'error').length, 0)
})

test('usar un valor obsoleto da un aviso', () => {
  const found = warnings('<robur-button variant="text">Editar</robur-button>', 'deprecated-value')
  assert.equal(found.length, 1)
  assert.match(found[0].message, /variant=secondary/)
})

test('usar una prop obsoleta da un aviso, aunque no tenga sustituto', () => {
  const found = warnings('<robur-button full-width>Guardar sesión</robur-button>', 'deprecated-prop')
  assert.equal(found.length, 1)
  assert.match(found[0].message, /fullWidth/)
})

test('sin nada obsoleto no hay avisos de obsoleto', () => {
  const issues = validate('<robur-button variant="primary">Guardar sesión</robur-button>', data())
  assert.equal(issues.filter((i) => i.rule.startsWith('deprecated-')).length, 0)
})

test('una etiqueta o un botón vacíos dan error: el control se queda sin nombre', () => {
  const empty = (code) => validate(code, real()).filter((i) => i.rule === 'empty-name').length
  assert.equal(empty('<robur-input label=""></robur-input>'), 1)
  assert.equal(empty('<robur-input label=" "></robur-input>'), 1)
  assert.equal(empty('<robur-button></robur-button>'), 1)
  assert.equal(empty('<robur-button @click=${save}></robur-button>'), 1)
  assert.equal(empty('<robur-input label="Peso (kg)" hint=""></robur-input>'), 0)
  assert.equal(empty('<robur-button @click=${save}>Guardar sesión</robur-button>'), 0)
  assert.equal(empty('<robur-button>${label}</robur-button>'), 0)
})

// Token sugerido: el validador propone, no decide.
const real = () => JSON.parse(readFileSync(join(root, 'mcp', 'data.json'), 'utf8'))
const message = (code, rule) => validate(code, real()).find((i) => i.rule === rule)?.message ?? ''
const style = (declarations) => `const styles = css\`:host { ${declarations} }\``

test('un color a mano igual que un token propone su variable, según su uso', () => {
  const d = real()
  const secondary = d.tokens.find((t) => t.token === 'color.text.secondary').hex.light
  assert.match(message(style(`color: ${secondary};`), 'no-hex'), /usa var\(--text-color-secondary\)/)
  const surface = d.tokens.find((t) => t.token === 'color.bg.surface').hex.light
  assert.match(message(style(`background: ${surface};`), 'no-hex'), /color\.bg\.surface/)
})

test('un color parecido sin ser igual propone el más cercano y pide decidir', () => {
  // Un naranja algo más claro que bg-action: se nota la diferencia, pero es el más cercano.
  assert.match(message(style('background: #d24a1a;'), 'no-hex'), /más cercano es color\.bg\.action.*decide/)
})

test('un color que no se parece a ningún token pide proponer uno, sin crearlo', () => {
  assert.match(message(style('background: #ff00aa;'), 'no-hex'), /Ningún token se le parece: si hace falta uno nuevo, proponlo/)
})

test('una medida a mano propone el paso de la escala', () => {
  assert.match(message(style('margin-top: 8px;'), 'no-arbitrary'), /Es calc\(var\(--spacing\) \* 2\) \(8 px\)/)
  assert.match(message(style('padding: 13px;'), 'no-arbitrary'), /calc\(var\(--spacing\) \* 3\) \(12 px\), a 1 px/)
  assert.match(message(style('border-radius: 15px;'), 'no-arbitrary'), /var\(--radius-md\) \(16 px\)/)
  assert.match(message(style('font-size: 15px;'), 'no-arbitrary'), /var\(--text-title\) o var\(--text-body\) \(16 px\)/)
})

test('una etiqueta cualquiera que hace de control da el mismo error que dibujarlo a mano', () => {
  const raw = (code) => validate(code, data()).filter((i) => i.rule === 'no-raw-control').length
  assert.equal(raw('const t = html`<div role="button" @click=${save}>Guardar</div>`'), 1)
  assert.equal(raw('const t = html`<span role="checkbox">x</span>`'), 1)
  assert.equal(raw('const t = html`<div tabindex="0" @click=${go}>x</div>`'), 1)
  assert.equal(raw('const t = html`<div role="group">a</div>`'), 0)
  assert.equal(raw('const t = html`<li @click=${go}>x</li>`'), 0)
})

test('una duración o una curva a mano se rechaza; los tokens de movimiento, no', () => {
  const found = (css) => validate(`css\`.x { ${css} }\``, data(), { level: 'component' }).filter((i) => i.rule === 'no-arbitrary')
  assert.match(found('transition: transform 300ms;')[0].message, /var\(--duration-fast\) y var\(--ease-standard\)/)
  assert.equal(found('transition-duration: .2s;').length, 1)
  assert.equal(found('transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);').length, 1)
  assert.equal(found('transition: opacity var(--duration-fast) ease-in-out;').length, 1)
  assert.equal(found('transition: transform var(--duration-fast) var(--ease-standard);').length, 0)
  assert.equal(found('transition: none; animation-duration: 0s;').length, 0)
})
