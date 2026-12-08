import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkLifecycle, isNew, lifecycleEntries, lifecycleNote, status } from './lifecycle.mjs'

const piece = (extra = {}, props = [{ name: 'variant', type: 'enum', values: ['primary', 'text'], since: '1.0.0' }]) => ({
  name: 'Button',
  since: '1.0.0',
  props,
  ...extra,
})
const deprecation = (extra = {}) => ({ since: '1.2.0', replacement: 'Chip', removeIn: '2.0.0', reason: 'Se solapa con Chip.', ...extra })

test('una pieza sin since da error', () => {
  const { since, ...rest } = piece()
  assert.deepEqual(checkLifecycle(rest, 'component', '1.3.0'), ['Button: falta since'])
})

test('una prop sin since da un error que la nombra', () => {
  const errors = checkLifecycle(piece({}, [{ name: 'loading', type: 'boolean' }]), 'component', '1.3.0')
  assert.equal(errors.length, 1)
  assert.match(errors[0], /loading/)
})

test('since admite X.Y.Z y next, y rechaza 1.0', () => {
  assert.deepEqual(checkLifecycle(piece({ since: 'next' }), 'component', '1.3.0'), [])
  assert.deepEqual(checkLifecycle(piece({ since: '1.0.0' }), 'component', '1.3.0'), [])
  assert.equal(checkLifecycle(piece({ since: '1.0' }), 'component', '1.3.0').length, 1)
})

test('deprecated necesita removeIn', () => {
  const { removeIn, ...sinRemove } = deprecation()
  assert.equal(checkLifecycle(piece({ deprecated: sinRemove }), 'component', '1.3.0').length, 1)
})

test('removeIn tiene que ser una versión mayor X.0.0', () => {
  assert.equal(checkLifecycle(piece({ deprecated: deprecation({ removeIn: '1.4.0' }) }), 'component', '1.3.0').length, 1)
})

test('removeIn tiene que ser posterior a la versión en que se marcó', () => {
  assert.equal(checkLifecycle(piece({ deprecated: deprecation({ removeIn: '1.0.0', since: '1.2.0' }) }), 'component', '1.3.0').length, 1)
  assert.deepEqual(checkLifecycle(piece({ deprecated: deprecation() }), 'component', '1.3.0'), [])
})

test('deprecatedValues solo admite valores que existen', () => {
  const props = [{ name: 'variant', type: 'enum', values: ['primary', 'text'], since: '1.0.0', deprecatedValues: { ghost: deprecation() } }]
  const errors = checkLifecycle(piece({}, props), 'component', '1.3.0')
  assert.equal(errors.length, 1)
  assert.match(errors[0], /ghost/)
  const ok = [{ name: 'variant', type: 'enum', values: ['primary', 'text'], since: '1.0.0', deprecatedValues: { text: deprecation() } }]
  assert.deepEqual(checkLifecycle(piece({}, ok), 'component', '1.3.0'), [])
})

test('isNew: misma versión menor, next, y nunca lo de la 1.0.0', () => {
  assert.equal(isNew('1.3.0', '1.3.2'), true)
  assert.equal(isNew('1.2.0', '1.3.0'), false)
  assert.equal(isNew('next', '1.3.0'), true)
  assert.equal(isNew('1.0.0', '1.0.4'), false)
})

test('status da deprecated antes que new', () => {
  assert.equal(status(piece({ since: '1.3.0', deprecated: deprecation({ since: '1.3.0' }) }), '1.3.0'), 'deprecated')
  assert.equal(status(piece({ since: '1.3.0' }), '1.3.1'), 'new')
  assert.equal(status(piece(), '1.3.0'), null)
})

const withStories = (extra) => ({ ...piece(extra), stories: [{ id: 'componentes-button--primary' }] })

test('lifecycleEntries marca lo nuevo y lo obsoleto por prefijo de story', () => {
  assert.deepEqual(lifecycleEntries([withStories({ since: 'next' })], '1.3.0'), {
    'componentes-button': { name: 'Button', status: 'new', replacement: null, removeIn: null },
  })
  assert.deepEqual(lifecycleEntries([withStories({ deprecated: deprecation() })], '1.3.0'), {
    'componentes-button': { name: 'Button', status: 'deprecated', replacement: 'Chip', removeIn: '2.0.0' },
  })
  assert.deepEqual(lifecycleEntries([withStories()], '1.3.0'), {})
})

test('lifecycleNote da el aviso de la documentación', () => {
  assert.equal(lifecycleNote(piece(), '1.3.0'), '')
  assert.match(lifecycleNote(piece({ since: '1.3.0' }), '1.3.0'), /Nuevo en la 1\.3\.0/)
  const note = lifecycleNote(piece({ deprecated: deprecation() }), '1.3.0')
  assert.match(note, /Obsoleto/)
  assert.match(note, /Chip/)
  assert.match(note, /2\.0\.0/)
})
