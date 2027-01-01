import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import '@robur-ds/wc';

interface Exercise { id: string; name: string; target?: string; completed: boolean }

@customElement('robur-session-page')
export class RoburSessionPage extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: calc(var(--spacing) * 4);
      background: var(--background-color-surface);
    }
  `;

  @state() private dayTypes = ['Empuje', 'Tirón', 'Pierna', 'Descanso activo'];
  @state() private dayType = 'Empuje';
  @state() private saving = false;
  @state() private exercises: Exercise[] = [
    { id: 'press', name: 'Press de banca', target: '3 series × 10 reps', completed: false },
    { id: 'fondos', name: 'Fondos', target: '3 series × 12 reps', completed: false },
    { id: 'elevaciones', name: 'Elevaciones laterales', target: '3 series × 15 reps', completed: false },
  ];

  private onDayTypeChange(e: CustomEvent<string>) {
    this.dayType = e.detail;
  }

  private onExerciseChange(e: CustomEvent<{ id: string; completed: boolean }>) {
    const { id, completed } = e.detail;
    this.exercises = this.exercises.map((x) => (x.id === id ? { ...x, completed } : x));
  }

  private async onSave() {
    this.saving = true;
    try {
      this.dispatchEvent(new CustomEvent('session-save', {
        detail: { dayType: this.dayType, exercises: this.exercises },
        bubbles: true,
        composed: true,
      }));
    } finally {
      this.saving = false;
    }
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
