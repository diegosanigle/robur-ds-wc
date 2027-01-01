import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../button';
import '../list-row';
import '../stat-card';

export interface ExerciseListItem {
  id: string;
  name: string;
  series: number;
}

/**
 * Lista de los ejercicios de una sesión, con su volumen total debajo.
 *
 * @fires exercise-edit - Al pulsar Editar en un ejercicio. `detail` es el `id` del ejercicio.
 */
@customElement('robur-exercise-list')
export class RoburExerciseList extends LitElement {
  static styles = [
    base,
    css`
      :host {
        display: block;
      }

      .list {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing) * 2);
      }

      .total {
        margin-top: calc(var(--spacing) * 4);
      }
    `,
  ];

  /** Ejercicios que se muestran, cada uno con `id`, `name` y `series`. */
  @property({ attribute: false }) exercises: ExerciseListItem[] = [];

  /** Volumen total de la sesión, en kg. */
  @property({ type: Number }) volume?: number;

  private formatVolume(value: number) {
    return new Intl.NumberFormat('es-ES', { useGrouping: 'always' }).format(value);
  }

  private formatSeries(series: number) {
    return series === 1 ? '1 serie' : `${series} series`;
  }

  private edit(id: string) {
    this.dispatchEvent(
      new CustomEvent('exercise-edit', { detail: id, bubbles: true, composed: true }),
    );
  }

  render() {
    return html`
      <div class="list">
        ${this.exercises.map(
          (exercise) => html`
            <robur-list-row
              .title=${exercise.name}
              .detail=${this.formatSeries(exercise.series)}
            >
              <robur-button variant="text" @click=${() => this.edit(exercise.id)}>
                Editar
              </robur-button>
            </robur-list-row>
          `,
        )}
      </div>
      ${this.volume === undefined
        ? null
        : html`
            <robur-stat-card
              class="total"
              label="Volumen total"
              value=${this.formatVolume(this.volume)}
              unit="kg"
            ></robur-stat-card>
          `}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-exercise-list': RoburExerciseList;
  }
}
