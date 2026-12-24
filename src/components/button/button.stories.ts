import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, fn, userEvent } from 'storybook/test'
import { inside } from '../../stories/shadow'
import '../icon'
import type { RoburButton } from './button'
import './button'

type Args = Pick<RoburButton, 'variant' | 'fullWidth' | 'loading' | 'type' | 'disabled'> & {
  /** El texto del botón (slot por defecto). */
  children: string
  onClick: (event: Event) => void
}

const meta: Meta<Args> = {
  title: 'Componentes/Button',
  component: 'robur-button',
  // `full-width` es el mismo dato que fullWidth: se deja una sola fila.
  parameters: { layout: 'centered', controls: { exclude: ['full-width'] } },
  tags: ['autodocs'],
  args: { children: 'Guardar sesión', onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'danger', 'text'] },
    type: { control: 'select', options: ['button', 'submit', 'reset'] },
    children: { control: 'text', table: { category: 'slots' } },
  },
  render: (args) => html`
    <robur-button
      variant=${args.variant ?? 'primary'}
      ?full-width=${args.fullWidth}
      ?loading=${args.loading}
      ?disabled=${args.disabled}
      @click=${args.onClick}
      >${args.children}</robur-button
    >
  `,
}

export default meta
type Story = StoryObj<Args>

export const Primary: Story = {}

export const Secondary: Story = { args: { variant: 'secondary', children: 'Cancelar' } }

export const Danger: Story = { args: { variant: 'danger', children: 'Borrar sesión' } }

export const Text: Story = { args: { variant: 'text', children: 'Añadir ejercicio' } }

/** Un botón deshabilitado no lanza su acción. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement, args }) => {
    const button = inside(canvasElement, 'robur-button').getByRole('button')
    await expect(button).toBeDisabled()
    button.click()
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

/** Mientras carga, el botón conserva su texto: sirve igual para guardar que para borrar. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    const button = inside(canvasElement, 'robur-button').getByRole('button')
    // El texto va en el slot: el que ya había puesto quien usa el botón.
    await expect(canvasElement.querySelector('robur-button')!).toHaveTextContent('Guardar sesión')
    await expect(button.textContent).not.toContain('Guardando')
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toHaveAttribute('aria-disabled', 'true')
  },
}

/** Junto a un botón de varias líneas, el corto no se estira en alto ni parte su palabra. */
export const EnFila: Story = {
  render: () => html`
    <div style="display: flex; gap: calc(var(--spacing) * 3); width: 20rem">
      <robur-button variant="danger">Borrar la sesión y todos sus ejercicios</robur-button>
      <robur-button variant="secondary">Cancelar</robur-button>
    </div>
  `,
  play: async ({ canvasElement }) => {
    const [long, short] = [...canvasElement.querySelectorAll<HTMLElement>('robur-button')]
    await expect(short.offsetHeight).toBeLessThan(long.offsetHeight)
  },
}

/** Un icono delante del texto, con su hueco. */
export const ConIcono: Story = {
  render: () => html`<robur-button><robur-icon name="check"></robur-icon>Guardar sesión</robur-button>`,
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector('robur-button')!.shadowRoot!.querySelector('span')!
    await expect(getComputedStyle(label).display).toContain('flex')
    await expect(getComputedStyle(label).columnGap).toBe('8px')
  },
}

export const FullWidth: Story = {
  args: { fullWidth: true },
  parameters: { layout: 'padded' },
}

/** Comprueba que un clic llama a `onClick`. */
export const Interaccion: Story = {
  play: async ({ canvasElement, args }) => {
    // El <button> vive dentro del Shadow DOM de <robur-button>: se busca ahí.
    const button = inside(canvasElement, 'robur-button').getByRole('button', { name: 'Guardar sesión' })
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

/** Sin ratón: llega con Tab y Enter o Espacio lanzan la acción. */
export const Teclado: Story = {
  play: async ({ canvasElement, args }) => {
    const host = canvasElement.querySelector('robur-button')!
    const button = inside(canvasElement, 'robur-button').getByRole('button', { name: 'Guardar sesión' })
    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano y las teclas se prueban igual.
    button.focus()
    await expect(host.shadowRoot!.activeElement).toBe(button)
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
}

const submit = fn()

/** Texto largo, también sin espacios, a 320 px. Al cargar, el formulario se envía una vez y el botón no pierde el foco. */
export const CasosLimite: Story = {
  args: {
    children: 'Guardar la sesión de hoy y copiarla en Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente',
  },
  // El botón pasa a `loading` en el propio clic.
  render: (args) => html`
    <form
      style="width: 20rem"
      @submit=${(event: Event) => {
        event.preventDefault()
        submit()
      }}
    >
      <robur-button
        type="submit"
        @click=${(event: Event) => {
          args.onClick(event)
          ;(event.currentTarget as RoburButton).loading = true
        }}
        >${args.children}</robur-button
      >
    </form>
  `,
  play: async ({ canvasElement, args }) => {
    submit.mockClear()
    const button = inside(canvasElement, 'robur-button').getByRole('button')
    await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth)
    await expect(button.getBoundingClientRect().width).toBeLessThanOrEqual(320)

    button.focus()
    await userEvent.keyboard('{Enter}')
    await expect(submit).toHaveBeenCalledOnce()
    // Si el botón se deshabilita, el navegador le quita el foco al volver a pintar: hay que esperar.
    await new Promise((done) => setTimeout(done, 100))
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(canvasElement.querySelector('robur-button')!.shadowRoot!.activeElement).toBe(button)

    await userEvent.dblClick(button)
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledOnce()
    await expect(submit).toHaveBeenCalledOnce()
  },
}
