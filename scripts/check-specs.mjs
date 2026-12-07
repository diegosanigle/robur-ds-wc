// Compara las specs de Figma con lo que dicen los contratos. Lee figma/specs.json, la foto que
// genera scripts/figma/read-specs.js. Cada diferencia es una propuesta de diseño o una spec sin
// regenerar: se resuelve cambiando el contrato o regenerando la spec, nunca a mano en los dos.
// Los comentarios se listan sin hacer fallar: son preguntas hasta que alguien edita el texto.
// Uso: node scripts/check-specs.mjs
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { compare, contracts, root, stripComments } from './lib/specs.mjs'

const file = join(root, 'figma', 'specs.json')
if (!existsSync(file)) {
  console.error('Specs: falta figma/specs.json. Escribe las specs en Figma (scripts/figma/write-specs.js) y guarda la foto (scripts/figma/read-specs.js).')
  process.exit(1)
}
const { specs } = JSON.parse(readFileSync(file, 'utf8'))
const all = contracts()
const errors = []
const notes = []
const quote = (text) => `«${text}»`

for (const [name, contract] of Object.entries(all)) {
  const spec = specs[name]
  if (!spec) {
    errors.push(`${name}: no tiene spec en Figma`)
    continue
  }
  for (const d of compare(name, contract, spec.markdown)) {
    const where = `${name} · ${d.section}${d.field ? ` (${d.field})` : ''}`
    if (d.problem) errors.push(`${where}: ${d.problem}`)
    else errors.push([where, ...d.removed.map((i) => `    − ${i}   (solo en el contrato)`), ...d.added.map((i) => `    + ${i}   (solo en Figma)`)].join('\n'))
  }
  const { anchors } = stripComments(spec.markdown)
  for (const c of spec.comments ?? []) {
    const anchor = anchors.find((a) => a.uuid === c.uuid)?.text
    const replies = c.replies ? `${c.replies} respuesta(s)` : 'sin respuesta'
    notes.push(`${name} · en ${anchor ? quote(anchor) : 'la spec'}\n    ${c.author}: ${c.message}\n    ${replies} · hilo ${c.uuid.slice(0, 8)}`)
  }
}
for (const name of Object.keys(specs)) if (!all[name]) errors.push(`${name}: hay spec en Figma y no hay componente`)

if (notes.length) console.log(`Specs: ${notes.length} comentario(s) en Figma\n- ${notes.join('\n- ')}`)
if (errors.length) {
  console.error(`Specs: ${errors.length} diferencia(s) entre Figma y los contratos. Cada una se resuelve cambiando el contrato (se acepta) o regenerando la spec (se rechaza).\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`Specs: ${Object.keys(all).length} componentes, sus specs de Figma dicen lo mismo que el contrato.`)
