import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import 'robur-ds';

@customElement('robur-new-exercise')
export class RoburNewExercise extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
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

  private onSubmit(e: Event) {
    e.preventDefault();
    const errors: typeof this.errors = {};
    if (!this.name.trim()) errors.name = 'Escribe un nombre para el ejercicio';
    if (!this.isPositiveInt(this.sets)) errors.sets = 'Escribe cuántas series, con un número entero';
    if (!this.isPositiveInt(this.reps)) errors.reps = 'Escribe cuántas repeticiones, con un número entero';
    this.errors = errors;
    if (Object.keys(errors).length) return;

    this.submitting = true;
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
          placeholder="Press de banca"
          .value=${this.name}
          error=${ifDefined(this.errors.name)}
          @input=${(e: Event) => (this.name = (e.target as HTMLInputElement).value)}
        ></robur-input>
        <robur-input
          label="Series"
          name="sets"
          numeric
          .value=${this.sets}
          error=${ifDefined(this.errors.sets)}
          @input=${(e: Event) => (this.sets = (e.target as HTMLInputElement).value)}
        ></robur-input>
        <robur-input
          label="Repeticiones"
          name="reps"
          numeric
          .value=${this.reps}
          error=${ifDefined(this.errors.reps)}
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
