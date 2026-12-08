# Notas de cambio

Cada PR que cambia el sistema lleva aquí una nota: qué cambia, para quien consume el sistema,
y si es `patch`, `minor` o `major`. La escribe el agente con `/nota-de-cambio`; quien abre la
PR la revisa. `npm run check` falla si la nota pide menos de lo que exige el cambio.
