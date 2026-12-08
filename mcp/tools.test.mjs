import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { catalogLine, componentAnswer, VERSION } from './tools.mjs'

const deprecated = { since: '1.1.0', replacement: 'Chip', removeIn: '2.0.0', reason: 'Se solapa con Chip.' }

test('el catálogo marca lo obsoleto con su sustituto', () => {
  assert.equal(catalogLine({ name: 'Badge', description: 'Etiqueta.', deprecated }), '- Badge: Etiqueta. (obsoleto: usa Chip)')
  assert.equal(catalogLine({ name: 'Chip', description: 'Opción.' }), '- Chip: Opción.')
  assert.equal(catalogLine({ name: 'Old', description: 'Vieja.', deprecated: { ...deprecated, replacement: null } }), '- Old: Vieja. (obsoleto)')
  // En Angular la línea lleva la etiqueta con la que se escribe la pieza.
  assert.equal(catalogLine({ name: 'Badge', tag: 'robur-badge', description: 'Etiqueta.', deprecated }), '- Badge (<robur-badge>): Etiqueta. (obsoleto: usa Chip)')
})

test('get_component empieza por el aviso cuando la pieza es obsoleta', () => {
  const answer = componentAnswer({ name: 'Badge', description: 'Etiqueta.', deprecated })
  assert.equal(Object.keys(answer)[0], 'aviso')
  assert.match(answer.aviso, /Chip/)
  assert.match(answer.aviso, /2\.0\.0/)
  assert.equal(Object.keys(componentAnswer({ name: 'Chip', description: 'Opción.' }))[0], 'name')
})


test('el MCP dice la versión del paquete', () => {
  assert.equal(VERSION, JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version)
})
