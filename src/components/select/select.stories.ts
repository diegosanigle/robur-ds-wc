import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html, nothing } from 'lit'
import { expect, fn, userEvent, waitFor } from 'storybook/test'
import { inside } from '../../stories/shadow'
import type { RoburSelect } from './select'
import './select'

type Args = Pick<RoburSelect, 'label' | 'options' | 'placeholder' | 'hint' | 'error' | 'disabled'>

const OPTIONS = [
  { value: 'press', label: 'Press de hombro' },
  { value: 'remo', label: 'Remo con mancuerna' },
  { value: 'sentadilla', label: 'Sentadilla goblet' },
]

const meta: Meta<Args> = {
  title: 'Componentes/Select',
  component: 'robur-select',
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { label: 'Ejercicio', options: OPTIONS, placeholder: 'Elige un ejercicio' },
  decorators: [(story) => html`<div style="width: 20rem">${story()}</div>`],
  render: (args) => html`
    <robur-select
      label=${args.label}
      .options=${args.options}
      .placeholder=${args.placeholder}
      .hint=${args.hint}
      .error=${args.error}
      ?disabled=${args.disabled}
    ></robur-select>
  `,
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const WithHint: Story = { args: { hint: 'Solo aparecen los de la biblioteca.' } }

export const WithError: Story = { args: { error: 'Elige un ejercicio.' } }

export const Disabled: Story = { args: { disabled: true } }

/** Comprueba que el campo se nombra por su etiqueta y que cambia al elegir. */
export const Interaccion: Story = {
  play: async ({ canvasElement }) => {
    const select = inside(canvasElement, 'robur-select').getByRole('combobox', { name: 'Ejercicio' })
    await userEvent.selectOptions(select, 'remo')
    await expect(select).toHaveValue('remo')
    await expect(canvasElement.querySelector('robur-select')!.value).toBe('remo')
  },
}

/** Sin ratón: recibe el foco, y cerrar la lista con Escape no cambia lo elegido. Las opciones las abre la lista del sistema. */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const select = inside(canvasElement, 'robur-select').getByRole('combobox', { name: 'Ejercicio' })
    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano y las teclas se prueban igual.
    select.focus()
    await userEvent.selectOptions(select, 'remo')
    await userEvent.keyboard('{Escape}')
    await expect(select).toHaveValue('remo')
  },
}

/** El error que aparece después se anuncia: la zona que avisa ya estaba en la página, vacía. */
export const ErrorDespues: Story = {
  render: (args) => html`
    <robur-select
      label=${args.label}
      .options=${args.options}
      @focusout=${(event: Event) => {
        ;(event.currentTarget as RoburSelect).error = 'Elige un ejercicio.'
      }}
    ></robur-select>
  `,
  play: async ({ canvasElement }) => {
    const live = canvasElement.querySelector('robur-select')!.shadowRoot!.querySelector<HTMLElement>('[aria-live="polite"]')!
    const field = inside(canvasElement, 'robur-select').getByLabelText('Ejercicio')
    await expect(live).toBeEmptyDOMElement()
    field.focus()
    field.blur()
    await waitFor(() => expect(live).toHaveTextContent('Elige un ejercicio.'))
    await expect(field).toHaveAccessibleDescription('Elige un ejercicio.')
  },
}

const LARGO =
  'Nombre del ejercicio tal y como quieres verlo en la biblioteca y en el historial: Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Textos largos, también sin espacios, a 320 px, y un error que se vacía al corregirlo. */
export const CasosLimite: Story = {
  args: { label: LARGO, error: LARGO, hint: 'Podrás cambiarlo después.' },
  render: (args) => html`
    <robur-select
      label=${args.label}
      .options=${args.options}
      hint=${args.hint ?? nothing}
      error=${args.error ?? nothing}
      @change=${(event: Event) => {
        ;(event.currentTarget as RoburSelect).error = ''
      }}
    ></robur-select>
  `,
  play: async ({ canvasElement }) => {
    const canvas = inside(canvasElement, 'robur-select')
    const field = canvas.getByLabelText(LARGO)
    const box = canvasElement.querySelector('robur-select')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)

    await expect(field).toBeInvalid()
    await expect(field).toHaveAccessibleDescription(LARGO)

    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano.
    field.focus()
    await expect(getComputedStyle(field).outlineStyle).toBe('none')

    await userEvent.selectOptions(field, 'remo')
    await expect(field).toBeValid()
    await expect(canvas.getByText('Podrás cambiarlo después.')).toBeVisible()
    await expect(field).toHaveAccessibleDescription('Podrás cambiarlo después.')
  },
}

const onCambio = fn()

/** Si la app no acepta la opción, el campo sigue diciendo lo que dicen los datos. */
export const CambioRechazado: Story = {
  render: (args) => {
    let value = 'press'
    return html`
      <robur-select
        label=${args.label}
        .options=${args.options}
        value="press"
        @change=${(event: Event) => {
          const field = event.currentTarget as RoburSelect
          onCambio(field.value)
          if (field.value !== 'sentadilla') value = field.value
          else field.value = value
        }}
      ></robur-select>
    `
  },
  play: async ({ canvasElement }) => {
    const select = inside(canvasElement, 'robur-select').getByRole('combobox', { name: 'Ejercicio' })
    // La misma opción dos veces: cada intento se avisa.
    for (const times of [1, 2]) {
      await userEvent.selectOptions(select, 'sentadilla')
      await expect(onCambio).toHaveBeenCalledTimes(times)
      await expect(onCambio).toHaveBeenLastCalledWith('sentadilla')
      await waitFor(() => expect(select).toHaveValue('press'))
    }
    await userEvent.selectOptions(select, 'remo')
    await waitFor(() => expect(select).toHaveValue('remo'))
  },
}
