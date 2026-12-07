<!-- GENERADO por scripts/build-specs.mjs desde WeekStrip.contract.json. No editar a mano. -->
# WeekStrip

Los siete días de la semana en curso, con una marca en los que tuvieron sesión.

> Generada desde el contrato del componente. Edita el texto o comenta: cada cambio llega al equipo como una propuesta. No cambies los títulos de las secciones.

## Estados

- **default**: Siete días en fila: círculo relleno con marca si hubo sesión y vacío si no; hoy, con un contorno.

## Interacción

- No es interactiva: no responde al pulsar ni al pasar el ratón.

## Contenido límite

- Una semana sin sesiones son siete círculos vacíos, sin aviso.

## Errores

- No tiene estado de error.

## Accesibilidad

- Es una lista de siete elementos; cada uno dice el día entero y si tuvo sesión («martes, con sesión, hoy»).
- El círculo y la inicial son decorativos: el dato está en el texto oculto, no en el color.

## Reglas

- Va dentro de una Card inverse.
- Un día sin sesión es neutro: un círculo vacío, nunca rojo, tachado ni con aviso.
- Solo marcan el día las sesiones válidas: el mismo criterio que el contador.
- Semana ISO: de lunes a domingo, con las iniciales L, M, X, J, V, S y D.
