import { test } from 'node:test'
import assert from 'node:assert/strict'
import { propProblems } from './contract-props.mjs'

const state = { name: 'state', type: 'enum', values: ['loading', 'error'], required: true }
const loading = { name: 'loading', type: 'boolean', default: false }
const DIFFERENT = /la prop "\w+" no coincide\. Código: .* · Contrato: /

test('si el contrato dice lo mismo que el código no hay problemas, y el ciclo de vida no cuenta', () => {
  assert.deepEqual(propProblems([{ prop: state }, { prop: loading }], [state, { ...loading, since: '1.0.0', deprecated: 'Usa otra.' }]), [])
})

test('otro valor, otro tipo, otra obligatoriedad u otro valor por defecto son un problema', () => {
  for (const [prop, declared] of [
    [state, { ...state, values: ['loading', 'failed'] }],
    [state, { ...state, type: 'string' }],
    [state, { name: 'state', type: 'enum', values: ['loading', 'error'] }],
    [loading, { ...loading, default: true }],
  ]) {
    const [problem, ...rest] = propProblems([{ prop }], [declared])
    assert.match(problem, DIFFERENT)
    assert.equal(rest.length, 0)
  }
})

test('los mismos valores en otro orden valen: TypeScript no siempre lo conserva', () => {
  assert.deepEqual(propProblems([{ prop: state }], [{ ...state, values: ['error', 'loading'] }]), [])
})

test('un evento no puede ser obligatorio en el código: solo cuentan su nombre y su tipo', () => {
  const save = { name: 'onSave', type: 'function' }
  assert.deepEqual(propProblems([{ prop: save, event: 'save' }], [{ ...save, required: true }]), [])
  assert.equal(propProblems([{ prop: save }], [{ ...save, required: true }]).length, 1)
})

test('una prop que falta en un lado es un problema', () => {
  assert.match(propProblems([{ prop: state }], [])[0], /"state" está en el código y no en el contrato/)
  assert.match(propProblems([], [state])[0], /"state" está en el contrato y no en el código/)
})

test('una prop repetida en el contrato es un problema, aunque la primera sea correcta', () => {
  assert.match(propProblems([{ prop: loading }], [loading, { ...loading, default: true }])[0], /"loading" está repetida en el contrato/)
})
