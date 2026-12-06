import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import 'robur-ds';

interface Exercise {
  id: string;
  name: string;
}

@customElement('session-exercise-picker')
export class SessionExercisePicker extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
  `;

  @property({ attribute: false }) exercises: Exercise[] = [];
  @property() value = '';
  @state() private error = '';

  private onChange(e: Event) {
    this.value = (e.target as HTMLSelectElement).value;
    this.error = this.value ? '' : 'Elige un ejercicio';
    this.dispatchEvent(
      new CustomEvent('exercise-change', {
        detail: this.value,
        bubbles: true,
        composed: true,
      }),
    );
  }

  render() {
    return html`
      <robur-select
        label="Ejercicio de la sesión"
        placeholder="Elige un ejercicio"
        name="exercise"
        required
        .options=${this.exercises.map((x) => ({ value: x.id, label: x.name }))}
        .value=${this.value}
        error=${this.error}
        @change=${this.onChange}
      ></robur-select>
    `;
  }
}
