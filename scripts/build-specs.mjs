// Genera una spec de Figma por componente desde su contrato: figma/specs/<Nombre>.md.
// Con --json no escribe ficheros: imprime las specs para scripts/figma/write-specs.js
// (sustituye __SPECS__ por esa salida); con nombres detrás, solo las de esos componentes.
// Uso: node scripts/build-specs.mjs  ·  node scripts/build-specs.mjs --json [Nombre…]
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { contracts, root, toSpec } from './lib/specs.mjs'

const args = process.argv.slice(2)
const json = args.includes('--json')
const only = args.filter((a) => !a.startsWith('--'))
const all = contracts()
const unknown = only.filter((name) => !all[name])
if (unknown.length) {
  console.error(`No hay contrato para: ${unknown.join(', ')}`)
  process.exit(1)
}

const specs = Object.fromEntries(
  Object.entries(all)
    .filter(([name]) => !json || !only.length || only.includes(name))
    .map(([name, contract]) => [name, toSpec(name, contract)]),
)

if (json) {
  console.log(JSON.stringify(specs))
} else {
  const dir = join(root, 'figma', 'specs')
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  for (const [name, markdown] of Object.entries(specs)) {
    writeFileSync(join(dir, `${name}.md`), `<!-- GENERADO por scripts/build-specs.mjs desde ${name}.contract.json. No editar a mano. -->\n${markdown}`)
  }
  console.log(`Specs: ${Object.keys(specs).length} generadas en figma/specs/`)
}
