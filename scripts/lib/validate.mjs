// Revisa un trozo de interfaz (HTML, o un componente de Lit con sus plantillas html`…` y su CSS) contra
// el sistema. No ejecuta el código: lo lee.
// Lo usan el MCP (validate_code), la comprobación de uso (check-usage) y los evals.
// `data` es el contenido de mcp/data.json.
//
// En Web Components no hay clases que delaten un token: lo que se mira es el CSS (hex, colores con
// nombre, medidas a mano, variables que no son del sistema) y las etiquetas robur-* con sus
// atributos, propiedades (.prop) y eventos (@evento).
import { numberFormatIssues } from './numbers.mjs'
import { colorHint, pixels, stepHint } from './suggest.mjs'

const RAW = { button: 'Button', input: 'Input o Checkbox', select: 'Select o Chip', textarea: 'Input', dialog: 'Sheet' }
// Clases que en otros sistemas pintan (Tailwind): aquí no existen. Una pieza o var(--…) en su lugar.
const DESIGN = /^(bg|text|border|rounded|shadow|ring|outline|fill|stroke|duration|ease)-(.+)$/
const NEUTRAL = {
  text: /^(left|center|right|justify|wrap|nowrap|balance|pretty|ellipsis|clip)$/,
  bg: /^(transparent|current|inherit|none)$/,
  border: /^(\d+|[trblxyse](-\d+)?|dashed|dotted|solid|none|collapse|separate|transparent|current)$/,
  rounded: /^$/,
  shadow: /^none$/,
  ring: /^(\d+|inset|offset-\d+)$/,
  outline: /^(\d+|none|hidden|dashed|dotted|offset-\d+)$/,
  fill: /^(none|current)$/,
  stroke: /^(none|current|\d+)$/,
  duration: /^initial$/,
  ease: /^initial$/,
}
// Atributos que valen en cualquier etiqueta y que no son props de la pieza.
const HOST = /^(class|id|slot|part|role|hidden|tabindex|lang|dir|inert|aria-[\w-]+|data-[\w-]+)$/
// De qué uso es un color a mano, por la propiedad que lo lleva: color, background, border.
const GROUPS = [
  [/background(?:-color)?\s*:\s*[^;{}]*$/, 'bg'],
  [/border(?:-[a-z]+)*\s*:\s*[^;{}]*$/, 'border'],
  [/(?<![\w-])color\s*:\s*[^;{}]*$/, 'text'],
]
const groupAt = (code, index) => GROUPS.find(([re]) => re.test(code.slice(Math.max(0, index - 60), index)))?.[1]

// Propiedades de medida: su valor a mano tiene un paso equivalente en la escala.
const SPACING = /^(padding|margin)(-[a-z-]+)?$|^(gap|row-gap|column-gap|width|height|min-width|max-width|min-height|max-height|top|right|bottom|left|inset)$/
function scaleHint(property, px, data) {
  if (px === undefined || !data.scale) return ''
  if (SPACING.test(property)) {
    const unit = data.scale.spacing
    const half = Math.round((Math.abs(px) / unit) * 2) / 2
    return stepHint(Math.abs(px), [Math.floor(half), Math.ceil(half), half].map((n) => ({ name: `calc(var(--spacing) * ${n})`, px: n * unit })))
  }
  if (/radius$/.test(property)) return stepHint(px, Object.entries(data.scale.radii).map(([name, value]) => ({ name: `var(${name})`, px: value })))
  if (property === 'font-size') return stepHint(px, data.textStyles.map((t) => ({ name: `var(${t.variable})`, px: parseFloat(t.size) })))
  return ''
}

// Una etiqueta cualquiera también puede hacer de control: <div role="button">, o con tabindex y clic. Qué pieza usar en su lugar.
const ROLE = { button: 'Button', checkbox: 'Checkbox', switch: 'Checkbox', tab: 'Tabs', radio: 'Chip', textbox: 'Input', searchbox: 'Input', spinbutton: 'Input', combobox: 'Select', listbox: 'Select', option: 'Select', dialog: 'Sheet' }
const ROLE_NAMES = Object.keys(ROLE).join('|')
// El valor de role: entre comillas, en una expresión o suelto. Dentro de una expresión, una comparación (=== 'button') no cuenta.
const ROLE_VALUE = /(?<![\w-])role\]?\s*=\s*("[^"]*"|'[^']*'|\$?\{(?:[^{}]|\{[^{}]*\})*\}|[\w-]+)/i
const PLAIN = new RegExp(`^["']?(${ROLE_NAMES})["']?$`, 'i')
const QUOTED = new RegExp(`(?<![=!]=\\s*)(["'\`])(${ROLE_NAMES})\\1(?!\\s*[=!]=)`)
const CLICK = /(?<![\w-])(?:onclick|@click|\(click\)|v-on:click)[\w.]*\s*=/i
/** De qué hace una etiqueta que no es un control, o nada. */
function disguise(attributes) {
  const value = ROLE_VALUE.exec(attributes)?.[1] ?? ''
  const role = (PLAIN.exec(value)?.[1] ?? QUOTED.exec(value)?.[2])?.toLowerCase()
  if (role) return `con role="${role}" hace de control: usa ${ROLE[role]}.`
  if (/(?<![\w-])tabindex\]?\s*=/i.test(attributes) && CLICK.test(attributes)) return 'con tabindex y clic hace de botón: usa Button o ListRow.'
}

/** Qué usar en lugar de algo obsoleto y cuándo desaparece. */
const obsolete = (d) => `${d.replacement ? ` Usa ${d.replacement} en su lugar.` : ''} Desaparece en la ${d.removeIn}.`
const BLAME = /\b(objetivos?|metas?|fallaste|fallado|fracas\w+|no has (entrenado|cumplido|hecho)|deberías|te falta[n]?)\b|¡/i
const NAMED = /(?<![\w-])(aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen)(?![\w-])/i

const camel = (text) => text.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
const kebab = (text) => text.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const eventToProp = (event) => `on${camel(event)[0].toUpperCase()}${camel(event).slice(1)}`
const eventOf = (prop) => kebab(prop.name.slice(2))
/** Los comentarios no cuentan: un `<button>` en un comentario no es un botón. Se cambian por espacios para no mover las líneas. */
const blank = (text) => text.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(^|[^:])\/\/[^\n]*/g, (m) => m.replace(/[^\n]/g, ' '))

/** Cada etiqueta de apertura `<nombre …>`, saltando las expresiones `${…}` de Lit, que pueden llevar `>`. */
function* tags(code) {
  const open = /<([a-z][a-z0-9]*(?:-[a-z0-9]+)*)(?=[\s/>])/g
  let m
  while ((m = open.exec(code))) {
    let i = m.index + m[0].length
    let depth = 0
    let quote = null
    for (; i < code.length; i++) {
      const c = code[i]
      if (quote) {
        if (c === quote) quote = null
      } else if (c === '$' && code[i + 1] === '{') {
        depth++
        i++
      } else if (depth && c === '{') depth++
      else if (depth && c === '}') depth--
      else if (!depth && (c === '"' || c === "'")) quote = c
      else if (!depth && c === '>') break
    }
    yield { name: m[1], attributes: code.slice(m.index + m[0].length, i).replace(/\/$/, ''), index: m.index, end: i }
    open.lastIndex = i
  }
}

/** Los atributos de una etiqueta: nombre, valor literal (si lo es) y si el valor es una expresión `${…}`. */
function* attributes(text) {
  let i = 0
  while (i < text.length) {
    const name = /^\s*([^\s=/>"']+)/.exec(text.slice(i))
    if (!name) break
    i += name[0].length
    let value
    let dynamic = false
    if (text[i] === '=') {
      i++
      const c = text[i]
      if (c === '"' || c === "'") {
        const end = text.indexOf(c, i + 1)
        value = text.slice(i + 1, end)
        i = end + 1
      } else if (c === '$' && text[i + 1] === '{') {
        let depth = 0
        const start = i
        for (; i < text.length; i++) {
          if (text[i] === '{') depth++
          if (text[i] === '}' && --depth === 0) break
        }
        value = text.slice(start, ++i)
      } else {
        const bare = /^[^\s>]*/.exec(text.slice(i))[0]
        value = bare
        i += bare.length
      }
      dynamic = /\$\{/.test(value)
    }
    yield { raw: name[1], value, dynamic }
  }
}

export function validate(source, data, { level = 'screen' } = {}) {
  const issues = []
  const code = blank(source)
  const add = (rule, severity, message, index) =>
    issues.push({ rule, severity, message, line: index === undefined ? undefined : code.slice(0, index).split('\n').length })
  const pieces = { ...data.components, ...data.patterns }
  const byTag = Object.fromEntries(Object.values(pieces).map((piece) => [piece.tag, piece]))
  const tagOf = (name) => pieces[name].tag
  const variables = new Set(data.variables)
  const primitives = new Set(data.primitives)

  // 1. CSS: lo que hay dentro de css`…` y de <style>…</style>.
  const blocks = [...code.matchAll(/\bcss`([^`]*)`|<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => ({ text: m[1] ?? m[2], offset: m.index + m[0].indexOf(m[1] ?? m[2]) }))
  // El mensaje propone el token más cercano; si no hay ninguno parecido, pide proponerlo.
  for (const m of code.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    add('no-hex', 'error', `Color a mano ${m[0]}: usa la variable de un token (get_tokens).${colorHint(m[0], data.tokens, groupAt(code, m.index))}`, m.index)
  }
  for (const { text, offset } of blocks) {
    for (const d of text.matchAll(/(?<![\w-])([a-z-]+)\s*:\s*([^;{}]+);/g)) {
      const [declaration, property, value] = d
      const at = offset + d.index
      const bare = value.replace(/var\([^)]*\)/g, '')
      if (property.startsWith('--')) continue
      if (/\b(rgba?|hsla?|oklch|oklab|lab|lch)\(/i.test(bare)) add('no-hex', 'error', `Color a mano «${declaration.trim()}»: usa la variable de un token (get_tokens).`, at)
      else if (!/^(font-family|content|transition|animation|grid-template|grid-area)/.test(property) && NAMED.test(bare)) {
        add('no-hex', 'error', `Color a mano «${declaration.trim()}»: usa la variable de un token (get_tokens).`, at)
      }
      // Medidas a mano: solo valen los grosores de borde y de foco (hasta 3px) y el 0.
      const length = /(?<![\w.-])(\d*\.?\d+)(px|rem|em)\b/.exec(bare.replace(/calc\([^)]*\)/g, ''))
      if (length && !(length[2] === 'px' && Number(length[1]) <= 3)) {
        add('no-arbitrary', 'error', `Valor a mano «${declaration.trim()}»: usa calc(var(--spacing) * N) o la variable de un token.${scaleHint(property, pixels(length[0]), data)}`, at)
      }
    }
    // Movimiento a mano: una duración (salvo 0) o una curva. Las dos son tokens.
    for (const d of text.matchAll(/(?<![\w-])((?:transition|animation)(?:-duration|-timing-function)?)\s*:\s*([^;{}]+);/g)) {
      const bare = d[2].replace(/var\([^)]*\)/g, '')
      const byHand = /(?<![\w.-])(?!0+(?:\.0+)?m?s\b)\d*\.?\d+m?s\b/.test(bare) || /(?<![\w-])(?:cubic-bezier\(|steps\(|(?:ease(?:-in|-out|-in-out)?|linear)(?![\w-]))/.test(bare)
      if (byHand) add('no-arbitrary', 'error', `Movimiento a mano «${d[0].trim()}»: usa ${data.motion.map((m) => `var(${m.variable})`).join(' y ')}.`, offset + d.index)
    }
    for (const v of text.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (primitives.has(v[1])) add('unknown-token', 'error', `${v[1]} es un primitivo: usa el token semántico de ese uso (get_tokens).`, offset + v.index)
      else if (!variables.has(v[1])) add('unknown-token', 'error', `La variable ${v[1]} no existe en el sistema. Consulta get_tokens.`, offset + v.index)
    }
  }

  // 2. Clases de diseño: aquí no hay ninguna, todas las pone el sistema.
  for (const m of code.matchAll(/\bclass(?:Name)?=["']([^"']*)["']/g)) {
    for (const word of m[1].split(/\s+/)) {
      const cls = word.split(':').pop().split('/')[0]
      if (/-\[[^\]]+\]$/.test(cls)) {
        add('no-arbitrary', 'error', `Valor arbitrario "${cls}": aquí no hay clases de diseño. Usa una pieza del sistema o var(--…).`, m.index)
        continue
      }
      const match = DESIGN.exec(cls)
      if (match && /^[a-z0-9-]+$/.test(cls) && !NEUTRAL[match[1]].test(match[2])) {
        add('unknown-class', 'error', `La clase "${cls}" no existe en el sistema: en Web Components el aspecto lo ponen las piezas y var(--…). Consulta get_tokens.`, m.index)
      }
    }
  }

  // 3. Cifras con formato español. También en los componentes: un gráfico enseña cifras.
  for (const { message, index } of numberFormatIssues(code)) add('number-format', 'error', message, index)
  if (level === 'component') return issues

  // 4. Estilos en línea.
  for (const m of code.matchAll(/(?<![\w-])style=|styleMap\(/g)) add('no-inline-style', 'error', 'Estilo en línea: ponlo en el CSS con variables de tokens.', m.index)

  // Las etiquetas que el propio fichero registra no son piezas inventadas.
  const local = new Set([...code.matchAll(/(?:@customElement\(|customElements\.define\()\s*['"]([\w-]+)['"]/g)].map((m) => m[1]))
  const found = [...tags(code)]

  for (const tag of found) {
    // 5. Controles dibujados a mano.
    if (RAW[tag.name]) {
      add('no-raw-control', 'error', `<${tag.name}> dibujado a mano: usa ${RAW[tag.name]} (<${tagOf(RAW[tag.name].split(' ')[0])}>).`, tag.index)
      continue
    }
    if (!tag.name.includes('-')) {
      const fake = disguise(tag.attributes)
      if (fake) add('no-raw-control', 'error', `<${tag.name}> ${fake}`, tag.index)
      continue
    }
    // 6. Piezas, props, eventos y valores que no existen.
    const piece = byTag[tag.name]
    if (!piece) {
      if (!local.has(tag.name)) add('unknown-component', 'error', `<${tag.name}> no existe en el sistema. Mira get_catalog; si falta, proponlo.`, tag.index)
      continue
    }
    const name = piece.name
    if (piece.deprecated) add('deprecated-component', 'warning', `${name} está obsoleto.${obsolete(piece.deprecated)}`, tag.index)
    const given = new Set()
    const propsList = piece.props.filter((p) => p.type !== 'function' && p.name !== 'children').map((p) => `${p.name}${piece.attributes[p.name] && piece.attributes[p.name] !== p.name ? ` (${piece.attributes[p.name]})` : ''}`).join(', ')
    for (const { raw, value, dynamic } of attributes(tag.attributes)) {
      const prefix = /^[.?@]/.test(raw) ? raw[0] : ''
      const bare = prefix ? raw.slice(1) : raw
      if (prefix === '@') {
        const propName = eventToProp(bare)
        given.add(propName)
        if (piece.props.some((p) => p.name === propName && p.type === 'function')) continue
        if (data.globalEvents.includes(bare.toLowerCase()) || (piece.extends && (piece.nativeEvents ?? []).includes(bare))) continue
        add('unknown-prop', 'error', `${name} no tiene el evento "${bare}". Eventos: ${piece.props.filter((p) => p.type === 'function').map(eventOf).join(', ') || 'ninguno'}.`, tag.index)
        continue
      }
      // Una propiedad (.prop) usa el nombre en camelCase; un atributo, el de HTML en kebab-case.
      const propName = prefix === '.' ? bare : Object.keys(piece.attributes).find((p) => piece.attributes[p] === bare)
      const prop = propName && piece.props.find((p) => p.name === propName)
      if (prop) {
        given.add(prop.name)
        if (prop.required && prop.type === 'string' && !dynamic && value?.trim() === '') add('empty-name', 'error', `${name}: "${bare}" está vacío y la pieza se queda sin nombre.`, tag.index)
        if (prop.type === 'enum' && value !== undefined && !dynamic && prefix !== '.' && !prop.values.includes(value)) {
          add('invalid-value', 'error', `${name}: ${bare}="${value}" no existe. Valores: ${prop.values.join(', ')}.`, tag.index)
        }
        if (prop.deprecated) add('deprecated-prop', 'warning', `${name}: la prop "${prop.name}" está obsoleta.${obsolete(prop.deprecated)}`, tag.index)
        if (value !== undefined && prop.deprecatedValues?.[value]) add('deprecated-value', 'warning', `${name}: ${bare}="${value}" está obsoleto.${obsolete(prop.deprecatedValues[value])}`, tag.index)
        continue
      }
      if (HOST.test(bare) || (prefix === '.' && piece.native.some((n) => n.name === bare))) continue
      if (piece.native.some((n) => n.attribute === bare)) continue
      const asAttribute = piece.attributes[bare]
      if (asAttribute) {
        add('unknown-prop', 'error', `${name}: en HTML, "${bare}" se escribe "${asAttribute}" (o como propiedad: .${bare}).`, tag.index)
        continue
      }
      if (piece.extends) {
        add('unknown-prop', 'error', `${name} no admite "${bare}": no llegaría al <${piece.extends}> de dentro. Props: ${propsList}. Atributos nativos: ${piece.native.map((n) => n.attribute ?? n.name).join(', ')}.`, tag.index)
      } else {
        add('unknown-prop', 'error', `${name} no tiene la prop "${bare}". Props: ${propsList}.`, tag.index)
      }
    }
    // Un botón sin texto: va entre las etiquetas, no en un atributo.
    const needsText = piece.extends === 'button' && piece.props.some((p) => p.name === 'children' && p.required)
    if (needsText && !/\.(textContent|innerText|innerHTML)=/.test(tag.attributes) && new RegExp(`^>\\s*</${tag.name}>`).test(code.slice(tag.end))) add('empty-name', 'error', `${name} no tiene texto: la pieza se queda sin nombre.`, tag.index)
    for (const prop of piece.props.filter((p) => p.required && p.name !== 'children')) {
      if (given.has(prop.name)) continue
      const label = prop.type === 'function' ? `escuchar el evento obligatorio "${eventOf(prop)}"` : `la prop obligatoria "${piece.attributes[prop.name] ?? `.${prop.name}`}"`
      add('missing-prop', 'error', prop.type === 'function' ? `A ${name} le falta ${label}.` : `A ${name} le falta ${label}.`, tag.index)
    }
  }

  // 7. Textos: Robur registra, no juzga.
  for (const m of code.matchAll(/>([^<>{}$`]+)</g)) {
    const blame = BLAME.exec(m[1])
    if (blame) add('neutral-copy', 'warning', `Texto "${m[1].trim()}": "${blame[0]}" suena a meta, a fallo o a exclamación. Robur registra, no juzga.`, m.index)
  }
  for (const m of code.matchAll(/(?<![\w-])\.?(?:title|description|label|hint|error|action-label|submit-label|cancel-label|actionLabel|submitLabel|cancelLabel)=["']([^"']+)["']/g)) {
    const blame = BLAME.exec(m[1])
    if (blame) add('neutral-copy', 'warning', `Texto "${m[1]}": "${blame[0]}" suena a meta, a fallo o a exclamación. Robur registra, no juzga.`, m.index)
  }

  // 8. Reglas de composición que se pueden contar.
  const of = (name) => found.filter((t) => t.name === tagOf(name)).map((t) => t.attributes)
  const primaries = of('Button').filter((a) => !/variant=/.test(a) || /variant=["']primary/.test(a)).length
  if (primaries > 1) add('one-primary', 'warning', `Hay ${primaries} botones primary. La regla es uno por pantalla.`)
  const inverse = [...of('Card'), ...of('StatCard')].filter((a) => /variant=["']inverse/.test(a)).length
  if (inverse > 1) add('one-inverse', 'warning', `Hay ${inverse} tarjetas inverse. La regla es como mucho una por pantalla.`)

  return issues
}

export const format = (issues) =>
  issues.length
    ? issues.map((i) => `${i.severity === 'error' ? '✗' : '!'} [${i.rule}]${i.line ? ` línea ${i.line}:` : ''} ${i.message}`).join('\n')
    : '✓ Sin problemas: el código usa solo piezas y variables del sistema.'
