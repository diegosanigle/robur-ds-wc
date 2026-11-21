import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../chip';

export type DayType = 'empuje' | 'tiron' | 'pierna';

const DAY_TYPES: ReadonlyArray<{ value: DayType; label: string }> = [
  { value: 'empuje', label: 'Empuje' },
  { value: 'tiron', label: 'Tirón' },
  { value: 'pierna', label: 'Pierna' },
];

/**
 * Selector del tipo de día de la sesión: Empuje, Tirón o Pierna.
 *
 * @fires day-type-change - Cuando se elige un tipo de día distinto. `detail` es el valor elegido.
 */
@customElement('robur-day-type-select')
export class RoburDayTypeSelect extends LitElement {
  /** Nombre accesible del grupo y título visible del selector. */
  @property() label = 'Tipo de día';

  /** Tipo de día elegido: `empuje`, `tiron` o `pierna`. Vacío si aún no se ha elegido. */
  @property() value: DayType | '' = '';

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
        margin: 0;
        padding: 0;
        border: 0;
        min-width: 0;
      }

      .label {
        padding: 0;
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

  private choose(value: DayType) {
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
      <fieldset class="group">
        <legend class="label">${this.label}</legend>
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
      </fieldset>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-day-type-select': RoburDayTypeSelect;
  }
}
