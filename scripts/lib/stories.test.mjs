import { test } from 'node:test'
import assert from 'node:assert/strict'
import { storyNameFromExport, toId } from 'storybook/internal/csf'
import { coverage, missingLimits, storyId, untestedProps } from './stories.mjs'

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

test('un patrón necesita una story que active cada prop de sí o no y compruebe algo', () => {
  const form = { props: [{ name: 'submitting', type: 'boolean', default: false }, { name: 'open', type: 'boolean', required: true }] }
  const shown = file('export const Enviando: Story = { args: { submitting: true } }')
  const tested = file(`export const Enviando: Story = { args: { submitting: true }, play: async () => { await expect(save).toHaveAttribute('aria-busy', 'true') } }`)
  assert.equal(untestedProps(form, shown).length, 1)
  assert.match(untestedProps(form, shown)[0], /submitting/)
  assert.deepEqual(untestedProps(form, tested), [])
})

test('la tecla Intro también es teclado, y escribir con {Enter} la prueba', () => {
  const form = { props: [], accessibility: ['Es un <form>: se envía también con la tecla Intro.'] }
  assert.match(coverage(form, file('export const Default: Story = {}'))[0], /teclado/)
  assert.deepEqual(coverage(form, file(`export const Interaccion: Story = { play: async () => { await userEvent.type(name, 'Sentadilla{Enter}') } }`)), [])
})

test('el id de una story es el mismo que le da Storybook', () => {
  assert.equal(storyId('Componentes/HeatmapYear', 'CincuentaYDosSemanas'), 'componentes-heatmapyear--cincuenta-y-dos-semanas')
  assert.equal(storyId('Patrones/ConfirmSheet', 'ConBoton'), 'patrones-confirmsheet--con-boton')
})

test('nombrar algo en un comentario no es enseñarlo ni comprobarlo', () => {
  const form = { props: [{ name: 'submitting', type: 'boolean', default: false }] }
  const named = file(`// submitting: true
export const Enviando: Story = { play: async () => { /* con submitting: true */ await expect(save).toBeEnabled() } }`)
  assert.equal(untestedProps(form, named).length, 1)
  const gaps = coverage(contract, file(`/** Con variant: 'danger' y loading: true. */
export const Ejemplo: Story = {} // userEvent.tab()
/** states: ['error'] */
export const Otra: Story = { args: { children: 'https://robur.dev' } }`))
  assert.equal(gaps.length, 4)
})

test('una cadena con /* no esconde lo que viene detrás', () => {
  const stories = file(`export const Danger: Story = { args: { accept: 'image/*', variant: 'danger' } }
export const Loading: Story = { args: { loading: true, accept: 'video/*' } } /* fin */
export const ConError: Story = {}
${KEYS}`)
  assert.deepEqual(coverage(contract, stories), [])
})

test('el id coincide con el de Storybook también con números, siglas, guiones y tildes', () => {
  for (const title of ['Componentes/Heatmap', 'Patrones/Sesión 2.0', 'Fundamentos/Color (claro)']) {
    for (const name of ['Semanas52', 'Con3Series', 'A11y', 'ConHTML', 'ConHTMLDentro', 'con_guion', 'X2', 'TresToques', 'IntroEnCadaCampo']) {
      assert.equal(storyId(title, name), toId(title, storyNameFromExport(name)))
    }
  }
})

test('la story CasosLimite tiene que existir y comprobar algo; nombrarla en un comentario no vale', () => {
  assert.match(missingLimits(file(KEYS))[0], /falta la story CasosLimite/)
  assert.match(missingLimits(file(`// export const CasosLimite: Story = { play: async () => { await expect(1).toBe(1) } }\n${KEYS}`))[0], /falta/)
  assert.match(missingLimits(file('export const CasosLimite: Story = {}'))[0], /no comprueba nada/)
  assert.deepEqual(missingLimits(file('export const CasosLimite: Story = { play: async () => { await expect(1).toBe(1) } }')), [])
})
