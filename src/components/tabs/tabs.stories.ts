import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, fn, userEvent } from 'storybook/test'
import { inside, shadowOf } from '../../stories/shadow'
import type { RoburTabs, Tab } from './tabs'
import './tabs'

const TABS: Tab[] = [
  { value: 'semana', label: 'Semana' },
  { value: 'mes', label: 'Mes' },
  { value: 'ano', label: 'Año' },
]

// Las props y el evento `change`.
type Args = Pick<RoburTabs, 'label' | 'tabs' | 'value'> & { onChange: (value: string) => void }

const text = 'margin: 0; font-size: var(--text-body)'

const meta: Meta<Args> = {
  title: 'Componentes/Tabs',
  component: 'robur-tabs',
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { label: 'Periodo', tabs: TABS, value: 'semana', onChange: fn() },
  decorators: [(story) => html`<div style="width: 20rem">${story()}</div>`],
  render: (args) => html`
    <robur-tabs label=${args.label} .tabs=${args.tabs} value=${args.value} @change=${(event: CustomEvent<string>) => args.onChange(event.detail)}></robur-tabs>
  `,
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const DosPestanas: Story = { args: { tabs: TABS.slice(0, 2) } }

export const ConContenido: Story = {
  render: (args) => html`
    <robur-tabs label=${args.label} .tabs=${args.tabs} value=${args.value}><p style=${text}>Tres sesiones esta semana.</p></robur-tabs>
  `,
}

/** Comprueba el uso con teclado: la flecha derecha pasa a la pestaña siguiente y le da el foco. */
export const Interaccion: Story = {
  parameters: { states: ['selected'] },
  render: (args) => html`
    <robur-tabs
      label=${args.label}
      .tabs=${args.tabs}
      value="semana"
      @change=${(event: CustomEvent<string>) => {
        const tabs = event.currentTarget as RoburTabs
        tabs.value = event.detail
        tabs.querySelector('p')!.textContent = `Periodo: ${event.detail}`
      }}
      ><p style=${text}>Periodo: semana</p></robur-tabs
    >
  `,
  play: async ({ canvasElement }) => {
    const tabs = inside(canvasElement, 'robur-tabs')
    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano.
    tabs.getByRole('tab', { name: 'Semana' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    const mes = tabs.getByRole('tab', { name: 'Mes' })
    await expect(mes).toHaveAttribute('aria-selected', 'true')
    // Desde fuera, el foco está en <robur-tabs>; dentro de su Shadow DOM, en la pestaña.
    await expect(canvasElement.querySelector('robur-tabs')!.shadowRoot!.activeElement).toBe(mes)
    // El panel muestra el contenido que hay entre las etiquetas: se lee ahí.
    await expect(tabs.getByRole('tabpanel')).toBeVisible()
    await expect(canvasElement.querySelector('robur-tabs p')).toHaveTextContent('Periodo: mes')
  },
}

/** Una etiqueta larga a 320 px, un valor con espacios, un valor que no existe y una flecha con Alt, que es del navegador. */
export const CasosLimite: Story = {
  args: {
    tabs: [
      { value: 'a', label: 'Mes' },
      { value: 'b b', label: 'Entrenamientos completados' },
      { value: 'c', label: 'Año' },
    ],
    value: 'b b',
    onChange: fn(),
  },
  render: (args) => html`
    <robur-tabs label=${args.label} .tabs=${args.tabs} value=${args.value} @change=${(event: CustomEvent<string>) => args.onChange(event.detail)}><p>Contenido</p></robur-tabs>
    <robur-tabs label="Sin activa" .tabs=${args.tabs} value="otra"></robur-tabs>
  `,
  play: async ({ canvasElement, args }) => {
    const [first, second] = [...canvasElement.querySelectorAll('robur-tabs')].map((tabs) => shadowOf(tabs).getAllByRole('tab'))
    const box = canvasElement.querySelector('div')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    const widths = first.map((tab) => Math.round(tab.getBoundingClientRect().width))
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1)
    await expect(shadowOf(canvasElement.querySelector('robur-tabs')!).getByRole('tabpanel')).toHaveAccessibleName('Entrenamientos completados')

    // Sin ninguna activa, se llega a la primera con Tab.
    await expect(second[0]).toHaveAttribute('tabindex', '0')

    first[1].focus()
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}')
    await expect(args.onChange).not.toHaveBeenCalled()
    await userEvent.keyboard('{ArrowLeft}')
    await expect(args.onChange).toHaveBeenLastCalledWith('a')
  },
}
