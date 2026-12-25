import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, fn, userEvent, waitFor } from 'storybook/test'
import { inside, shadowOf } from '../../stories/shadow'
import '../button'
import type { RoburSheet } from './sheet'
import './sheet'

const content = html`<p style="margin: 0; font-size: var(--text-body)">Tres sesiones: empuje, tirón y pierna.</p>`

// Las props y el evento `close`.
type Args = Pick<RoburSheet, 'open' | 'title'> & { onClose: () => void }

const meta: Meta<Args> = {
  title: 'Componentes/Sheet',
  component: 'robur-sheet',
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
  args: { open: true, onClose: fn(), title: 'Semana 14' },
  decorators: [(story) => html`<div style="min-height: 20rem; padding: calc(var(--spacing) * 5)">${story()}</div>`],
  // `.title` como propiedad: el atributo `title` es también el del HTML y pintaría un aviso al pasar el ratón.
  render: (args) => html`<robur-sheet .title=${args.title} ?open=${args.open} @close=${args.onClose}>${content}</robur-sheet>`,
}

export default meta
type Story = StoryObj<Args>

export const Open: Story = {}

/** Comprueba el ciclo completo: se abre desde un botón, se cierra y el foco vuelve al botón que la abrió. */
export const Interaccion: Story = {
  parameters: { states: ['closed', 'open'] },
  args: { open: false },
  render: (args) => html`
    <robur-button @click=${(event: Event) => ((event.currentTarget as HTMLElement).nextElementSibling as RoburSheet).open = true}>Ver semana</robur-button>
    <robur-sheet .title=${args.title} @close=${(event: Event) => ((event.currentTarget as RoburSheet).open = false)}>${content}</robur-sheet>
  `,
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('robur-button')!
    await userEvent.click(inside(canvasElement, 'robur-button').getByRole('button', { name: 'Ver semana' }))
    const sheet = inside(canvasElement, 'robur-sheet')
    const dialog = sheet.getByRole('dialog', { name: 'Semana 14' })
    await waitFor(() => expect(dialog).toBeVisible())
    await userEvent.click(sheet.getByRole('button', { name: 'Cerrar' }))
    await waitFor(() => expect(dialog).not.toBeVisible())
    // El foco vuelve a <robur-button>: desde fuera del Shadow DOM, el foco está en la etiqueta.
    await expect(trigger).toHaveFocus()
  },
}

const closed = fn()

/** Con Escape avisa una sola vez, y se cierra porque la pantalla cambia `open`. */
export const Escape: Story = {
  render: (args) => html`
    <robur-sheet
      .title=${args.title}
      ?open=${true}
      @close=${(event: Event) => {
        closed()
        ;(event.currentTarget as RoburSheet).open = false
      }}
      >${content}</robur-sheet
    >
  `,
  play: async ({ canvasElement }) => {
    closed.mockClear()
    const sheet = inside(canvasElement, 'robur-sheet').getByRole<HTMLDialogElement>('dialog', { name: 'Semana 14' })
    // Lo que lanza el navegador con Escape: primero `cancel` y, si nadie lo impide, `close`.
    if (sheet.dispatchEvent(new Event('cancel', { cancelable: true }))) sheet.close()
    await waitFor(() => expect(sheet).not.toBeVisible())
    await new Promise((done) => setTimeout(done, 100))
    await expect(closed).toHaveBeenCalledOnce()
  },
}

/** Sin ratón: Enter la abre, el foco va a Cerrar, Enter la cierra y el foco vuelve al botón. */
export const Teclado: Story = {
  tags: ['example'],
  args: Interaccion.args,
  render: Interaccion.render,
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector('robur-button')!
    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano y las teclas se prueban igual.
    inside(canvasElement, 'robur-button').getByRole('button', { name: 'Ver semana' }).focus()
    await userEvent.keyboard('{Enter}')
    const host = canvasElement.querySelector('robur-sheet')!
    const sheet = inside(canvasElement, 'robur-sheet')
    const dialog = sheet.getByRole('dialog', { name: 'Semana 14' })
    await waitFor(() => expect(dialog).toBeVisible())
    await waitFor(() => expect(host.shadowRoot!.activeElement).toBe(sheet.getByRole('button', { name: 'Cerrar' })))
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(dialog).not.toBeVisible())
    await expect(trigger).toHaveFocus()
  },
}

/** La hoja vive dentro de la fila que se quita: desaparece abierta, y el foco se queda en la lista. */
export const QuitarAbierta: Story = {
  args: { open: false },
  render: (args) => {
    const sheet = (event: Event) => (event.currentTarget as HTMLElement).closest('li')!.querySelector('robur-sheet')!
    return html`
      <ul>
        <li>
          <robur-button @click=${(event: Event) => (sheet(event).open = true)}>Ver semana</robur-button>
          <robur-sheet .title=${args.title} @close=${(event: Event) => (sheet(event).open = false)}>
            <robur-button @click=${(event: Event) => (event.currentTarget as HTMLElement).closest('li')!.remove()}>Quitar semana</robur-button>
          </robur-sheet>
        </li>
      </ul>
    `
  },
  play: async ({ canvasElement }) => {
    const [trigger, remove] = canvasElement.querySelectorAll('robur-button')
    await userEvent.click(shadowOf(trigger).getByRole('button', { name: 'Ver semana' }))
    await waitFor(() => expect(inside(canvasElement, 'robur-sheet').getByRole('dialog')).toBeVisible())
    await userEvent.click(shadowOf(remove).getByRole('button', { name: 'Quitar semana' }))
    await waitFor(() => expect(canvasElement.querySelector('ul')).toHaveFocus())
  },
}

/** Es modal, y tocar fuera avisa; tocar dentro, no. */
export const TocarFuera: Story = {
  play: async ({ canvasElement, args }) => {
    const sheet = inside(canvasElement, 'robur-sheet').getByRole<HTMLDialogElement>('dialog', { name: 'Semana 14' })
    await expect(sheet.matches(':modal')).toBe(true)
    await userEvent.click(canvasElement.querySelector('robur-sheet p')!)
    await expect(args.onClose).not.toHaveBeenCalled()
    // Un toque en el velo le llega al propio <dialog>.
    await userEvent.click(sheet)
    await expect(args.onClose).toHaveBeenCalledOnce()
  },
}

/** Si la pantalla deja la hoja abierta, cada Escape avisa una sola vez. */
export const EscapeRepetida: Story = {
  play: async ({ canvasElement, args }) => {
    const sheet = inside(canvasElement, 'robur-sheet').getByRole<HTMLDialogElement>('dialog', { name: 'Semana 14' })
    // Lo que lanza Chrome: la primera Escape se puede impedir; la segunda no, y llegan `cancel` y `close`.
    for (const times of [1, 3]) {
      await expect(sheet.dispatchEvent(new Event('cancel', { cancelable: true }))).toBe(false)
      await expect(args.onClose).toHaveBeenCalledTimes(times)
      sheet.dispatchEvent(new Event('cancel'))
      sheet.close()
      await waitFor(() => expect(args.onClose).toHaveBeenCalledTimes(times + 1))
      await new Promise((done) => setTimeout(done, 50))
      await expect(args.onClose).toHaveBeenCalledTimes(times + 1)
      await expect(sheet).toBeVisible()
    }
  },
}

const LARGO = 'Press de hombro con mancuernas en banco inclinado: electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Un título largo, más contenido del que cabe y un arrastre que empieza dentro y acaba fuera, como al seleccionar texto. */
export const CasosLimite: Story = {
  args: { title: LARGO },
  render: (args) => html`
    <robur-sheet .title=${args.title} ?open=${args.open} @close=${args.onClose}>${Array.from({ length: 60 }, () => html`<p>Serie</p>`)}</robur-sheet>
  `,
  play: async ({ canvasElement, args }) => {
    const sheet = await inside(canvasElement, 'robur-sheet').findByRole<HTMLDialogElement>('dialog', { name: LARGO })
    await expect(sheet.scrollWidth).toBeLessThanOrEqual(sheet.clientWidth)
    await expect(sheet.offsetHeight).toBeLessThanOrEqual(window.innerHeight)
    await expect(sheet.scrollHeight).toBeGreaterThan(sheet.clientHeight)

    // Lo que lanza el navegador: se pulsa en el texto, se suelta en el velo y el clic le llega al <dialog>.
    canvasElement.querySelector('p')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }))
    sheet.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }))
    await expect(args.onClose).not.toHaveBeenCalled()
    // Un toque que empieza en el velo sí avisa.
    await userEvent.click(sheet)
    await expect(args.onClose).toHaveBeenCalledOnce()
  },
}
