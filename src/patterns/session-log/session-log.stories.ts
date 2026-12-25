import type { Meta, StoryObj } from '@storybook/web-components-vite'
import { html } from 'lit'
import { expect, fn, userEvent, waitFor, within } from 'storybook/test'
import { inside, shadowOf } from '../../stories/shadow'
import type { RoburSessionLog, SessionExercise } from './session-log'
import './session-log'

const PLAN: Record<string, { id: string; name: string; target: string }[]> = {
  Empuje: [
    { id: 'press', name: 'Press de hombro', target: '3 series × 12 reps' },
    { id: 'flexiones', name: 'Flexiones', target: '3 series × 15 reps' },
  ],
  Tirón: [{ id: 'remo', name: 'Remo con banda', target: '3 series × 12 reps' }],
  Pierna: [{ id: 'sentadilla', name: 'Sentadilla', target: '4 series × 10 reps' }],
}

const build = (dayType: string, done: string[]): SessionExercise[] =>
  PLAN[dayType].map((exercise) => ({ ...exercise, completed: done.includes(exercise.id) }))

// Las props y los eventos `day-type-change`, `exercise-change` y `save`.
type Args = Pick<RoburSessionLog, 'dayTypes' | 'dayType' | 'exercises' | 'saving'> & {
  onDayTypeChange: (dayType: string) => void
  onExerciseChange: (change: { id: string; completed: boolean }) => void
  onSave: () => void
}

const meta: Meta<Args> = {
  title: 'Patrones/SessionLog',
  component: 'robur-session-log',
  parameters: { layout: 'centered' },
  tags: ['autodocs'],
  args: {
    dayTypes: Object.keys(PLAN),
    dayType: 'Empuje',
    exercises: build('Empuje', []),
    onDayTypeChange: fn(),
    onExerciseChange: fn(),
    onSave: fn(),
  },
  decorators: [(story) => html`<div style="width: 24rem">${story()}</div>`],
  render: (args) => html`
    <robur-session-log
      .dayTypes=${args.dayTypes}
      day-type=${args.dayType}
      .exercises=${args.exercises}
      ?saving=${args.saving}
      @day-type-change=${(event: CustomEvent<string>) => args.onDayTypeChange(event.detail)}
      @exercise-change=${(event: CustomEvent<{ id: string; completed: boolean }>) => args.onExerciseChange(event.detail)}
      @save=${args.onSave}
    ></robur-session-log>
  `,
}

export default meta
type Story = StoryObj<Args>

export const Default: Story = {}

/** Mientras se guarda, el botón no guarda otra vez y no se aceptan cambios. */
export const Guardando: Story = {
  args: { saving: true },
  play: async ({ canvasElement, args }) => {
    const save = inside(canvasElement, 'robur-session-log', 'robur-button').getByRole('button', { name: 'Guardar sesión' })
    await expect(save).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(save)
    await expect(args.onSave).not.toHaveBeenCalled()
    // Lo que se ve es lo que se está guardando: ni el tipo de día ni los ejercicios cambian.
    const log = canvasElement.querySelector('robur-session-log')!.shadowRoot!
    await userEvent.click(shadowOf(log.querySelectorAll('robur-chip')[1]).getByRole('button', { name: 'Tirón' }))
    const checkbox = inside(log, 'robur-exercise-row', 'robur-checkbox').getByRole('checkbox', { name: 'Press de hombro' })
    await userEvent.click(checkbox)
    await waitFor(() => expect(checkbox).not.toBeChecked())
    await expect(args.onDayTypeChange).not.toHaveBeenCalled()
    await expect(args.onExerciseChange).not.toHaveBeenCalled()
  },
}

/** Comprueba la regla de los tres toques: tipo de día, ejercicio hecho y guardar. */
export const TresToques: Story = {
  render: (args) => {
    let done: string[] = []
    const log = (event: Event) => event.currentTarget as RoburSessionLog
    return html`
      <robur-session-log
        .dayTypes=${args.dayTypes}
        day-type="Empuje"
        .exercises=${build('Empuje', [])}
        @day-type-change=${(event: CustomEvent<string>) => {
          log(event).dayType = event.detail
          log(event).exercises = build(event.detail, done)
        }}
        @exercise-change=${(event: CustomEvent<{ id: string; completed: boolean }>) => {
          const { id, completed } = event.detail
          args.onExerciseChange(event.detail)
          done = completed ? [...done, id] : done.filter((d) => d !== id)
          log(event).exercises = build(log(event).dayType, done)
        }}
        @save=${args.onSave}
      ></robur-session-log>
    `
  },
  play: async ({ canvasElement, args }) => {
    const log = canvasElement.querySelector('robur-session-log')!
    // Un lector de pantalla dice cuántos ejercicios hay: son una lista.
    await expect(within(shadowOf(log).getByRole('list')).getAllByRole('listitem')).toHaveLength(2)
    const group = shadowOf(log).getByRole('group', { name: 'Tipo de día' })
    const chip = [...group.querySelectorAll('robur-chip')].find((c) => c.textContent === 'Pierna')!
    await userEvent.click(shadowOf(chip).getByRole('button', { name: 'Pierna' }))
    await log.updateComplete
    const checkbox = () => inside(log.shadowRoot!, 'robur-exercise-row', 'robur-checkbox').getByRole('checkbox', { name: 'Sentadilla' })
    await userEvent.click(checkbox())
    await userEvent.click(inside(log.shadowRoot!, 'robur-button').getByRole('button', { name: 'Guardar sesión' }))
    await expect(checkbox()).toBeChecked()
    await expect(args.onSave).toHaveBeenCalledOnce()
  },
}

const LONG = 'Electroencefalografistasupercalifragilisticoespialidosootorrinolaringologicamente'
/** En un móvil estrecho, con una palabra más larga que la pantalla en cada texto. */
export const CasosLimite: Story = {
  args: {
    dayTypes: [LONG, 'Tirón'],
    dayType: LONG,
    exercises: [{ id: 'largo', name: LONG, target: LONG, completed: false }],
  },
  decorators: [(story) => html`<div data-testid="caja" style="width: 20rem">${story()}</div>`],
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('[data-testid="caja"]')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  },
}

/** El flujo entero sin ratón: elegir el tipo de día, marcar, desmarcar y guardar. */
export const Teclado: Story = {
  render: TresToques.render,
  play: async ({ canvasElement, args }) => {
    const log = canvasElement.querySelector('robur-session-log')!
    const chip = (name: string) => shadowOf([...log.shadowRoot!.querySelectorAll('robur-chip')].find((c) => c.textContent === name)!).getByRole('button', { name })
    // userEvent.tab() no entra en el Shadow DOM: el foco se pone a mano y las teclas se prueban igual.
    chip('Pierna').focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(chip('Pierna')).toHaveAttribute('aria-pressed', 'true'))
    await expect(chip('Empuje')).toHaveAttribute('aria-pressed', 'false')
    inside(log.shadowRoot!, 'robur-exercise-row', 'robur-checkbox').getByRole('checkbox', { name: 'Sentadilla' }).focus()
    await userEvent.keyboard(' ')
    await expect(args.onExerciseChange).toHaveBeenLastCalledWith({ id: 'sentadilla', completed: true })
    await userEvent.keyboard(' ')
    await expect(args.onExerciseChange).toHaveBeenLastCalledWith({ id: 'sentadilla', completed: false })
    inside(log.shadowRoot!, 'robur-button').getByRole('button', { name: 'Guardar sesión' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onSave).toHaveBeenCalledOnce()
  },
}

/** Si la app no acepta el cambio, el ejercicio sigue sin marcar: nadie cree que registró algo que no se guardó. */
export const CambioRechazado: Story = {
  play: async ({ canvasElement, args }) => {
    const checkbox = inside(canvasElement, 'robur-session-log', 'robur-exercise-row', 'robur-checkbox').getByRole('checkbox', { name: 'Press de hombro' })
    await userEvent.click(checkbox)
    await expect(args.onExerciseChange).toHaveBeenCalledOnce()
    await expect(args.onExerciseChange).toHaveBeenLastCalledWith({ id: 'press', completed: true })
    await waitFor(() => expect(checkbox).not.toBeChecked())
  },
}

/** Ni barra de progreso ni recuento, y un ejercicio sin marcar no se señala: fuera solo se oye `exercise-change`. */
export const SinObjetivos: Story = {
  args: { exercises: build('Empuje', ['press']) },
  play: async ({ canvasElement, args }) => {
    const leaked = fn()
    canvasElement.addEventListener('completed-change', leaked)
    const log = canvasElement.querySelector('robur-session-log')!.shadowRoot!
    // Las filas pintan sus textos dentro: aquí se ve solo lo que pone el patrón.
    await expect(log).toHaveTextContent(/^Registrar sesión\s*Empuje\s*Tirón\s*Pierna\s*Guardar sesión$/)
    await expect(log.querySelectorAll('[role="progressbar"], progress, meter')).toHaveLength(0)
    const [, pending] = log.querySelectorAll('robur-exercise-row')
    await expect(shadowOf(pending).queryByRole('alert')).toBeNull()
    await expect(pending.shadowRoot!.querySelector('robur-checkbox')!.hint).toBe('3 series × 15 reps')
    // Guardar es la única acción principal y ocupa todo el ancho.
    const save = inside(log, 'robur-button').getByRole('button', { name: 'Guardar sesión' })
    await expect(getComputedStyle(save).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    await expect(Math.round(save.getBoundingClientRect().width)).toBe(Math.round(canvasElement.querySelector('robur-session-log')!.getBoundingClientRect().width))
    await userEvent.click(inside(log, 'robur-exercise-row', 'robur-checkbox').getByRole('checkbox', { name: 'Press de hombro' }))
    await expect(args.onExerciseChange).toHaveBeenCalledOnce()
    await expect(leaked).not.toHaveBeenCalled()
  },
}
