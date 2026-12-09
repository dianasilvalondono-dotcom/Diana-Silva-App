/* LineaCrisis — número de ayuda que se marca con un toque (tel:).
   Fuera de la Ayuda las líneas aparecen dentro de una frase: el enlace va en
   línea, subrayado y sin partirse ("Línea 106" junto). El área táctil crece
   con relleno vertical (unos 32 px de alto) sin agrandar la línea: el texto
   de alrededor conserva su interlineado.
   Uso: <LineaCrisis numero="106">Línea 106</LineaCrisis> */
import { C } from '../../constants/colors'

export default function LineaCrisis({ numero, children, color = C.morado }) {
  return (
    <a href={`tel:${numero}`} style={{
      // Relleno lateral negativo-compensado: «123» suma 12 px de ancho tocable
      // sin mover el texto de la frase (WCAG 2.5.8, 24 px mínimo).
      display: 'inline', padding: '7px 6px', margin: '0 -6px', whiteSpace: 'nowrap',
      color, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 2,
    }}>
      {children}
    </a>
  )
}
