import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import 'robur-ds';

type DayType = 'push' | 'pull' | 'legs';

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

  @property({ type: String, attribute: 'day-type' }) dayType: DayType = 'push';

  private readonly options: { value: DayType; label: string }[] = [
    { value: 'push', label: 'Empuje' },
    { value: 'pull', label: 'Tirón' },
    { value: 'legs', label: 'Pierna' },
  ];

  private select(value: DayType) {
    if (value === this.dayType) return;
    this.dayType = value;
    this.dispatchEvent(
      new CustomEvent('day-type-change', { detail: value, bubbles: true, composed: true })
    );
  }

  render() {
    return html`
      <div class="group" role="group" aria-label="Tipo de día">
        ${this.options.map(
          (o) => html`
            <robur-chip
              ?selected=${this.dayType === o.value}
              @click=${() => this.select(o.value)}
              >${o.label}</robur-chip
            >
          `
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
