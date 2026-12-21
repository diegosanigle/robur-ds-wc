// Comprueba que cada componente tiene una story por variante y por estado, y que el que se
// usa con teclado tiene una story que lo prueba sin ratón. Lee el contrato y las stories.
// Uso: node scripts/check-stories.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './lib/tokens.mjs'
import { coverage } from './lib/stories.mjs'

const dir = join(root, 'src', 'components')
const errors = []
let checked = 0

// Cada carpeta lleva un contrato y un fichero de stories; el nombre cambia según la tecnología.
const find = (folder, end) => readdirSync(folder).find((f) => f.endsWith(end))
for (const name of readdirSync(dir).sort()) {
  const folder = join(dir, name)
  if (!statSync(folder).isDirectory()) continue
  const contract = find(folder, '.contract.json')
  const stories = find(folder, '.stories.tsx') ?? find(folder, '.stories.ts')
  if (!contract || !stories) continue // check-contracts ya avisa
  checked++
  const parsed = JSON.parse(readFileSync(join(folder, contract), 'utf8'))
  for (const message of coverage(parsed, readFileSync(join(folder, stories), 'utf8'))) errors.push(`${parsed.name}: ${message}`)
}

if (errors.length) {
  console.error(`✗ Stories: ${errors.length} hueco(s)\n${errors.map((e) => `  - ${e}`).join('\n')}`)
  process.exit(1)
}
console.log(`Stories: ${checked} componentes con una story por variante y por estado, y teclado donde hace falta.`)
