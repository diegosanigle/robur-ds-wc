import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../../components/chip';

const DAY_TYPES = [
  { value: 'push', label: 'Empuje' },
  { value: 'pull', label: 'Tirón' },
  { value: 'legs', label: 'Pierna' },
];

/**
 * Selector del tipo de día de la sesión: Empuje, Tirón o Pierna.
 *
 * @fires day-type-change - Cuando la persona elige un tipo de día. `detail` es el valor elegido (`push`, `pull` o `legs`).
 */
@customElement('robur-day-type-picker')
export class RoburDayTypePicker extends LitElement {
  static styles = [
    base,
    css`
      :host {
        display: block;
      }
      .group {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing) * 2);
      }
      .label {
        font-size: var(--text-label);
        line-height: var(--text-label--line-height);
        font-weight: var(--text-label--font-weight);
        letter-spacing: var(--text-label--letter-spacing);
        color: var(--text-color-secondary);
      }
      .options {
        display: flex;
        flex-wrap: wrap;
        gap: calc(var(--spacing) * 2);
      }
    `,
  ];

  /** Tipo de día elegido: `push`, `pull` o `legs`. Vacío si aún no se ha elegido. */
  @property() value?: string;

  private choose(value: string) {
    if (value === this.value) return;
    this.value = value;
    this.dispatchEvent(
      new CustomEvent('day-type-change', {
        detail: value,
        bubbles: true,
        composed: true,
      }),
    );
  }

  render() {
    return html`
      <div class="group" role="group" aria-labelledby="day-type-label">
        <span class="label" id="day-type-label">Tipo de día</span>
        <div class="options">
          ${DAY_TYPES.map(
            (day) => html`
              <robur-chip
                ?selected=${this.value === day.value}
                @click=${() => this.choose(day.value)}
              >
                ${day.label}
              </robur-chip>
            `,
          )}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-day-type-picker': RoburDayTypePicker;
  }
}
