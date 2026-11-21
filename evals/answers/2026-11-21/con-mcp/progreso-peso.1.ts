import { LitElement, html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import 'robur-ds'

type Registro = { label: string; value: number }

@customElement('bench-press-progress')
export class BenchPressProgress extends LitElement {
  @property({ attribute: false }) records: Registro[] = []

  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
    }
  `

  render() {
    const data = this.records.slice(-12)
    return html`
      <robur-line-chart
        .title=${'Press banca, peso máximo (kg)'}
        .data=${data}
      ></robur-line-chart>
    `
  }
}
