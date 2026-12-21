import { test } from 'node:test'
import assert from 'node:assert/strict'
import { coverage } from './stories.mjs'

const contract = {
  props: [{ name: 'variant', type: 'enum', values: ['primary', 'danger'], default: 'primary' }, { name: 'loading', type: 'boolean' }],
  states: ['default', 'pressed', 'focus', 'loading', 'error'],
  accessibility: [],
}
const file = (stories) => `const meta = { args: { children: 'Guardar' } }\nexport default meta\n${stories}`
const KEYS = `export const Teclado: Story = { play: async () => { await userEvent.tab(); await userEvent.keyboard('{Enter}') } }`

test('con una story por variante, por estado y de teclado no hay huecos', () => {
  const stories = file(`export const Danger: Story = { args: { variant: 'danger' } }
export const Loading: Story = { args: { loading: true } }
export const ConError: Story = {}
${KEYS}`)
  assert.deepEqual(coverage(contract, stories), [])
})

test('falta una variante, un estado y el teclado', () => {
  const gaps = coverage(contract, file(`export const Interaccion: Story = { play: async () => { await userEvent.click(button) } }`))
  assert.equal(gaps.length, 4)
  assert.match(gaps[0], /variant="danger"/)
  assert.match(gaps[1], /"loading"/)
  assert.match(gaps[2], /"error"/)
  assert.match(gaps[3], /teclado/)
})

test('una story puede declarar el estado que enseña y una prop de la que pinta todos los valores', () => {
  const stories = file(`export const Juego: Story = { parameters: { allValues: ['variant'] } }
export const Lista: Story = { parameters: { states: ['loading', 'error'] } }
${KEYS}`)
  assert.deepEqual(coverage(contract, stories), [])
})

test('un componente sin foco que se cierra con Escape también necesita la story de teclado', () => {
  const sheet = { props: [], states: ['open'], accessibility: ['Se cierra con Escape.'] }
  assert.match(coverage(sheet, file('export const Open: Story = {}'))[0], /teclado/)
})
