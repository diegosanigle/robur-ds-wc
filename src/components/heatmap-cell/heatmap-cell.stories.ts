import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, fn, userEvent } from 'storybook/test'
import { inside, shadowOf } from '../../stories/shadow'
import type { RoburHeatmapCell } from './heatmap-cell'
import './heatmap-cell'

type Args = Pick<RoburHeatmapCell, 'week' | 'sessions' | 'level' | 'rest' | 'current' | 'disabled'>

const meta: Meta<Args> = {
  title: 'Componentes/HeatmapCell',
  component: 'robur-heatmap-cell',
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { week: 14, sessions: 3 },
  decorators: [
    (story) => html`<div style="display: grid; width: 16rem; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: calc(var(--spacing) * 1)">${story()}</div>`,
  ],
  render: (args) => html`
    <robur-heatmap-cell week=${args.week} sessions=${args.sessions} .level=${args.level} ?rest=${args.rest} ?current=${args.current} ?disabled=${args.disabled}></robur-heatmap-cell>
  `,
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const SinSesiones: Story = { args: { sessions: 0 } }

export const Rest: Story = { args: { rest: true, sessions: 0 } }

export const Current: Story = { args: { current: true } }

/** La app pondera las sesiones: dos sesiones largas pintan el nivel 4. */
export const ConNivel: Story = { args: { sessions: 2, level: 4 } }

/** Los cinco niveles, el descanso y la semana en curso. Comprueba que cada celda dice su dato en texto. */
export const Niveles: Story = {
  render: () => html`
    ${[0, 1, 2, 3, 4].map((sessions) => html`<robur-heatmap-cell week=${10 + sessions} sessions=${sessions}></robur-heatmap-cell>`)}
    <robur-heatmap-cell week="15" sessions="0" rest></robur-heatmap-cell>
    <robur-heatmap-cell week="16" sessions="2" current></robur-heatmap-cell>
  `,
  play: async ({ canvasElement }) => {
    const cell = (week: number) => shadowOf(canvasElement.querySelector(`robur-heatmap-cell[week="${week}"]`)!)
    await expect(cell(11).getByRole('button', { name: 'Semana 11, 1 sesión' })).toBeVisible()
    await expect(cell(15).getByRole('button', { name: 'Semana 15, descanso' })).toBeVisible()
    await expect(cell(16).getByRole('button', { name: 'Semana 16, 2 sesiones, semana actual' })).toBeVisible()
  },
}

/** Sin ratón: con el foco en la celda, Enter la pulsa. */
export const Teclado: Story = {
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('robur-heatmap-cell')!
    const cell = shadowOf(host).getByRole('button', { name: 'Semana 14, 3 sesiones' })
    const onClick = fn()
    host.addEventListener('click', onClick)
    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano y las teclas se prueban igual.
    cell.focus()
    await userEvent.keyboard('{Enter}')
    await expect(onClick).toHaveBeenCalledOnce()
  },
}

/** Más sesiones que niveles hay, y la semana en curso con el foco: el contorno cambia al del foco. */
export const CasosLimite: Story = {
  args: { sessions: 12, current: true },
  play: async ({ canvasElement }) => {
    const cell = inside(canvasElement, 'robur-heatmap-cell').getByRole('button', { name: 'Semana 14, 12 sesiones, semana actual' })
    await expect(getComputedStyle(cell).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    const before = getComputedStyle(cell).outlineColor
    cell.focus()
    await expect(getComputedStyle(cell).outlineStyle).toBe('solid')
    await expect(getComputedStyle(cell).outlineColor).not.toBe(before)
  },
}
