import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html, type TemplateResult } from 'lit'
import { expect, fn, userEvent } from 'storybook/test'
import { inside, shadowOf } from '../../stories/shadow'
import '../../components/checkbox'
import '../../components/input'
import '../../components/select'
import type { RoburFormLayout } from './form-layout'
import './form-layout'

// Las props y los eventos `submit` y `cancel`.
type Args = Pick<RoburFormLayout, 'title' | 'submitLabel' | 'cancelLabel' | 'submitting'> & {
  onSubmit: () => void
  onCancel: () => void
}

const form = (fields: TemplateResult) => (args: Args) => html`
  <robur-form-layout
    .title=${args.title}
    submit-label=${args.submitLabel}
    .cancelLabel=${args.cancelLabel}
    ?submitting=${args.submitting}
    @submit=${args.onSubmit}
    @cancel=${args.onCancel}
    >${fields}</robur-form-layout
  >
`

const meta: Meta<Args> = {
  title: 'Patrones/FormLayout',
  component: 'robur-form-layout',
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: {
    title: 'Nuevo ejercicio',
    submitLabel: 'Guardar ejercicio',
    cancelLabel: 'Cancelar',
    onSubmit: fn(),
    onCancel: fn(),
  },
  render: form(html`
    <robur-input label="Nombre" placeholder="Press de hombro"></robur-input>
    <robur-input label="Series" numeric placeholder="0"></robur-input>
    <robur-input label="Repeticiones" numeric placeholder="0"></robur-input>
  `),
  decorators: [(story) => html`<div style="width: 24rem">${story()}</div>`],
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const ConError: Story = {
  render: form(html`
    <robur-input label="Nombre" error="Escribe un nombre para el ejercicio."></robur-input>
    <robur-input label="Series" numeric value="3"></robur-input>
  `),
}

/** Mientras se envía, ni el botón ni la tecla Intro envían otra vez, y los campos siguen disponibles. */
export const Enviando: Story = {
  args: { submitting: true },
  play: async ({ canvasElement, args }) => {
    const save = inside(canvasElement, 'robur-form-layout', 'robur-button').getByRole('button', { name: 'Guardar ejercicio' })
    const name = inside(canvasElement, 'robur-input').getByLabelText('Nombre')
    await expect(save).toHaveAttribute('aria-busy', 'true')
    await expect(name).toBeEnabled()
    await userEvent.type(name, 'Sentadilla{Enter}')
    await userEvent.click(save)
    await expect(args.onSubmit).not.toHaveBeenCalled()
    // Salir no detendría el envío: Cancelar espera.
    const cancel = canvasElement.querySelector('robur-form-layout')!.shadowRoot!.querySelector('robur-button[variant="secondary"]')!
    await expect(shadowOf(cancel).getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    await userEvent.click(shadowOf(cancel).getByRole('button', { name: 'Cancelar' }))
    await expect(args.onCancel).not.toHaveBeenCalled()
  },
}

/** Comprueba que el formulario se envía con la tecla Intro desde un campo. */
export const Interaccion: Story = {
  play: async ({ canvasElement, args }) => {
    // El campo está dentro de <robur-input>, que llega al formulario por el slot.
    await userEvent.type(inside(canvasElement, 'robur-input').getByLabelText('Nombre'), 'Sentadilla{Enter}')
    await expect(args.onSubmit).toHaveBeenCalledOnce()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** En un móvil estrecho, con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: { title: LONG, submitLabel: LONG },
  decorators: [(story) => html`<div data-testid="caja" style="width: 20rem">${story()}</div>`],
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('[data-testid="caja"]')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    // Una palabra corta no se parte por la mitad: «Cancelar» sigue en una línea.
    await expect(canvasElement.querySelector('robur-form-layout')!.shadowRoot!.querySelector('robur-button[variant="secondary"]')!.clientHeight).toBeLessThan(60)
  },
}

/** Una acción principal lleva fondo; una secundaria, solo borde. */
const filled = (element: Element) => getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)'
const width = (element: Element) => Math.round(element.getBoundingClientRect().width)

/** Cancelar avisa y no envía. */
export const Cancelar: Story = {
  play: async ({ canvasElement, args }) => {
    await expect(inside(canvasElement, 'robur-form-layout').getByRole('heading', { name: 'Nuevo ejercicio' })).toBeVisible()
    const cancel = canvasElement.querySelector('robur-form-layout')!.shadowRoot!.querySelector('robur-button[variant="secondary"]')!
    // Una sola acción principal, con fondo; las dos ocupan todo el ancho.
    const save = inside(canvasElement, 'robur-form-layout', 'robur-button').getByRole('button', { name: 'Guardar ejercicio' })
    await expect(filled(save)).toBe(true)
    await expect(filled(shadowOf(cancel).getByRole('button'))).toBe(false)
    const form = canvasElement.querySelector('robur-form-layout')!
    for (const button of [save, shadowOf(cancel).getByRole('button')]) await expect(width(button)).toBe(width(form))
    await userEvent.click(shadowOf(cancel).getByRole('button', { name: 'Cancelar' }))
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await expect(args.onSubmit).not.toHaveBeenCalled()
  },
}

/** El foco sigue el orden en que se ve: los campos, la acción principal y cancelar. */
export const Teclado: Story = {
  play: async ({ canvasElement, args }) => {
    // userEvent.tab() no entra en el Shadow DOM: se comprueba el orden del documento, que es el del foco.
    const [fields, save, cancel, ...rest] = canvasElement.querySelector('robur-form-layout')!.shadowRoot!.querySelectorAll('slot, robur-button')
    await expect(fields.tagName).toBe('SLOT')
    await expect(save).toHaveTextContent('Guardar ejercicio')
    await expect(rest).toHaveLength(0)
    shadowOf(cancel).getByRole('button', { name: 'Cancelar' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onCancel).toHaveBeenCalledOnce()
  },
}

/** Intro envía desde cualquier campo: también desde una lista y desde una casilla. */
export const IntroEnCadaCampo: Story = {
  render: form(html`
    <robur-input label="Nombre"></robur-input>
    <robur-select label="Tipo de día" .options=${[{ value: 'empuje', label: 'Empuje' }, { value: 'tiron', label: 'Tirón' }]}></robur-select>
    <robur-checkbox label="Favorito"></robur-checkbox>
  `),
  play: async ({ canvasElement, args }) => {
    const field = [
      inside(canvasElement, 'robur-input').getByLabelText('Nombre'),
      inside(canvasElement, 'robur-select').getByLabelText('Tipo de día'),
      inside(canvasElement, 'robur-checkbox').getByRole('checkbox', { name: 'Favorito' }),
    ]
    for (const [index, element] of field.entries()) {
      element.focus()
      await userEvent.keyboard('{Enter}')
      await expect(args.onSubmit).toHaveBeenCalledTimes(index + 1)
    }
    // Con un envío en curso, desde ninguno.
    canvasElement.querySelector('robur-form-layout')!.submitting = true
    for (const element of field) {
      element.focus()
      await userEvent.keyboard('{Enter}')
    }
    await expect(args.onSubmit).toHaveBeenCalledTimes(3)
  },
}

/** Sin texto para cancelar no hay botón, ni siquiera vacío. */
export const SinCancelar: Story = {
  args: { cancelLabel: undefined },
  play: async ({ canvasElement }) => {
    const buttons = canvasElement.querySelector('robur-form-layout')!.shadowRoot!.querySelectorAll('robur-button')
    await expect(buttons).toHaveLength(1)
    await expect(buttons[0]).toHaveTextContent('Guardar ejercicio')
  },
}
