import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, waitFor } from 'storybook/test'
import { inside } from '../../stories/shadow'
import type { RoburBarChart } from './bar-chart'
import './bar-chart'

type Args = Pick<RoburBarChart, 'title' | 'data' | 'variant' | 'series'>

const WEEKS = [35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46].map((week, i) => ({
  label: String(week),
  value: [2, 3, 1.5, 0, 2.5, 3, 4, 2, 1, 3.5, 2.75, 1][i],
}))

const meta: Meta<Args> = {
  title: 'Componentes/BarChart',
  component: 'robur-bar-chart',
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: { title: 'Volumen semanal, últimas 12 semanas', data: WEEKS },
  decorators: [(story) => html`<div style="width: 24rem">${story()}</div>`],
  render: (args) => html`<robur-bar-chart .title=${args.title} .data=${args.data} variant=${args.variant ?? 'surface'} series=${args.series ?? 'primary'}></robur-bar-chart>`,
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

export const Inverse: Story = { args: { variant: 'inverse' } }

export const SegundaSerie: Story = { args: { variant: 'inverse', series: 'secondary' } }

/** Comprueba que la gráfica tiene nombre y que los datos se pueden leer sin ver las barras. */
export const Lectura: Story = {
  play: async ({ canvasElement }) => {
    const canvas = inside(canvasElement, 'robur-bar-chart')
    await expect(canvas.getByRole('figure', { name: 'Volumen semanal, últimas 12 semanas' })).toBeVisible()
    await expect(canvas.getByRole('row', { name: '41 4' })).toBeInTheDocument()
    await expect(canvas.getByRole('row', { name: '45 2,8' })).toBeInTheDocument()
  },
}

const LARGO = 'Press de hombro con mancuernas en banco inclinado: electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'

/** Un título largo parte en líneas, dos barras pueden llevar la misma etiqueta y una barra a cero no lleva cifra. */
export const CasosLimite: Story = {
  args: { title: LARGO, data: [{ label: 'L', value: 2 }, { label: 'L', value: 3 }, { label: 'M', value: 0 }] },
  render: (args) => html`
    <div id="caja" style="width: 20rem"><robur-bar-chart .title=${args.title} .data=${args.data}></robur-bar-chart></div>
  `,
  play: async ({ canvasElement }) => {
    const canvas = inside(canvasElement, 'robur-bar-chart')
    const box = canvasElement.querySelector<HTMLElement>('#caja')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    await expect(canvas.getAllByRole('row').map((row) => row.textContent?.replace(/\s+/g, ''))).toEqual(['L2', 'L3', 'M0'])
  },
}

const KILOS = [2480, 3120, 2890, 0, 2750, 3310, 2990, 3050, 1980, 3420, 3210, 12600].map((value, i) => ({ label: String(35 + i), value }))

/** Si las cifras no caben, toda la gráfica pasa a miles y lo dice bajo el título. Con sitio, vuelven completas. */
export const CifrasLargas: Story = {
  args: { title: 'Volumen semanal (kg), últimas 12 semanas', data: KILOS },
  render: (args) => html`
    <div class="caja" style="width: 20rem"><robur-bar-chart .title=${args.title} .data=${args.data}></robur-bar-chart></div>
  `,
  play: async ({ canvasElement }) => {
    const canvas = inside(canvasElement, 'robur-bar-chart')
    const box = canvasElement.querySelector<HTMLElement>('.caja')!
    const figures = () => [...canvasElement.querySelector('robur-bar-chart')!.shadowRoot!.querySelectorAll('.figure')]
    const texts = () => figures().map((figure) => figure.textContent?.trim())
    await waitFor(() => expect(canvas.getByText('En miles')).toBeVisible())
    await expect(texts()).toEqual(['2,5', '3,1', '2,9', '', '2,8', '3,3', '3', '3,1', '2', '3,4', '3,2', '13'])
    const boxes = figures().filter((figure) => figure.textContent?.trim()).map((figure) => figure.getBoundingClientRect())
    for (const [i, rect] of boxes.slice(1).entries()) await expect(boxes[i].right).toBeLessThanOrEqual(rect.left)
    // La tabla oculta conserva la cifra exacta.
    await expect(canvas.getByRole('row', { name: '35 2.480' })).toBeInTheDocument()
    box.style.width = '48rem'
    await waitFor(() => expect(canvas.queryByText('En miles')).toBeNull())
    await expect(texts()[0]).toBe('2.480')
    await expect(texts()[11]).toBe('12.600')
    box.style.width = '20rem'
    await waitFor(() => expect(canvas.getByText('En miles')).toBeVisible())
  },
}
