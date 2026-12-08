// Genera src/data/lifecycle.json: qué piezas llevan «Nuevo» u «Obsoleto» en Storybook.
// Sale de los contratos (since, deprecated) y de la versión del paquete. No editar a mano.
// Uso: node scripts/build-lifecycle.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { lifecycleEntries } from './lib/lifecycle.mjs'
import { components, patterns } from './lib/system.mjs'
import { root } from './lib/tokens.mjs'

const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const entries = lifecycleEntries([...components, ...patterns], version)
writeFileSync(join(root, 'src', 'data', 'lifecycle.json'), `${JSON.stringify(entries, null, 2)}\n`)
console.log(`Ciclo de vida: ${Object.keys(entries).length} pieza(s) con «Nuevo» u «Obsoleto».`)
