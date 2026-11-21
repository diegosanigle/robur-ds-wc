import { LitElement, html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import 'robur-ds'

export interface Exercise {
  name: string
  sets: number
}

@customElement('robur-exercise-list')
export class RoburExerciseList extends LitElement {
  @property({ attribute: false }) exercises: Exercise[] = []
  @property({ type: Number }) volume = 0

  static styles = css`
    :host {
      display: block;
    }
    ul {
      list-style: none;
      margin: 0 0 calc(var(--spacing) * 4);
      padding: 0;
    }
  `

  private formatVolume(value: number) {
    return new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(value)
  }

  private edit(exercise: Exercise) {
    this.dispatchEvent(
      new CustomEvent('edit', { detail: exercise, bubbles: true, composed: true }),
    )
  }

  render() {
    return html`
      <ul>
        ${this.exercises.map(
          (exercise) => html`
            <robur-list-row
              .title=${exercise.name}
              detail=${exercise.sets === 1 ? '1 serie' : `${exercise.sets} series`}
            >
              <robur-button variant="text" @click=${() => this.edit(exercise)}>
                Editar
              </robur-button>
            </robur-list-row>
          `,
        )}
      </ul>
      <robur-stat-card
        label="Volumen total"
        value=${this.formatVolume(this.volume)}
        unit="kg"
      ></robur-stat-card>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-exercise-list': RoburExerciseList
  }
}
