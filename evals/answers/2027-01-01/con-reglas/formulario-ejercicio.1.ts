import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../../patterns/form-layout';
import '../../components/input';
import '../../components/button';

/**
 * Formulario para crear un ejercicio nuevo: nombre, series y repeticiones.
 *
 * @fires exercise-create - Al guardar con los datos válidos. `detail`: `{ name, sets, reps }`.
 * @fires exercise-cancel - Al cancelar, sin guardar nada.
 */
@customElement('robur-new-exercise-form')
export class RoburNewExerciseForm extends LitElement {
  static styles = [
    base,
    css`
      :host {
        display: block;
      }
      .fields {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing) * 4);
      }
      .numbers {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: calc(var(--spacing) * 3);
      }
    `,
  ];

  @state() private name = '';
  @state() private sets = '';
  @state() private reps = '';
  @state() private submitted = false;

  private get nameError() {
    return this.submitted && this.name.trim() === ''
      ? 'Escribe un nombre para el ejercicio'
      : undefined;
  }

  private get setsError() {
    return this.submitted && !this.isPositiveInt(this.sets)
      ? 'Escribe cuántas series haces, con un número mayor que 0'
      : undefined;
  }

  private get repsError() {
    return this.submitted && !this.isPositiveInt(this.reps)
      ? 'Escribe cuántas repeticiones haces, con un número mayor que 0'
      : undefined;
  }

  private isPositiveInt(value: string) {
    return /^\d+$/.test(value.trim()) && Number(value) > 0;
  }

  private onField(field: 'name' | 'sets' | 'reps') {
    return (e: Event) => {
      this[field] = (e.target as HTMLInputElement).value;
    };
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      this.save();
    }
  }

  private save() {
    this.submitted = true;
    if (this.nameError || this.setsError || this.repsError) return;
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

  private cancel() {
    this.dispatchEvent(
      new CustomEvent('exercise-cancel', { bubbles: true, composed: true }),
    );
  }

  render() {
    return html`
      <robur-form-layout title="Nuevo ejercicio">
        <div class="fields" @keydown=${this.onKeydown}>
          <robur-input
            label="Nombre del ejercicio"
            .value=${this.name}
            .error=${this.nameError}
            @input=${this.onField('name')}
          ></robur-input>
          <div class="numbers">
            <robur-input
              label="Series"
              numeric
              .value=${this.sets}
              .error=${this.setsError}
              @input=${this.onField('sets')}
            ></robur-input>
            <robur-input
              label="Repeticiones"
              numeric
              .value=${this.reps}
              .error=${this.repsError}
              @input=${this.onField('reps')}
            ></robur-input>
          </div>
        </div>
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
