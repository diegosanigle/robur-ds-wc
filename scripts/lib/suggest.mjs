// Propone el token más cercano a un valor escrito a mano. Solo sugiere: si el token es el
// mismo, o si hace falta uno nuevo, lo decide una persona. El validador nunca crea tokens.
// `tokens` es data.tokens de mcp/data.json: cada uno lleva su valor en hex por tema.

// Distancia en OKLab (×100). Por debajo de SAME no se distingue a simple vista; por encima de
// NEAR ya es otro color y sugerirlo confundiría más que ayudaría.
const SAME = 2
const NEAR = 10

/** '#3a7' o '#33aa77' (o con alfa, que se ignora) → [r, g, b] de 0 a 1. */
function rgb(hex) {
  let h = hex.replace('#', '')
  if (h.length === 3 || h.length === 4) h = [...h.slice(0, 3)].map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
}

function oklab(hex) {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}

/** Diferencia de color tal como la percibe el ojo, de 0 a ~100. */
export function distance(a, b) {
  const [x, y] = [oklab(a), oklab(b)]
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100
}

/** Cómo se escribe un token en código: su clase o su variable. */
const use = (token) => (token.classes ? token.classes[0] : `var(${token.variable})`)

/**
 * El token semántico más cercano a un color, entre los de su uso (`text`, `bg`, `border`) si se
 * sabe. Se compara con el tema claro, que es el que se tenía delante al escribir el valor.
 */
export function nearestColor(hex, tokens, group) {
  const pool = tokens.filter((t) => t.hex && (!group || t.group === group))
  let best
  for (const token of pool.length ? pool : tokens.filter((t) => t.hex)) {
    const d = distance(hex, token.hex.light)
    if (!best || d < best.distance) best = { token, distance: d }
  }
  return best
}

/** La frase que se añade al error de un color a mano. */
export function colorHint(hex, tokens, group) {
  const best = nearestColor(hex, tokens, group)
  if (!best || best.distance > NEAR) return ' Ningún token se le parece: si hace falta uno nuevo, proponlo; no lo crees.'
  const { token } = best
  const dark = token.hex.dark !== token.hex.light ? ' Con el token, el tema oscuro también se ve bien.' : ''
  return best.distance <= SAME
    ? ` Es ${token.token}: usa ${use(token)}.${dark}`
    : ` El más cercano es ${token.token} (${use(token)}), pero no es el mismo color: decide si es ese o si hace falta proponer uno nuevo.`
}

/** '13px' → 13; '0.75rem' → 12. Otra unidad → undefined. */
export function pixels(value) {
  const m = /^(-?\d*\.?\d+)(px|rem)$/.exec(value.trim())
  if (!m) return undefined
  return Number(m[1]) * (m[2] === 'rem' ? 16 : 1)
}

/** El paso más cercano de una escala: [{ name, px }]. */
export function nearestStep(px, steps) {
  return steps.reduce((best, step) => (!best || Math.abs(step.px - px) < Math.abs(best.px - px) ? step : best), undefined)
}

/** La frase que se añade al error de una medida a mano. Si dos pasos empatan, nombra los dos. */
export function stepHint(px, steps) {
  const best = nearestStep(px, steps)
  if (!best) return ''
  const names = [...new Set(steps.filter((s) => s.px === best.px).map((s) => s.name))].join(' o ')
  const off = Math.abs(best.px - px)
  return off === 0 ? ` Es ${names} (${best.px} px).` : ` Lo más cercano en la escala es ${names} (${best.px} px), a ${off} px: decide si vale o hace falta proponer un token.`
}
