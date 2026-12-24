import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contrast } from '../check-contrast.mjs'

test('dos colores opacos: la razón de WCAG', () => {
  assert.equal(contrast('#000000', '#FFFFFF'), 21)
  assert.equal(contrast('#777777', '#FFFFFF').toFixed(2), '4.48')
})

test('un color con transparencia se mezcla con su fondo antes de medir', () => {
  // Negro al 50 % sobre blanco se ve como #7F7F7F, no como negro.
  assert.equal(contrast('#00000080', '#FFFFFF'), contrast('#7F7F7F', '#FFFFFF'))
  assert.equal(contrast('#000000FF', '#FFFFFF'), 21)
})

test('un fondo transparente es un error: no se sabe qué hay detrás', () => {
  assert.throws(() => contrast('#FFFFFF', '#15110E80'), /fondo #15110E80 es transparente/)
})
