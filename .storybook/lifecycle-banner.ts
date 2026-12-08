// Aviso encima de las stories de una pieza obsoleta, hecho con piezas del sistema.
import { html, nothing } from 'lit'
import lifecycle from '../src/data/lifecycle.json'

type Entry = { name: string; status: string; replacement: string | null; removeIn: string | null }
const entries = lifecycle as Record<string, Entry>

export function lifecycleBanner(storyId: string) {
  const entry = entries[storyId.split('--')[0]]
  if (entry?.status !== 'deprecated') return nothing
  return html`
    <style>
      .lifecycle-banner { margin-bottom: 16px; }
      .lifecycle-banner p { margin: 0; }
      .lifecycle-banner .title {
        font-size: var(--text-title);
        line-height: var(--text-title--line-height);
        font-weight: var(--text-title--font-weight);
        color: var(--text-color-primary);
      }
      .lifecycle-banner .body {
        font-size: var(--text-body);
        line-height: var(--text-body--line-height);
        font-weight: var(--text-body--font-weight);
        color: var(--text-color-secondary);
      }
    </style>
    <div class="lifecycle-banner">
      <robur-card>
        <p class="title">Obsoleto</p>
        <p class="body">${entry.replacement ? `Usa ${entry.replacement} en su lugar. ` : ''}Desaparece en la ${entry.removeIn}.</p>
      </robur-card>
    </div>
  `
}
