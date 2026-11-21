import { LitElement, html, css, nothing } from 'lit';

export type DayType = 'empuje' | 'tiron' | 'pierna';

interface DayOption {
  value: DayType;
  label: string;
  hint: string;
}

const OPTIONS: readonly DayOption[] = [
  { value: 'empuje', label: 'Empuje', hint: 'Pecho, hombro y tríceps' },
  { value: 'tiron', label: 'Tirón', hint: 'Espalda y bíceps' },
  { value: 'pierna', label: 'Pierna', hint: 'Cuádriceps, femoral y glúteo' },
];

/**
 * Selector del tipo de día de la sesión (Empuje, Tirón, Pierna).
 *
 * @element robur-day-type-selector
 * @fires day-type-change - detail: { value: DayType }
 *
 * Tokens opcionales (robur-ds) vía CSS custom properties:
 * --robur-color-surface, --robur-color-border, --robur-color-text,
 * --robur-color-text-muted, --robur-color-primary, --robur-color-on-primary,
 * --robur-radius-md, --robur-space-2, --robur-space-3, --robur-font-family
 */
export class RoburDayTypeSelector extends LitElement {
  static properties = {
    value: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    label: { type: String },
  };

  declare value: DayType | '';
  declare disabled: boolean;
  declare label: string;

  constructor() {
    super();
    this.value = '';
    this.disabled = false;
    this.label = 'Tipo de día';
  }

  static styles = css`
    :host {
      display: block;
      font-family: var(--robur-font-family, system-ui, sans-serif);
      color: var(--robur-color-text, #1b1b1f);
    }

    :host([hidden]) {
      display: none;
    }

    .legend {
      font-size: 0.875rem;
      font-weight: 600;
      margin-block-end: var(--robur-space-2, 8px);
    }

    .group {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--robur-space-2, 8px);
    }

    @media (max-width: 380px) {
      .group {
        grid-template-columns: 1fr;
      }
    }

    .option {
      appearance: none;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
      min-height: 56px;
      padding: var(--robur-space-3, 12px);
      text-align: start;
      font: inherit;
      color: inherit;
      background: var(--robur-color-surface, #ffffff);
      border: 2px solid var(--robur-color-border, #d4d4dc);
      border-radius: var(--robur-radius-md, 12px);
      cursor: pointer;
      transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        color 0.15s ease;
    }

    .option:hover:not([disabled]):not([aria-checked='true']) {
      border-color: var(--robur-color-primary, #d9480f);
    }

    .option:focus-visible {
      outline: 3px solid var(--robur-color-primary, #d9480f);
      outline-offset: 2px;
    }

    .option[aria-checked='true'] {
      background: var(--robur-color-primary, #d9480f);
      border-color: var(--robur-color-primary, #d9480f);
      color: var(--robur-color-on-primary, #ffffff);
    }

    .option[disabled] {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .name {
      font-size: 1rem;
      font-weight: 700;
    }

    .hint {
      font-size: 0.75rem;
      line-height: 1.3;
      color: var(--robur-color-text-muted, #5c5c66);
    }

    .option[aria-checked='true'] .hint {
      color: inherit;
      opacity: 0.9;
    }

    @media (prefers-reduced-motion: reduce) {
      .option {
        transition: none;
      }
    }
  `;

  private select(value: DayType) {
    if (this.disabled || value === this.value) return;
    this.value = value;
    this.dispatchEvent(
      new CustomEvent('day-type-change', {
        detail: { value },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onKeydown(e: KeyboardEvent, index: number) {
    let next = index;
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (index + 1) % OPTIONS.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (index - 1 + OPTIONS.length) % OPTIONS.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = OPTIONS.length - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    this.select(OPTIONS[next].value);
    this.updateComplete.then(() => {
      this.renderRoot
        .querySelectorAll<HTMLButtonElement>('.option')
        [next]?.focus();
    });
  }

  render() {
    const focusIndex = Math.max(
      0,
      OPTIONS.findIndex((o) => o.value === this.value),
    );

    return html`
      <div class="legend" id="legend">${this.label}</div>
      <div class="group" role="radiogroup" aria-labelledby="legend">
        ${OPTIONS.map(
          (opt, i) => html`
            <button
              type="button"
              class="option"
              role="radio"
              aria-checked=${this.value === opt.value ? 'true' : 'false'}
              tabindex=${i === focusIndex ? '0' : '-1'}
              ?disabled=${this.disabled}
              data-value=${opt.value}
              @click=${() => this.select(opt.value)}
              @keydown=${(e: KeyboardEvent) => this.onKeydown(e, i)}
            >
              <span class="name">${opt.label}</span>
              ${opt.hint ? html`<span class="hint">${opt.hint}</span>` : nothing}
            </button>
          `,
        )}
      </div>
    `;
  }
}

customElements.define('robur-day-type-selector', RoburDayTypeSelector);

declare global {
  interface HTMLElementTagNameMap {
    'robur-day-type-selector': RoburDayTypeSelector;
  }
}
