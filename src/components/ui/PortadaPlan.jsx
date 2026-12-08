/* PortadaPlan: la portada de cada plan, como la ficha de un evento.
   - Con portada_url: la foto, object-fit: cover.
   - Sin foto (o si no carga): un afiche de Ronda hecho en código, en la
     línea de la referencia que eligió Diana (dic 2026): fondo claro,
     titular editorial en vino, la fecha y lo que incluye en letra pequeña,
     y la ilustración del tipo de plan en colores sólidos.
   - Abajo, dentro de la tarjeta, la franja "Curado por Ronda".
   La tarjeta completa es 4:5 con esquinas de 20px. Todo con <span>
   (display: block): en la lista va dentro de un <button>.
   Las medidas del afiche van en cqw (ancho de la tarjeta): el mismo afiche
   sirve en la cuadrícula, en el plan sugerido y en la página del plan. */
import { useEffect, useState } from 'react'
import { FONT, FONT_DISPLAY } from '../../constants/tokens'
import { FONDO_POR_DEFECTO, fondoDesdePortada } from '../../utils/colorPortada'
import IlustracionSala from './IlustracionSala'

const MORADO = '#592147'
const CLARO = '#F7F1F7'
const ORQUIDEA = '#D6BFDD'

export const SELLO = 'Curado por Ronda'

/* Una hoja pequeña, a cada lado del sello (sin círculos). */
const Hoja = ({ espejo }) => (
  <svg width="1em" height="1.2em" viewBox="0 0 10 12" aria-hidden="true" style={{ transform: espejo ? 'scaleX(-1)' : undefined, flexShrink: 0 }}>
    <path d="M8 11 C3 9 1 6 2 1 C6 3 8 6 8 11 Z" fill={ORQUIDEA} />
    <path d="M8 11 C6 7 4 4 2 1" stroke={MORADO} strokeWidth="0.8" fill="none" />
  </svg>
)

function Franja({ compacta }) {
  return (
    <span style={{
      flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5em',
      height: compacta ? 30 : 'max(34px, 10cqw)', background: CLARO, borderTop: `1px solid ${ORQUIDEA}`,
      color: MORADO, fontFamily: FONT, fontWeight: 600, letterSpacing: '0.04em',
      fontSize: compacta ? 12 : 'max(13px, 3.6cqw)', whiteSpace: 'nowrap',
    }}>
      <Hoja />{SELLO}<Hoja espejo />
    </span>
  )
}

/* "Arcilla, herramientas, horneado de tu pieza y agua aromática."
   → ['Arcilla', 'herramientas', 'horneado de tu pieza', 'agua aromática'] */
const partirIncluye = (texto = '') => (texto || '')
  .replace(/\.$/, '')
  .split(/,\s*|\s+y\s+/)
  .map(s => s.trim())
  .filter(Boolean)
  .slice(0, 5)

/* El tamaño del titular según su largo: los cortos van más grandes. */
const tamanoTitular = (t = '') => (t.length <= 14 ? 12.5 : t.length <= 22 ? 10.5 : t.length <= 32 ? 8.6 : 7)

/* El afiche de Ronda, para los planes sin foto. */
function Afiche({ plan, compacta, fecha, etiqueta }) {
  const a = plan.afiche || {}
  const arriba = plan.afiche ? (a.arriba || null) : etiqueta
  const titular = a.titular || plan.titulo
  const abajo = a.abajo ?? null
  const nota = a.nota ?? null
  const incluye = partirIncluye(plan.incluye)
  const vino = { color: MORADO }
  return (
    <span role="img" aria-label={`Afiche del plan ${plan.titulo}`} style={{
      position: 'relative', flex: 1, minHeight: 0, background: CLARO, display: 'flex', flexDirection: 'column',
      padding: '6cqw 6.5cqw 4cqw', overflow: 'hidden',
    }}>
      {/* Titular propio de cada plan, centrado, con una línea en cursiva debajo. */}
      <span aria-hidden="true" style={{ display: 'block', textAlign: 'center', ...vino }}>
        {arriba && (
          <span style={{
            display: 'block', fontFamily: FONT, fontWeight: 400, textTransform: 'uppercase',
            letterSpacing: '0.06em', fontSize: compacta ? '8cqw' : '7.2cqw', lineHeight: 1,
          }}>{arriba}</span>
        )}
        <span style={{
          display: 'block', fontFamily: FONT, fontWeight: 700, textTransform: 'uppercase',
          letterSpacing: '-0.01em', fontSize: `${tamanoTitular(titular) * (compacta ? 1.05 : 1)}cqw`, lineHeight: 1.06,
          marginTop: '1.2cqw', overflowWrap: 'anywhere',
        }}>{titular}</span>
        {abajo && (
          <span style={{
            display: 'block', fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: 500,
            fontSize: abajo.length > 8 ? (compacta ? '7.4cqw' : '6.8cqw') : (compacta ? '9cqw' : '8.5cqw'), lineHeight: 1.05, marginTop: '2cqw',
          }}>{abajo}</span>
        )}
      </span>

      {/* Abajo: fecha y lo que incluye a la izquierda; la ilustración y la nota a la derecha. */}
      <span aria-hidden="true" style={{ flex: 1, minHeight: 0, display: 'grid', gridTemplateColumns: compacta ? '1fr' : '38% 62%', alignItems: 'end', marginTop: '3cqw' }}>
        {!compacta && (
          <span style={{ display: 'block', textAlign: 'right', paddingRight: '2cqw', paddingBottom: '3cqw', ...vino }}>
            {fecha && (
              <span style={{ display: 'block', fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: 700, fontSize: '5.4cqw', lineHeight: 1.05, marginBottom: '2.5cqw' }}>
                {fecha[0]}<br />{fecha[1]}
              </span>
            )}
            {incluye.map((item, i) => (
              <span key={item} style={{ display: 'block', fontFamily: FONT, fontSize: '2.9cqw', fontWeight: 500, letterSpacing: '0.03em', textTransform: 'uppercase', lineHeight: 1.45, color: '#141833' }}>
                {i === incluye.length - 1 && incluye.length > 1 && <span style={{ display: 'block' }}>+</span>}
                {item}
              </span>
            ))}
          </span>
        )}
        <span style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, justifyContent: 'flex-end' }}>
          {nota && !compacta && (
            <span style={{ display: 'block', fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: 600, fontSize: '4.4cqw', lineHeight: 1.1, ...vino, marginBottom: '2cqw', paddingLeft: '6cqw' }}>
              {nota}
            </span>
          )}
          <span style={{ display: 'block', flex: 1, minHeight: 0, maxHeight: compacta ? '50cqw' : '62cqw', marginRight: compacta ? 0 : '-3cqw' }}>
            <IlustracionSala sala={plan.sala} dibujo={plan.afiche?.dibujo} />
          </span>
          {compacta && fecha && (
            <span style={{ display: 'block', textAlign: 'center', fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontWeight: 700, fontSize: '8cqw', lineHeight: 1.1, marginTop: '2cqw', ...vino }}>
              {fecha[0]} · {fecha[1]}
            </span>
          )}
        </span>
      </span>
    </span>
  )
}

/* fecha: ['Jueves', '6:00 p. m.'] (o null) para el afiche. */
export default function PortadaPlan({ plan, grande = false, compacta = false, etiqueta = '', fecha = null, onFondo }) {
  const url = plan.portada_url || ''
  // La foto que no cargó; con otra portada, se vuelve a intentar.
  const [urlFallida, setUrlFallida] = useState(null)
  const conFoto = !!url && urlFallida !== url

  // El color de fondo de la página: con foto, su color dominante (se lee
  // aparte, con permiso CORS, para no arriesgar la foto visible); con el
  // afiche, su tinta: el morado de Ronda.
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
    // Grande (la página del plan): 4:5 sin pasar del 48 % del alto de la
    // pantalla, así el título y las acciones se ven sin bajar.
    <span style={{
      display: 'flex', flexDirection: 'column', position: 'relative', width: '100%', aspectRatio: '4 / 5',
      borderRadius: 20, overflow: 'hidden', background: CLARO, containerType: 'inline-size',
      border: `1px solid ${ORQUIDEA}`, marginBottom: compacta ? 10 : 14,
      ...(grande ? { width: 'min(100%, calc(48vh * 0.8))', marginLeft: 'auto', marginRight: 'auto' } : null),
    }}>
      {conFoto ? (
        <span style={{ position: 'relative', flex: 1, minHeight: 0 }}>
          <img
            src={url}
            alt={`Foto del plan ${plan.titulo}`}
            loading={grande ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setUrlFallida(url)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </span>
      ) : (
        <Afiche plan={plan} compacta={compacta} fecha={fecha} etiqueta={etiqueta} />
      )}
      <Franja compacta={compacta} />
    </span>
  )
}
