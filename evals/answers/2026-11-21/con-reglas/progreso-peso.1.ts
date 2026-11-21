import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../line-chart';

/**
 * Evolución del peso máximo en press banca a lo largo de los últimos 12 registros.
 */
@customElement('robur-press-banca-progreso')
export class RoburPressBancaProgreso extends LitElement {
  static styles = [
    base,
    css`
      :host {
        display: block;
      }
    `,
  ];

  /** Registros de press banca, del más antiguo al más reciente. Solo se muestran los 12 últimos. */
  @property({ attribute: false }) registros: { label: string; value: number }[] = [];

  render() {
    const data = this.registros.slice(-12);
    return html`
      <robur-line-chart
        title="Peso máximo en press banca (kg)"
        series="primary"
        .data=${data}
      ></robur-line-chart>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-press-banca-progreso': RoburPressBancaProgreso;
  }
}
