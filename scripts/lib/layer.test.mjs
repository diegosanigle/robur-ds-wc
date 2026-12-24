import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { layerProblems } from './layer.mjs'
import { pieces } from './pieces.mjs'

test('un control dibujado a mano es un problema', () => {
  assert.equal(layerProblems('html`<button>Hola</button>`').length, 1)
  assert.equal(layerProblems('html`<dialog open>`').length, 1)
})

test('una etiqueta cualquiera que hace de control también lo es', () => {
  for (const code of ['<div role="button" tabindex="0">Hola</div>', "<span role=${'link'}>Hola</span>", "<div role='checkbox'></div>"]) {
    const [problem, ...rest] = layerProblems(`html\`${code}\``)
    assert.match(problem, /hace de control/)
    assert.deepEqual(rest, [])
  }
})

test('los controles se ven también en una plantilla dentro de otra, y detrás de ella', () => {
  assert.equal(layerProblems('html`<h2>Hola</h2>${x ? html`<div role="button">Hola</div>` : nothing}`').length, 1)
  assert.equal(layerProblems('html`${x ? html`<p>Hola</p>` : nothing}<button>Hola</button>`').length, 1)
})

test('los roles que solo describen no son un problema', () => {
  assert.deepEqual(layerProblems('html`<div data-role="button">Hola</div>`'), [])
  for (const role of ['status', 'alert', 'group', 'list']) assert.deepEqual(layerProblems(`html\`<div role="${role}">Hola</div>\``), [])
})

test('el aspecto de una superficie es un problema; colocar piezas, no', () => {
  assert.match(layerProblems('css`p { background-color: red; }`')[0], /background/)
  assert.deepEqual(layerProblems('css`p { display: flex; text-align: center; }`'), [])
})

test('los patrones del sistema no dan ningún aviso', () => {
  const patterns = pieces('patterns')
  assert.ok(patterns.length >= 5)
  for (const { name, slug, file } of patterns) assert.deepEqual(layerProblems(readFileSync(file(`${slug}.ts`), 'utf8')), [], name)
})

test('un role que depende de una condición también cuenta, pero no una comparación', () => {
  assert.equal(layerProblems('html`<div role=${x ? \'button\' : nothing}>Hola</div>`').length, 1)
  assert.deepEqual(layerProblems('html`<div role=${type === \'button\' ? \'status\' : \'alert\'}>Hola</div>`'), [])
})

test('un comentario puede nombrar un control, y una dirección no es un comentario', () => {
  assert.deepEqual(layerProblems('/* Antes era un <button>. */ html`<p>Hola</p>`'), [])
  assert.deepEqual(layerProblems('// Antes era un <button>.\nhtml`<p>Hola</p>`'), [])
  assert.equal(layerProblems('html`https://robur.dev <button>Hola</button>`').length, 1)
})
