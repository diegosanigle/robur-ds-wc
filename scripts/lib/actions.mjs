// De una medición a lo que hay que hacer: por cada métrica que va mal, el motivo y el siguiente paso.
// Lo usa metrics.mjs, que lo guarda en metrics/latest.json, y la página Datos → Métricas lo enseña.
// No bloquea nada: una métrica se mira; lo que bloquea son las comprobaciones.

const MAX_SNAPSHOT_DAYS = 30
// Por debajo de esta distancia, en puntos, el MCP apenas mejora a las reglas: o sobra, o los casos son fáciles.
const MIN_MCP_GAIN = 10

const number = (n) => n.toLocaleString('es-ES', { useGrouping: true })
const list = (names) => (names.length > 5 ? `${names.slice(0, 5).join(', ')} y ${names.length - 5} más` : names.join(', '))
const count = (n, one, many) => `${number(n)} ${n === 1 ? one : many}`

/**
 * @param metrics la medición de hoy (metrics/latest.json)
 * @param before la fila anterior de metrics/history.json, o nada si es la primera
 * @param details los nombres que hay detrás de cada número
 * @returns una lista de { metric, reason, action }; vacía si no hay nada que hacer
 */
export function findActions(metrics, before, { missingInFigma, undocumentedProps, failedCases }) {
  const actions = []
  const add = (metric, reason, action) => actions.push({ metric, reason, action })
  const { coverage, evals, app } = metrics

  if (missingInFigma.length) add('Paridad con Figma', `Están en el código y no en Figma: ${list(missingInFigma)}.`, '/sincronizar-figma')
  if (coverage.figmaSnapshotAgeDays > MAX_SNAPSHOT_DAYS) {
    add('Antigüedad de la foto de Figma', `La foto tiene ${number(coverage.figmaSnapshotAgeDays)} días: la paridad puede no ser cierta.`, '/sincronizar-figma')
  }
  if (undocumentedProps.length) {
    add('Props documentadas', `Sin comentario en el código: ${list(undocumentedProps)}.`, 'Escribe un comentario de una línea encima de cada una')
  }

  const pair = metrics.accessibility.tightestPair
  if (before?.contrastMargin && pair.margin < before.contrastMargin) {
    add(
      'Margen de la pareja más justa',
      `Baja de ${number(before.contrastMargin)} a ${number(pair.margin)}: ${pair.pair}, en el tema ${pair.theme === 'dark' ? 'oscuro' : 'claro'}.`,
      'Revisa el último cambio de color en tokens/ antes de seguir apurando',
    )
  }

  const mcp = evals?.['con-mcp']
  if (!mcp) add('Evals', 'No hay resultados con el MCP.', 'npm run evals')
  else if (mcp.passed < mcp.total) {
    const drop = before?.evalsWithMcp > mcp.rate ? ` Bajan del ${before.evalsWithMcp} % al ${mcp.rate} %.` : ''
    add('Evals con MCP', `Casos con suspensos: ${list(failedCases)}.${drop}`, 'Lee sus respuestas en evals/answers/ y corrige el contrato, la regla o la descripción que las confundió')
  } else if (evals['con-reglas'] && mcp.rate - evals['con-reglas'].rate < MIN_MCP_GAIN) {
    add('Evals con MCP', `Con las reglas solas se aprueba el ${evals['con-reglas'].rate} %, casi lo mismo que con el MCP.`, 'Añade casos con trampa a evals/cases.json')
  }

  if (!app) add('Adopción', 'No se ha medido ninguna app.', 'npm run metrics -- <carpeta del código de la app>')
  else {
    const parts = [
      [app.rawControls, 'control dibujado a mano', 'controles dibujados a mano'],
      [app.classesOutsideSystem, 'clase fuera del sistema', 'clases fuera del sistema'],
      [app.hexColors + app.arbitraryValues, 'valor a mano', 'valores a mano'],
    ].filter(([n]) => n > 0)
    if (parts.length) {
      // El historial guarda los controles y las clases: con eso se sabe si la deuda sube.
      const now = app.rawControls + app.classesOutsideSystem
      const then = before && before.appRawControls !== null ? before.appRawControls + before.appClassesOutsideSystem : now
      const debt = `Quedan fuera del sistema: ${parts.map(([n, one, many]) => count(n, one, many)).join(', ')}.`
      if (now > then) add('Adopción', `La deuda de la app sube de ${number(then)} a ${number(now)}. ${debt}`, 'Comprueba en el repo de la app que el MCP está conectado: claude mcp list')
      else add('Adopción', debt, 'En el repo de la app: «Revisa src/ con validate_code y rehaz con piezas del sistema el fichero con más errores»')
    }
  }
  return actions
}
