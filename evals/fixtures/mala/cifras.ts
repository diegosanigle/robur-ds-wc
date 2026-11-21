import { LitElement, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import 'robur-ds'

const nf = new Intl.NumberFormat('es-ES')
const decimal = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 })

@customElement('app-resumen')
export class Resumen extends LitElement {
  @property({ type: Number }) volume = 0
  @property({ type: Number }) max = 0
  @property({ type: Number }) sessions = 0

  render() {
    return html`
      <robur-stat-card label="Volumen" value=${nf.format(this.volume)} unit="kg"></robur-stat-card>
      <robur-stat-card label="Peso máximo" value=${(62.5).toFixed(1)} unit="kg"></robur-stat-card>
      <robur-stat-card label="Sesiones" value=${this.sessions.toLocaleString()}></robur-stat-card>
      <robur-stat-card label="Media" value=${decimal.format(this.max)} unit="kg"></robur-stat-card>
      <p>Récord anterior: 2480 kg</p>
    `
  }
}
