// Foto del sistema (lo que usan los productos: piezas, tokens y variables CSS) y comparación entre dos
// fotos. Dice el salto de versión mínimo que exige un cambio. La usa check-version.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cssVariable, flatten, motionTokens } from './tokens.mjs'
import { compare } from './lifecycle.mjs'

const LEVELS = [null, 'patch', 'minor', 'major']
const max = (a, b) => (LEVELS.indexOf(a) >= LEVELS.indexOf(b) ? a : b)
const FOLDERS = [
  ['src/components', 'contract', 'component'],
  ['src/patterns', 'pattern', 'pattern'],
]

/** Construye una foto a partir de una forma de leer ficheros y de listar los de una carpeta. */
function build(read, list) {
  const json = (path) => JSON.parse(read(path))
  const pieces = {}
  for (const [folder, suffix, kind] of FOLDERS) {
    for (const path of list(folder).filter((p) => p.endsWith(`.${suffix}.json`))) {
      const contract = json(path)
      pieces[contract.name] = { ...contract, kind }
    }
  }
  const primitives = flatten(json('tokens/primitives.json'))
  const typography = flatten(json('tokens/typography.json'))
  const tokens = {}
  // En Web Components los productos no usan clases sino variables CSS: van en el mismo sitio de la foto.
  const classes = new Set()
  for (const theme of ['light', 'dark']) {
    for (const [name, token] of Object.entries(flatten(json(`tokens/semantic.${theme}.json`)))) {
      const target = /^\{(.+)\}$/.exec(token.value)?.[1]
      tokens[`${theme}:${name}`] = JSON.stringify(primitives[target]?.value ?? token.value)
      classes.add(cssVariable(name))
    }
  }
  for (const [name, token] of Object.entries(typography)) {
    tokens[`typography:${name}`] = JSON.stringify(token.value)
    for (const suffix of ['', '--line-height', '--font-weight', '--letter-spacing']) classes.add(`--text-${name.slice(5)}${suffix}`)
  }
  for (const name of Object.keys(primitives)) {
    if (name.startsWith('radius.') || name.startsWith('shadow.')) classes.add(`--${name.replace('.', '-')}`)
  }
  for (const m of motionTokens(primitives)) classes.add(m.variable)
  return { version: json('package.json').version, pieces, tokens, classes: [...classes].sort() }
}

/** Foto del árbol de trabajo. */
export function snapshot(root) {
  const walk = (dir) =>
    !existsSync(join(root, dir))
      ? []
      : readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]))
  return build((path) => readFileSync(join(root, path), 'utf8'), walk)
}

/** Foto del sistema tal como estaba en una etiqueta o commit. */
export function snapshotAt(root, ref) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const files = git('ls-tree', '-r', '--name-only', ref).split('\n').filter(Boolean)
  return build(
    (path) => git('show', `${ref}:${path}`),
    (folder) => files.filter((f) => f.startsWith(`${folder}/`)),
  )
}

/** La última etiqueta vX.Y.Z, o null si aún no hay ninguna. */
export function lastTag(root) {
  try {
    return execFileSync('git', ['describe', '--tags', '--abbrev=0', '--match', 'v*'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return null
  }
}

const nextMajor = (version) => `${Number(version.split('.')[0]) + 1}.0.0`
const LIFECYCLE = ['since', 'deprecated', 'deprecatedValues']
const without = (object, keys) => Object.fromEntries(Object.entries(object).filter(([k]) => !keys.includes(k)))
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** Compara dos fotos: el salto mínimo, lo que cambia y lo que no se puede hacer. */
export function diff(before, after) {
  const changes = []
  const errors = []
  const change = (level, message) => changes.push({ level, message })
  const removal = (label, deprecated, kindOfThing) => {
    if (!deprecated) errors.push(`${label}: se quita sin haberse marcado ${kindOfThing} antes`)
    else if (compare(deprecated.removeIn, nextMajor(before.version)) > 0) errors.push(`${label}: se quita antes de ${deprecated.removeIn}`)
    change('major', `${label}: se quita`)
  }

  for (const [name, old] of Object.entries(before.pieces)) {
    const now = after.pieces[name]
    if (!now) {
      removal(name, old.deprecated, 'obsoleta')
      continue
    }
    if (!old.deprecated && now.deprecated) change('minor', `${name}: se marca obsoleta`)
    const oldProps = Object.fromEntries((old.props ?? []).map((p) => [p.name, p]))
    const newProps = Object.fromEntries((now.props ?? []).map((p) => [p.name, p]))
    for (const [propName, oldProp] of Object.entries(oldProps)) {
      const label = `${name}.${propName}`
      const newProp = newProps[propName]
      if (!newProp) {
        removal(label, oldProp.deprecated, 'obsoleta')
        continue
      }
      if (oldProp.type !== newProp.type) change('major', `${label}: cambia de tipo`)
      if (!oldProp.required && newProp.required) change('major', `${label}: pasa a ser obligatoria`)
      if (!same(oldProp.default, newProp.default)) change('major', `${label}: cambia su valor por defecto`)
      if (!oldProp.deprecated && newProp.deprecated) change('minor', `${label}: se marca obsoleta`)
      for (const value of oldProp.values ?? []) {
        if (!(newProp.values ?? []).includes(value)) removal(`${label}=${value}`, oldProp.deprecatedValues?.[value], 'obsoleto')
        else if (!oldProp.deprecatedValues?.[value] && newProp.deprecatedValues?.[value]) change('minor', `${label}=${value}: se marca obsoleto`)
      }
      for (const value of newProp.values ?? []) if (!(oldProp.values ?? []).includes(value)) change('minor', `${label}=${value}: valor nuevo`)
    }
    for (const [propName, newProp] of Object.entries(newProps)) {
      if (!oldProps[propName]) change(newProp.required ? 'major' : 'minor', `${name}.${propName}: prop nueva${newProp.required ? ' y obligatoria' : ''}`)
    }
    // El resto del contrato (descripciones, reglas, comportamiento, tokens internos) es texto.
    const rest = (piece) => without({ ...piece, props: (piece.props ?? []).map((p) => without(p, LIFECYCLE)) }, LIFECYCLE)
    if (!same(rest(old), rest(now))) change('patch', `${name}: cambian textos o detalles internos`)
  }
  for (const name of Object.keys(after.pieces)) if (!before.pieces[name]) change('minor', `${name}: pieza nueva`)

  for (const [name, value] of Object.entries(before.tokens)) {
    if (!(name in after.tokens)) change('major', `token ${name}: se quita`)
    else if (after.tokens[name] !== value) change('patch', `token ${name}: cambia de valor`)
  }
  for (const name of Object.keys(after.tokens)) if (!(name in before.tokens)) change('minor', `token ${name}: nuevo`)
  for (const cls of before.classes) if (!after.classes.includes(cls)) change('major', `variable ${cls}: se quita`)
  for (const cls of after.classes) if (!before.classes.includes(cls)) change('minor', `variable ${cls}: nueva`)

  return { level: changes.reduce((level, c) => max(level, c.level), null), changes, errors }
}
