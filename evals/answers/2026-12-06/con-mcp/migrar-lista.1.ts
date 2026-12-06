import { LitElement, html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import 'robur-ds'

export interface Exercise {
  id: string
  name: string
  sets: number
}

@customElement('robur-exercise-list')
export class RoburExerciseList extends LitElement {
  @property({ attribute: false }) exercises: Exercise[] = [
    { id: 'sentadillas', name: 'Sentadillas', sets: 4 },
    { id: 'flexiones', name: 'Flexiones', sets: 3 },
  ]
  @property({ attribute: 'total-volume' }) totalVolume = '2.480'

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      gap: calc(var(--spacing) * 4);
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
  `

  private _edit(exercise: Exercise) {
    this.dispatchEvent(
      new CustomEvent('edit', { detail: { exercise }, bubbles: true, composed: true }),
    )
  }

  render() {
    return html`
      <ul>
        ${this.exercises.map(
          (e) => html`
            <robur-list-row .title=${e.name} .detail=${`${e.sets} series`}>
              <robur-button variant="text" @click=${() => this._edit(e)}>Editar</robur-button>
            </robur-list-row>
          `,
        )}
      </ul>
      <robur-stat-card label="Volumen total" value=${this.totalVolume} unit="kg"></robur-stat-card>
    `
  }
}
