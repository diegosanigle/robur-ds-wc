import { LitElement, html, css } from 'lit'
import { customElement, property, state } from 'lit/decorators.js'
import '@robur-ds/wc'

interface Exercise { id: string; name: string }

@customElement('robur-exercise-picker')
export class RoburExercisePicker extends LitElement {
  static styles = css`
    :host { display: block; }
  `

  @property({ attribute: false }) exercises: Exercise[] = []
  @property() value = ''
  @state() private error = ''

  private onChange(e: Event) {
    this.value = (e.target as HTMLSelectElement).value
    this.error = ''
    this.dispatchEvent(new CustomEvent('exercise-change', { detail: { value: this.value }, bubbles: true, composed: true }))
  }

  validate() {
    this.error = this.value ? '' : 'Elige un ejercicio'
    return !this.error
  }

  render() {
    const options = this.exercises.map((x) => ({ value: x.id, label: x.name }))
    return html`
      <robur-select
        label="Ejercicio de la sesión"
        placeholder="Elige un ejercicio"
        hint="Entre los ejercicios que tienes guardados"
        name="exercise"
        required
        .options=${options}
        .value=${this.value}
        error=${this.error}
        @change=${this.onChange}
      ></robur-select>
    `
  }
}
