import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../stat-card';

const formatter = new Intl.NumberFormat('es-ES', {
  useGrouping: 'always',
  maximumFractionDigits: 1,
});

/**
 * Resumen de la semana en curso: sesiones, volumen total y peso máximo.
 * Las sesiones son la cifra principal y ocupan todo el ancho.
 */
@customElement('robur-week-summary')
export class RoburWeekSummary extends LitElement {
  /** Número de sesiones registradas esta semana. */
  @property({ type: Number }) sessions!: number;

  /** Volumen total de la semana, en kg. */
  @property({ type: Number }) volume!: number;

  /** Peso máximo levantado en la semana, en kg. */
  @property({ type: Number, attribute: 'max-weight' }) maxWeight!: number;

  static styles = [
    base,
    css`
      :host {
        display: block;
      }

      .summary {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: calc(var(--spacing) * 3);
      }

      .primary {
        grid-column: 1 / -1;
      }
    `,
  ];

  render() {
    return html`
      <div class="summary" role="group" aria-label="Resumen de la semana">
        <robur-stat-card
          class="primary"
          variant="inverse"
          label="Sesiones"
          value=${formatter.format(this.sessions)}
        ></robur-stat-card>
        <robur-stat-card
          label="Volumen total"
          value=${formatter.format(this.volume)}
          unit="kg"
        ></robur-stat-card>
        <robur-stat-card
          label="Peso máximo"
          value=${formatter.format(this.maxWeight)}
          unit="kg"
        ></robur-stat-card>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-week-summary': RoburWeekSummary;
  }
}
