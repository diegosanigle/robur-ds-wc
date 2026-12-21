import { test } from 'node:test'
import assert from 'node:assert/strict'
import { docsGaps } from './docs.mjs'

const page = '# Button\n\n## Cuándo usarlo\n\n- Para guardar.\n\n## Reglas\n\n- \n\n## Código\n\n`Button.tsx`\n'

test('una página completa no tiene huecos', () => {
  assert.deepEqual(docsGaps(page, ['Cuándo usarlo', 'Código']), [])
})

test('avisa de una sección que falta y de una que está vacía', () => {
  const gaps = docsGaps(page, ['Cuándo usarlo', 'Cuándo no', 'Reglas'])
  assert.deepEqual(gaps, ['a la página le falta la sección «Cuándo no»', 'la sección «Reglas» está vacía'])
})
