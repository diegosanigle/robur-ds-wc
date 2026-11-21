import { LitElement, html, css, nothing } from 'lit';

type DayType = 'empuje' | 'tiron' | 'pierna' | 'cuerpo-completo' | 'movilidad';

interface Exercise {
  id: string;
  name: string;
  detail: string;
}

interface DayOption {
  id: DayType;
  label: string;
  exercises: Exercise[];
}

export interface SessionSavedDetail {
  date: string;
  dayType: DayType;
  completedExerciseIds: string[];
  total: number;
}

const DAYS: DayOption[] = [
  {
    id: 'empuje',
    label: 'Empuje',
    exercises: [
      { id: 'flexiones', name: 'Flexiones', detail: '4 × 12' },
      { id: 'fondos-silla', name: 'Fondos en silla', detail: '3 × 10' },
      { id: 'pike', name: 'Flexiones pike', detail: '3 × 8' },
      { id: 'plancha-toques', name: 'Plancha con toque de hombro', detail: '3 × 20' },
    ],
  },
  {
    id: 'tiron',
    label: 'Tirón',
    exercises: [
      { id: 'remo-mesa', name: 'Remo invertido en mesa', detail: '4 × 10' },
      { id: 'superman', name: 'Superman', detail: '3 × 15' },
      { id: 'remo-mochila', name: 'Remo con mochila', detail: '3 × 12' },
      { id: 'curl-toalla', name: 'Curl isométrico con toalla', detail: '3 × 30 s' },
    ],
  },
  {
    id: 'pierna',
    label: 'Pierna',
    exercises: [
      { id: 'sentadilla', name: 'Sentadilla', detail: '4 × 15' },
      { id: 'zancadas', name: 'Zancadas alternas', detail: '3 × 12' },
      { id: 'puente-gluteo', name: 'Puente de glúteo', detail: '3 × 15' },
      { id: 'gemelos', name: 'Elevación de gemelos', detail: '4 × 20' },
    ],
  },
  {
    id: 'cuerpo-completo',
    label: 'Cuerpo completo',
    exercises: [
      { id: 'burpees', name: 'Burpees', detail: '3 × 10' },
      { id: 'sentadilla-salto', name: 'Sentadilla con salto', detail: '3 × 12' },
      { id: 'flexiones-cc', name: 'Flexiones', detail: '3 × 10' },
      { id: 'mountain-climbers', name: 'Mountain climbers', detail: '3 × 30 s' },
      { id: 'plancha', name: 'Plancha', detail: '3 × 45 s' },
    ],
  },
  {
    id: 'movilidad',
    label: 'Movilidad',
    exercises: [
      { id: 'cat-cow', name: 'Gato-vaca', detail: '2 × 10' },
      { id: 'worlds-greatest', name: 'Estiramiento del mundo', detail: '2 × 6 por lado' },
      { id: 'cadera-90', name: 'Cadera 90/90', detail: '2 × 8 por lado' },
      { id: 'hombros-pared', name: 'Deslizamientos en pared', detail: '2 × 12' },
    ],
  },
];

export class RoburSessionLog extends LitElement {
  static properties = {
    dayType: { state: true },
    completed: { state: true },
    saving: { state: true },
    saved: { state: true },
    error: { state: true },
  };

  declare dayType: DayType | null;
  declare completed: Set<string>;
  declare saving: boolean;
  declare saved: boolean;
  declare error: string;

  /** Función opcional de guardado. Si falla (rechaza), se muestra el error y no se marca como guardado. */
  onSave?: (detail: SessionSavedDetail) => Promise<void>;

  constructor() {
    super();
    this.dayType = null;
    this.completed = new Set();
    this.saving = false;
    this.saved = false;
    this.error = '';
  }

  static styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      max-width: 560px;
      margin: 0 auto;
      padding: var(--robur-space-4, 16px);
      font-family: var(--robur-font-family, system-ui, -apple-system, 'Segoe UI', sans-serif);
      color: var(--robur-color-text, #1b1f1d);
      background: var(--robur-color-surface, #ffffff);
    }
    *, *::before, *::after { box-sizing: border-box; }

    header { margin-bottom: var(--robur-space-5, 24px); }
    h1 {
      margin: 0 0 4px;
      font-size: var(--robur-font-size-xl, 1.5rem);
      line-height: 1.2;
    }
    .date {
      margin: 0;
      font-size: var(--robur-font-size-sm, 0.875rem);
      color: var(--robur-color-text-muted, #5b655f);
      text-transform: capitalize;
    }

    fieldset { border: 0; margin: 0 0 var(--robur-space-5, 24px); padding: 0; min-width: 0; }
    legend {
      padding: 0;
      margin-bottom: var(--robur-space-2, 8px);
      font-weight: 600;
      font-size: var(--robur-font-size-md, 1rem);
    }

    .days { display: flex; flex-wrap: wrap; gap: var(--robur-space-2, 8px); }
    .day input { position: absolute; opacity: 0; pointer-events: none; }
    .day label {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 0 var(--robur-space-4, 16px);
      border: 1.5px solid var(--robur-color-border, #c8d0cb);
      border-radius: var(--robur-radius-full, 999px);
      background: var(--robur-color-surface, #fff);
      cursor: pointer;
      font-size: var(--robur-font-size-sm, 0.9375rem);
      transition: background 120ms, border-color 120ms, color 120ms;
    }
    .day { position: relative; }
    .day input:checked + label {
      background: var(--robur-color-primary, #2f6b4f);
      border-color: var(--robur-color-primary, #2f6b4f);
      color: var(--robur-color-on-primary, #ffffff);
    }
    .day input:focus-visible + label,
    .exercise input:focus-visible + .box {
      outline: 3px solid var(--robur-color-focus, #1a73e8);
      outline-offset: 2px;
    }

    .progress {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: var(--robur-space-2, 8px);
      font-size: var(--robur-font-size-sm, 0.875rem);
      color: var(--robur-color-text-muted, #5b655f);
    }
    .bar {
      height: 6px;
      border-radius: 3px;
      background: var(--robur-color-border, #e1e6e3);
      overflow: hidden;
      margin-bottom: var(--robur-space-3, 12px);
    }
    .bar > span {
      display: block;
      height: 100%;
      background: var(--robur-color-primary, #2f6b4f);
      transition: width 200ms;
    }

    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--robur-space-2, 8px); }
    .exercise label {
      display: flex;
      align-items: center;
      gap: var(--robur-space-3, 12px);
      min-height: 56px;
      padding: var(--robur-space-2, 8px) var(--robur-space-3, 12px);
      border: 1.5px solid var(--robur-color-border, #c8d0cb);
      border-radius: var(--robur-radius-md, 12px);
      cursor: pointer;
    }
    .exercise input { position: absolute; opacity: 0; pointer-events: none; }
    .exercise { position: relative; }
    .box {
      flex: none;
      width: 24px;
      height: 24px;
      border: 2px solid var(--robur-color-border-strong, #8a958f);
      border-radius: 6px;
      display: grid;
      place-items: center;
      color: transparent;
      font-size: 16px;
      line-height: 1;
    }
    .exercise input:checked + .box {
      background: var(--robur-color-primary, #2f6b4f);
      border-color: var(--robur-color-primary, #2f6b4f);
      color: var(--robur-color-on-primary, #fff);
    }
    .exercise input:checked ~ .text .name {
      text-decoration: line-through;
      color: var(--robur-color-text-muted, #5b655f);
    }
    .text { display: flex; flex-direction: column; }
    .name { font-size: var(--robur-font-size-md, 1rem); }
    .detail { font-size: var(--robur-font-size-sm, 0.8125rem); color: var(--robur-color-text-muted, #5b655f); }

    .empty {
      padding: var(--robur-space-4, 16px);
      border: 1.5px dashed var(--robur-color-border, #c8d0cb);
      border-radius: var(--robur-radius-md, 12px);
      color: var(--robur-color-text-muted, #5b655f);
      text-align: center;
    }

    .actions { margin-top: var(--robur-space-5, 24px); }
    button.save {
      width: 100%;
      min-height: 48px;
      border: 0;
      border-radius: var(--robur-radius-md, 12px);
      background: var(--robur-color-primary, #2f6b4f);
      color: var(--robur-color-on-primary, #fff);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    button.save:disabled {
      background: var(--robur-color-disabled, #c8d0cb);
      color: var(--robur-color-on-disabled, #6b756f);
      cursor: not-allowed;
    }
    button.save:focus-visible { outline: 3px solid var(--robur-color-focus, #1a73e8); outline-offset: 2px; }

    .status { margin: var(--robur-space-3, 12px) 0 0; font-size: var(--robur-font-size-sm, 0.9rem); }
    .status.ok { color: var(--robur-color-success, #1e7a46); }
    .status.err { color: var(--robur-color-danger, #b3261e); }

    @media (prefers-reduced-motion: reduce) {
      * { transition: none !important; }
    }
  `;

  private get currentDay(): DayOption | undefined {
    return DAYS.find((d) => d.id === this.dayType);
  }

  private get todayLabel(): string {
    return new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  }

  private selectDay(id: DayType) {
    if (id === this.dayType) return;
    this.dayType = id;
    this.completed = new Set();
    this.saved = false;
    this.error = '';
  }

  private toggleExercise(id: string, checked: boolean) {
    const next = new Set(this.completed);
    if (checked) next.add(id);
    else next.delete(id);
    this.completed = next;
    this.saved = false;
    this.error = '';
  }

  private async save() {
    const day = this.currentDay;
    if (!day || this.saving) return;

    const detail: SessionSavedDetail = {
      date: new Date().toISOString().slice(0, 10),
      dayType: day.id,
      completedExerciseIds: day.exercises.filter((e) => this.completed.has(e.id)).map((e) => e.id),
      total: day.exercises.length,
    };

    this.saving = true;
    this.error = '';
    try {
      if (this.onSave) await this.onSave(detail);
      this.saved = true;
      this.dispatchEvent(
        new CustomEvent<SessionSavedDetail>('session-saved', {
          detail,
          bubbles: true,
          composed: true,
        }),
      );
    } catch {
      this.error = 'No se pudo guardar la sesión. Inténtalo de nuevo.';
    } finally {
      this.saving = false;
    }
  }

  render() {
    const day = this.currentDay;
    const total = day?.exercises.length ?? 0;
    const done = day ? day.exercises.filter((e) => this.completed.has(e.id)).length : 0;
    const pct = total ? Math.round((done / total) * 100) : 0;

    return html`
      <header>
        <h1>Sesión de hoy</h1>
        <p class="date">${this.todayLabel}</p>
      </header>

      <fieldset>
        <legend>Tipo de día</legend>
        <div class="days" role="radiogroup" aria-label="Tipo de día">
          ${DAYS.map(
            (d) => html`
              <div class="day">
                <input
                  type="radio"
                  name="day-type"
                  id="day-${d.id}"
                  .checked=${this.dayType === d.id}
                  @change=${() => this.selectDay(d.id)}
                />
                <label for="day-${d.id}">${d.label}</label>
              </div>
            `,
          )}
        </div>
      </fieldset>

      ${day
        ? html`
            <fieldset>
              <legend>Ejercicios hechos</legend>
              <div class="progress" aria-live="polite">
                <span>${done} de ${total} completados</span>
                <span>${pct}%</span>
              </div>
              <div class="bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
              <ul>
                ${day.exercises.map(
                  (e) => html`
                    <li class="exercise">
                      <label>
                        <input
                          type="checkbox"
                          .checked=${this.completed.has(e.id)}
                          @change=${(ev: Event) =>
                            this.toggleExercise(e.id, (ev.target as HTMLInputElement).checked)}
                        />
                        <span class="box" aria-hidden="true">✓</span>
                        <span class="text">
                          <span class="name">${e.name}</span>
                          <span class="detail">${e.detail}</span>
                        </span>
                      </label>
                    </li>
                  `,
                )}
              </ul>
            </fieldset>
          `
        : html`<p class="empty">Elige el tipo de día para ver los ejercicios.</p>`}

      <div class="actions">
        <button
          class="save"
          type="button"
          ?disabled=${!day || done === 0 || this.saving}
          @click=${this.save}
        >
          ${this.saving ? 'Guardando…' : 'Guardar sesión'}
        </button>
        ${this.saved ? html`<p class="status ok" role="status">Sesión guardada.</p>` : nothing}
        ${this.error ? html`<p class="status err" role="alert">${this.error}</p>` : nothing}
      </div>
    `;
  }
}

customElements.define('robur-session-log', RoburSessionLog);

declare global {
  interface HTMLElementTagNameMap {
    'robur-session-log': RoburSessionLog;
  }
}
