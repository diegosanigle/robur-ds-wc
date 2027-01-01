import { LitElement, html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../../components/tabs';
import '../../components/stat-card';
import '../../components/bar-chart';
import '../../components/heatmap-year';
import '../../components/button';
import '../../patterns/screen-state';

export interface ProgressSummary {
  sessions: number;
  minutes: number;
  volumeKg: number;
}

export interface WeeklySessions {
  label: string;
  value: number;
}

export interface HeatmapWeek {
  week: number;
  sessions: number;
  level: 0 | 1 | 2 | 3 | 4;
  rest?: boolean;
  current?: boolean;
}

const number = new Intl.NumberFormat('es-ES', {
  useGrouping: 'always',
  maximumFractionDigits: 1,
});

/**
 * Pantalla de progreso: periodo, cifras de resumen, sesiones por semana, heatmap del año y acceso a registrar una sesión.
 *
 * @fires range-change - Cuando la persona elige ver la semana, el mes o el año. `detail` es `week`, `month` o `year`.
 * @fires log-session - Cuando la persona pulsa para registrar una sesión.
 * @fires retry - Cuando la persona pide volver a cargar los datos tras un error.
 */
@customElement('robur-progress-screen')
export class RoburProgressScreen extends LitElement {
  static styles = [
    base,
    css`
      :host {
        display: block;
      }

      .screen {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing) * 6);
        padding: calc(var(--spacing) * 4);
      }

      h1 {
        margin: 0;
        font-size: var(--text-h1);
        line-height: var(--text-h1--line-height);
        font-weight: var(--text-h1--font-weight);
        letter-spacing: var(--text-h1--letter-spacing);
        color: var(--text-color-primary);
      }

      h2 {
        margin: 0;
        font-size: var(--text-h3);
        line-height: var(--text-h3--line-height);
        font-weight: var(--text-h3--font-weight);
        letter-spacing: var(--text-h3--letter-spacing);
        color: var(--text-color-primary);
      }

      .content {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing) * 6);
        padding-top: calc(var(--spacing) * 4);
      }

      .stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: calc(var(--spacing) * 3);
      }

      .stats > * {
        min-width: 0;
      }

      section {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing) * 3);
      }
    `,
  ];

  /** Estado de la carga: `loading` mientras llegan los datos, `error` si no han llegado, `ready` cuando están. */
  @property() status: 'loading' | 'ready' | 'error' = 'loading';

  /** Periodo que se está viendo: `week`, `month` o `year`. */
  @property() range: 'week' | 'month' | 'year' = 'week';

  /** Año del heatmap. */
  @property({ type: Number }) year: number = new Date().getFullYear();

  /** Cifras de resumen del periodo. */
  @property({ attribute: false }) summary?: ProgressSummary;

  /** Sesiones de cada semana, para la gráfica. */
  @property({ attribute: false }) weeklySessions: WeeklySessions[] = [];

  /** Una entrada por semana ISO del año, para el heatmap. */
  @property({ attribute: false }) heatmapWeeks: HeatmapWeek[] = [];

  private readonly ranges = [
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
    { value: 'year', label: 'Año' },
  ];

  private onRangeChange(e: CustomEvent<string>) {
    e.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('range-change', {
        detail: e.detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onLogSession() {
    this.dispatchEvent(
      new CustomEvent('log-session', { bubbles: true, composed: true }),
    );
  }

  private onRetry(e: Event) {
    e.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('retry', { bubbles: true, composed: true }),
    );
  }

  private renderContent() {
    const s = this.summary;
    return html`
      <div class="content">
        <div class="stats">
          <robur-stat-card
            label="Sesiones"
            value=${s ? number.format(s.sessions) : '0'}
          ></robur-stat-card>
          <robur-stat-card
            label="Minutos"
            value=${s ? number.format(s.minutes) : '0'}
            unit="min"
          ></robur-stat-card>
          <robur-stat-card
            label="Volumen total"
            value=${s ? number.format(s.volumeKg) : '0'}
            unit="kg"
          ></robur-stat-card>
        </div>

        <section>
          <robur-bar-chart
            title="Sesiones por semana"
            .data=${this.weeklySessions}
          ></robur-bar-chart>
        </section>

        <section>
          <h2>Tu año</h2>
          <robur-heatmap-year
            year=${this.year}
            .weeks=${this.heatmapWeeks}
          ></robur-heatmap-year>
        </section>
      </div>
    `;
  }

  render() {
    if (this.status !== 'ready') {
      return html`
        <div class="screen">
          <h1>Progreso</h1>
          <robur-screen-state
            state=${this.status}
            @retry=${this.onRetry}
          ></robur-screen-state>
        </div>
      `;
    }

    return html`
      <div class="screen">
        <h1>Progreso</h1>
        <robur-tabs
          label="Periodo"
          .tabs=${this.ranges}
          value=${this.range}
          @value-change=${this.onRangeChange}
        >
          ${this.renderContent()}
        </robur-tabs>
        <robur-button variant="primary" full-width @click=${this.onLogSession}>
          Registrar sesión
        </robur-button>
        ${nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-progress-screen': RoburProgressScreen;
  }
}
