import { LitElement, html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';

export interface NewExercise {
  name: string;
  sets: number;
  reps: number;
}

type FieldName = 'name' | 'sets' | 'reps';

@customElement('robur-exercise-form')
export class RoburExerciseForm extends LitElement {
  @state() private name = '';
  @state() private sets = 3;
  @state() private reps = 10;
  @state() private errors: Partial<Record<FieldName, string>> = {};

  static styles = css`
    :host {
      display: block;
      font-family: var(--robur-font-family, system-ui, sans-serif);
      color: var(--robur-color-text, #1c1c1e);
    }

    form {
      display: flex;
      flex-direction: column;
      gap: var(--robur-space-4, 1rem);
      padding: var(--robur-space-5, 1.5rem);
      background: var(--robur-color-surface, #ffffff);
      border-radius: var(--robur-radius-lg, 16px);
      box-shadow: var(--robur-shadow-md, 0 2px 12px rgba(0, 0, 0, 0.08));
      max-width: 28rem;
    }

    h2 {
      margin: 0;
      font-size: var(--robur-font-size-lg, 1.25rem);
    }

    .row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--robur-space-3, 0.75rem);
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: var(--robur-space-1, 0.25rem);
    }

    label {
      font-size: var(--robur-font-size-sm, 0.875rem);
      font-weight: 600;
    }

    input {
      font: inherit;
      padding: 0.65rem 0.75rem;
      border: 1px solid var(--robur-color-border, #c7c7cc);
      border-radius: var(--robur-radius-md, 10px);
      background: var(--robur-color-input-bg, #fff);
      color: inherit;
      min-height: 44px;
      box-sizing: border-box;
      width: 100%;
    }

    input:focus-visible {
      outline: 2px solid var(--robur-color-primary, #d9480f);
      outline-offset: 1px;
    }

    input[aria-invalid='true'] {
      border-color: var(--robur-color-danger, #c92a2a);
    }

    .error {
      color: var(--robur-color-danger, #c92a2a);
      font-size: var(--robur-font-size-xs, 0.75rem);
      min-height: 1em;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--robur-space-3, 0.75rem);
      margin-top: var(--robur-space-2, 0.5rem);
    }

    button {
      font: inherit;
      font-weight: 600;
      padding: 0.65rem 1.25rem;
      min-height: 44px;
      border-radius: var(--robur-radius-md, 10px);
      border: 1px solid transparent;
      cursor: pointer;
    }

    button:focus-visible {
      outline: 2px solid var(--robur-color-primary, #d9480f);
      outline-offset: 2px;
    }

    .primary {
      background: var(--robur-color-primary, #d9480f);
      color: var(--robur-color-on-primary, #fff);
    }

    .primary:hover {
      filter: brightness(0.92);
    }

    .secondary {
      background: transparent;
      color: var(--robur-color-text, #1c1c1e);
      border-color: var(--robur-color-border, #c7c7cc);
    }

    .secondary:hover {
      background: var(--robur-color-surface-hover, #f2f2f7);
    }
  `;

  private onInput(field: FieldName, e: Event) {
    const value = (e.target as HTMLInputElement).value;
    if (field === 'name') this.name = value;
    else this[field] = Number(value);
    if (this.errors[field]) {
      this.errors = { ...this.errors, [field]: undefined };
    }
  }

  private validate(): boolean {
    const errors: Partial<Record<FieldName, string>> = {};
    if (!this.name.trim()) errors.name = 'El nombre es obligatorio.';
    if (!Number.isInteger(this.sets) || this.sets < 1) {
      errors.sets = 'Introduce al menos 1 serie.';
    }
    if (!Number.isInteger(this.reps) || this.reps < 1) {
      errors.reps = 'Introduce al menos 1 repetición.';
    }
    this.errors = errors;
    return Object.keys(errors).length === 0;
  }

  private onSubmit(e: Event) {
    e.preventDefault();
    if (!this.validate()) return;

    this.dispatchEvent(
      new CustomEvent<NewExercise>('exercise-create', {
        detail: { name: this.name.trim(), sets: this.sets, reps: this.reps },
        bubbles: true,
        composed: true,
      }),
    );
    this.reset();
  }

  private onCancel() {
    this.reset();
    this.dispatchEvent(
      new CustomEvent('exercise-cancel', { bubbles: true, composed: true }),
    );
  }

  private reset() {
    this.name = '';
    this.sets = 3;
    this.reps = 10;
    this.errors = {};
  }

  private renderError(field: FieldName) {
    return html`<span class="error" id="${field}-error" role="alert">
      ${this.errors[field] ?? nothing}
    </span>`;
  }

  render() {
    return html`
      <form novalidate @submit=${this.onSubmit}>
        <h2>Nuevo ejercicio</h2>

        <div class="field">
          <label for="name">Nombre</label>
          <input
            id="name"
            name="name"
            type="text"
            autocomplete="off"
            placeholder="Ej. Sentadillas"
            .value=${this.name}
            aria-invalid=${this.errors.name ? 'true' : 'false'}
            aria-describedby="name-error"
            @input=${(e: Event) => this.onInput('name', e)}
          />
          ${this.renderError('name')}
        </div>

        <div class="row">
          <div class="field">
            <label for="sets">Series</label>
            <input
              id="sets"
              name="sets"
              type="number"
              inputmode="numeric"
              min="1"
              step="1"
              .value=${String(this.sets)}
              aria-invalid=${this.errors.sets ? 'true' : 'false'}
              aria-describedby="sets-error"
              @input=${(e: Event) => this.onInput('sets', e)}
            />
            ${this.renderError('sets')}
          </div>

          <div class="field">
            <label for="reps">Repeticiones</label>
            <input
              id="reps"
              name="reps"
              type="number"
              inputmode="numeric"
              min="1"
              step="1"
              .value=${String(this.reps)}
              aria-invalid=${this.errors.reps ? 'true' : 'false'}
              aria-describedby="reps-error"
              @input=${(e: Event) => this.onInput('reps', e)}
            />
            ${this.renderError('reps')}
          </div>
        </div>

        <div class="actions">
          <button type="button" class="secondary" @click=${this.onCancel}>
            Cancelar
          </button>
          <button type="submit" class="primary">Crear ejercicio</button>
        </div>
      </form>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-exercise-form': RoburExerciseForm;
  }
}
