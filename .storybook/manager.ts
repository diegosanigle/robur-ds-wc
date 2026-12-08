// Barra lateral: «Nuevo» y «Obsoleto» junto al nombre de cada pieza, según su contrato.
import { addons } from 'storybook/manager-api'
import lifecycle from '../src/data/lifecycle.json'

const LABELS: Record<string, string> = { new: 'Nuevo', deprecated: 'Obsoleto' }
const entries = lifecycle as Record<string, { status: string }>

addons.setConfig({
  sidebar: {
    renderLabel: (item) => {
      const entry = item.type === 'component' ? entries[item.id] : undefined
      return entry ? `${item.name} · ${LABELS[entry.status]}` : item.name
    },
  },
})
