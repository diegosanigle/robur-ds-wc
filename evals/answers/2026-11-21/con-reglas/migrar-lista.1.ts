import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { base } from '../../styles/shared';
import '../button';
import '../list-row';
import '../stat-card';

export interface Exercise {
  name: string;
  series: number;
}

/**
 * Lista de ejercicios con su volumen total. Cada fila tiene una acción para editar.
 *
 * @fires exercise-edit - Al pulsar Editar en un ejercicio. `detail` es el nombre del ejercicio.
 */
@customElement('robur-exercise-list')
export class RoburExerciseList extends LitElement {
  static styles = [
    base,
    css`
      :host {
        display: block;
      }

      .root {
        display: flex;
        flex-direction: column;
        gap: calc(var(--spacing) * 4);
      }

      ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
      }
    `,
  ];

  /** Ejercicios a mostrar, con su nombre y su número de series. */
  @property({ attribute: false }) exercises: Exercise[] = [];

  /** Volumen total en kilos. */
  @property({ type: Number }) volume?: number;

  private formatNumber(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      useGrouping: 'always',
    } as Intl.NumberFormatOptions).format(value);
  }

  private seriesText(series: number): string {
    return `${series} ${series === 1 ? 'serie' : 'series'}`;
  }

  private edit(name: string) {
    this.dispatchEvent(
      new CustomEvent('exercise-edit', {
        detail: name,
        bubbles: true,
        composed: true,
      }),
    );
  }

  render() {
    return html`
      <div class="root">
        <ul>
          ${this.exercises.map(
            (exercise) => html`
              <li>
                <robur-list-row
                  title=${exercise.name}
                  detail=${this.seriesText(exercise.series)}
                >
                  <robur-button
                    variant="text"
                    @click=${() => this.edit(exercise.name)}
                  >
                    Editar
                  </robur-button>
                </robur-list-row>
              </li>
            `,
          )}
        </ul>
        ${this.volume === undefined
          ? null
          : html`
              <robur-stat-card
                label="Volumen total"
                value=${this.formatNumber(this.volume)}
                unit="kg"
              ></robur-stat-card>
            `}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'robur-exercise-list': RoburExerciseList;
  }
}
