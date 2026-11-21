import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import 'robur-ds';

@customElement('robur-new-exercise-form')
export class RoburNewExerciseForm extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
      background: var(--background-color-surface);
    }
  `;

  @state() private name = '';
  @state() private sets = '';
  @state() private reps = '';
  @state() private errors: { name?: string; sets?: string; reps?: string } = {};
  @state() private submitting = false;

  private isPositiveInt(v: string) {
    return /^\d+$/.test(v.trim()) && Number(v) > 0;
  }

  private onInput(field: 'name' | 'sets' | 'reps', e: Event) {
    this[field] = (e.target as HTMLInputElement).value;
  }

  private onSubmit(e: Event) {
    e.preventDefault();
    const errors: typeof this.errors = {};
    if (!this.name.trim()) errors.name = 'Escribe un nombre para el ejercicio';
    if (!this.isPositiveInt(this.sets)) errors.sets = 'Escribe cuántas series, con un número entero mayor que 0';
    if (!this.isPositiveInt(this.reps)) errors.reps = 'Escribe cuántas repeticiones, con un número entero mayor que 0';
    this.errors = errors;
    if (Object.keys(errors).length) return;
    this.dispatchEvent(
      new CustomEvent('exercise-create', {
        detail: { name: this.name.trim(), sets: Number(this.sets), reps: Number(this.reps) },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onCancel() {
    this.dispatchEvent(new CustomEvent('exercise-cancel', { bubbles: true, composed: true }));
  }

  render() {
    return html`
      <robur-form-layout
        title="Nuevo ejercicio"
        submit-label="Guardar ejercicio"
        cancel-label="Cancelar"
        ?submitting=${this.submitting}
        @submit=${this.onSubmit}
        @cancel=${this.onCancel}
      >
        <robur-input
          label="Nombre"
          name="name"
          placeholder="Sentadilla goblet"
          autocomplete="off"
          .value=${this.name}
          .error=${this.errors.name ?? ''}
          @input=${(e: Event) => this.onInput('name', e)}
        ></robur-input>
        <robur-input
          label="Series"
          name="sets"
          numeric
          placeholder="3"
          .value=${this.sets}
          .error=${this.errors.sets ?? ''}
          @input=${(e: Event) => this.onInput('sets', e)}
        ></robur-input>
        <robur-input
          label="Repeticiones"
          name="reps"
          numeric
          placeholder="12"
          .value=${this.reps}
          .error=${this.errors.reps ?? ''}
          @input=${(e: Event) => this.onInput('reps', e)}
        ></robur-input>
      </robur-form-layout>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-new-exercise-form': RoburNewExerciseForm;
  }
}
