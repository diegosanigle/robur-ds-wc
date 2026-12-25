// Qué variantes y estados de un contrato tienen story, y si el teclado está probado.
// Lee las stories como texto: vale igual para cualquier tecnología con stories en formato CSF.
import { withoutComments } from './comments.mjs'

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '').toLowerCase()
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Estados que no se pueden fijar en una story: se ven al usar el componente. Los cubre la
// story de teclado.
const LIVE = ['pressed', 'focus']
// Una story prueba el teclado si lo usa: Tab, flechas, Enter, Espacio o Escape, también al escribir en un campo.
const KEYBOARD = /userEvent\.(keyboard|tab)\(|\{(Enter|Escape|Tab)\}/

/** Las stories de un fichero: nombre y texto de cada una, y los args comunes del meta. */
export function parseStories(source) {
  const [head] = source.split(/^export default\b/m)
  const parts = source.split(/^export const (\w+)\b[^=\n]*=/m)
  const stories = []
  for (let i = 1; i < parts.length; i += 2) stories.push({ name: parts[i], body: parts[i + 1] })
  return { meta: head, stories }
}

/** ¿Pone este texto la prop a ese valor? Vale para args (`prop: 'x'`) y para plantillas (`prop="x"`). */
const sets = (text, prop, value) => new RegExp(`(?<![\\w-])${escape(prop)}\\s*[:=]\\s*\\{?\\s*['"\`]${escape(value)}['"\`]`).test(text)
/** ¿Activa este texto la prop? `prop: true`, `prop: 'algo'` o el atributo suelto en una plantilla. */
const turnsOn = (text, prop) =>
  new RegExp(`(?<![\\w-])${escape(prop)}\\s*:\\s*(true|['"\`][^'"\`]+['"\`]|\\{|\\[|\\d)`).test(text) || new RegExp(`\\s:?${escape(prop)}(=\\S+)?[\\s/>]`).test(text)
/** Lo que una story dice enseñar: `parameters: { states: ['current'] }` o `allValues: ['name']`. */
const declared = (text, key = 'states') => [...(new RegExp(`\\b${key}\\s*:\\s*\\[([^\\]]*)\\]`).exec(text)?.[1] ?? '').matchAll(/['"`]([\w-]+)['"`]/g)].map((m) => m[1])

/** ¿Hay que usarlo con teclado? Si tiene foco o su accesibilidad habla de teclas. */
export const needsKeyboard = (contract) =>
  (contract.states ?? []).includes('focus') || (contract.accessibility ?? []).some((line) => /\b(Escape|teclado|Tab|Enter|Intro|Espacio|flechas?)\b/.test(line))

/** Los huecos de un componente: una frase por cada variante, estado o prueba de teclado que falta. */
export function coverage(contract, source) {
  // Nombrar algo en un comentario no es enseñarlo.
  const { meta, stories } = parseStories(withoutComments(source))
  const gaps = []

  // Variantes: cada valor de cada prop enum. El valor por defecto lo enseña cualquier story, y
  // una story que los pinta todos (un juego de iconos) lo declara con allValues.
  for (const prop of (contract.props ?? []).filter((p) => p.type === 'enum')) {
    if (stories.some((s) => declared(s.body, 'allValues').includes(prop.name))) continue
    for (const value of prop.values) {
      if (value === prop.default) continue
      if (sets(meta, prop.name, value) || stories.some((s) => sets(s.body, prop.name, value))) continue
      gaps.push(`ninguna story enseña ${prop.name}="${value}"`)
    }
  }

  // Estados: por el nombre de la story, por la prop que lo activa o porque la story lo declara.
  for (const state of contract.states ?? []) {
    if (state === 'default' || LIVE.includes(state)) continue
    const found = stories.some((s) => plain(s.name).includes(plain(state)) || turnsOn(s.body, state) || declared(s.body).includes(state))
    if (!found) gaps.push(`ninguna story enseña el estado "${state}". Llámala como el estado, activa su prop o decláralo con parameters: { states: ['${state}'] }`)
  }

  // Teclado: una story que lo use sin ratón. Cubre también pressed y focus.
  if (needsKeyboard(contract) && !stories.some((s) => KEYBOARD.test(s.body))) {
    gaps.push('se usa con teclado y ninguna story lo prueba: añade una con play que use userEvent.tab() o userEvent.keyboard()')
  }
  return gaps
}

/** La story CasosLimite que le falta a un componente que se usa con teclado o a un patrón. Tiene que comprobar algo. */
export function missingLimits(source) {
  const story = parseStories(withoutComments(source)).stories.find((s) => s.name === 'CasosLimite')
  if (!story) return ['falta la story CasosLimite: textos muy largos, valores vacíos y dónde queda el foco']
  return /\bexpect\(/.test(story.body) ? [] : ['la story CasosLimite no comprueba nada: añade un play con expect()']
}

/** Las props de sí o no de un patrón (loading, saving…) que ninguna story activa y comprueba. Enseñarla no basta. */
export function untestedProps(contract, source) {
  const { stories } = parseStories(withoutComments(source))
  return (contract.props ?? [])
    .filter((prop) => prop.type === 'boolean' && !prop.required)
    .filter((prop) => !stories.some((s) => new RegExp(`(?<![\\w-])${escape(prop.name)}\\s*[:=]\\s*["'{]*true`).test(s.body) && /\bexpect\(/.test(s.body)))
    .map((prop) => `ninguna story comprueba qué pasa con ${prop.name}: actívala en una con play y expect()`)
}

// Los mismos pasos que da Storybook: separa el nombre en palabras (también letras de cifras) y cambia espacios y signos por guiones.
const words = (name) =>
  name
    .replace(/[_\-.]/g, ' ')
    .replace(/([^\n])([A-Z])([a-z])/g, '$1 $2$3')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([a-z])([0-9])/gi, '$1 $2')
    .replace(/([0-9])([a-z])/gi, '$1 $2')
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

/** El id con el que Storybook publica una story: 'Componentes/Button', 'ConError' → componentes-button--con-error. */
export const storyId = (title, name) => `${slug(title)}--${slug(words(name))}`
