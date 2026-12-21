// Comprueba la web de documentación ya generada (node scripts/build-docs.mjs): que cada pieza
// tiene su página, con todas sus secciones llenas, y que ningún enlace lleva a una página o a
// una story que no existe. El texto de las secciones lo escribe una persona en el contrato;
// esto solo garantiza que no falte.
// Uso: node scripts/check-docs.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './lib/tokens.mjs'
import { components, patterns } from './lib/system.mjs'
import { docsGaps } from './lib/docs.mjs'

const site = join(root, 'site')
const errors = []
const pages = (folder) => (existsSync(join(site, folder)) ? readdirSync(join(site, folder)).filter((f) => f.endsWith('.md')).map((f) => `${folder}/${f}`) : [])
const all = ['index.md', 'tokens.md', 'novedades.md', ...pages('componentes'), ...pages('patrones')]
const storyIds = new Set([...components, ...patterns].flatMap((p) => p.stories.map((s) => s.id)))
// Una ruta interna existe si hay su .md (o su index.md) en site/.
const exists = (path) => existsSync(join(site, `${path}.md`)) || existsSync(join(site, path, 'index.md'))

const pieces = [...components.map((c) => ({ ...c, folder: 'componentes' })), ...patterns.map((p) => ({ ...p, folder: 'patrones' }))]
for (const piece of pieces) {
  const file = join(site, piece.folder, `${piece.name}.md`)
  if (!existsSync(file)) {
    errors.push(`${piece.name}: no tiene página (${piece.folder}/${piece.name}.md). ¿Se ha ejecutado build-docs?`)
    continue
  }
  const required = ['Cuándo usarlo', 'Cuándo no', 'Props', 'Reglas', 'Accesibilidad', ...(piece.kind === 'component' ? ['Comportamiento'] : ['Usa'])]
  for (const gap of docsGaps(readFileSync(file, 'utf8'), required)) errors.push(`${piece.name}: ${gap}`)
}

for (const page of all) {
  const text = existsSync(join(site, page)) ? readFileSync(join(site, page), 'utf8') : ''
  for (const [, href] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const story = /[?&](?:path=\/story\/|id=)([\w-]+)/.exec(href)
    if (story && !storyIds.has(story[1])) errors.push(`${page}: enlace a una story que no existe (${story[1]})`)
    else if (href.startsWith('/') && !exists(href.split('#')[0].replace(/\/$/, '') || '/index')) errors.push(`${page}: enlace roto ${href}`)
  }
  for (const [, id] of text.matchAll(/iframe\.html\?id=([\w-]+)/g)) if (!storyIds.has(id)) errors.push(`${page}: el ejemplo en vivo apunta a una story que no existe (${id})`)
}

const sidebar = join(site, '.vitepress', 'sidebar.json')
if (existsSync(sidebar)) {
  const links = JSON.stringify(JSON.parse(readFileSync(sidebar, 'utf8'))).matchAll(/"link":"([^"]+)"/g)
  for (const [, link] of links) if (!exists(link)) errors.push(`menú lateral: enlace roto ${link}`)
}

if (errors.length) {
  console.error(`✗ Documentación: ${errors.length} problema(s)\n${errors.map((e) => `  - ${e}`).join('\n')}`)
  process.exit(1)
}
console.log(`Documentación: ${pieces.length} páginas de piezas completas y ${all.length} páginas sin enlaces rotos.`)
