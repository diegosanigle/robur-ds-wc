import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, fn, userEvent, waitFor } from 'storybook/test'
import { inside, shadowOf } from '../../stories/shadow'
import '../../components/button'
import type { RoburConfirmSheet } from './confirm-sheet'
import './confirm-sheet'

// Las props y los eventos `confirm` y `cancel`.
type Args = Pick<RoburConfirmSheet, 'open' | 'title' | 'description' | 'confirmLabel' | 'loading'> & { onConfirm: () => void; onCancel: () => void }

const meta: Meta<Args> = {
  title: 'Patrones/ConfirmSheet',
  component: 'robur-confirm-sheet',
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: {
    open: true,
    title: '¿Borrar esta sesión?',
    description: 'Se borran también sus ejercicios y deja de contar en el heatmap.',
    confirmLabel: 'Borrar sesión',
    onConfirm: fn(),
    onCancel: fn(),
  },
  render: (args) => html`
    <robur-confirm-sheet
      ?open=${args.open}
      .title=${args.title}
      description=${args.description}
      confirm-label=${args.confirmLabel}
      ?loading=${args.loading}
      @confirm=${args.onConfirm}
      @cancel=${args.onCancel}
    ></robur-confirm-sheet>
  `,
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

/** Mientras se confirma, la hoja no se cierra: ni con Cancelar, ni con Cerrar, ni con Escape. */
export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement, args }) => {
    const dialog = inside(canvasElement, 'robur-confirm-sheet', 'robur-sheet').getByRole<HTMLDialogElement>('dialog', { name: '¿Borrar esta sesión?' })
    const [save, cancel] = canvasElement.querySelector('robur-confirm-sheet')!.shadowRoot!.querySelectorAll('robur-button')
    const confirm = shadowOf(save).getByRole('button', { name: 'Borrar sesión' })
    await expect(confirm).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(confirm)
    await expect(args.onConfirm).not.toHaveBeenCalled()
    await expect(shadowOf(cancel).getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    await userEvent.click(inside(canvasElement, 'robur-confirm-sheet', 'robur-sheet').getByRole('button', { name: 'Cerrar' }))
    // Lo que lanza el navegador con Escape: primero `cancel` y, si nadie lo impide, `close`.
    await expect(dialog.dispatchEvent(new Event('cancel', { cancelable: true }))).toBe(false)
    dialog.close()
    await new Promise((done) => setTimeout(done, 100))
    await expect(dialog).toBeVisible()
    await expect(args.onCancel).not.toHaveBeenCalled()
  },
}

/** Comprueba que confirmar y cancelar llaman cada uno a lo suyo. */
export const Interaccion: Story = {
  play: async ({ canvasElement, args }) => {
    await expect(inside(canvasElement, 'robur-confirm-sheet', 'robur-sheet').getByRole('dialog', { name: '¿Borrar esta sesión?' })).toBeVisible()
    const [confirm, cancel] = canvasElement.querySelector('robur-confirm-sheet')!.shadowRoot!.querySelectorAll('robur-button')
    // Ninguna de las dos lleva fondo; la de borrar va en el color de peligro. Las dos miden lo mismo.
    const [danger, secondary] = [confirm, cancel].map((button) => shadowOf(button).getByRole('button'))
    for (const button of [danger, secondary]) await expect(getComputedStyle(button).backgroundColor).toBe('rgba(0, 0, 0, 0)')
    await expect(getComputedStyle(danger).color).not.toBe(getComputedStyle(secondary).color)
    await expect(danger.offsetWidth).toBe(secondary.offsetWidth)
    await expect(danger.getBoundingClientRect().top).toBeLessThan(secondary.getBoundingClientRect().top)
    await userEvent.click(danger)
    await expect(args.onConfirm).toHaveBeenCalledOnce()
    await userEvent.click(inside(cancel.shadowRoot!).getByRole('button', { name: 'Cancelar' }))
    await expect(args.onCancel).toHaveBeenCalledOnce()
  },
}

/** Se abre desde un botón y, al cancelar, el foco vuelve a él. Es el ejemplo de la documentación. */
export const ConBoton: Story = {
  tags: ['example'],
  args: { open: false },
  render: (args) => {
    const sheet = (event: Event) => (event.currentTarget as HTMLElement).parentElement!.querySelector('robur-confirm-sheet')!
    const close = (event: Event) => (sheet(event).open = false)
    return html`
      <div style="padding: calc(var(--spacing) * 5)">
        <robur-button variant="danger" @click=${(event: Event) => (sheet(event).open = true)}>Borrar sesión</robur-button>
        <robur-confirm-sheet .title=${args.title} description=${args.description} confirm-label=${args.confirmLabel} @confirm=${close} @cancel=${close}></robur-confirm-sheet>
      </div>
    `
  },
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('robur-button')!
    // Con la tecla Intro, sin ratón.
    shadowOf(trigger).getByRole('button', { name: 'Borrar sesión' }).focus()
    await userEvent.keyboard('{Enter}')
    const dialog = inside(canvasElement, 'robur-confirm-sheet', 'robur-sheet').getByRole('dialog', { name: '¿Borrar esta sesión?' })
    await waitFor(() => expect(dialog).toBeVisible())
    const cancel = canvasElement.querySelector('robur-confirm-sheet')!.shadowRoot!.querySelector('robur-button[variant="secondary"]')!
    await userEvent.click(shadowOf(cancel).getByRole('button', { name: 'Cancelar' }))
    await waitFor(() => expect(dialog).not.toBeVisible())
    await expect(trigger).toHaveFocus()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** Con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: { title: LONG, description: LONG, confirmLabel: LONG },
  play: async ({ canvasElement }) => {
    const dialog = inside(canvasElement, 'robur-confirm-sheet', 'robur-sheet').getByRole('dialog')
    await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth)
    // Una palabra corta no se parte por la mitad: «Cancelar» sigue en una línea.
    const cancel = canvasElement.querySelector('robur-confirm-sheet')!.shadowRoot!.querySelector('robur-button[variant="secondary"]')!
    await expect(cancel.clientHeight).toBeLessThan(60)
  },
}

/** Al borrar una fila, el botón que abrió la hoja desaparece con ella: el foco se queda en la lista. */
export const BorrarFila: Story = {
  args: { open: false },
  render: (args) => {
    let row: Element | null = null
    const sheet = (event: Event) => (event.currentTarget as HTMLElement).closest('section')!.querySelector('robur-confirm-sheet')!
    const ask = (event: Event) => {
      row = (event.currentTarget as HTMLElement).closest('li')
      sheet(event).open = true
    }
    const close = (event: Event) => (sheet(event).open = false)
    const remove = (event: Event) => {
      row?.remove()
      close(event)
    }
    return html`
      <section>
        <ul>
          <li><robur-button variant="text" @click=${ask}>Quitar Empuje</robur-button></li>
          <li><robur-button variant="text" @click=${ask}>Quitar Tirón</robur-button></li>
        </ul>
        <robur-confirm-sheet .title=${args.title} description=${args.description} confirm-label=${args.confirmLabel} @confirm=${remove} @cancel=${close}></robur-confirm-sheet>
      </section>
    `
  },
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelectorAll('robur-button')[1]
    await userEvent.click(shadowOf(trigger).getByRole('button', { name: 'Quitar Tirón' }))
    await waitFor(() => expect(inside(canvasElement, 'robur-confirm-sheet', 'robur-sheet').getByRole('dialog')).toBeVisible())
    const confirm = canvasElement.querySelector('robur-confirm-sheet')!.shadowRoot!.querySelector('robur-button[variant="danger"]')!
    await userEvent.click(shadowOf(confirm).getByRole('button', { name: 'Borrar sesión' }))
    await expect(trigger.isConnected).toBe(false)
    const list = canvasElement.querySelector('ul')!
    await waitFor(() => expect(list).toHaveFocus())
    // Al cambiar de ventana el navegador también lanza blur: el foco sigue siendo suyo.
    list.dispatchEvent(new FocusEvent('blur'))
    await expect(list).toHaveFocus()
  },
}

/** Cerrar la hoja de cualquier forma equivale a cancelar: con el botón Cerrar y con Escape. */
export const CerrarCancela: Story = {
  play: async ({ canvasElement, args }) => {
    const leaked = fn()
    canvasElement.addEventListener('close', leaked)
    const sheet = inside(canvasElement, 'robur-confirm-sheet', 'robur-sheet')
    await expect(inside(canvasElement, 'robur-confirm-sheet').getByText('Se borran también sus ejercicios y deja de contar en el heatmap.')).toBeVisible()
    await userEvent.click(sheet.getByRole('button', { name: 'Cerrar' }))
    await expect(args.onCancel).toHaveBeenCalledTimes(1)
    // Lo que lanza el navegador con Escape.
    sheet.getByRole('dialog').dispatchEvent(new Event('cancel', { cancelable: true }))
    await expect(args.onCancel).toHaveBeenCalledTimes(2)
    // Y tocando fuera: el toque le llega al propio <dialog>.
    await userEvent.click(sheet.getByRole('dialog'))
    await expect(args.onCancel).toHaveBeenCalledTimes(3)
    // El `close` de la hoja de dentro no sale: fuera solo se oye `cancel`.
    await expect(leaked).not.toHaveBeenCalled()
  },
}
