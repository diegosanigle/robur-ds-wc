import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import 'robur-ds';

interface DayType {
  value: string;
  label: string;
}

@customElement('robur-day-type-picker')
export class RoburDayTypePicker extends LitElement {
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

  @property({ type: String }) value = 'push';

  private readonly dayTypes: DayType[] = [
    { value: 'push', label: 'Empuje' },
    { value: 'pull', label: 'Tirón' },
    { value: 'legs', label: 'Pierna' },
  ];

  private select(value: string) {
    if (value === this.value) return;
    this.value = value;
    this.dispatchEvent(
      new CustomEvent('day-type-change', { detail: value, bubbles: true, composed: true }),
    );
  }

  render() {
    return html`
      <div class="group" role="group" aria-label="Tipo de día">
        ${this.dayTypes.map(
          (d) => html`
            <robur-chip
              ?selected=${d.value === this.value}
              @click=${() => this.select(d.value)}
              >${d.label}</robur-chip
            >
          `,
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-day-type-picker': RoburDayTypePicker;
  }
}
