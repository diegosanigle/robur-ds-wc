import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import 'robur-ds';

@customElement('robur-week-summary')
export class RoburWeekSummary extends LitElement {
  @property({ type: Number }) sessions = 4;
  @property({ type: Number }) volume = 2480;
  @property({ type: Number, attribute: 'max-weight' }) maxWeight = 62.5;

  static styles = css`
    :host {
      display: block;
    }
    section {
      display: flex;
      flex-direction: column;
      gap: calc(var(--spacing) * 3);
    }
    .secondary {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: calc(var(--spacing) * 3);
    }
  `;

  private fmt(n: number) {
    return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(n);
  }

  render() {
    return html`
      <section aria-label="Resumen de la semana">
        <robur-stat-card
          variant="inverse"
          label="Sesiones"
          value=${this.fmt(this.sessions)}
        ></robur-stat-card>
        <div class="secondary">
          <robur-stat-card
            label="Volumen total"
            value=${this.fmt(this.volume)}
            unit="kg"
          ></robur-stat-card>
          <robur-stat-card
            label="Peso máximo"
            value=${this.fmt(this.maxWeight)}
            unit="kg"
          ></robur-stat-card>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-week-summary': RoburWeekSummary;
  }
}
