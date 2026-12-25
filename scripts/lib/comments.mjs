// Quita los comentarios de un código sin confundirlos con el texto de una cadena.

// Primero las cadenas, que se quedan como están: 'image/*' no abre un comentario. Las de acento grave,
// solo si no llevan etiquetas: una plantilla sí puede tener comentarios dentro.
const STRING = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`[^`<]*`/
// El `//` de una dirección no es un comentario: uno de verdad lleva un espacio delante o empieza la línea.
const COMMENT = /\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<![^\s])\/\/.*/
const TOKEN = new RegExp(`(${STRING.source})|${COMMENT.source}`, 'g')

export const withoutComments = (code) => code.replace(TOKEN, (_, string) => string ?? '')
