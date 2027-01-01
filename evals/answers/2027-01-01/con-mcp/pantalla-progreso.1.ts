import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import '@robur-ds/wc';

type Period = 'week' | 'month' | 'year';

interface ProgressData {
  sessions: number;
  minutes: number;
  volume: number;
  sessionsPerWeek: { label: string; value: number }[];
  weeks: { week: number; sessions: number }[];
}

@customElement('robur-progress-screen')
export class RoburProgressScreen extends LitElement {
  @property({ type: String }) state: 'loading' | 'error' | 'ready' = 'loading';
  @property({ type: String }) period: Period = 'week';
  @property({ type: Number }) year = 2027;
  @property({ attribute: false }) data?: ProgressData;

  private tabs = [
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
    { value: 'year', label: 'Año' },
  ];

  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
      background: var(--background-color-page);
      color: var(--text-color-primary);
    }
    .screen {
      display: flex;
      flex-direction: column;
      gap: calc(var(--spacing) * 4);
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: calc(var(--spacing) * 2);
    }
    h2 {
      margin: 0 0 calc(var(--spacing) * 3);
      font-size: var(--text-title);
      font-weight: 600;
    }
  `;

  private nf = new Intl.NumberFormat('es-ES', { useGrouping: 'always' });

  private onPeriod(e: CustomEvent<string>) {
    this.period = e.detail as Period;
    this.dispatchEvent(new CustomEvent('period-change', { detail: this.period }));
  }

  private onRetry() {
    this.dispatchEvent(new CustomEvent('retry'));
  }

  private onRegister() {
    this.dispatchEvent(new CustomEvent('register-session'));
  }

  render() {
    const d = this.data;
    return html`
      <div class="screen">
        <robur-tabs
          label="Periodo"
          .tabs=${this.tabs}
          value=${this.period}
          @change=${this.onPeriod}
        ></robur-tabs>

        ${this.state === 'loading'
          ? html`<robur-screen-state state="loading"></robur-screen-state>`
          : this.state === 'error' || !d
            ? html`<robur-screen-state
                state="error"
                message="No han llegado tus datos de progreso. Comprueba la conexión y vuelve a intentarlo."
                @retry=${this.onRetry}
              ></robur-screen-state>`
            : html`
                <div class="stats">
                  <robur-stat-card label="Sesiones" value=${this.nf.format(d.sessions)}></robur-stat-card>
                  <robur-stat-card label="Minutos" value=${this.nf.format(d.minutes)}></robur-stat-card>
                  <robur-stat-card label="Volumen" value=${this.nf.format(d.volume)} unit="kg"></robur-stat-card>
                </div>
                <robur-bar-chart
                  .title=${'Sesiones por semana, últimas 12 semanas'}
                  .data=${d.sessionsPerWeek}
                ></robur-bar-chart>
                <robur-card>
                  <h2>Año ${this.year}</h2>
                  <robur-heatmap-year year=${this.year} .weeks=${d.weeks}></robur-heatmap-year>
                </robur-card>
              `}

        <robur-button full-width @click=${this.onRegister}>Registrar sesión</robur-button>
      </div>
    `;
  }
}
