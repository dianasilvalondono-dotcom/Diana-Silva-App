/* ── Curaduría de Ronda ──
   Ronda no organiza eventos ni tiene sedes: elige. Este archivo define
   las salas (tipos de plan), las colecciones (momentos de vida), las
   ciudades y la temporada del mes.

   Los planes reales vienen de Supabase (tabla `planes`, ver
   src/sql/curaduria.sql). Mientras la curadora no haya publicado planes
   en una ciudad, la vista muestra PLANES_EJEMPLO y los marca como
   "Ejemplo" en la interfaz. Son ficticios: no nombran negocios reales.
   Sus precios, duraciones y lo que incluyen también son de ejemplo.
   afiche: los textos del afiche de la portada (PortadaPlan) cuando el plan
   no tiene foto. Sin afiche, el afiche usa la sala y el título. */

export const CIUDADES = [
  { id: 'cartagena', label: 'Cartagena' },
  { id: 'bogota', label: 'Bogotá' },
]

/* La ciudad elegida en Afuera se recuerda en este dispositivo (rondas-12).
   Un valor que no está en CIUDADES (viejo o dañado) cae en Cartagena. */
export const CIUDAD_KEY = 'ronda_ciudad'
export const CIUDAD_POR_DEFECTO = 'cartagena'
export const ciudadValida = (c) => (CIUDADES.some(x => x.id === c) ? c : CIUDAD_POR_DEFECTO)

export const SALAS = [
  { id: 'salon', label: 'Libros e ideas', desc: 'Clubes de lectura y conversaciones' },
  { id: 'mesa', label: 'Mesa y cocina', desc: 'Catas, cocina y sobremesa' },
  { id: 'taller', label: 'Talleres', desc: 'Crear con las manos' },
  { id: 'movimiento', label: 'Moverse', desc: 'Caminar, bailar, entrenar' },
  { id: 'ciudad', label: 'Arte y ciudad', desc: 'Galerías, aperturas y recorridos' },
  { id: 'acompanamiento', label: 'Círculos', desc: 'Círculos de conversación para sentirte acompañada' },
]

/* Modalidad del plan: en persona o en línea (por voz, en grupo pequeño). */
export const MODALIDAD = {
  presencial: 'En persona',
  'en-linea': 'En línea',
}

export const COLECCIONES = [
  { id: 'recien-llegada', label: 'Recién llegada', desc: 'Para la que todavía no tiene a quién escribirle el viernes.' },
  { id: 'sesenta', label: 'Sesenta y estreno', desc: 'Planes de día, cerca de casa, con conversación de verdad.' },
  { id: 'sin-hablar', label: 'Para cuando no quiero hablar', desc: 'Lectura en silencio, caminatas y talleres.' },
  { id: 'voz-alta', label: 'Para pensar en voz alta', desc: 'Salones y tertulias.' },
]

export const ACCESO = {
  'solo-mujeres': 'Solo mujeres',
  mixto: 'Mixto',
}

/* Cuánto ruido hay en el plan (columna nivel_ruido). */
export const RUIDO = {
  bajo: 'Poco: se conversa en voz baja',
  medio: 'Medio: conversación animada',
  alto: 'Alto: música y movimiento',
}

/* La temporada vale entre `desde` y `hasta` (fechas locales, ambas
   incluidas). El mes del telón sale de `desde`. Cuando vence, el telón de
   Afuera vuelve a su texto general y Adentro deja de mostrar el libro hasta
   que la curadora publique la temporada siguiente aquí (rondas-22). */
export const TEMPORADA = {
  desde: '2026-10-01',
  hasta: '2026-10-31',
  nombre: 'Las que llegaron',
  texto: 'Este mes la curaduría mira a las mujeres que acaban de llegar a la ciudad.',
  /* "Para llevar": lo que se vive adentro durante la semana y se
     conversa afuera. Ejemplo hasta que la curadora elija el real.
     `donde` va por ciudad: cada una tiene su propio Salón. */
  libro: {
    titulo: 'Una habitación propia',
    autora: 'Virginia Woolf',
    donde: {
      cartagena: 'Se conversa en el Salón del miércoles',
      bogota: 'Se conversa en la Tertulia de ensayo del martes',
    },
    ejemplo: true,
  },
}

const claveDia = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/* ¿La temporada está vigente hoy? */
export function temporadaVigente(hoy = new Date()) {
  const k = claveDia(hoy)
  return k >= TEMPORADA.desde && k <= TEMPORADA.hasta
}

/* 'Octubre': el mes en que empieza la temporada, en español. */
export function mesTemporada() {
  const [anio, mes] = TEMPORADA.desde.split('-').map(Number)
  const nombre = new Date(anio, mes - 1, 1).toLocaleDateString('es-CO', { month: 'long' })
  return nombre.charAt(0).toUpperCase() + nombre.slice(1)
}

export const PLANES_EJEMPLO = [
  {
    id: 'ej-ctg-1', ciudad: 'cartagena', barrio: 'Getsemaní', sala: 'taller',
    zona: 'Getsemaní', portada_url: null, precio_cop: 85000, duracion_min: 120, nivel_ruido: 'bajo', quien_recibe: 'Lucía, ceramista', sin_hablar: true, incluye: 'Arcilla, herramientas, horneado de tu pieza y agua aromática.',
    afiche: { dibujo: 'taller', titular: 'Barro, café y gente nueva', abajo: 'un taller de cerámica para empezar de cero', nota: 'tu pieza sale del horno' },
    colecciones: ['recien-llegada', 'sin-hablar'],
    titulo: 'Taller de cerámica', cuando: 'Jueves, 6:00 p. m.', anfitriona: 'Lucía',
    acceso: 'solo-mujeres', verificacion: 2, cupos: 8,
    cedula: {
      porque: 'Lucía enseña con paciencia y nadie se conoce al llegar.',
      paraQuien: 'Para la que quiere hacer algo con las manos y hablar solo si le provoca.',
      comoLlegas: 'Lucía te recibe en la puerta. Se trabaja en mesas de cuatro.',
    },
  },
  {
    id: 'ej-ctg-2', ciudad: 'cartagena', barrio: 'Manga', sala: 'mesa',
    zona: 'Manga', portada_url: null, precio_cop: 120000, duracion_min: 150, nivel_ruido: 'medio', quien_recibe: 'Carolina, sommelier', sin_hablar: false, incluye: 'Cuatro copas de vino, tabla de quesos y agua.',
    afiche: { dibujo: 'mesa', titular: 'Una mesa larga para conocernos', abajo: 'una cata de vino para seis', nota: 'con una sommelier' },
    colecciones: ['recien-llegada', 'voz-alta'],
    titulo: 'Cata de vinos para seis', cuando: 'Jueves, 7:00 p. m.', anfitriona: 'Carolina',
    acceso: 'mixto', verificacion: 2, cupos: 6,
    cedula: {
      porque: 'Seis puestos, una sommelier que explica sin pose y una sobremesa larga.',
      paraQuien: 'Para la que quiere conocer gente sin entrar a un salón lleno.',
      comoLlegas: 'Carolina te llama por tu nombre y te sienta en una mesa de cuatro.',
    },
  },
  {
    id: 'ej-ctg-3', ciudad: 'cartagena', barrio: 'Bocagrande', sala: 'salon',
    zona: 'Bocagrande', portada_url: null, precio_cop: 35000, duracion_min: 90, nivel_ruido: 'bajo', quien_recibe: 'Marta, librera', sin_hablar: true, incluye: 'Café, pandebono y la guía de lectura del mes.',
    afiche: { dibujo: 'salon', titular: 'Un libro, café y caras conocidas', abajo: 'un club de lectura en voz alta', nota: 'café y pandebono incluidos' },
    colecciones: ['sesenta', 'voz-alta'],
    titulo: 'Salón literario de la mañana', cuando: 'Miércoles, 10:00 a. m.', anfitriona: 'Marta',
    acceso: 'solo-mujeres', verificacion: 1, cupos: 12,
    cedula: {
      porque: 'Un libro al mes y una conversación sin prisa.',
      paraQuien: 'Para la que se jubiló y quiere volver a pensar en voz alta.',
      comoLlegas: 'Puedes llegar con el libro leído o sin leer. La primera vez puedes solo escuchar.',
    },
  },
  {
    id: 'ej-ctg-4', ciudad: 'cartagena', barrio: 'Centro', sala: 'movimiento',
    zona: 'Centro', portada_url: null, precio_cop: null, duracion_min: 60, nivel_ruido: 'bajo', quien_recibe: 'Andrea, guía de caminata', sin_hablar: true, incluye: 'Agua y una fruta al final del recorrido.',
    afiche: { dibujo: 'muralla', titular: 'La muralla al amanecer, en compañía', abajo: 'una caminata para empezar el día juntas', nota: 'agua y fruta al final' },
    colecciones: ['recien-llegada', 'sin-hablar'],
    titulo: 'Caminata al amanecer por la muralla', cuando: 'Sábado, 6:00 a. m.', anfitriona: 'Andrea',
    acceso: 'solo-mujeres', verificacion: 1, cupos: 15,
    cedula: {
      porque: 'Una hora caminando al ritmo de la más lenta, con el mar al lado.',
      paraQuien: 'Para la que todavía no conoce la ciudad y quiere verla con otras.',
      comoLlegas: 'El grupo sale junto y vuelve junto. Nadie camina sola.',
    },
  },
  {
    id: 'ej-ctg-5', ciudad: 'cartagena', barrio: 'Manga', sala: 'acompanamiento',
    zona: 'Manga', portada_url: null, precio_cop: 40000, duracion_min: 90, nivel_ruido: 'bajo', quien_recibe: 'Natalia, facilitadora', sin_hablar: true, incluye: 'Té, galletas y una libreta para llevarte.',
    afiche: { dibujo: 'te', titular: 'Nueva en la ciudad, pero no sola', abajo: 'un círculo para conocer a otras mujeres', nota: 'té, galletas y una libreta' },
    colecciones: ['recien-llegada'],
    titulo: 'Círculo de conversación para recién llegadas', cuando: 'Martes, 6:30 p. m.', anfitriona: 'Natalia',
    acceso: 'solo-mujeres', verificacion: 2, cupos: 8,
    cedula: {
      porque: 'Ocho mujeres, una pregunta por encuentro y cada una comparte desde su propia experiencia.',
      paraQuien: 'Para la que está atravesando un cambio y quiere compañía con criterio.',
      comoLlegas: 'Ocho cupos. Natalia te escribe antes para saludarte.',
    },
  },
  {
    id: 'ej-ctg-6', ciudad: 'cartagena', barrio: 'En línea', sala: 'salon', modalidad: 'en-linea',
    zona: 'En línea', portada_url: null, precio_cop: null, duracion_min: 60, nivel_ruido: 'bajo', quien_recibe: 'Isabel, lectora', sin_hablar: true, incluye: 'La guía de lectura en PDF.',
    afiche: { dibujo: 'voz', titular: 'Leer juntas aunque estés lejos', abajo: 'un club de lectura por voz', nota: 'la guía te llega en PDF' },
    colecciones: ['voz-alta', 'sin-hablar'],
    titulo: 'Club de lectura por voz', cuando: 'Domingo, 5:00 p. m.', anfitriona: 'Isabel',
    acceso: 'solo-mujeres', verificacion: 1, cupos: 8,
    cedula: {
      porque: 'Ocho voces, un libro y una hora de conversación por audio.',
      paraQuien: 'Para la que prefiere conversar desde su casa.',
      comoLlegas: 'Te llega el enlace el día antes. Puedes entrar y solo escuchar.',
    },
  },
  {
    id: 'ej-bog-1', ciudad: 'bogota', barrio: 'Chapinero', sala: 'salon',
    zona: 'Chapinero', portada_url: null, precio_cop: 30000, duracion_min: 120, nivel_ruido: 'medio', quien_recibe: 'Juliana, editora', sin_hablar: false, incluye: 'Café, el texto impreso y un postre.',
    afiche: { dibujo: 'tertulia', titular: 'Un texto corto y una buena conversación', abajo: 'una tertulia sobre un ensayo', nota: 'café y postre incluidos' },
    colecciones: ['voz-alta', 'recien-llegada'],
    titulo: 'Tertulia de ensayo', cuando: 'Martes, 7:00 p. m.', anfitriona: 'Juliana',
    acceso: 'mixto', verificacion: 2, cupos: 14,
    cedula: {
      porque: 'Un texto corto, una pregunta grande y gente que escucha de verdad.',
      paraQuien: 'Para la que extraña conversar de ideas fuera del trabajo.',
      comoLlegas: 'Juliana abre con una pregunta para todas. Nadie tiene que hablar primero.',
    },
  },
  {
    id: 'ej-bog-2', ciudad: 'bogota', barrio: 'Usaquén', sala: 'taller',
    zona: 'Usaquén', portada_url: null, precio_cop: 70000, duracion_min: 150, nivel_ruido: 'bajo', quien_recibe: 'Elena, acuarelista', sin_hablar: true, incluye: 'Papel, pinceles, acuarelas y un refrigerio.',
    afiche: { dibujo: 'acuarela', titular: 'Un sábado lejos de la pantalla', abajo: 'una clase de acuarela para principiantes', nota: 'materiales incluidos' },
    colecciones: ['sesenta', 'sin-hablar'],
    titulo: 'Acuarela de sábado', cuando: 'Sábado, 10:00 a. m.', anfitriona: 'Elena',
    acceso: 'mixto', verificacion: 1, cupos: 10,
    cedula: {
      porque: 'Materiales listos, música suave y cero exigencia de saber pintar.',
      paraQuien: 'Para la que quiere crear algo bonito sin que nadie la evalúe.',
      comoLlegas: 'Elena te asigna un puesto al lado de alguien que ya vino antes.',
    },
  },
  {
    id: 'ej-bog-3', ciudad: 'bogota', barrio: 'Teusaquillo', sala: 'movimiento',
    zona: 'Teusaquillo', portada_url: null, precio_cop: 45000, duracion_min: 75, nivel_ruido: 'alto', quien_recibe: 'Paula, profesora de baile', sin_hablar: true, incluye: 'Clase guiada y agua.',
    afiche: { dibujo: 'baile', titular: 'Reírnos juntas desde el primer paso', abajo: 'una clase de baile desde cero', nota: 'clase guiada y agua' },
    colecciones: ['recien-llegada'],
    titulo: 'Baile para principiantes', cuando: 'Jueves, 6:30 p. m.', anfitriona: 'Paula',
    acceso: 'solo-mujeres', verificacion: 2, cupos: 16,
    cedula: {
      porque: 'Moverse al mismo ritmo junta a la gente más rápido que cualquier presentación.',
      paraQuien: 'Para la que llegó a Bogotá y quiere reírse con otras desde la primera clase.',
      comoLlegas: 'Paula repite cada paso las veces que haga falta.',
    },
  },
]
