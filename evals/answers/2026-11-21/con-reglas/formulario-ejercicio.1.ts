import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../form-layout';
import '../../components/input';
import '../../components/button';

/**
 * Formulario para crear un ejercicio nuevo: nombre, series y repeticiones.
 *
 * @fires exercise-create - Al guardar con datos válidos. `detail`: `{ name, sets, reps }`.
 * @fires exercise-cancel - Al pulsar Cancelar.
 */
@customElement('robur-new-exercise-form')
export class RoburNewExerciseForm extends LitElement {
  static styles = [
    base,
    css`
      :host {
        display: block;
      }
    `,
  ];

  /** Nombre escrito en el campo. */
  @state() private name = '';

  /** Series escritas en el campo. */
  @state() private sets = '';

  /** Repeticiones escritas en el campo. */
  @state() private reps = '';

  /** Error del nombre, vacío si no hay. */
  @state() private nameError = '';

  private onNameInput(e: Event) {
    this.name = (e.target as HTMLInputElement).value;
    if (this.name.trim()) this.nameError = '';
  }

  private onSetsInput(e: Event) {
    this.sets = (e.target as HTMLInputElement).value;
  }

  private onRepsInput(e: Event) {
    this.reps = (e.target as HTMLInputElement).value;
  }

  private save(e?: Event) {
    e?.preventDefault();
    if (!this.name.trim()) {
      this.nameError = 'Escribe un nombre para el ejercicio';
      return;
    }
    this.dispatchEvent(
      new CustomEvent('exercise-create', {
        detail: {
          name: this.name.trim(),
          sets: Number(this.sets) || 0,
          reps: Number(this.reps) || 0,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private cancel() {
    this.dispatchEvent(
      new CustomEvent('exercise-cancel', { bubbles: true, composed: true }),
    );
  }

  render() {
    return html`
      <robur-form-layout title="Nuevo ejercicio" @submit=${this.save}>
        <robur-input
          label="Nombre del ejercicio"
          .value=${this.name}
          error=${this.nameError}
          @input=${this.onNameInput}
        ></robur-input>
        <robur-input
          label="Series"
          numeric
          .value=${this.sets}
          @input=${this.onSetsInput}
        ></robur-input>
        <robur-input
          label="Repeticiones"
          numeric
          .value=${this.reps}
          @input=${this.onRepsInput}
        ></robur-input>
        <robur-button slot="actions" variant="text" @click=${this.cancel}>
          Cancelar
        </robur-button>
        <robur-button slot="actions" variant="primary" @click=${this.save}>
          Guardar ejercicio
        </robur-button>
      </robur-form-layout>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-new-exercise-form': RoburNewExerciseForm;
  }
}
