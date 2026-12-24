import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, userEvent, waitFor } from 'storybook/test'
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
    const element = canvasElement.querySelector('robur-checkbox')!
    await expect(element.checked).toBe(true)
    // Quien escucha `change` puede devolverla a su estado anterior, como con una casilla nativa.
    element.addEventListener('change', () => (element.checked = true), { once: true })
    await userEvent.click(box.getByText('Flexiones'))
    await waitFor(() => expect(box.getByRole('checkbox', { name: 'Flexiones' })).toBeChecked())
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
