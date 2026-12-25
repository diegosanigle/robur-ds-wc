import { readdirSync } from 'node:fs'
import { withoutComments } from './comments.mjs'
import { cssOf } from './css.mjs'

// La regla de capas de un patrón: combina componentes; ni dibuja controles ni decide su aspecto.

// Un patrón no dibuja controles: los pone el sistema.
const RAW = ['button', 'input', 'select', 'textarea', 'a', 'dialog']
// Tampoco disfraza de control una etiqueta cualquiera: <div role="button">.
const ROLES = 'button|link|checkbox|radio|switch|tab|menuitem|menuitemcheckbox|menuitemradio|option|combobox|listbox|textbox|searchbox|slider|spinbutton'
// Un role escrito entre comillas. Si se compara con él (=== 'button'), no cuenta.
const NAME = new RegExp(`(?<![=!]=\\s*)(["'\`])(${ROLES})\\1(?!\\s*[=!]=)`)
// Ni decide el aspecto de las superficies: fondos, bordes, radios y sombras son de los componentes.
const SURFACE = /(?<![\w-])(background|border|box-shadow|outline)[\w-]*\s*:/

/** Lo que hay desde una llave hasta la que la cierra, con las de dentro y sin contar las que van en una cadena. */
function block(code, start) {
  let depth = 0
  for (let i = start; i < code.length; i++) {
    if (code[i] === '"' || code[i] === "'") {
      const end = code.indexOf(code[i], i + 1)
      if (end > 0) i = end
    } else if (code[i] === '{') depth++
    else if (code[i] === '}' && --depth === 0) return code.slice(start, i + 1)
  }
  return code.slice(start)
}

/** Las etiquetas que se abren en el código, con el texto de sus atributos: `onClick={() => …}` no las cierra antes de tiempo. */
function openTags(code) {
  return [...code.matchAll(/<([a-z][\w-]*)(?=[\s/>])/gi)].map((match) => {
    const start = match.index + match[0].length
    let i = start
    while (i < code.length && code[i] !== '>') {
      if (code[i] === '{') i += block(code, i).length
      else if (code[i] === '"' || code[i] === "'") i = (code.indexOf(code[i], i + 1) + 1 || code.length)
      else i++
    }
    return { name: match[1], attributes: code.slice(start, i) }
  })
}

/** El role de control que se escribe en el código: tal cual, sin comillas, en una condición o dentro de una función. */
function controlRole(code, tags) {
  for (const match of code.matchAll(/(?<![\w-])role\]?\s*=\s*(\$?\{|["'`])/gi)) {
    const start = match.index + match[0].length - 1
    const quote = code[start]
    const value = quote === '{' ? block(code, start) : code.slice(start, code.indexOf(quote, start + 1) + 1)
    const found = NAME.exec(value) ?? (quote === '{' ? null : NAME.exec(value.slice(1, -1)))
    if (found) return found[2]
  }
  const bare = new RegExp(`\\srole=(${ROLES})(?=[\\s/]|$)`, 'i')
  return tags.map((tag) => bare.exec(tag.attributes)?.[1]).find(Boolean)
}

/** Las etiquetas propias que hacen de control: dibujadas a mano, con un role o con tabindex y clic. */
function controlProblems(code) {
  // <Button> con mayúscula es el del sistema si se importa; si no, el navegador lo lee como <button>.
  const imported = (name) => /^[A-Z]/.test(name) && new RegExp(`\\bimport\\b[^;'"]*\\b${name}\\b[^;'"]*\\bfrom\\b`).test(code)
  const tags = openTags(code).filter((tag) => !imported(tag.name))
  const drawn = (tag) => tags.some(({ name }) => name.toLowerCase() === tag)
  const problems = RAW.filter(drawn).map((tag) => `dibuja un <${tag}> propio: usa el componente del sistema`)
  const role = controlRole(code, tags)
  if (role) problems.push(`hace de control con role="${role}": usa el componente del sistema`)
  // Las etiquetas con guion son componentes del sistema.
  const clickable = tags.find(
    ({ name, attributes }) =>
      !name.includes('-') &&
      !RAW.includes(name.toLowerCase()) &&
      /(?<![\w-])tabindex\]?\s*=/i.test(attributes) &&
      /(?<![\w-])(onclick|@click|\(click\)|v-on:click)[\w.]*\s*=/i.test(attributes),
  )
  if (clickable) problems.push(`hace de botón un <${clickable.name}> con tabindex y clic: usa el componente del sistema`)
  return problems
}

/** Una frase por cada cosa del código de un patrón que le toca a un componente. */
export function layerProblems(code) {
  // Las plantillas: todo menos el CSS y los comentarios. Una puede llevar otra dentro, en una condición o un map.
  const problems = controlProblems(withoutComments(code.replace(/\bcss`[\s\S]*?`/g, '')))
  const surface = SURFACE.exec(cssOf(code))
  if (surface) problems.push(`su CSS usa "${surface[0]}": fondos, bordes, radios y sombras los ponen los componentes`)
  return problems
}

/** El código de la carpeta de un patrón: su fichero y cualquier otro que lo acompañe, menos stories y tests. */
export const codeFiles = (folder) =>
  readdirSync(folder, { recursive: true }).filter((file) => /\.(tsx?|jsx?|vue|html)$/.test(file) && !/\.(stories|test)\./.test(file))
