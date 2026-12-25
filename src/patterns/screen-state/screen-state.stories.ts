import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, fn, userEvent, waitFor } from 'storybook/test'
import { inside, shadowOf } from '../../stories/shadow'
import type { RoburScreenState } from './screen-state'
import './screen-state'

// Las props y el evento `retry`.
type Args = Pick<RoburScreenState, 'state' | 'message'> & { onRetry?: () => void }

const meta: Meta<Args> = {
  title: 'Patrones/ScreenState',
  component: 'robur-screen-state',
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { state: 'loading' },
  decorators: [(story) => html`<div style="width: 24rem">${story()}</div>`],
  // Con onRetry, la plantilla escucha `retry`; sin él, el error no ofrece reintento.
  render: (args) =>
    args.onRetry
      ? html`<robur-screen-state state=${args.state} .message=${args.message} @retry=${args.onRetry}></robur-screen-state>`
      : html`<robur-screen-state state=${args.state} .message=${args.message}></robur-screen-state>`,
}

export default meta
type Story = StoryObj<Args>

export const Loading: Story = {}

export const WithError: Story = { args: { state: 'error', onRetry: fn() } }

/** Comprueba que el error se anuncia y que Reintentar avisa. */
export const Interaccion: Story = {
  args: { state: 'error', message: 'No hay conexión. Vuelve a intentarlo cuando la tengas.', onRetry: fn() },
  play: async ({ canvasElement, args }) => {
    await expect(inside(canvasElement, 'robur-screen-state').getByRole('alert')).toHaveTextContent('No hay conexión')
    await userEvent.click(inside(canvasElement, 'robur-screen-state', 'robur-button').getByRole('button', { name: 'Reintentar' }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** En un móvil estrecho, con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: { state: 'error', message: LONG, onRetry: fn() },
  decorators: [(story) => html`<div data-testid="caja" style="width: 20rem">${story()}</div>`],
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('[data-testid="caja"]')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  },
}

/** Al reintentar, el botón desaparece: el foco sigue en la pantalla mientras carga y cuando llegan los datos. */
export const Reintento: Story = {
  render: () => html`
    <section aria-label="Semana">
      <robur-screen-state
        state="error"
        @retry=${(event: Event) => {
          const screen = event.currentTarget as RoburScreenState
          screen.state = 'loading'
          setTimeout(() => screen.remove(), 300)
        }}
      ></robur-screen-state>
    </section>
  `,
  play: async ({ canvasElement }) => {
    const screen = canvasElement.querySelector('robur-screen-state')!
    const section = canvasElement.querySelector('section')!
    await userEvent.click(inside(canvasElement, 'robur-screen-state', 'robur-button').getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(shadowOf(screen).getByRole('status')).toBeVisible())
    await waitFor(() => expect(screen).toHaveFocus(), { timeout: 200 })
    await waitFor(() => expect(screen.isConnected).toBe(false))
    await waitFor(() => expect(section).toHaveFocus())
  },
}

/** Si vuelve a fallar, el reintento ha terminado: una recarga posterior no mueve el foco de quien ya lo ha soltado. */
export const ReintentoFallido: Story = {
  render: () => html`
    <robur-screen-state
      state="error"
      @retry=${(event: Event) => {
        const screen = event.currentTarget as RoburScreenState
        screen.state = 'loading'
        setTimeout(() => (screen.state = 'error'), 500)
        setTimeout(() => (screen.state = 'loading'), 1000)
      }}
    ></robur-screen-state>
  `,
  play: async ({ canvasElement }) => {
    const inScreen = inside(canvasElement, 'robur-screen-state')
    await userEvent.click(inside(canvasElement, 'robur-screen-state', 'robur-button').getByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(inScreen.getByRole('status')).toBeVisible())
    await waitFor(() => expect(inScreen.getByRole('alert')).toBeVisible())
    await new Promise((done) => setTimeout(done, 100))
    await expect(document.body).not.toHaveFocus()
    // Suelta el foco, y la pantalla vuelve a cargar sola.
    ;(document.activeElement as HTMLElement).blur()
    await waitFor(() => expect(inScreen.getByRole('status')).toBeVisible())
    await new Promise((done) => setTimeout(done, 100))
    await expect(document.body).toHaveFocus()
  },
}

/** Sin nadie que escuche el reintento, el error se explica y no ofrece un botón que no haría nada. */
export const SinReintento: Story = {
  // Sin args: Storybook añade su propio onRetry a los de la story, y aquí no tiene que escuchar nadie.
  render: () => html`<robur-screen-state state="error"></robur-screen-state>`,
  play: async ({ canvasElement }) => {
    await expect(inside(canvasElement, 'robur-screen-state').getByRole('alert')).toHaveTextContent('Comprueba la conexión y vuelve a intentarlo.')
    await expect(canvasElement.querySelector('robur-screen-state')!.shadowRoot!.querySelector('robur-button')).toBeNull()
  },
}

/** Con un mensaje vacío explica el error igual que sin mensaje: no deja un hueco. */
export const MensajeVacio: Story = {
  args: { state: 'error', message: '', onRetry: fn() },
  play: async ({ canvasElement }) => {
    const screen = inside(canvasElement, 'robur-screen-state')
    await expect(screen.getByText('Comprueba la conexión y vuelve a intentarlo.')).toBeVisible()
    // Reintentar es una acción secundaria: no lleva fondo.
    const retry = inside(canvasElement, 'robur-screen-state', 'robur-button').getByRole('button', { name: 'Reintentar' })
    await expect(getComputedStyle(retry).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  },
}
