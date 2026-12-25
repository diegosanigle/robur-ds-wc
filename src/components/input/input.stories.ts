import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html, nothing } from 'lit'
import { expect, fireEvent, fn, userEvent, waitFor } from 'storybook/test'
import { inside } from '../../stories/shadow'
import type { RoburInput } from './input'
import './input'

type Args = Pick<RoburInput, 'label' | 'hint' | 'error' | 'numeric' | 'placeholder' | 'disabled'>

const meta: Meta<Args> = {
  title: 'Componentes/Input',
  component: 'robur-input',
  // `readonly` es el mismo dato que readOnly: se deja una sola fila.
  parameters: { layout: 'centered', controls: { exclude: ['readonly'] } },
  tags: ['autodocs'],
  args: { label: 'Nombre del ejercicio', placeholder: 'Press de hombro' },
  decorators: [(story) => html`<div style="width: 20rem">${story()}</div>`],
  render: (args) => html`
    <robur-input
      label=${args.label}
      hint=${args.hint ?? nothing}
      error=${args.error ?? nothing}
      placeholder=${args.placeholder ?? nothing}
      ?numeric=${args.numeric}
      ?disabled=${args.disabled}
    ></robur-input>
  `,
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const ConAyuda: Story = { args: { hint: 'Tal y como aparecerá en tu biblioteca.' } }

export const ConError: Story = { args: { error: 'Escribe un nombre para el ejercicio.' } }

export const Numerico: Story = { args: { label: 'Peso (kg)', numeric: true, placeholder: '0' } }

export const Disabled: Story = { args: { disabled: true } }

/** Comprueba que la etiqueta está asociada al campo y que se puede escribir en él. */
export const Interaccion: Story = {
  play: async ({ canvasElement }) => {
    // La etiqueta y el campo viven dentro del Shadow DOM de <robur-input>: se buscan ahí.
    const host = canvasElement.querySelector('robur-input')!
    const input = inside(canvasElement, 'robur-input').getByLabelText('Nombre del ejercicio')
    await userEvent.type(input, 'Sentadilla')
    await expect(input).toHaveValue('Sentadilla')
    // El valor también llega a la etiqueta, como en un <input> nativo.
    await expect(host.value).toBe('Sentadilla')
  },
}

/** Sin ratón: con el foco en el campo, se escribe con el teclado. */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const input = inside(canvasElement, 'robur-input').getByLabelText('Nombre del ejercicio')
    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano y las teclas se prueban igual.
    input.focus()
    await userEvent.keyboard('Remo')
    await expect(input).toHaveValue('Remo')
  },
}

/** El error que aparece después se anuncia: la zona que avisa ya estaba en la página, vacía. */
export const ErrorDespues: Story = {
  render: (args) => html`
    <robur-input
      label=${args.label}
      @focusout=${(event: Event) => {
        ;(event.currentTarget as RoburInput).error = 'Escribe un nombre para el ejercicio.'
      }}
    ></robur-input>
  `,
  play: async ({ canvasElement }) => {
    const live = canvasElement.querySelector('robur-input')!.shadowRoot!.querySelector<HTMLElement>('[aria-live="polite"]')!
    const field = inside(canvasElement, 'robur-input').getByLabelText('Nombre del ejercicio')
    await expect(live).toBeEmptyDOMElement()
    field.focus()
    field.blur()
    await waitFor(() => expect(live).toHaveTextContent('Escribe un nombre para el ejercicio.'))
    await expect(field).toHaveAccessibleDescription('Escribe un nombre para el ejercicio.')
  },
}

const LARGO =
  'Nombre del ejercicio tal y como quieres verlo en la biblioteca y en el historial: Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Textos largos, también sin espacios, a 320 px, y un error que se vacía al corregirlo. */
export const CasosLimite: Story = {
  args: { label: LARGO, error: LARGO, hint: 'Podrás cambiarlo después.' },
  render: (args) => html`
    <robur-input
      label=${args.label}
      hint=${args.hint ?? nothing}
      error=${args.error ?? nothing}
      @input=${(event: Event) => {
        ;(event.currentTarget as RoburInput).error = ''
      }}
    ></robur-input>
  `,
  play: async ({ canvasElement }) => {
    const canvas = inside(canvasElement, 'robur-input')
    const field = canvas.getByLabelText(LARGO)
    const box = canvasElement.querySelector('robur-input')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)

    await expect(field).toBeInvalid()
    await expect(field).toHaveAccessibleDescription(LARGO)

    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano.
    field.focus()
    await expect(getComputedStyle(field).outlineStyle).toBe('none')

    await userEvent.type(field, 'Remo')
    await expect(field).toBeValid()
    await expect(canvas.getByText('Podrás cambiarlo después.')).toBeVisible()
    await expect(field).toHaveAccessibleDescription('Podrás cambiarlo después.')
  },
}

const onCambio = fn()

/** Un campo que solo acepta cifras: si la app no acepta lo escrito, el campo sigue diciendo lo que dicen los datos. */
export const CambioRechazado: Story = {
  render: (args) => {
    let value = ''
    return html`
      <robur-input
        label=${args.label}
        @input=${(event: Event) => {
          const field = event.currentTarget as RoburInput
          onCambio(field.value)
          if (/^\d*$/.test(field.value)) value = field.value
          else field.value = value
        }}
      ></robur-input>
    `
  },
  play: async ({ canvasElement }) => {
    const input = inside(canvasElement, 'robur-input').getByLabelText('Nombre del ejercicio')
    // userEvent recuerda lo tecleado dentro del Shadow DOM aunque el campo cambie: se lanza el evento a mano.
    const write = (value: string) => fireEvent.input(input, { target: { value } })
    await write('1')
    await waitFor(() => expect(input).toHaveValue('1'))
    // La misma letra dos veces: cada intento se avisa.
    for (const times of [2, 3]) {
      await write('1a')
      await expect(onCambio).toHaveBeenCalledTimes(times)
      await expect(onCambio).toHaveBeenLastCalledWith('1a')
      await waitFor(() => expect(input).toHaveValue('1'))
    }
    await write('12')
    await waitFor(() => expect(input).toHaveValue('12'))
  },
}
