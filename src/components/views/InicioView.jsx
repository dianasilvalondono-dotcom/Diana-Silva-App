/* InicioView: la pantalla de inicio de Ronda (dic 2026, pedido de Diana).
   Un titular de afiche y tres puertas, cada una como un afiche en color
   sólido con su dibujo plano: Afuera (morado), Adentro (oliva) y Juntas
   (orquídea). Sin degradés ni círculos decorativos (el círculo es del logo).
   La hora ya no decide dónde abre la app: marca una puerta con un sello
   ("Para esta tarde"). Cada afiche entero es un botón. */
import { FONT, FONT_DISPLAY } from '../../constants/tokens'

const MORADO = '#592147'
const ORQ = '#D6BFDD'
const ROSA = '#EBDDEF'
const AGUA = '#BFD5EB'
const SAGE = '#E3E5D3'
const OLIVA = '#726D2D'
const OLIVA_OSC = '#4F4B1E'
const NAVY = '#141833'

/* Afuera: una puerta abierta a la calle, con el camino que sale. */
function Puerta() {
  return (
    <>
      <rect x="62" y="14" width="76" height="112" fill={ORQ} />
      <rect x="72" y="24" width="56" height="102" fill={AGUA} />
      <path d="M72 126 L128 126 L150 146 L50 146 Z" fill={SAGE} />
      <path d="M100 126 L100 146" stroke={OLIVA} strokeWidth="3" strokeDasharray="5 5" />
      <path d="M128 24 L156 34 L156 132 L128 126 Z" fill={ROSA} />
      <rect x="146" y="76" width="4" height="12" rx="2" fill={MORADO} />
      <path d="M100 40 L104 48 L100 56 L96 48 Z" fill="#FFFFFF" />
      <path d="M84 62 L87 67 L84 72 L81 67 Z" fill="#FFFFFF" />
      <path d="M116 58 L118 62 L116 66 L114 62 Z" fill="#FFFFFF" />
      <rect x="40" y="126" width="22" height="4" rx="2" fill={ORQ} />
      <rect x="138" y="126" width="22" height="4" rx="2" fill={ORQ} />
    </>
  )
}

/* Adentro: una taza caliente junto a la ventana. */
function Taza() {
  return (
    <>
      <rect x="28" y="14" width="100" height="96" fill={SAGE} />
      <rect x="36" y="22" width="40" height="38" fill={AGUA} />
      <rect x="80" y="22" width="40" height="38" fill={AGUA} />
      <rect x="36" y="64" width="40" height="38" fill={AGUA} />
      <rect x="80" y="64" width="40" height="38" fill={AGUA} />
      <rect x="18" y="110" width="168" height="8" rx="3" fill={ROSA} />
      <path d="M120 70 L170 70 L166 104 Q164 110 158 110 L132 110 Q126 110 124 104 Z" fill={ORQ} />
      <path d="M168 78 Q184 80 180 92 Q178 100 165 100" stroke={ORQ} strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="120" y="70" width="50" height="7" fill={MORADO} />
      <path d="M136 60 Q130 50 136 42 Q142 34 136 24" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M152 60 Q146 50 152 42 Q158 34 152 26" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  )
}

/* Juntas: tres sillas en ronda sobre un tapete. */
function Sillas() {
  /* Una silla de lado: respaldo, asiento y dos patas. dir 1 mira a la
     derecha, -1 a la izquierda. */
  const deLado = (x, color, dir) => (
    <g>
      <rect x={dir === 1 ? x : x + 34} y="44" width="6" height="56" rx="2" fill={color} />
      <rect x={x} y="78" width="40" height="8" rx="2" fill={color} />
      <rect x={x + 2} y="86" width="5" height="34" fill={color} />
      <rect x={x + 33} y="86" width="5" height="34" fill={color} />
    </g>
  )
  return (
    <>
      <rect x="14" y="112" width="172" height="20" rx="10" fill={ROSA} />
      {/* La del centro, de frente */}
      <rect x="80" y="30" width="40" height="40" rx="4" fill={OLIVA} />
      <rect x="76" y="70" width="48" height="10" rx="2" fill={OLIVA_OSC} />
      <rect x="80" y="80" width="5" height="34" fill={OLIVA_OSC} />
      <rect x="115" y="80" width="5" height="34" fill={OLIVA_OSC} />
      {deLado(28, MORADO, 1)}
      {deLado(132, NAVY, -1)}
      <path d="M100 8 L104 16 L100 24 L96 16 Z" fill="#FFFFFF" />
    </>
  )
}

const PUERTAS = [
  {
    id: 'rondas', nombre: 'Afuera', fondo: MORADO, texto: '#FFFFFF', acento: ORQ, Dibujo: Puerta,
    titular: 'Sal a conocer gente de verdad',
    cursiva: 'planes pequeños en tu ciudad',
    frase: 'Un club de lectura, una caminata por la muralla, una mesa larga. Grupos de pocas, con alguien que te recibe.',
  },
  {
    id: 'ahora', nombre: 'Adentro', fondo: OLIVA, texto: '#FFFFFF', acento: '#FFFFFF', Dibujo: Taza,
    titular: 'Un rato para ti, sin ruido',
    cursiva: 'tus rituales, tus rutas, tu respiración',
    frase: 'Hábitos, diario y rutas de 7 días para llegar a los planes más liviana.',
  },
  {
    id: 'juntas', nombre: 'Juntas', fondo: ORQ, texto: MORADO, acento: MORADO, Dibujo: Sillas,
    titular: 'Lo que cargas no tienes que cargarlo sola',
    cursiva: 'una comunidad que responde',
    frase: 'Pregunta sin decir tu nombre. La Guía IA de Ronda te responde al instante.',
  },
]

/* La puerta del momento: Afuera en la tarde, Adentro en la mañana y la noche
   (los mismos cortes que tenía la puerta automática, franjaDelDia). */
const puertaDelMomento = (franja) => (franja === 'tarde' ? 'rondas' : 'ahora')

function Afiche({ p, sello, onEntrar }) {
  const { Dibujo } = p
  return (
    <button type="button" onClick={() => onEntrar(p.id)} aria-label={`${p.nombre}. ${p.titular}. ${p.frase}${sello ? ` ${sello}.` : ''}`} style={{
      display: 'block', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: FONT,
      background: p.fondo, color: p.texto, border: 'none', borderRadius: 20, padding: '20px 20px 0',
      overflow: 'hidden', position: 'relative',
    }}>
      <span aria-hidden="true" style={{ display: 'block' }}>
        {/* El sello va junto al nombre, a la izquierda: a la derecha lo
            tapaba el botón flotante. */}
        <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, minHeight: 26 }}>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase', color: p.acento }}>{p.nombre}</span>
          {sello && (
            <span style={{
              fontSize: 12, fontWeight: 600, letterSpacing: '0.04em', padding: '4px 10px', borderRadius: 999,
              background: p.texto, color: p.fondo, whiteSpace: 'nowrap',
            }}>{sello}</span>
          )}
        </span>
        <span style={{
          display: 'block', marginTop: 10, fontWeight: 700, textTransform: 'uppercase',
          fontSize: 30, lineHeight: 1.02, letterSpacing: '-0.01em', textWrap: 'balance',
        }}>{p.titular}</span>
        <span style={{ display: 'block', marginTop: 6, fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontSize: 24, lineHeight: 1.1 }}>{p.cursiva}</span>
        <span style={{ display: 'flex', alignItems: 'flex-end', gap: 12, marginTop: 14 }}>
          <span style={{ flex: '1 1 50%', paddingBottom: 18 }}>
            <span style={{ display: 'block', fontSize: 15, lineHeight: 1.45 }}>{p.frase}</span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 14, fontSize: 15, fontWeight: 600,
              borderBottom: `2px solid ${p.acento}`, paddingBottom: 2,
            }}>
              Entrar
              <svg width="16" height="16" viewBox="0 0 24 24"><path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          </span>
          <svg viewBox="0 0 200 150" style={{ flex: '0 0 50%', maxWidth: 220, marginRight: -6, display: 'block' }}>
            <Dibujo />
          </svg>
        </span>
      </span>
    </button>
  )
}

// Sin Ronda+ la Comunidad es para leer (publicar es de Ronda+): la puerta no
// promete lo que adentro no puede hacer.
const FRASE_JUNTAS_LEER = 'Lee lo que otras preguntan sin decir su nombre y cómo les responde la Guía IA de Ronda.'

export default function InicioView({ nombre, franja, onEntrar, puedePreguntar }) {
  const delMomento = puertaDelMomento(franja)
  const sello = `Para esta ${franja}`
  const limpio = (nombre || '').trim().split(/\s+/)[0]
  return (
    <section aria-labelledby="inicio-titulo">
      <h1 id="inicio-titulo" style={{ margin: '4px 0 0', fontFamily: FONT, fontWeight: 700, textTransform: 'uppercase', color: MORADO, fontSize: 34, lineHeight: 1.02, letterSpacing: '-0.01em', textWrap: 'balance' }}>
        {limpio && <span style={{ display: 'block' }}>Hola, {limpio}.</span>}
        La vida pasa afuera de la pantalla
      </h1>
      <p style={{ margin: '8px 0 24px', fontFamily: FONT_DISPLAY, fontStyle: 'italic', fontSize: 26, lineHeight: 1.1, color: MORADO }}>
        y Ronda te ayuda a volver a ella
      </p>
      <nav aria-label="Las tres puertas de Ronda" style={{ display: 'grid', gap: 16 }}>
        {PUERTAS.map(p => (p.id === 'juntas' && !puedePreguntar ? { ...p, frase: FRASE_JUNTAS_LEER } : p)).map(p => (
          <Afiche key={p.id} p={p} sello={p.id === delMomento ? sello : null} onEntrar={onEntrar} />
        ))}
      </nav>
    </section>
  )
}
