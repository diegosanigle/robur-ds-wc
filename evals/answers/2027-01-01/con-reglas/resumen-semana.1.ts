import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../stat-card';

const numero = new Intl.NumberFormat('es-ES', {
  useGrouping: 'always',
  maximumFractionDigits: 1,
});

/**
 * Resumen de la semana: sesiones, volumen total y peso máximo.
 * Las sesiones son la cifra principal y van destacadas.
 */
@customElement('robur-weekly-summary')
export class RoburWeeklySummary extends LitElement {
  /** Sesiones registradas en la semana. */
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

      .grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: calc(var(--spacing) * 3);
      }

      .principal {
        grid-column: 1 / -1;
      }
    `,
  ];

  render() {
    return html`
      <div class="grid" role="group" aria-label="Resumen de la semana">
        <robur-stat-card
          class="principal"
          variant="inverse"
          label="Sesiones"
          value=${numero.format(this.sessions)}
        ></robur-stat-card>
        <robur-stat-card
          label="Volumen total"
          value=${numero.format(this.volume)}
          unit="kg"
        ></robur-stat-card>
        <robur-stat-card
          label="Peso máximo"
          value=${numero.format(this.maxWeight)}
          unit="kg"
        ></robur-stat-card>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-weekly-summary': RoburWeeklySummary;
  }
}
