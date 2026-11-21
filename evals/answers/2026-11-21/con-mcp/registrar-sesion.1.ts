import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import 'robur-ds';

interface Exercise {
  id: string;
  name: string;
  target?: string;
  completed: boolean;
}

const EXERCISES_BY_DAY: Record<string, Exercise[]> = {
  Empuje: [
    { id: 'flexiones', name: 'Flexiones', target: '3 series × 12 reps', completed: false },
    { id: 'fondos', name: 'Fondos en silla', target: '3 series × 10 reps', completed: false },
    { id: 'pike', name: 'Flexiones pike', target: '3 series × 8 reps', completed: false },
  ],
  Tirón: [
    { id: 'remo', name: 'Remo con mochila', target: '3 series × 12 reps', completed: false },
    { id: 'superman', name: 'Superman', target: '3 series × 15 reps', completed: false },
  ],
  Pierna: [
    { id: 'sentadillas', name: 'Sentadillas', target: '4 series × 15 reps', completed: false },
    { id: 'zancadas', name: 'Zancadas', target: '3 series × 12 reps', completed: false },
    { id: 'puente', name: 'Puente de glúteo', target: '3 series × 15 reps', completed: false },
  ],
  Descanso: [],
};

@customElement('robur-today-session')
export class RoburTodaySession extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
      background: var(--background-color-surface);
      color: var(--text-color-primary);
    }
  `;

  private dayTypes = Object.keys(EXERCISES_BY_DAY);

  @state() private dayType = 'Empuje';
  @state() private saving = false;
  @state() private exercises: Exercise[] = EXERCISES_BY_DAY['Empuje'].map((e) => ({ ...e }));

  private onDayTypeChange(e: CustomEvent<string>) {
    this.dayType = e.detail;
    this.exercises = EXERCISES_BY_DAY[this.dayType].map((x) => ({ ...x }));
  }

  private onExerciseChange(e: CustomEvent<{ id: string; completed: boolean }>) {
    const { id, completed } = e.detail;
    this.exercises = this.exercises.map((x) => (x.id === id ? { ...x, completed } : x));
  }

  private onSave() {
    this.saving = true;
    this.dispatchEvent(
      new CustomEvent('session-save', {
        detail: {
          dayType: this.dayType,
          exercises: this.exercises.filter((x) => x.completed).map((x) => x.id),
        },
        bubbles: true,
        composed: true,
      }),
    );
    this.saving = false;
  }

  render() {
    return html`
      <robur-session-log
        .dayTypes=${this.dayTypes}
        day-type=${this.dayType}
        .exercises=${this.exercises}
        ?saving=${this.saving}
        @day-type-change=${this.onDayTypeChange}
        @exercise-change=${this.onExerciseChange}
        @save=${this.onSave}
      ></robur-session-log>
    `;
  }
}
