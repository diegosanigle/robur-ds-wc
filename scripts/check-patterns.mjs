// Comprueba los patrones: que solo combinan componentes del sistema y que su contrato dice la verdad.
// Uso: node scripts/check-patterns.mjs (después de npm run cem)
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cssOf, cssProblems } from './lib/css.mjs'
import { propProblems } from './lib/contract-props.mjs'
import { codeFiles, layerProblems } from './lib/layer.mjs'
import { checkLifecycle } from './lib/lifecycle.mjs'
import { pascal, pieces } from './lib/pieces.mjs'
import { root } from './lib/tokens.mjs'
import { declarationOf, propsFromCode } from './lib/wc-meta.mjs'

const REQUIRED = ['name', 'description', 'useWhen', 'avoidWhen', 'props', 'components', 'rules', 'accessibility']
const errors = []
const VERSION = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version
const patterns = pieces('patterns')
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())

for (const { name, slug, file } of patterns) {
  const fail = (message) => errors.push(`${name}: ${message}`)
  for (const suffix of [`${slug}.ts`, `${slug}.stories.ts`, `${name}.pattern.json`, 'index.ts']) {
    if (!existsSync(file(suffix))) fail(`falta ${suffix}`)
  }
  if (!existsSync(file(`${name}.pattern.json`)) || !existsSync(file(`${slug}.ts`))) continue

  const contract = JSON.parse(readFileSync(file(`${name}.pattern.json`), 'utf8'))
  const code = readFileSync(file(`${slug}.ts`), 'utf8')
  const tag = `robur-${slug}`

  for (const key of REQUIRED) if (!(key in contract)) fail(`al contrato le falta "${key}"`)
  if (contract.name !== name) fail(`el contrato se llama "${contract.name}"`)
  for (const message of checkLifecycle(contract, 'pattern', VERSION)) errors.push(message)
  if (!code.includes(`export class Robur${name} `)) fail(`la clase no se llama Robur${name}`)
  if (!code.includes(`@customElement('${tag}')`)) fail(`la etiqueta no es ${tag}`)

  // Todo el código de la carpeta: un segundo fichero cumple las mismas reglas.
  const files = codeFiles(file('')).map((path) => ({ path, text: readFileSync(file(path), 'utf8') }))
  const imported = [...new Set(files.flatMap(({ text }) => [...text.matchAll(/import (?:[^'"]+ from )?'(?:\.\.\/)+components\/([\w-]+)'/g)].map((m) => pascal(m[1]))))]
  if (!same(imported, contract.components ?? [])) fail(`importa [${imported}] y el contrato declara components [${contract.components}]`)
  if (!imported.length) fail('no usa ningún componente del sistema')

  for (const { path, text } of files) for (const problem of layerProblems(text)) fail(`${path}: ${problem}`)
  for (const { path, text } of files) for (const problem of cssProblems(cssOf(text))) fail(`${path}: ${problem}`)

  if (!declarationOf(tag)) {
    fail(`${tag} no está en custom-elements.json: ejecuta npm run cem`)
    continue
  }
  // Props, eventos (onX) y slot (children), con los nombres neutros del contrato.
  const fromCode = propsFromCode(tag, contract)
  for (const problem of propProblems(fromCode, contract.props)) fail(problem)
  for (const { prop, description } of fromCode) if (!description) fail(`"${prop.name}" no tiene comentario`)
}

if (errors.length) {
  console.error(`Patrones: ${errors.length} problema(s)\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`Patrones: ${patterns.length} patrones, todos combinan solo componentes del sistema.`)
