/* Ilustración de la portada propia, una por tipo de plan (sala).
   Solo colores sólidos de la paleta, sin degradés ni círculos (el círculo
   queda para el logo). Es decorativa: el nombre del plan ya lo dice la
   portada (aria-label) y la tarjeta. viewBox 200 × 150. */

const ORQ = '#D6BFDD'   // orquídea
const ROSA = '#EBDDEF'  // rosado claro
const AGUA = '#BFD5EB'
const SAGE = '#E3E5D3'
const OLIVA = '#726D2D'
const MORADO = '#592147'
const NAVY = '#141833'

/* Salón: un libro abierto con sus renglones. */
function Salon() {
  return (
    <>
      <path d="M100 40 L28 28 L28 118 L100 130 Z" fill={ROSA} />
      <path d="M100 40 L172 28 L172 118 L100 130 Z" fill={ORQ} />
      <rect x="97" y="38" width="6" height="94" rx="3" fill={OLIVA} />
      {[52, 66, 80, 94].map(y => (
        <g key={y}>
          <path d={`M40 ${y - 6} L88 ${y + 2}`} stroke={MORADO} strokeWidth="3" strokeLinecap="round" />
          <path d={`M112 ${y + 2} L160 ${y - 6}`} stroke={MORADO} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <path d="M100 18 L104 26 L100 34 L96 26 Z" fill={SAGE} />
    </>
  )
}

/* Mesa: dos copas, una botella y el borde de la mesa. */
function Mesa() {
  const copa = (x) => (
    <g>
      <path d={`M${x - 18} 40 L${x + 18} 40 L${x + 14} 66 Q${x} 82 ${x - 14} 66 Z`} fill={ROSA} />
      <path d={`M${x - 16} 52 L${x + 16} 52 L${x + 14} 66 Q${x} 80 ${x - 14} 66 Z`} fill={ORQ} />
      <rect x={x - 2} y="76" width="4" height="34" fill={ROSA} />
      <rect x={x - 14} y="108" width="28" height="5" rx="2.5" fill={ROSA} />
    </g>
  )
  return (
    <>
      <rect x="92" y="34" width="22" height="80" rx="7" fill={OLIVA} />
      <rect x="98" y="18" width="10" height="20" rx="3" fill={OLIVA} />
      <rect x="95" y="62" width="16" height="22" rx="3" fill={SAGE} />
      {copa(58)}
      {copa(146)}
      <rect x="18" y="116" width="164" height="6" rx="3" fill={AGUA} />
    </>
  )
}

/* Taller: una vasija, un cuenco y la mesa del torno. */
function Taller() {
  return (
    <>
      <path d="M80 22 L108 22 L104 34 L120 54 L117 104 Q113 116 94 116 Q75 116 71 104 L68 54 L84 34 Z" fill={ORQ} />
      <path d="M70 70 Q94 76 118 70" stroke={MORADO} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M70 88 Q94 94 118 88" stroke={MORADO} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M136 92 L176 92 Q174 114 156 114 Q138 114 136 92 Z" fill={SAGE} />
      <rect x="40" y="116" width="120" height="8" rx="4" fill={AGUA} />
      <rect x="70" y="124" width="60" height="6" rx="3" fill={OLIVA} />
    </>
  )
}

/* Movimiento: el camino que sube por las colinas, con los pasos. */
function Movimiento() {
  return (
    <>
      <path d="M10 120 L70 52 L104 88 L136 46 L190 120 Z" fill={ORQ} />
      <path d="M10 120 L52 86 L92 120 Z" fill={ROSA} />
      <path d="M118 120 L152 82 L190 120 Z" fill={AGUA} />
      <path d="M30 128 Q80 110 110 118 Q148 128 176 108" stroke={SAGE} strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="2 12" />
      <path d="M128 28 L136 18 L144 28 L136 38 Z" fill={SAGE} />
    </>
  )
}

/* Muralla de Cartagena: el lienzo de piedra con sus almenas, una garita
   en la esquina, el mar abajo y el sol que sale (rombo, sin círculos). */
function Muralla() {
  return (
    <>
      <path d="M56 22 L68 36 L56 50 L44 36 Z" fill={SAGE} />
      <rect x="12" y="112" width="176" height="24" fill={AGUA} />
      <path d="M24 122 L54 122 M74 128 L110 128 M130 121 L168 121" stroke="#F7F1F7" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 112 L20 74 L188 74 L188 112 Z" fill={ORQ} />
      {[22, 44, 66, 88, 110].map(x => <rect key={x} x={x} y="64" width="14" height="12" rx="2" fill={ORQ} />)}
      <path d="M22 88 L132 88 M18 100 L132 100" stroke={ROSA} strokeWidth="3" strokeLinecap="round" />
      <rect x="70" y="80" width="12" height="7" rx="2" fill={MORADO} />
      <path d="M136 74 L172 74 L162 90 L146 90 Z" fill={ROSA} />
      <rect x="140" y="40" width="28" height="36" rx="3" fill={ROSA} />
      <path d="M137 42 Q154 12 171 42 Z" fill={MORADO} />
      <rect x="152" y="18" width="4" height="8" rx="2" fill={MORADO} />
      <rect x="151" y="50" width="6" height="16" rx="3" fill={MORADO} />
    </>
  )
}

/* Una taza con su plato y el vapor. */
function Taza({ x, y = 84, c = ORQ }) {
  return (
    <g>
      <path d={`M${x - 8} ${y - 26} Q${x - 4} ${y - 32} ${x - 8} ${y - 38} M${x + 4} ${y - 26} Q${x + 8} ${y - 32} ${x + 4} ${y - 38}`} stroke={ROSA} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d={`M${x + 16} ${y - 12} Q${x + 30} ${y - 12} ${x + 26} ${y} Q${x + 22} ${y + 8} ${x + 13} ${y + 6}`} stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d={`M${x - 20} ${y - 18} L${x + 20} ${y - 18} L${x + 15} ${y + 14} Q${x} ${y + 20} ${x - 15} ${y + 14} Z`} fill={c} />
      <rect x={x - 28} y={y + 16} width="56" height="6" rx="3" fill={AGUA} />
    </g>
  )
}

/* Círculo de recién llegadas: dos tazas de té y una libreta. */
function Te() {
  return (
    <>
      <g transform="rotate(-7 46 90)">
        <rect x="22" y="58" width="50" height="64" rx="5" fill={SAGE} />
        <rect x="22" y="58" width="8" height="64" rx="3" fill={OLIVA} />
        {[74, 86, 98].map(y => <path key={y} d={`M38 ${y} L64 ${y}`} stroke={MORADO} strokeWidth="2.5" strokeLinecap="round" />)}
      </g>
      <Taza x={110} y={92} c={ORQ} />
      <Taza x={160} y={98} c={ROSA} />
    </>
  )
}

/* Club por voz: el teléfono, las ondas de la voz y un libro pequeño. */
function Voz() {
  return (
    <>
      <path d="M50 92 L20 86 L20 122 L50 128 Z" fill={ROSA} />
      <path d="M50 92 L80 86 L80 122 L50 128 Z" fill={ORQ} />
      <rect x="96" y="26" width="44" height="96" rx="10" fill={MORADO} />
      <rect x="101" y="36" width="34" height="72" rx="4" fill={ROSA} />
      {[52, 62, 72, 82, 92].map((y, i) => <rect key={y} x={110 - (i % 2) * 2} y={y} width={16 + (i % 2) * 4} height="4" rx="2" fill={ORQ} />)}
      <path d="M150 56 Q158 72 150 88" stroke={OLIVA} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M162 46 Q176 72 162 98" stroke={OLIVA} strokeWidth="4" fill="none" strokeLinecap="round" />
    </>
  )
}

/* Tertulia: el ensayo impreso, una taza de café y un postre. */
function Tertulia() {
  return (
    <>
      <rect x="24" y="44" width="56" height="74" rx="3" fill={ROSA} transform="rotate(-8 52 81)" />
      <rect x="32" y="40" width="56" height="74" rx="3" fill="#F7F1F7" stroke={ORQ} strokeWidth="2" transform="rotate(4 60 77)" />
      {[56, 66, 76, 86, 96].map(y => <path key={y} d={`M42 ${y} L${y === 96 ? 64 : 78} ${y + 2}`} stroke={MORADO} strokeWidth="2.5" strokeLinecap="round" />)}
      <Taza x={118} y={96} c={ORQ} />
      <path d="M150 116 L184 116 L184 98 L150 108 Z" fill={SAGE} />
      <path d="M150 108 L184 98 L184 92 L150 102 Z" fill={OLIVA} />
      <rect x="146" y="116" width="42" height="5" rx="2.5" fill={AGUA} />
    </>
  )
}

/* Acuarela: la hoja con manchas de color, la paleta y el pincel. */
function Acuarela() {
  return (
    <>
      <g transform="rotate(-6 70 80)">
        <rect x="26" y="34" width="92" height="88" rx="4" fill="#F7F1F7" stroke={ORQ} strokeWidth="2" />
        <path d="M38 96 Q58 78 76 92 Q94 106 108 88" stroke={AGUA} strokeWidth="12" fill="none" strokeLinecap="round" />
        <path d="M40 60 Q60 48 80 58" stroke={ORQ} strokeWidth="12" fill="none" strokeLinecap="round" />
        <path d="M90 50 L104 64" stroke={SAGE} strokeWidth="12" strokeLinecap="round" />
      </g>
      <rect x="124" y="84" width="60" height="40" rx="10" fill={ROSA} />
      {[[132, 92, MORADO], [150, 92, AGUA], [168, 92, OLIVA], [132, 108, ORQ], [150, 108, SAGE]].map(([x, y, c]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="12" height="10" rx="3" fill={c} />
      ))}
      <g transform="rotate(38 150 54)">
        <rect x="146" y="18" width="8" height="58" rx="4" fill={OLIVA} />
        <rect x="145" y="74" width="10" height="10" rx="2" fill={NAVY} />
        <path d="M145 84 L155 84 Q154 98 150 102 Q146 98 145 84 Z" fill={MORADO} />
      </g>
    </>
  )
}

/* Baile: un par de zapatos de tacón en paso, con las huellas del recorrido. */
function Zapato({ x, y, c, giro = 0, escala = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro} 38 24) scale(${escala})`}>
      <path d="M6 10 Q20 22 40 24 L60 26 Q72 28 72 35 L70 39 L44 39 Q24 37 12 27 L6 25 Z" fill={c} />
      <path d="M12 27 Q24 37 44 39 L70 39" stroke={MORADO} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M5 24 L13 27 L12 46 L9 46 Z" fill={MORADO} />
      <path d="M38 23 L46 14" stroke={MORADO} strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}
function Baile() {
  return (
    <>
      <path d="M18 128 Q70 110 100 122 Q136 136 184 112" stroke={SAGE} strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray="2 12" />
      <Zapato x={22} y={66} c={ORQ} escala={1.15} />
      <Zapato x={98} y={44} c={ROSA} giro={-18} escala={1.15} />
      <path d="M86 26 L92 34 L86 42 L80 34 Z" fill={SAGE} />
      <path d="M168 82 L173 89 L168 96 L163 89 Z" fill={AGUA} />
    </>
  )
}

/* Ciudad: fachadas con balcones y una puerta en arco. */
function Ciudad() {
  return (
    <>
      <rect x="20" y="52" width="48" height="74" rx="4" fill={ROSA} />
      <rect x="72" y="30" width="56" height="96" rx="4" fill={ORQ} />
      <rect x="132" y="60" width="48" height="66" rx="4" fill={AGUA} />
      {[66, 88].map(y => <rect key={y} x="32" y={y} width="24" height="12" rx="2" fill={MORADO} />)}
      {[44, 66].map(y => (
        <g key={y}>
          <rect x="84" y={y} width="12" height="14" rx="2" fill={MORADO} />
          <rect x="104" y={y} width="12" height="14" rx="2" fill={MORADO} />
          <rect x="82" y={y + 14} width="36" height="3" rx="1.5" fill={OLIVA} />
        </g>
      ))}
      <path d="M90 126 L90 104 Q100 92 110 104 L110 126 Z" fill={MORADO} />
      {[74, 96].map(y => <rect key={y} x="144" y={y} width="24" height="12" rx="2" fill={NAVY} />)}
    </>
  )
}

/* Acompañamiento: tres formas que se tocan, una al lado de la otra. */
function Acompanamiento() {
  return (
    <>
      <rect x="30" y="44" width="62" height="62" rx="18" fill={ROSA} transform="rotate(-8 61 75)" />
      <rect x="108" y="44" width="62" height="62" rx="18" fill={AGUA} transform="rotate(8 139 75)" />
      <rect x="69" y="58" width="62" height="62" rx="18" fill={ORQ} />
      <path d="M86 90 Q100 102 114 90" stroke={MORADO} strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="40" y="126" width="120" height="5" rx="2.5" fill={SAGE} />
    </>
  )
}

/* Si llega una sala nueva: un patrón de rombos. */
function Patron() {
  return (
    <>
      {[[60, 50, ROSA], [100, 50, ORQ], [140, 50, AGUA], [80, 90, ORQ], [120, 90, SAGE]].map(([x, y, c]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 22} L${x + 18} ${y} L${x} ${y + 22} L${x - 18} ${y} Z`} fill={c} />
      ))}
    </>
  )
}

const POR_SALA = { muralla: Muralla, te: Te, voz: Voz, tertulia: Tertulia, acuarela: Acuarela, baile: Baile, salon: Salon, mesa: Mesa, taller: Taller, movimiento: Movimiento, ciudad: Ciudad, acompanamiento: Acompanamiento }

export default function IlustracionSala({ sala, dibujo }) {
  const Dibujo = POR_SALA[dibujo] || POR_SALA[sala] || Patron
  return (
    <svg viewBox="12 12 176 124" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet"
      style={{ display: 'block', width: '100%', height: '100%' }}>
      <Dibujo />
    </svg>
  )
}
