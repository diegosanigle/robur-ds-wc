import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import 'robur-ds';

@customElement('robur-week-summary')
export class RoburWeekSummary extends LitElement {
  @property({ type: Number }) sessions = 0;
  @property({ type: Number }) volume = 0;
  @property({ type: Number, attribute: 'max-weight' }) maxWeight = 0;

  static styles = css`
    :host {
      display: block;
    }
    .summary {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: calc(var(--spacing) * 3);
    }
    .sessions {
      grid-column: 1 / -1;
    }
  `;

  private format(n: number) {
    return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, useGrouping: 'always' }).format(n);
  }

  render() {
    return html`
      <section class="summary" aria-label="Resumen de la semana">
        <robur-stat-card
          class="sessions"
          variant="inverse"
          label="Sesiones"
          value=${this.format(this.sessions)}
        ></robur-stat-card>
        <robur-stat-card
          label="Volumen total"
          value=${this.format(this.volume)}
          unit="kg"
        ></robur-stat-card>
        <robur-stat-card
          label="Peso máximo"
          value=${this.format(this.maxWeight)}
          unit="kg"
        ></robur-stat-card>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-week-summary': RoburWeekSummary;
  }
}
