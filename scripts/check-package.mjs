// Empaqueta el sistema como lo publicaría npm, lo instala en un proyecto vacío y comprueba que
// lleva lo que necesita quien lo consume, que no lleva lo que no, y que su MCP arranca.
// Uso: npm run build:lib && node scripts/check-package.mjs   (lo ejecuta npm run release antes de publicar)
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { root } from './lib/tokens.mjs'

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const errors = []
// Dónde están el código y los tipos lo dice exports: cada tecnología compila a su manera.
const entry = pkg.exports['.']
const [code, types] = [entry.import ?? entry.default, entry.types].map((path) => path.replace(/^\.\//, ''))
const expect = (label, ok) => ok || errors.push(label)

const work = mkdtempSync(join(tmpdir(), 'paquete-'))
const [packed] = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', work], { cwd: root, encoding: 'utf8' }))
const files = packed.files.map((f) => f.path)

for (const required of [code, types, 'dist/tokens.css', 'mcp/server.mjs', 'mcp/tools.mjs', 'mcp/data.json', 'scripts/lib/validate.mjs', 'scripts/lib/numbers.mjs', 'scripts/lib/suggest.mjs', 'README.md', 'CHANGELOG.md'])
  expect(`el paquete lleva ${required}`, files.includes(required))
// Web Components: el manifiesto de etiquetas, para editores y herramientas.
if (pkg.customElements) expect(`el paquete lleva ${pkg.customElements}`, files.includes(pkg.customElements))
expect('el paquete no lleva stories', !files.some((f) => /\.stories\./.test(f)))
for (const folder of ['src/', 'evals/', 'tokens/'])
  expect(`el paquete no lleva ${folder}`, !files.some((f) => f.startsWith(folder)))

// Instalado de verdad, como en una app.
writeFileSync(join(work, 'package.json'), JSON.stringify({ name: 'app-de-prueba', private: true, type: 'module' }))
execFileSync('npm', ['install', '--no-audit', '--no-fund', '--silent', join(work, packed.filename)], { cwd: work, stdio: 'inherit' })
const installed = join(work, 'node_modules', ...pkg.name.split('/'))
expect('se instala con su nombre', existsSync(join(installed, 'package.json')))
const read = (path) => (existsSync(join(installed, path)) ? readFileSync(join(installed, path), 'utf8') : '')
const [bundle, declarations] = [read(code), read(types)]
// El framework es una dependencia del proyecto que instala el sistema: el paquete lo importa (en el
// código o, si solo usa sus tipos, en las declaraciones), no lo lleva dentro.
for (const peer of Object.keys(pkg.peerDependencies ?? {}).filter((p) => !p.includes('-dom'))) {
  const imported = new RegExp(`from ["']${peer.replace('/', '\\/')}(/[^"']*)?["']`)
  expect(`${peer} no va dentro del paquete`, imported.test(bundle) || imported.test(declarations))
}

// Los tipos, como los ve un proyecto con TypeScript 5 y sin skipLibCheck (que escondería los errores de
// las declaraciones). Los tipos de un framework que no trae los suyos (@types/react) se instalan también.
const typesFor = Object.keys(pkg.peerDependencies ?? {}).map((p) => `@types/${p}`).filter((t) => pkg.devDependencies?.[t])
execFileSync('npm', ['install', '--no-audit', '--no-fund', '--silent', 'typescript@5', ...typesFor], { cwd: work, stdio: 'inherit' })
writeFileSync(join(work, 'app.ts'), `export * from '${pkg.name}'\n`)
writeFileSync(
  join(work, 'tsconfig.json'),
  JSON.stringify({ compilerOptions: { target: 'es2022', module: 'esnext', moduleResolution: 'bundler', strict: true, noEmit: true, lib: ['es2022', 'dom'], jsx: 'react-jsx' }, files: ['app.ts'] }),
)
try {
  execFileSync(join(work, 'node_modules', '.bin', 'tsc'), ['-p', work], { cwd: work, encoding: 'utf8' })
} catch (error) {
  errors.push(`los tipos no compilan con TypeScript 5:\n  ${(error.stdout ?? '').split('\n').filter(Boolean).slice(0, 4).join('\n  ')}`)
}

const client = new Client({ name: 'check-package', version: '1.0.0' })
try {
  await client.connect(new StdioClientTransport({ command: 'node', args: [join(installed, 'mcp', 'server.mjs')], cwd: work }))
  const tools = (await client.listTools()).tools
  expect('el MCP del paquete tiene cinco herramientas', tools.length === 5)
  await client.close()
} catch (error) {
  errors.push(`el MCP del paquete no arranca: ${error.message}`)
}

if (errors.length) {
  console.error(`Paquete: ${errors.length} problema(s)\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`Paquete: ${pkg.name}@${pkg.version}, ${files.length} ficheros; se instala y su MCP arranca.`)
