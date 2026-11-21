import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import 'robur-ds';

@customElement('robur-weekly-summary')
export class RoburWeeklySummary extends LitElement {
  @property({ type: Number }) sessions = 0;
  @property({ type: Number }) volume = 0;
  @property({ type: Number, attribute: 'max-weight' }) maxWeight = 0;

  static styles = css`
    :host {
      display: block;
    }
    section {
      display: flex;
      flex-direction: column;
      gap: calc(var(--spacing) * 4);
    }
    h2 {
      margin: 0;
      font-size: var(--text-h3);
      color: var(--text-color-primary);
    }
    .secondary {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: calc(var(--spacing) * 4);
    }
  `;

  private fmt(n: number): string {
    return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(n);
  }

  render() {
    return html`
      <section aria-labelledby="titulo">
        <h2 id="titulo">Resumen de la semana</h2>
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
    'robur-weekly-summary': RoburWeeklySummary;
  }
}
