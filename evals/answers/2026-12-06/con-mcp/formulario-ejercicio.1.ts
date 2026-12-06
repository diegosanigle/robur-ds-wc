import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import 'robur-ds';

@customElement('robur-new-exercise-form')
export class RoburNewExerciseForm extends LitElement {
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

  private onField(field: 'name' | 'sets' | 'reps') {
    return (e: Event) => {
      this[field] = (e.target as HTMLInputElement).value;
    };
  }

  private isPositiveInt(value: string) {
    return /^\d+$/.test(value.trim()) && Number(value) > 0;
  }

  private onSubmit(e: Event) {
    e.preventDefault();
    const errors: { name?: string; sets?: string; reps?: string } = {};
    if (!this.name.trim()) errors.name = 'Escribe un nombre para el ejercicio';
    if (!this.isPositiveInt(this.sets)) errors.sets = 'Escribe las series con un número entero, como 3';
    if (!this.isPositiveInt(this.reps)) errors.reps = 'Escribe las repeticiones con un número entero, como 12';
    this.errors = errors;
    if (Object.keys(errors).length) return;

    this.dispatchEvent(
      new CustomEvent('exercise-create', {
        detail: {
          name: this.name.trim(),
          sets: Number(this.sets),
          reps: Number(this.reps),
        },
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
          placeholder="Sentadilla búlgara"
          autocomplete="off"
          .value=${this.name}
          .error=${this.errors.name ?? ''}
          @input=${this.onField('name')}
        ></robur-input>
        <robur-input
          label="Series"
          name="sets"
          numeric
          .value=${this.sets}
          .error=${this.errors.sets ?? ''}
          @input=${this.onField('sets')}
        ></robur-input>
        <robur-input
          label="Repeticiones"
          name="reps"
          numeric
          .value=${this.reps}
          .error=${this.errors.reps ?? ''}
          @input=${this.onField('reps')}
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
