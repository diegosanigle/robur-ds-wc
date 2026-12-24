// Las specs de Figma: una por componente, generada desde su contrato, para que diseño lea y
// proponga cambios de comportamiento donde ya trabaja. Cada sección es un campo del contrato,
// así que cada diferencia entre Figma y el contrato apunta a su campo.
// Lo usan build-specs, check-specs y check-contracts. No depende de la tecnología.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

export const root = join(import.meta.dirname, '..', '..')

export const SECTIONS = [
  { title: 'Estados', field: 'behavior.states' },
  { title: 'Interacción', field: 'behavior.interaction' },
  { title: 'Contenido límite', field: 'behavior.edgeContent' },
  { title: 'Errores', field: 'behavior.errors' },
  { title: 'Accesibilidad', field: 'accessibility' },
  { title: 'Reglas', field: 'rules' },
]

export const NOTE =
  'Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.'

const LISTS = ['interaction', 'edgeContent', 'errors']

/** Los contratos de los componentes, por nombre. La carpeta cambia con la tecnología; el fichero, no. */
export function contracts() {
  const found = {}
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) walk(path)
      else if (name.endsWith('.contract.json')) found[name.split('.')[0]] = JSON.parse(readFileSync(path, 'utf8'))
    }
  }
  const dir = join(root, 'src', 'components')
  if (existsSync(dir)) walk(dir)
  return Object.fromEntries(Object.entries(found).sort(([a], [b]) => a.localeCompare(b)))
}

/** La regla de check-contracts: behavior existe, tiene una frase por estado y sus listas no están vacías. */
export function checkBehavior(contract) {
  const errors = []
  const b = contract.behavior
  if (!b || typeof b !== 'object') return ['al contrato le falta "behavior"']
  const line = (text) => typeof text === 'string' && text.trim() !== '' && !text.includes('\n')
  const states = Object.keys(b.states ?? {})
  if (JSON.stringify(states) !== JSON.stringify(contract.states ?? [])) {
    errors.push(`behavior.states debe tener una frase por cada estado, en el mismo orden: ${(contract.states ?? []).join(', ')} (tiene: ${states.join(', ') || 'ninguno'})`)
  }
  for (const [state, text] of Object.entries(b.states ?? {})) if (!line(text)) errors.push(`behavior.states.${state} debe ser una frase de una línea`)
  for (const key of LISTS) {
    if (!Array.isArray(b[key]) || !b[key].length) errors.push(`behavior.${key} debe ser una lista con al menos una frase`)
    else if (!b[key].every(line)) errors.push(`behavior.${key}: cada elemento es una frase de una línea`)
  }
  const extra = Object.keys(b).filter((k) => k !== 'states' && !LISTS.includes(k))
  if (extra.length) errors.push(`behavior tiene campos que la spec no conoce: ${extra.join(', ')}`)
  return errors
}

const get = (contract, field) => field.split('.').reduce((value, key) => value?.[key], contract)
const items = (contract, field) => {
  const value = get(contract, field)
  if (field === 'behavior.states') return Object.entries(value ?? {}).map(([state, text]) => `**${state}**: ${text}`)
  return value ?? []
}

/** La spec de un componente, en Markdown. */
export function toSpec(name, contract) {
  const parts = [`# ${name}`, contract.description, `> ${NOTE}`]
  for (const { title, field } of SECTIONS) parts.push(`## ${title}\n\n${items(contract, field).map((i) => `- ${i}`).join('\n')}`)
  return `${parts.join('\n\n')}\n`
}

/** Quita las marcas de los comentarios de Figma y devuelve también dónde estaba cada uno. */
export function stripComments(markdown) {
  const anchors = []
  const text = markdown.replace(/\[comment:([0-9a-f-]+)\]([\s\S]*?)\[\/comment:\1\]/g, (_, uuid, anchored) => {
    anchors.push({ uuid, text: anchored })
    return anchored
  })
  return { text, anchors }
}

/** Lee una spec de Figma: descripción y elementos de cada sección. Lo que no encaja va a problems. */
export function parseSpec(markdown) {
  // Figma devuelve «\<select>» donde se escribió «<select>»: es el mismo texto.
  const text = stripComments(markdown).text.replace(/\\</g, '<')
  const spec = { title: null, description: [], sections: {}, problems: [] }
  let current = null
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd()
    if (!line.trim()) continue
    if (line.startsWith('# ')) spec.title = line.slice(2).trim()
    else if (line.startsWith('## ')) {
      const title = line.slice(3).trim()
      const section = SECTIONS.find((s) => s.title === title)
      if (!section) spec.problems.push(`sección desconocida «${title}»: los títulos no se cambian`)
      else if (spec.sections[section.field]) spec.problems.push(`la sección «${title}» está dos veces`)
      current = section ? (spec.sections[section.field] = []) : null
    } else if (line.startsWith('> ')) continue // la nota fija para diseño no se compara
    else if (!current && !Object.keys(spec.sections).length) spec.description.push(line.trim())
    else if (current && /^[-*] /.test(line)) current.push(line.slice(2).trim())
    else spec.problems.push(`texto fuera de una lista: «${line.trim()}»`)
  }
  spec.description = spec.description.join(' ')
  return spec
}

/**
 * Compara la spec de Figma con la que genera el contrato. Cada diferencia lleva su sección, su
 * campo y lo que dice cada lado: solo en el contrato (−) o solo en Figma (+).
 */
export function compare(name, contract, markdown) {
  const spec = parseSpec(markdown)
  const differences = spec.problems.map((problem) => ({ section: 'Formato', field: null, problem }))
  if (spec.title !== name) differences.push({ section: 'Título', field: null, problem: `el título es «${spec.title}» y el componente se llama ${name}` })
  if (spec.description !== contract.description) {
    differences.push({ section: 'Descripción', field: 'description', removed: [contract.description], added: spec.description ? [spec.description] : [] })
  }
  for (const { title, field } of SECTIONS) {
    const want = items(contract, field)
    const have = spec.sections[field]
    if (!have) {
      differences.push({ section: title, field, problem: 'falta la sección en Figma' })
      continue
    }
    const removed = want.filter((i) => !have.includes(i))
    const added = have.filter((i) => !want.includes(i))
    const reordered = !removed.length && !added.length && want.join('\n') !== have.join('\n')
    if (removed.length || added.length) differences.push({ section: title, field, removed, added })
    else if (reordered) differences.push({ section: title, field, problem: 'mismos elementos en otro orden' })
  }
  return differences
}
