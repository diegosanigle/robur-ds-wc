import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findActions } from './actions.mjs'

// Un sistema en el que no hay nada que hacer. Cada test estropea una sola cosa.
const healthy = () => ({
  metrics: {
    date: '2026-12-20',
    coverage: { documentedProps: 100, figmaParity: 100, figmaSnapshotAgeDays: 3 },
    accessibility: { tightestPair: { pair: 'bg.action sobre bg.surface', theme: 'dark', margin: 1.03 } },
    evals: { 'con-reglas': { passed: 19, total: 36, rate: 53 }, 'con-mcp': { passed: 36, total: 36, rate: 100 } },
    app: { files: 24, filesUsingSystem: 19, rawControls: 0, hexColors: 0, arbitraryValues: 0, classesOutsideSystem: 0 },
  },
  before: { date: '2026-12-06', evalsWithMcp: 100, contrastMargin: 1.03, appRawControls: 0, appClassesOutsideSystem: 0 },
  details: { missingInFigma: [], undocumentedProps: [], failedCases: [] },
})
const run = (change = () => {}) => {
  const input = healthy()
  change(input)
  return findActions(input.metrics, input.before, input.details)
}
const only = (change) => {
  const actions = run(change)
  assert.equal(actions.length, 1, JSON.stringify(actions))
  for (const key of ['metric', 'reason', 'action']) assert.ok(actions[0][key], `falta ${key}`)
  return actions[0]
}

test('si todo va bien no hay nada que hacer', () => assert.deepEqual(run(), []))

test('la paridad dice qué piezas faltan en Figma y cómo llevarlas', () => {
  const found = only((i) => {
    i.metrics.coverage.figmaParity = 94
    i.details.missingInFigma = ['WeekStrip']
  })
  assert.match(found.reason, /WeekStrip/)
  assert.match(found.action, /\/sincronizar-figma/)
})

test('una foto de Figma de más de 30 días se repite', () => {
  assert.match(only((i) => (i.metrics.coverage.figmaSnapshotAgeDays = 31)).reason, /31 días/)
  assert.deepEqual(run((i) => (i.metrics.coverage.figmaSnapshotAgeDays = 30)), [])
})

test('las props sin documentar se nombran', () => {
  const found = only((i) => {
    i.metrics.coverage.documentedProps = 99
    i.details.undocumentedProps = ['Button.icon']
  })
  assert.match(found.reason, /Button\.icon/)
})

test('un margen de contraste justo no avisa; uno que baja, sí', () => {
  const found = only((i) => (i.before.contrastMargin = 1.1))
  assert.match(found.reason, /1,1 a 1,03/)
  assert.match(found.reason, /bg\.action sobre bg\.surface/)
})

test('sin evals, pide ejecutarlos', () => {
  assert.match(only((i) => (i.metrics.evals = null)).action, /npm run evals/)
})

test('los evals suspendidos se nombran, y se dice si han bajado', () => {
  const found = only((i) => {
    i.metrics.evals['con-mcp'] = { passed: 33, total: 36, rate: 92 }
    i.details.failedCases = ['estado-vacio']
  })
  assert.match(found.reason, /estado-vacio/)
  assert.match(found.reason, /100 % al 92 %/)
})

test('si el MCP apenas mejora a las reglas, pide casos más difíciles', () => {
  const found = only((i) => (i.metrics.evals['con-reglas'] = { passed: 34, total: 36, rate: 94 }))
  assert.match(found.action, /evals\/cases\.json/)
})

test('la deuda de la app pide migrar; si sube, conectar el MCP', () => {
  const debt = (i) => (i.metrics.app.rawControls = 4)
  const same = only((i) => {
    debt(i)
    i.before.appRawControls = 4
  })
  assert.match(same.reason, /4 controles/)
  assert.match(same.action, /validate_code/)
  const up = only(debt)
  assert.match(up.reason, /sube de 0 a 4/)
  assert.match(up.action, /claude mcp list/)
})

test('un solo control se dice en singular', () => {
  assert.match(only((i) => (i.metrics.app.rawControls = 1)).reason, /1 control dibujado/)
})

test('sin app medida, dice cómo medirla', () => {
  assert.match(only((i) => (i.metrics.app = null)).action, /npm run metrics -- /)
})

test('la primera medición no tiene con qué compararse y no falla', () => {
  const input = healthy()
  assert.deepEqual(findActions(input.metrics, undefined, input.details), [])
})
