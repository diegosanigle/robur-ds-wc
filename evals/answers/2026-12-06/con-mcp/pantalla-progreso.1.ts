import { LitElement, html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import 'robur-ds';

type Range = 'week' | 'month' | 'year';
type Status = 'loading' | 'error' | 'ready';

interface Summary { sessions: number; minutes: number; volumeKg: number }
interface WeekBar { label: string; value: number }
interface HeatWeek { week: number; sessions: number }

@customElement('robur-progress-screen')
export class RoburProgressScreen extends LitElement {
  @property() status: Status = 'loading';
  @property() range: Range = 'week';
  @property({ type: Number }) year = new Date().getFullYear();
  @property({ attribute: false }) summary: Summary = { sessions: 0, minutes: 0, volumeKg: 0 };
  @property({ attribute: false }) weeklySessions: WeekBar[] = [];
  @property({ attribute: false }) heatWeeks: HeatWeek[] = [];

  private readonly tabs = [
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
    { value: 'year', label: 'Año' },
  ];

  static styles = css`
    :host {
      display: block;
      background: var(--background-color-page);
      padding: calc(var(--spacing) * 4);
    }
    .screen {
      display: flex;
      flex-direction: column;
      gap: calc(var(--spacing) * 4);
    }
    h1 {
      margin: 0;
      font-size: var(--text-h2);
      font-weight: 700;
      color: var(--text-color-primary);
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: calc(var(--spacing) * 2);
    }
  `;

  private fmt(n: number) {
    return new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 1 }).format(n);
  }

  private onRange(e: CustomEvent<Range>) {
    this.range = e.detail;
    this.dispatchEvent(new CustomEvent('range-change', { detail: this.range, bubbles: true, composed: true }));
  }

  private retry() {
    this.dispatchEvent(new CustomEvent('retry', { bubbles: true, composed: true }));
  }

  private logSession() {
    this.dispatchEvent(new CustomEvent('log-session', { bubbles: true, composed: true }));
  }

  private content() {
    if (this.status === 'loading') {
      return html`<robur-screen-state state="loading"></robur-screen-state>`;
    }
    if (this.status === 'error') {
      return html`<robur-screen-state
        state="error"
        message="No han llegado tus datos de progreso. Revisa la conexión y vuelve a intentarlo."
        @retry=${this.retry}
      ></robur-screen-state>`;
    }
    return html`
      <div class="stats">
        <robur-stat-card label="Sesiones" value=${this.fmt(this.summary.sessions)}></robur-stat-card>
        <robur-stat-card label="Minutos" value=${this.fmt(this.summary.minutes)}></robur-stat-card>
        <robur-stat-card label="Volumen" value=${this.fmt(this.summary.volumeKg)} unit="kg"></robur-stat-card>
      </div>
      <robur-bar-chart .title=${'Sesiones por semana'} .data=${this.weeklySessions}></robur-bar-chart>
      <robur-card>
        <robur-heatmap-year year=${this.year} .weeks=${this.heatWeeks}></robur-heatmap-year>
      </robur-card>
    `;
  }

  render() {
    return html`
      <div class="screen">
        <h1>Progreso</h1>
        <robur-tabs
          label="Periodo"
          .tabs=${this.tabs}
          value=${this.range}
          @change=${this.onRange}
        ></robur-tabs>
        ${this.content()}
        ${this.status === 'ready'
          ? html`<robur-button full-width @click=${this.logSession}>Registrar sesión</robur-button>`
          : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-progress-screen': RoburProgressScreen;
  }
}
