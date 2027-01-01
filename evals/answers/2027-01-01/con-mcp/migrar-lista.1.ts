import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import '@robur-ds/wc';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
}

@customElement('exercise-list')
export class ExerciseList extends LitElement {
  @property({ attribute: false }) exercises: Exercise[] = [];
  @property({ type: Number }) volume = 0;

  static styles = css`
    :host {
      display: block;
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    robur-stat-card {
      display: block;
      margin-top: calc(var(--spacing) * 4);
    }
  `;

  private formatNumber(value: number) {
    return new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(value);
  }

  private edit(exercise: Exercise) {
    this.dispatchEvent(
      new CustomEvent('edit', { detail: { id: exercise.id, exercise }, bubbles: true, composed: true }),
    );
  }

  render() {
    return html`
      <ul>
        ${this.exercises.map(
          (exercise) => html`
            <robur-list-row
              .title=${exercise.name}
              .detail=${`${exercise.sets} series`}
            >
              <robur-button variant="text" @click=${() => this.edit(exercise)}>Editar</robur-button>
            </robur-list-row>
          `,
        )}
      </ul>
      <robur-stat-card
        label="Volumen total"
        .value=${this.formatNumber(this.volume)}
        unit="kg"
      ></robur-stat-card>
    `;
  }
}
