// Comprueba que cada componente y cada patrón tiene una story por variante y por estado, y que el que se
// usa con teclado tiene una story que lo prueba sin ratón. En los patrones, además, que cada prop de
// sí o no tiene una story que la comprueba. Los dos últimos necesitan además una story CasosLimite. Lee el contrato y las stories.
// Uso: node scripts/check-stories.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './lib/tokens.mjs'
import { coverage, missingLimits, needsKeyboard, untestedProps } from './lib/stories.mjs'

const errors = []
const checked = { components: 0, patterns: 0 }

// Cada carpeta lleva un contrato y un fichero de stories; el nombre cambia según la tecnología.
const find = (folder, end) => readdirSync(folder).find((f) => f.endsWith(end))
for (const [kind, suffix] of [['components', '.contract.json'], ['patterns', '.pattern.json']]) {
  const dir = join(root, 'src', kind)
  for (const name of existsSync(dir) ? readdirSync(dir).sort() : []) {
    const folder = join(dir, name)
    if (!statSync(folder).isDirectory()) continue
    const contract = find(folder, suffix)
    const stories = find(folder, '.stories.tsx') ?? find(folder, '.stories.ts')
    if (!contract || !stories) continue // check-contracts y check-patterns ya avisan
    checked[kind]++
    const parsed = JSON.parse(readFileSync(join(folder, contract), 'utf8'))
    const source = readFileSync(join(folder, stories), 'utf8')
    const gaps = coverage(parsed, source)
    if (kind === 'patterns') gaps.push(...untestedProps(parsed, source))
    if (kind === 'patterns' || needsKeyboard(parsed)) gaps.push(...missingLimits(source))
    for (const message of gaps) errors.push(`${parsed.name}: ${message}`)
  }
}

if (errors.length) {
  console.error(`✗ Stories: ${errors.length} hueco(s)\n${errors.map((e) => `  - ${e}`).join('\n')}`)
  process.exit(1)
}
console.log(`Stories: ${checked.components} componentes y ${checked.patterns} patrones, con una story por variante y por estado, y teclado y casos límite donde hacen falta.`)
