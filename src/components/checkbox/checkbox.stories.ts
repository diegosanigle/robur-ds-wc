import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, fn, userEvent, waitFor } from 'storybook/test'
import { inside } from '../../stories/shadow'
import type { RoburCheckbox } from './checkbox'
import './checkbox'

type Args = Pick<RoburCheckbox, 'label' | 'hint' | 'checked' | 'disabled'>

const meta: Meta<Args> = {
  title: 'Componentes/Checkbox',
  component: 'robur-checkbox',
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { label: 'Flexiones' },
  render: (args) => html`
    <robur-checkbox label=${args.label} hint=${args.hint ?? ''} ?checked=${args.checked} ?disabled=${args.disabled}></robur-checkbox>
  `,
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const Checked: Story = { args: { checked: true } }

export const ConDetalle: Story = { args: { hint: '3 series × 12 reps' } }

export const Disabled: Story = { args: { disabled: true } }

/** Comprueba que se puede marcar pulsando la etiqueta, no solo la casilla. */
export const Interaccion: Story = {
  play: async ({ canvasElement }) => {
    const box = inside(canvasElement, 'robur-checkbox')
    await userEvent.click(box.getByText('Flexiones'))
    await expect(box.getByRole('checkbox', { name: 'Flexiones' })).toBeChecked()
    await expect(canvasElement.querySelector('robur-checkbox')!.checked).toBe(true)
  },
}

/** Sin ratón: con el foco en la casilla, Espacio la marca y la desmarca. */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const checkbox = inside(canvasElement, 'robur-checkbox').getByRole('checkbox', { name: 'Flexiones' })
    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano y las teclas se prueban igual.
    checkbox.focus()
    await userEvent.keyboard(' ')
    await expect(checkbox).toBeChecked()
    await userEvent.keyboard(' ')
    await expect(checkbox).not.toBeChecked()
  },
}

const onCambio = fn()

/** Si la app no acepta el cambio, la casilla sigue diciendo lo que dicen los datos. */
export const CambioRechazado: Story = {
  render: (args) => html`
    <robur-checkbox
      label=${args.label}
      @change=${(event: Event) => {
        const field = event.currentTarget as RoburCheckbox
        onCambio(field.checked)
        field.checked = false
      }}
    ></robur-checkbox>
  `,
  play: async ({ canvasElement }) => {
    const checkbox = inside(canvasElement, 'robur-checkbox').getByRole('checkbox', { name: 'Flexiones' })
    // Dos veces: cada intento se avisa.
    for (const times of [1, 2]) {
      await userEvent.click(checkbox)
      await expect(onCambio).toHaveBeenCalledTimes(times)
      await expect(onCambio).toHaveBeenLastCalledWith(true)
      await waitFor(() => expect(checkbox).not.toBeChecked())
    }
  },
}

const LARGO = 'Press de hombro con mancuernas en banco inclinado: electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Una etiqueta y una ayuda largas a 320 px, también sin espacios. */
export const CasosLimite: Story = {
  args: { label: LARGO, hint: LARGO },
  render: (args) => html`
    <div id="caja" style="width: 20rem"><robur-checkbox label=${args.label} hint=${args.hint ?? ''}></robur-checkbox></div>
  `,
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>('#caja')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    const checkbox = inside(canvasElement, 'robur-checkbox').getByRole('checkbox', { name: LARGO })
    await expect(checkbox).toHaveAccessibleDescription(LARGO)
  },
}
