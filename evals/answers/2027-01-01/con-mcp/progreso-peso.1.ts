import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@robur-ds/wc';

@customElement('bench-press-progress')
export class BenchPressProgress extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
    }
  `;

  private readonly data = [
    { label: '12 oct', value: 60 },
    { label: '16 oct', value: 60 },
    { label: '21 oct', value: 62.5 },
    { label: '26 oct', value: 62.5 },
    { label: '30 oct', value: 65 },
    { label: '4 nov', value: 65 },
    { label: '9 nov', value: 67.5 },
    { label: '14 nov', value: 67.5 },
    { label: '19 nov', value: 70 },
    { label: '24 nov', value: 70 },
    { label: '29 nov', value: 72.5 },
    { label: '4 dic', value: 72.5 },
  ];

  render() {
    return html`
      <robur-line-chart
        variant="inverse"
        .title=${'Press banca, peso máximo (kg)'}
        .data=${this.data}
      ></robur-line-chart>
    `;
  }
}
