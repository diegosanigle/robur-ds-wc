// Cifras con formato español, la regla de textos: «2.480», no «2480»; «62,5», no «62.5».
// La usan el validador (regla number-format, y con él el MCP y check-usage) y el corrector de los evals.

const SPANISH_GROUPING = /useGrouping\s*:\s*(?:true|['"]always['"])/
const FIX = "Intl.NumberFormat('es-ES', { useGrouping: true })"
const isYear = (n) => n.length === 4 && Number(n) >= 1900 && Number(n) <= 2099

/** El texto que ve la persona, con su posición: entre etiquetas y en atributos de texto (no clases, claves ni ids). */
const visible = (code) => [...code.matchAll(/>([^<>{}]+)</g), ...code.matchAll(/\b(?!className|class\b|key|id\b)[a-zA-Z-]+="([^"]*)"/g)]
export const visibleTexts = (code) => visible(code).map((m) => m[1])

/** Cifras que no saldrían con formato español. Devuelve `{ message, index }`. */
export function numberFormatIssues(code) {
  const issues = []
  const add = (message, index) => issues.push({ message: `Cifra sin formato español: ${message}`, index })
  // Intl y toLocaleString: locale español y separador de miles siempre (es-ES lo omite en cuatro cifras).
  for (const m of [...code.matchAll(/Intl\.NumberFormat\(([^)]*)\)/g), ...code.matchAll(/\.toLocaleString\(([^)]*)\)/g)]) {
    const [call, args] = m
    if (!args.trim()) add(`${call} no dice el locale. Usa ${FIX}.`, m.index)
    else if (!/^\s*['"`]es/.test(args)) add(`${call} no usa un locale español. Usa ${FIX}.`, m.index)
    else if (!SPANISH_GROUPING.test(args)) add(`${call} sin useGrouping escribe «2480», no «2.480». Añade useGrouping: true.`, m.index)
  }
  for (const m of code.matchAll(/\.toFixed\([^)]*\)/g)) add(`${m[0]} escribe «62.5», no «62,5». Usa ${FIX} con maximumFractionDigits.`, m.index)
  // Cifras de cuatro o más dígitos escritas a mano, en el texto o en un atributo de texto.
  for (const m of visible(code)) {
    for (const [n] of m[1].matchAll(/(?<![\d.,])\d{4,}(?![\d.,]\d)/g)) {
      if (!isYear(n)) add(`«${m[1].trim()}» escribe ${n} sin punto de miles: «${Number(n).toLocaleString('es-ES', { useGrouping: true })}».`, m.index)
    }
  }
  return issues
}
