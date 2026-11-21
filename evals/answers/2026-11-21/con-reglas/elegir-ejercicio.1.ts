import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../select';

/** Una opción de la lista de ejercicios guardados. */
export interface ExercisePickerOption {
  value: string;
  label: string;
}

/**
 * Campo para elegir el ejercicio de la sesión entre los que la persona tiene guardados.
 *
 * @fires exercise-select - Al elegir un ejercicio. `detail` es el valor de la opción elegida.
 */
@customElement('robur-exercise-picker')
export class RoburExercisePicker extends LitElement {
  static formAssociated = true;

  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static styles = [
    base,
    css`
      :host {
        display: block;
      }
    `,
  ];

  private internals = this.attachInternals();

  /** Ejercicios guardados entre los que se puede elegir. */
  @property({ attribute: false }) exercises: ExercisePickerOption[] = [];

  /** Valor del ejercicio elegido. */
  @property() value?: string;

  /** Texto de ayuda bajo el campo. */
  @property() hint?: string;

  /** Mensaje que dice cómo arreglar el error. */
  @property() error?: string;

  protected updated(changed: Map<string, unknown>) {
    if (changed.has('value')) {
      this.internals.setFormValue(this.value ?? null);
    }
  }

  private handleChange(event: Event) {
    // El `change` nativo del Select no es parte de la API de este componente.
    event.stopPropagation();
    const value = (event.target as HTMLSelectElement).value;
    this.value = value;
    this.dispatchEvent(
      new CustomEvent('exercise-select', {
        detail: value,
        bubbles: true,
        composed: true,
      }),
    );
  }

  render() {
    return html`
      <robur-select
        label="Ejercicio"
        placeholder="Elige un ejercicio"
        .options=${this.exercises}
        .value=${this.value ?? ''}
        hint=${this.hint ?? ''}
        error=${this.error ?? ''}
        @change=${this.handleChange}
      ></robur-select>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-exercise-picker': RoburExercisePicker;
  }
}
