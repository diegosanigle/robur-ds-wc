// Las notas de cambio de Changesets (.changeset/*.md) y el sello de "since" al versionar.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const LEVELS = [null, 'patch', 'minor', 'major']
const max = (a, b) => (LEVELS.indexOf(a) >= LEVELS.indexOf(b) ? a : b)

/** El salto mayor que piden las notas pendientes, o null si no hay ninguna. */
export function pendingLevel(dir) {
  if (!existsSync(dir)) return null
  let level = null
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.md') && n !== 'README.md')) {
    const front = /^---\n([\s\S]*?)\n---/.exec(readFileSync(join(dir, name), 'utf8'))?.[1] ?? ''
    for (const m of front.matchAll(/:\s*(major|minor|patch)\s*$/gm)) level = max(level, m[1])
  }
  return level
}

/** El salto que hay entre dos versiones X.Y.Z. */
export function versionLevel(from, to) {
  const [a, b] = [from, to].map((v) => v.split('.').map(Number))
  if (b[0] > a[0]) return 'major'
  if (b[0] === a[0] && b[1] > a[1]) return 'minor'
  if (b[0] === a[0] && b[1] === a[1] && b[2] > a[2]) return 'patch'
  return null
}

/** Cambia "since": "next" por la versión en contratos y patrones. Devuelve cuántos ha cambiado. */
export function stampSince(root, version) {
  let count = 0
  for (const [folder, suffix] of [['components', 'contract'], ['patterns', 'pattern']]) {
    const dir = join(root, 'src', folder)
    if (!existsSync(dir)) continue
    // La carpeta se llama distinto según la tecnología (Button/, button/); el contrato, no.
    for (const name of readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) {
      const file = readdirSync(join(dir, name)).find((f) => f.endsWith(`.${suffix}.json`))
      if (!file) continue
      const path = join(dir, name, file)
      const text = readFileSync(path, 'utf8')
      const stamped = text.replace(/"since": "next"/g, () => (count++, `"since": "${version}"`))
      if (stamped !== text) writeFileSync(path, stamped)
    }
  }
  return count
}

/**
 * Lo que dice check-version. tag y version son X.Y.Z (tag: la última publicada, o null);
 * diff es el resultado de versions.diff; pending, el salto de las notas; hasNext, si queda algún "since": "next".
 */
export function verdict({ tag, version, diff, pending, hasNext = false }) {
  if (!tag) return { ok: true, messages: ['Versión: primera publicación, nada que comparar.'] }
  if (diff.errors.length) return { ok: false, messages: diff.errors }
  // En la PR de versión las notas ya se han consumido: manda el salto entre versiones.
  const bumped = versionLevel(tag, version)
  const declared = bumped ?? pending
  const source = bumped ? 'la versión dice' : 'la nota dice'
  if (LEVELS.indexOf(declared) < LEVELS.indexOf(diff.level))
    return { ok: false, messages: [`Versión: el cambio exige ${diff.level} y ${source} ${declared ?? 'nada'}. Escribe una nota con /nota-de-cambio.`] }
  if (hasNext && !pending) return { ok: false, messages: ['Versión: hay piezas o props con "since": "next" y ninguna nota de cambio. Escribe una con /nota-de-cambio.'] }
  if (declared === 'major' && diff.level !== 'major')
    return { ok: true, messages: [`Versión: ${source} major y el cambio no lo justifica (basta con ${diff.level ?? 'nada'}).`] }
  return { ok: true, messages: [`Versión: el cambio pide ${diff.level ?? 'nada'} y ${source} ${declared ?? 'nada'}.`] }
}
