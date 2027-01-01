import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import '@robur-ds/wc';

@customElement('robur-new-exercise')
export class RoburNewExercise extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
    }
  `;

  @property({ type: Boolean }) submitting = false;

  @state() private name = '';
  @state() private sets = '';
  @state() private reps = '';
  @state() private errors: { name?: string; sets?: string; reps?: string } = {};

  private isPositiveInt(value: string) {
    return /^\d+$/.test(value.trim()) && Number(value) > 0;
  }

  private onSubmit(e: Event) {
    e.preventDefault();
    const errors: typeof this.errors = {};
    if (!this.name.trim()) errors.name = 'Escribe un nombre para el ejercicio';
    if (!this.isPositiveInt(this.sets)) errors.sets = 'Escribe el número de series, por ejemplo 4';
    if (!this.isPositiveInt(this.reps)) errors.reps = 'Escribe el número de repeticiones, por ejemplo 12';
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
        .title=${'Nuevo ejercicio'}
        submit-label="Guardar ejercicio"
        cancel-label="Cancelar"
        ?submitting=${this.submitting}
        @submit=${this.onSubmit}
        @cancel=${this.onCancel}
      >
        <robur-input
          label="Nombre"
          name="name"
          placeholder="Sentadilla"
          .value=${this.name}
          .error=${this.errors.name ?? ''}
          @input=${(e: Event) => (this.name = (e.target as HTMLInputElement).value)}
        ></robur-input>
        <robur-input
          label="Series"
          name="sets"
          numeric
          .value=${this.sets}
          .error=${this.errors.sets ?? ''}
          @input=${(e: Event) => (this.sets = (e.target as HTMLInputElement).value)}
        ></robur-input>
        <robur-input
          label="Repeticiones"
          name="reps"
          numeric
          .value=${this.reps}
          .error=${this.errors.reps ?? ''}
          @input=${(e: Event) => (this.reps = (e.target as HTMLInputElement).value)}
        ></robur-input>
      </robur-form-layout>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-new-exercise': RoburNewExercise;
  }
}
