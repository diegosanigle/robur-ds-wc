import { LitElement, html, css } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import 'robur-ds'

interface Exercise { id: string; name: string }

@customElement('robur-session-exercise-picker')
export class SessionExercisePicker extends LitElement {
  @property({ type: Array }) exercises: Exercise[] = []
  @property() value = ''
  @state() private error = ''

  static styles = css`
    :host { display: block; }
  `

  private get options() {
    return this.exercises.map((e) => ({ value: e.id, label: e.name }))
  }

  private onChange(e: Event) {
    this.value = (e.target as HTMLSelectElement).value
    this.error = this.value ? '' : 'Elige un ejercicio'
    this.dispatchEvent(new CustomEvent('exercise-change', { detail: this.value, bubbles: true, composed: true }))
  }

  render() {
    return html`
      <robur-select
        label="Ejercicio de la sesión"
        placeholder="Elige un ejercicio"
        hint="Entre los ejercicios que tienes guardados"
        name="exercise"
        .options=${this.options}
        .value=${this.value}
        error=${this.error}
        @change=${this.onChange}
      ></robur-select>
    `
  }
}
