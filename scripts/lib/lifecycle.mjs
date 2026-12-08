// Ciclo de vida de las piezas: desde qué versión existen (since) y si están obsoletas (deprecated).
// Lo usan check-contracts, check-patterns, check-version y lo que pinta «Nuevo» y «Obsoleto».

const SEMVER = /^\d+\.\d+\.\d+$/
const FIRST = '1.0.0'

const parse = (version) => version.split('.').map(Number)
/** -1, 0 o 1, como un comparador. */
export const compare = (a, b) => {
  const [x, y] = [parse(a), parse(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1
  return 0
}

const validSince = (since) => since === 'next' || SEMVER.test(since ?? '')

function checkDeprecation(label, deprecated, current) {
  const errors = []
  if (!validSince(deprecated.since)) errors.push(`${label}: deprecated.since tiene que ser X.Y.Z o next`)
  if (!('replacement' in deprecated)) errors.push(`${label}: deprecated.replacement falta (un nombre o null)`)
  if (!deprecated.reason) errors.push(`${label}: deprecated.reason falta`)
  const { removeIn } = deprecated
  if (!removeIn) errors.push(`${label}: deprecated.removeIn falta`)
  else if (!/^\d+\.0\.0$/.test(removeIn)) errors.push(`${label}: deprecated.removeIn tiene que ser una versión mayor (X.0.0), no ${removeIn}`)
  else {
    const marked = deprecated.since === 'next' ? current : deprecated.since
    if (SEMVER.test(marked ?? '') && parse(removeIn)[0] <= parse(marked)[0])
      errors.push(`${label}: deprecated.removeIn (${removeIn}) tiene que ser una versión mayor posterior a ${marked}`)
  }
  return errors
}

/** Errores de since y deprecated en una pieza (componente o patrón). */
export function checkLifecycle(piece, kind, current) {
  const errors = []
  const name = piece.name
  if (piece.since === undefined) errors.push(`${name}: falta since`)
  else if (!validSince(piece.since)) errors.push(`${name}: since tiene que ser X.Y.Z o next, no ${piece.since}`)
  if (piece.deprecated) errors.push(...checkDeprecation(name, piece.deprecated, current))
  for (const prop of piece.props ?? []) {
    const label = `${name}.${prop.name}`
    if (prop.since === undefined) errors.push(`${label}: falta since`)
    else if (!validSince(prop.since)) errors.push(`${label}: since tiene que ser X.Y.Z o next, no ${prop.since}`)
    if (prop.deprecated) errors.push(...checkDeprecation(label, prop.deprecated, current))
    for (const [value, deprecated] of Object.entries(prop.deprecatedValues ?? {})) {
      if (!(prop.values ?? []).includes(value)) errors.push(`${label}: deprecatedValues.${value} no es un valor de la prop`)
      else errors.push(...checkDeprecation(`${label}=${value}`, deprecated, current))
    }
  }
  return errors
}

/** «Nuevo»: apareció en esta versión menor. Lo de la primera versión nunca lo es. */
export function isNew(since, current) {
  if (since === 'next') return true
  if (since === FIRST) return false
  const [a, b] = [parse(since), parse(current)]
  return a[0] === b[0] && a[1] === b[1]
}

export function status(piece, current) {
  if (piece.deprecated) return 'deprecated'
  if (piece.since && isNew(piece.since, current)) return 'new'
  return null
}

/** Qué piezas llevan «Nuevo» u «Obsoleto», por prefijo de id de story (componentes-button). */
export function lifecycleEntries(pieces, current) {
  const entries = {}
  for (const piece of pieces) {
    const state = status(piece, current)
    const id = piece.stories?.[0]?.id
    if (!state || !id) continue
    entries[id.split('--')[0]] = {
      name: piece.name,
      status: state,
      replacement: piece.deprecated?.replacement ?? null,
      removeIn: piece.deprecated?.removeIn ?? null,
    }
  }
  return entries
}

/** El aviso de la página de documentación de una pieza, o '' si no lleva ninguno. */
export function lifecycleNote(piece, current) {
  const state = status(piece, current)
  if (state === 'deprecated') {
    const d = piece.deprecated
    return `::: danger Obsoleto\n${d.replacement ? `Usa \`${d.replacement}\` en su lugar. ` : ''}Desaparece en la ${d.removeIn}. ${d.reason}\n:::\n\n`
  }
  if (state === 'new') return `::: tip Nuevo en la ${piece.since === 'next' ? 'próxima versión' : piece.since}\n:::\n\n`
  return ''
}
