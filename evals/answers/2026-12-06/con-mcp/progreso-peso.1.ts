import { LitElement, html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import 'robur-ds'

interface Registro {
  label: string
  value: number
}

@customElement('robur-bench-progress')
export class RoburBenchProgress extends LitElement {
  @property({ type: Array }) records: Registro[] = []
  @property({ type: String }) status: 'loading' | 'error' | 'ready' = 'ready'

  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
    }
  `

  private get last12(): Registro[] {
    return this.records.slice(-12)
  }

  private retry() {
    this.dispatchEvent(new CustomEvent('retry', { bubbles: true, composed: true }))
  }

  render() {
    if (this.status === 'loading') {
      return html`<robur-screen-state state="loading"></robur-screen-state>`
    }
    if (this.status === 'error') {
      return html`<robur-screen-state
        state="error"
        message="No han llegado tus registros. Comprueba la conexión y reintenta."
        @retry=${this.retry}
      ></robur-screen-state>`
    }
    if (this.records.length === 0) {
      return html`<robur-empty-state
        title="Aquí verás la evolución de tu press banca"
        description="Registra una sesión con press banca y aparecerá tu primer punto."
      ></robur-empty-state>`
    }
    return html`<robur-line-chart
      title="Press banca, peso máximo (kg)"
      .data=${this.last12}
    ></robur-line-chart>`
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-bench-progress': RoburBenchProgress
  }
}
