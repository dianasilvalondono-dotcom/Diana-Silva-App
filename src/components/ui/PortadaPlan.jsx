/* PortadaPlan: la imagen que antoja, arriba de cada plan.
   - Con portada_url: la foto en 4:5, esquinas de 20px, object-fit: cover.
   - Sin foto, o si la foto no carga: una portada propia de Ronda (morado,
     título en Cormorant Garamond y un detalle en orquídea). Ningún plan
     queda con un hueco.
   - El sello "Elegido por Ronda" va montado sobre el borde inferior.
   Todo con <span> (display: block): la tarjeta de la lista es un <button>
   y dentro de un botón solo cabe contenido de frase. */
import { useEffect, useState } from 'react'
import { FONT_DISPLAY } from '../../constants/tokens'
import { FONDO_POR_DEFECTO, fondoDesdePortada } from '../../utils/colorPortada'

const MORADO = '#592147'
const CLARO = '#F7F1F7'
const ORQUIDEA = '#D6BFDD'

export const SELLO = 'Elegido por Ronda'

function Sello({ compacta }) {
  return (
    <span style={{
      position: 'absolute', left: compacta ? 10 : 16, bottom: 0, transform: 'translateY(50%)',
      display: 'inline-flex', alignItems: 'center', gap: 6,
      background: CLARO, color: MORADO, border: `1px solid ${ORQUIDEA}`,
      borderRadius: compacta ? 10 : 12, padding: compacta ? '4px 8px' : '6px 12px',
      fontSize: compacta ? 12 : 13, fontWeight: 600, letterSpacing: '0.02em', whiteSpace: 'nowrap',
      boxShadow: '0 4px 14px rgba(20,24,51,0.18)',
    }}>
      <svg width={compacta ? 12 : 14} height={compacta ? 12 : 14} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 13l4 4L19 7" fill="none" stroke={MORADO} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {SELLO}
    </span>
  )
}

/* La portada propia de Ronda, para los planes sin foto. */
function PortadaGenerada({ plan, grande, compacta, etiqueta }) {
  return (
    <span role="img" aria-label={`Portada del plan ${plan.titulo}`} style={{
      position: 'absolute', inset: 0, background: MORADO,
      display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: grande ? '28px 26px 40px' : compacta ? '16px 14px 24px' : '22px 20px 34px',
    }}>
      {/* El detalle: un marco fino y una línea con la etiqueta, en orquídea. */}
      <span aria-hidden="true" style={{
        position: 'absolute', inset: compacta ? 7 : 10, border: `1px solid ${ORQUIDEA}`, borderRadius: 14, opacity: 0.55,
      }} />
      <span aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative' }}>
        <span style={{ width: compacta ? 16 : 28, height: 2, flexShrink: 0, background: ORQUIDEA, borderRadius: 1 }} />
        <span style={{
          color: ORQUIDEA, fontSize: compacta ? 11 : 12, fontWeight: 600, letterSpacing: compacta ? '0.08em' : '0.16em',
          textTransform: 'uppercase', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {etiqueta}
        </span>
      </span>
      <span aria-hidden="true" style={{
        position: 'relative', color: CLARO, fontFamily: FONT_DISPLAY, fontWeight: 600,
        fontSize: grande ? 40 : compacta ? 23 : 36, lineHeight: 1.02, overflowWrap: 'anywhere',
      }}>
        {plan.titulo}
      </span>
    </span>
  )
}

export default function PortadaPlan({ plan, grande = false, compacta = false, etiqueta = '', onFondo }) {
  const url = plan.portada_url || ''
  // La foto que no cargó; con otra portada, se vuelve a intentar.
  const [urlFallida, setUrlFallida] = useState(null)
  const conFoto = !!url && urlFallida !== url

  // El color de fondo de la página: la portada propia es morada; con foto,
  // se lee aparte (con permiso CORS) para no arriesgar la foto visible.
  useEffect(() => {
    if (!onFondo) return
    if (!conFoto) { onFondo(FONDO_POR_DEFECTO); return }
    let vigente = true
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => { if (vigente) onFondo(fondoDesdePortada(img)) }
    img.onerror = () => { if (vigente) onFondo(FONDO_POR_DEFECTO) }
    img.src = url
    return () => { vigente = false }
  }, [conFoto, url, onFondo])

  return (
    // Grande (la página del plan): 4:5 sin pasar del 46 % del alto de la
    // pantalla, así el título y las acciones se ven sin bajar.
    <span style={{
      display: 'block', position: 'relative', marginBottom: compacta ? 14 : 16,
      ...(grande ? { width: 'min(100%, calc(46vh * 0.8))', marginLeft: 'auto', marginRight: 'auto' } : null),
    }}>
      <span style={{
        display: 'block', position: 'relative', width: '100%', aspectRatio: '4 / 5',
        borderRadius: 20, overflow: 'hidden', background: MORADO,
      }}>
        {conFoto ? (
          <img
            src={url}
            alt={`Foto del plan ${plan.titulo}`}
            loading={grande ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setUrlFallida(url)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <PortadaGenerada plan={plan} grande={grande} compacta={compacta} etiqueta={etiqueta} />
        )}
      </span>
      <Sello compacta={compacta} />
    </span>
  )
}
