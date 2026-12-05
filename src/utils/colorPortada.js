/* El color de fondo de la página de un plan sale de su portada.
   1. Se dibuja la imagen pequeña en un canvas y se toma el tono que más
      se repite (sin los casi blancos ni los casi negros).
   2. Se oscurece hasta que el texto claro (#F7F1F7) tenga contraste de
      al menos 4.5:1 (WCAG AA).
   Si no se puede leer la imagen (no cargó o el servidor no deja leerla),
   el fondo es el morado de Ronda. */

export const FONDO_POR_DEFECTO = '#592147'
export const TEXTO_CLARO = '#F7F1F7'
const CONTRASTE_MIN = 4.5

const hexARgb = (hex) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const rgbAHex = (rgb) => '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase()

function luminancia([r, g, b]) {
  const [R, G, B] = [r, g, b].map(v => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

export function contraste(a, b) {
  const la = luminancia(typeof a === 'string' ? hexARgb(a) : a)
  const lb = luminancia(typeof b === 'string' ? hexARgb(b) : b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/* Baja el brillo en pasos del 6 % hasta llegar al contraste pedido. */
export function oscurecerHastaContraste(rgb, texto = TEXTO_CLARO, minimo = CONTRASTE_MIN) {
  let c = rgb.slice()
  for (let i = 0; i < 60 && contraste(c, texto) < minimo; i++) c = c.map(v => v * 0.94)
  return rgbAHex(c)
}

/* El tono que más se repite: cada pixel cae en una caja de 32 niveles por
   canal; gana la caja con más pixeles y se usa el promedio de esa caja. */
export function colorDominante(img) {
  try {
    const lado = 40
    const canvas = document.createElement('canvas')
    canvas.width = lado
    canvas.height = lado
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, lado, lado)
    const { data } = ctx.getImageData(0, 0, lado, lado)
    const cajas = new Map()
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue
      const r = data[i], g = data[i + 1], b = data[i + 2]
      const max = Math.max(r, g, b), min = Math.min(r, g, b)
      if (max > 240 && min > 225) continue // casi blanco
      if (max < 18) continue               // casi negro
      const k = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5)
      const caja = cajas.get(k) || { n: 0, r: 0, g: 0, b: 0 }
      caja.n++; caja.r += r; caja.g += g; caja.b += b
      cajas.set(k, caja)
    }
    let mejor = null
    for (const caja of cajas.values()) if (!mejor || caja.n > mejor.n) mejor = caja
    if (!mejor) return null
    return [mejor.r / mejor.n, mejor.g / mejor.n, mejor.b / mejor.n]
  } catch {
    // Imagen de otro dominio sin permiso de lectura (canvas "tainted").
    return null
  }
}

/* De la imagen ya cargada al color de fondo listo para usar. */
export function fondoDesdePortada(img) {
  const rgb = img ? colorDominante(img) : null
  return rgb ? oscurecerHastaContraste(rgb) : FONDO_POR_DEFECTO
}
