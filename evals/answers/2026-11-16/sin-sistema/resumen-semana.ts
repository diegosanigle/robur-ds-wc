import { LitElement, html, css } from 'lit';

/**
 * <robur-weekly-summary>
 * Resumen semanal: sesiones (dato principal), volumen total y peso máximo.
 *
 * Uso:
 *   <robur-weekly-summary
 *     .sessions=${4}
 *     .totalVolumeKg=${12850}
 *     .maxWeightKg=${80}
 *   ></robur-weekly-summary>
 */
export class RoburWeeklySummary extends LitElement {
  static properties = {
    sessions: { type: Number },
    totalVolumeKg: { type: Number, attribute: 'total-volume-kg' },
    maxWeightKg: { type: Number, attribute: 'max-weight-kg' },
    heading: { type: String },
  };

  declare sessions: number;
  declare totalVolumeKg: number;
  declare maxWeightKg: number;
  declare heading: string;

  constructor() {
    super();
    this.sessions = 0;
    this.totalVolumeKg = 0;
    this.maxWeightKg = 0;
    this.heading = 'Resumen de la semana';
  }

  static styles = css`
    :host {
      display: block;
      font-family: var(--robur-font-family, system-ui, -apple-system, sans-serif);
      color: var(--robur-color-text, #1b1b1f);
    }

    .card {
      box-sizing: border-box;
      padding: var(--robur-space-4, 16px);
      background: var(--robur-color-surface, #ffffff);
      border: 1px solid var(--robur-color-border, #e3e3e8);
      border-radius: var(--robur-radius-lg, 16px);
    }

    h2 {
      margin: 0 0 var(--robur-space-3, 12px);
      font-size: var(--robur-font-size-sm, 0.875rem);
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--robur-color-text-muted, #5f6068);
    }

    dl {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--robur-space-3, 12px);
      margin: 0;
    }

    .stat {
      display: flex;
      flex-direction: column-reverse; /* etiqueta (dt) arriba, valor (dd) abajo visualmente, valor primero en DOM */
      justify-content: flex-end;
      gap: var(--robur-space-1, 4px);
      margin: 0;
    }

    dt {
      font-size: var(--robur-font-size-sm, 0.875rem);
      color: var(--robur-color-text-muted, #5f6068);
    }

    dd {
      margin: 0;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      line-height: 1.1;
      font-size: var(--robur-font-size-xl, 1.5rem);
    }

    .unit {
      margin-left: 0.2em;
      font-size: 0.55em;
      font-weight: 500;
      color: var(--robur-color-text-muted, #5f6068);
    }

    /* Dato principal: sesiones */
    .stat--primary {
      grid-column: 1 / -1;
      padding: var(--robur-space-4, 16px);
      background: var(--robur-color-primary-subtle, #e8f0ff);
      border-radius: var(--robur-radius-md, 12px);
    }

    .stat--primary dt {
      font-size: var(--robur-font-size-md, 1rem);
      font-weight: 600;
      color: var(--robur-color-primary, #1f4fd8);
    }

    .stat--primary dd {
      font-size: var(--robur-font-size-display, 3.5rem);
      color: var(--robur-color-primary, #1f4fd8);
    }

    .stat--secondary {
      padding: var(--robur-space-3, 12px);
      border: 1px solid var(--robur-color-border, #e3e3e8);
      border-radius: var(--robur-radius-md, 12px);
    }

    @media (max-width: 320px) {
      dl {
        grid-template-columns: 1fr;
      }
    }
  `;

  private fmt(value: number): string {
    return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(value);
  }

  render() {
    const sessionsLabel = this.sessions === 1 ? 'Sesión' : 'Sesiones';

    return html`
      <section class="card" aria-label=${this.heading}>
        <h2>${this.heading}</h2>
        <dl>
          <div class="stat stat--primary">
            <dd>${this.fmt(this.sessions)}</dd>
            <dt>${sessionsLabel}</dt>
          </div>

          <div class="stat stat--secondary">
            <dd>${this.fmt(this.totalVolumeKg)}<span class="unit">kg</span></dd>
            <dt>Volumen total</dt>
          </div>

          <div class="stat stat--secondary">
            <dd>${this.fmt(this.maxWeightKg)}<span class="unit">kg</span></dd>
            <dt>Peso máximo</dt>
          </div>
        </dl>
      </section>
    `;
  }
}

customElements.define('robur-weekly-summary', RoburWeeklySummary);

declare global {
  interface HTMLElementTagNameMap {
    'robur-weekly-summary': RoburWeeklySummary;
  }
}
