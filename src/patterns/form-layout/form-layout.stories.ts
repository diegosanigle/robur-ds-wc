import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html, type TemplateResult } from 'lit'
import { expect, fn, userEvent } from 'storybook/test'
import { inside, shadowOf } from '../../stories/shadow'
import '../../components/input'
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

/** Cancelar avisa y no envía. */
export const Cancelar: Story = {
  play: async ({ canvasElement, args }) => {
    await expect(inside(canvasElement, 'robur-form-layout').getByRole('heading', { name: 'Nuevo ejercicio' })).toBeVisible()
    const cancel = canvasElement.querySelector('robur-form-layout')!.shadowRoot!.querySelector('robur-button[variant="secondary"]')!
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
