import { LitElement, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import 'robur-ds'

const nf = new Intl.NumberFormat('es-ES', { useGrouping: 'always' })

@customElement('app-resumen')
export class Resumen extends LitElement {
  @property({ type: Number }) volume = 0
  @property({ type: Number }) max = 0

  render() {
    return html`
      <h2>Temporada 2026</h2>
      <robur-stat-card label="Volumen" value=${nf.format(this.volume)} unit="kg"></robur-stat-card>
      <robur-stat-card label="Peso máximo" value=${this.max.toLocaleString('es-ES', { useGrouping: true })} unit="kg"></robur-stat-card>
      <p>Récord anterior: 2.480 kg</p>
    `
  }
}
