import { LitElement, html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import 'robur-ds';

type Range = 'week' | 'month' | 'year';
type Status = 'loading' | 'error' | 'ready';

interface ProgressData {
  sessions: number;
  minutes: number;
  volume: number;
  sessionsPerWeek: { label: string; value: number }[];
  year: number;
  weeks: { week: number; sessions: number; rest?: boolean; current?: boolean }[];
}

@customElement('robur-progress-screen')
export class RoburProgressScreen extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
      color: var(--text-color-primary);
    }
    .screen {
      display: flex;
      flex-direction: column;
      gap: calc(var(--spacing) * 4);
    }
    h1 {
      margin: 0;
      font-size: var(--text-h2);
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: calc(var(--spacing) * 2);
    }
    h2 {
      margin: 0 0 calc(var(--spacing) * 3);
      font-size: var(--text-title);
    }
  `;

  @state() private range: Range = 'week';
  @state() private status: Status = 'loading';
  @state() private data?: ProgressData;

  private nf = new Intl.NumberFormat('es-ES');

  connectedCallback() {
    super.connectedCallback();
    this.load();
  }

  private async load() {
    this.status = 'loading';
    try {
      const res = await fetch(`/api/progress?range=${this.range}`);
      if (!res.ok) throw new Error(String(res.status));
      this.data = (await res.json()) as ProgressData;
      this.status = 'ready';
    } catch {
      this.status = 'error';
    }
  }

  private onRange(e: CustomEvent<Range>) {
    this.range = e.detail;
    this.load();
  }

  private onLog() {
    this.dispatchEvent(new CustomEvent('log-session', { bubbles: true, composed: true }));
  }

  private onWeekSelect(e: CustomEvent<number>) {
    this.dispatchEvent(
      new CustomEvent('week-select', { detail: e.detail, bubbles: true, composed: true }),
    );
  }

  private get chartTitle() {
    const periods: Record<Range, string> = {
      week: 'esta semana',
      month: 'este mes',
      year: 'este año',
    };
    return `Sesiones por semana, ${periods[this.range]}`;
  }

  private renderContent() {
    if (this.status === 'loading') {
      return html`<robur-screen-state state="loading"></robur-screen-state>`;
    }
    if (this.status === 'error' || !this.data) {
      return html`<robur-screen-state
        state="error"
        message="No han llegado tus datos de progreso. Revisa la conexión y vuelve a intentarlo."
        @retry=${this.load}
      ></robur-screen-state>`;
    }
    const d = this.data;
    return html`
      <div class="stats">
        <robur-stat-card label="Sesiones" value=${this.nf.format(d.sessions)}></robur-stat-card>
        <robur-stat-card
          label="Minutos"
          value=${this.nf.format(d.minutes)}
          unit="min"
        ></robur-stat-card>
        <robur-stat-card
          label="Volumen"
          value=${this.nf.format(d.volume)}
          unit="kg"
        ></robur-stat-card>
      </div>
      <robur-bar-chart .title=${this.chartTitle} .data=${d.sessionsPerWeek}></robur-bar-chart>
      <robur-card>
        <h2>Año ${d.year}</h2>
        <robur-heatmap-year
          year=${d.year}
          .weeks=${d.weeks}
          @week-select=${this.onWeekSelect}
        ></robur-heatmap-year>
      </robur-card>
    `;
  }

  render() {
    return html`
      <div class="screen">
        <h1>Progreso</h1>
        <robur-tabs
          label="Periodo"
          .tabs=${[
            { value: 'week', label: 'Semana' },
            { value: 'month', label: 'Mes' },
            { value: 'year', label: 'Año' },
          ]}
          value=${this.range}
          @change=${this.onRange}
        ></robur-tabs>
        ${this.renderContent()}
        ${this.status === 'loading'
          ? nothing
          : html`<robur-button full-width @click=${this.onLog}>Registrar sesión</robur-button>`}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-progress-screen': RoburProgressScreen;
  }
}
