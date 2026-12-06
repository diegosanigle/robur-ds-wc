import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import 'robur-ds';

@customElement('day-type-picker')
export class DayTypePicker extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .group {
      display: flex;
      flex-wrap: wrap;
      gap: calc(var(--spacing) * 2);
    }
  `;

  @property() value = 'empuje';

  private readonly options = [
    { value: 'empuje', label: 'Empuje' },
    { value: 'tiron', label: 'Tirón' },
    { value: 'pierna', label: 'Pierna' },
  ];

  private choose(value: string) {
    if (value === this.value) return;
    this.value = value;
    this.dispatchEvent(
      new CustomEvent('day-type-change', { detail: value, bubbles: true, composed: true }),
    );
  }

  render() {
    return html`
      <div class="group" role="group" aria-label="Tipo de día">
        ${this.options.map(
          (o) => html`
            <robur-chip
              ?selected=${this.value === o.value}
              @click=${() => this.choose(o.value)}
              >${o.label}</robur-chip
            >
          `,
        )}
      </div>
    `;
  }
}
