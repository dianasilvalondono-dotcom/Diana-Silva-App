/* RondasView — "Afuera": Ronda como curadora de vida real.
   Ronda no organiza eventos ni tiene sedes: elige planes y los presenta
   con su cédula (por qué está aquí, para quién es, cómo llegas).

   Diseño aprobado por Diana (oct 2026): telón morado arriba (lo pinta
   App.jsx) y hoja clara redondeada con el contenido. Aquí van el plan
   sugerido, los filtros de sala, la lista de planes y "el plan abierto".
   Portada (dic 2026, rama plan-portada): cada plan es una tarjeta con su
   portada arriba, como una ficha de evento; el plan abierto es una página
   completa cuyo fondo toma el color de la portada, con la hoja clara
   "Antes de ir" debajo de las acciones.
   Rosado y verde solo en etiquetas pequeñas. El color nunca va solo:
   siempre acompañado de texto. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { C } from '../../constants/colors'
import { FONT_DISPLAY } from '../../constants/tokens'
import { ESPACIO_FLOTANTES } from '../../constants/flotantes'
import { CIUDADES, SALAS, ACCESO, MODALIDAD, RUIDO, CIUDAD_KEY, CIUDAD_POR_DEFECTO, ciudadValida } from '../../constants/curaduria'
import { load, save } from '../../utils/helpers'
import { getPlanes, getReservas, getReservasLocales, reservarCupo, liberarCupo, enviarReporte, getDireccion, proximaFecha } from '../../lib/curaduria'
import PortadaPlan from '../ui/PortadaPlan'
import { FONDO_POR_DEFECTO, TEXTO_CLARO } from '../../utils/colorPortada'
import { track } from '../../lib/analytics'
import LineaCrisis from '../ui/LineaCrisis'
import { EnlacePolitica } from '../Autorizaciones'
import { BOTON_AYUDA } from '../../utils/crisis'

const salaLabel = (id) => SALAS.find(s => s.id === id)?.label || id

/* "1 cupo", "8 cupos"; si se sabe cuántos quedan, eso (rondas-10). */
const textoCupos = (n) => (n === 1 ? '1 cupo' : `${n} cupos`)
const cuposVisibles = (plan) => {
  if (plan.restantes != null) {
    if (plan.restantes === 0) return 'Cupos llenos'
    return `${plan.restantes === 1 ? 'Queda' : 'Quedan'} ${textoCupos(plan.restantes)}`
  }
  return plan.cupos ? textoCupos(plan.cupos) : ''
}
const sinCupos = (plan) => plan.restantes === 0

/* Con fecha real, el día exacto en hora de Colombia: "Jueves 22 oct" y
   "6:00 p. m." (rondas-11). Sin fecha (los ejemplos), el texto 'cuando'. */
const FORMATO_DIA = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', weekday: 'long', day: 'numeric', month: 'short' })
const FORMATO_HORA = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', hour: 'numeric', minute: '2-digit' })
const fechaDe = (plan) => {
  if (!plan.fecha) return null
  const d = new Date(plan.fecha)
  return Number.isNaN(d.getTime()) ? null : d
}
const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1)
/* → ["Jueves", "22 oct", "6:00 p. m."] o null */
const partesFecha = (plan) => {
  const d = fechaDe(plan)
  if (!d) return null
  const p = Object.fromEntries(FORMATO_DIA.formatToParts(d).map(x => [x.type, x.value]))
  return [mayuscula(p.weekday), `${p.day} ${p.month}`, FORMATO_HORA.format(d)]
}
/* Para el afiche: ['Jueves', '6:00 p. m.'] */
const fechaAfiche = (plan) => {
  const f = partesFecha(plan)
  if (f) return [f[0], f[2]]
  const [dia, hora] = (plan.cuando || '').split(', ')
  return dia ? [dia, hora || ''] : null
}
const cuandoVisible = (plan) => {
  const f = partesFecha(plan)
  return f ? `${f[0]} ${f[1]}, ${f[2]}` : plan.cuando
}

const ENFOCABLES = 'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
/* Con la Ayuda (u otro diálogo de la app) abierta encima de la hoja, el
   teclado es de ese diálogo: Tab da la vuelta allá y Escape cierra solo ese. */
const otroDialogoAbierto = (el) => {
  const activo = document.activeElement
  return !!activo?.closest?.('[role="dialog"]') && !el?.contains(activo)
}
/* Con el diálogo abierto, Tab y Shift+Tab dan la vuelta dentro de él y no
   se van a lo que queda detrás (rondas-15). */
function useTrampaFoco(ref, activo) {
  useEffect(() => {
    if (!activo) return
    const alTeclear = (e) => {
      const el = ref.current
      if (e.key !== 'Tab' || !el || otroDialogoAbierto(el)) return
      const focos = [...el.querySelectorAll(ENFOCABLES)]
      if (!focos.length) return
      const primero = focos[0]
      const ultimo = focos[focos.length - 1]
      const dentro = el.contains(document.activeElement)
      if (e.shiftKey && (!dentro || document.activeElement === primero)) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && (!dentro || document.activeElement === ultimo)) {
        e.preventDefault()
        primero.focus()
      }
    }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [ref, activo])
}

/* El aviso se cierra solo y también con su botón (rondas-4). */
function TarjetaAviso({ texto, onCerrar }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 4,
      background: C.navy, color: '#FFFFFF', borderRadius: 16, padding: '6px 4px 6px 18px',
      boxShadow: '0 10px 32px rgba(20,24,51,0.30)', fontSize: 15, lineHeight: 1.45,
    }}>
      <span style={{ flex: 1, padding: '10px 0' }}>{texto}</span>
      <button onClick={onCerrar} aria-label="Cerrar aviso" style={{
        width: 44, height: 44, flexShrink: 0, border: 'none', background: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
    </div>
  )
}

const eyebrow = (color) => ({
  fontSize: 12, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color,
})

const pillStyle = (tono) => {
  const tonos = {
    rosa: { background: C.orquideaClara, color: C.morado },
    rosaFuerte: { background: C.orquidea, color: C.morado },
    verde: { background: C.sageClara, color: C.olivaOscura },
    agua: { background: C.aguaClara, color: C.navy },
  }
  return {
    ...tonos[tono],
    fontSize: 12, fontWeight: 600, borderRadius: 10, padding: '4px 10px',
    whiteSpace: 'nowrap', display: 'inline-block',
  }
}


/* ── Selector de ciudad (compacto) ──
   Botones de elegir (aria-pressed), como los filtros de sala: no son
   pestañas, porque no hay un panel por ciudad sino la misma página con
   otros planes. */
function SelectorCiudad({ ciudad, onChange }) {
  return (
    <div role="group" aria-label="Ciudad" style={{
      display: 'inline-flex', padding: 3, borderRadius: 14, background: C.card,
      border: `1px solid ${C.border}`,
    }}>
      {CIUDADES.map(c => {
        const active = ciudad === c.id
        return (
          <button key={c.id} type="button" aria-pressed={active} onClick={() => onChange(c.id)} style={{
            minHeight: 40, padding: '0 16px', borderRadius: 11, border: 'none', cursor: 'pointer',
            background: active ? C.morado : 'transparent', color: active ? '#FFFFFF' : C.muted,
            fontSize: 15, fontWeight: 600, fontFamily: 'inherit',
          }}>{c.label}</button>
        )
      })}
    </div>
  )
}

/* ── Datos para decidir ── */
const FORMATO_PESOS = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
/* "$85.000 · precio final". Sin precio (o en 0) no hay etiqueta. */
const textoPrecio = (plan) => (plan.precio_cop > 0
  ? `${FORMATO_PESOS.format(plan.precio_cop).replace(/\s/g, '')} · precio final`
  : null)
const pillPrecio = {
  display: 'inline-block', background: C.sageClara, color: C.olivaOscura,
  fontSize: 14, fontWeight: 600, borderRadius: 10, padding: '6px 12px', whiteSpace: 'nowrap',
}
/* 90 → "1 h 30 min"; 60 → "1 hora"; 45 → "45 min" */
const textoDuracion = (min) => {
  if (!min) return null
  const h = Math.floor(min / 60), m = min % 60
  if (!h) return `${m} min`
  if (!m) return h === 1 ? '1 hora' : `${h} horas`
  return `${h} h ${m} min`
}
const textoGrupo = (plan) => {
  if (!plan.cupos) return null
  const base = `Grupo de ${plan.cupos}`
  if (plan.restantes == null) return base
  if (plan.restantes === 0) return `${base} · cupos llenos`
  return `${base} · ${plan.restantes === 1 ? 'queda 1 cupo' : `quedan ${plan.restantes} cupos`}`
}
const textoSinHablar = (v) => (v == null ? null
  : v ? 'No. Puedes ir y solo escuchar.'
  : 'Sí: aquí se conversa y te invitan a participar.')
const textoAcceso = (a) => (a === 'mixto' ? 'Mixto: mujeres y hombres' : ACCESO[a] || null)
const zonaDe = (plan) => plan.zona || plan.barrio

const sinMovimiento = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* ── Archivo de calendario (.ics) ── */
const fechaIcs = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const escaparIcs = (t = '') => String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')
function descargarCalendario(plan) {
  const inicio = fechaDe(plan) || proximaFecha(plan.cuando)
  if (!inicio) return false
  const fin = new Date(inicio.getTime() + (plan.duracion_min || 120) * 60 * 1000)
  const lugar = plan.modalidad === 'en-linea' ? 'En línea' : [zonaDe(plan), CIUDADES.find(c => c.id === plan.ciudad)?.label].filter(Boolean).join(', ')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ronda//Planes//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${plan.id}@rondahub.com`,
    `DTSTAMP:${fechaIcs(new Date())}`,
    `DTSTART:${fechaIcs(inicio)}`,
    `DTEND:${fechaIcs(fin)}`,
    `SUMMARY:${escaparIcs(plan.titulo)}`,
    `LOCATION:${escaparIcs(lugar)}`,
    `DESCRIPTION:${escaparIcs('Plan elegido por Ronda. La dirección te llega cuando apartes tu cupo.')}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'plan-ronda.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}

/* ── Un plan de la lista: tarjeta con la portada arriba ── */
/* compacta: en la cuadrícula de dos columnas, debajo del plan sugerido. */
function TarjetaPlan({ plan, reservado, onAbrir, compacta = false }) {
  const precio = textoPrecio(plan)
  return (
    <button onClick={() => onAbrir(plan)} style={{
      display: 'block', width: '100%', padding: 0, background: 'none', border: 'none',
      cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', color: C.navy,
    }}>
      <PortadaPlan plan={plan} compacta={compacta} etiqueta={salaLabel(plan.sala)} fecha={fechaAfiche(plan)} />
      {/* El afiche ya trae el día y la hora; solo la foto necesita la fecha aquí. */}
      {plan.portada_url && <span style={{ display: 'block', ...eyebrow(C.oliva), fontSize: compacta ? 11 : 12, letterSpacing: compacta ? '0.08em' : '0.14em', marginTop: 4 }}>{cuandoVisible(plan)}</span>}
      <span style={{ display: 'block', margin: compacta ? '4px 0 6px' : '6px 0 8px', fontFamily: FONT_DISPLAY, fontSize: compacta ? 21 : 28, fontWeight: 600, lineHeight: 1.08 }}>
        {plan.titulo}
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: compacta ? 6 : 8, flexWrap: 'wrap', fontSize: compacta ? 14 : 15, color: C.muted, lineHeight: 1.35 }}>
        <span>{(compacta ? [zonaDe(plan), ACCESO[plan.acceso]] : [zonaDe(plan), ACCESO[plan.acceso], cuposVisibles(plan)]).filter(Boolean).join(' · ')}</span>
        {precio && <span style={compacta ? { ...pillPrecio, fontSize: 13, padding: '4px 8px' } : pillPrecio}>{compacta ? precio.replace(' · precio final', '') : precio}</span>}
        {plan.ejemplo && (
          <span style={{ ...pillStyle('agua'), background: 'transparent', border: `1px solid ${C.border}`, color: C.muted }}>Ejemplo</span>
        )}
      </span>
      {reservado && <span style={{ display: 'block', marginTop: 8, fontSize: 15, fontWeight: 600, color: C.oliva }}>Tu cupo está apartado ✓</span>}
    </button>
  )
}

/* Botón claro con borde, sobre el fondo de la portada. */
const botonContorno = {
  minHeight: 48, padding: '0 16px', borderRadius: 14, cursor: 'pointer',
  background: 'transparent', color: TEXTO_CLARO, border: `1.5px solid ${TEXTO_CLARO}`,
  fontSize: 15, fontWeight: 600, fontFamily: 'inherit',
}

/* Una fila de "Antes de ir": se muestra solo si hay dato. */
function FilaDato({ label, children }) {
  if (children == null || children === '') return null
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '112px 1fr', gap: 12, padding: '12px 0', borderTop: '1px solid rgba(20,24,51,0.10)' }}>
      <dt style={{ fontSize: 14, fontWeight: 600, color: C.muted, lineHeight: 1.4 }}>{label}</dt>
      <dd style={{ margin: 0, fontSize: 16, color: C.navy, lineHeight: 1.4 }}>{children}</dd>
    </div>
  )
}

/* ── El plan abierto: página completa ──
   Arriba la portada grande y el fondo toma su color; debajo, lo que hace
   falta para decidir y la hoja clara "Antes de ir". */
function HojaPlan({ plan, reservado, ocupado, aviso, onCerrarAviso, onAviso, onCerrar, onReservar, onLiberar, onEscribir, onIrAdentro, onAyuda }) {
  const cerrarRef = useRef(null)
  const hojaRef = useRef(null)
  const reservarRef = useRef(null)
  const avisoRef = useRef(null)
  const [confirmandoLiberar, setConfirmandoLiberar] = useState(false)
  const [masAbierto, setMasAbierto] = useState(false)
  const [fondo, setFondo] = useState(FONDO_POR_DEFECTO)
  const [direccion, setDireccion] = useState(null)
  useEffect(() => {
    if (aviso) avisoRef.current?.scrollIntoView({ block: 'nearest', behavior: sinMovimiento() ? 'auto' : 'smooth' })
  }, [aviso])
  useEffect(() => { cerrarRef.current?.focus() }, [])
  useTrampaFoco(hojaRef, true)
  // La dirección exacta solo se pide (y Supabase solo la da) con cupo apartado.
  useEffect(() => {
    if (!reservado) return
    let vigente = true
    getDireccion(plan).then(d => { if (vigente) setDireccion(d) })
    return () => { vigente = false }
  }, [reservado, plan])
  const lleno = !reservado && sinCupos(plan)
  const inactivo = reservado || lleno || ocupado
  const precio = textoPrecio(plan)
  const enLinea = plan.modalidad === 'en-linea'
  const ciudadLabel = CIUDADES.find(c => c.id === plan.ciudad)?.label
  // Al cerrar el aviso o la pregunta de liberar, el foco vuelve al botón del cupo.
  const cerrarAviso = () => {
    onCerrarAviso()
    setTimeout(() => reservarRef.current?.focus(), 0)
  }
  const terminarLiberar = async (liberar) => {
    if (liberar) await onLiberar(plan)
    setConfirmandoLiberar(false)
    setTimeout(() => reservarRef.current?.focus(), 0)
  }
  useEffect(() => {
    const alTeclear = (e) => { if (e.key === 'Escape' && !otroDialogoAbierto(hojaRef.current)) onCerrar() }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [onCerrar])

  const compartir = async () => {
    const texto = `${plan.titulo}, ${cuandoVisible(plan)}. Un plan elegido por Ronda.`
    const url = window.location.origin
    try {
      if (navigator.share) {
        await navigator.share({ title: plan.titulo, text: texto, url })
        return
      }
      await navigator.clipboard.writeText(`${texto} ${url}`)
      onAviso('Copiamos el plan para que lo compartas.')
    } catch (e) {
      if (e?.name !== 'AbortError') onAviso('Desde este navegador no se puede compartir. Copia el enlace de la página.')
    }
  }
  const calendario = () => {
    if (descargarCalendario(plan)) onAviso('Listo: ábrelo para agregarlo a tu calendario.')
    else onAviso('Este plan todavía no tiene fecha para el calendario.')
  }

  return (
    <div onClick={onCerrar} style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(20,24,51,0.45)' }}>
      <section
        ref={hojaRef}
        role="dialog" aria-modal="true" aria-labelledby="plan-abierto-titulo"
        onClick={e => e.stopPropagation()}
        style={{
          position: 'fixed', left: '50%', transform: 'translateX(-50%)', top: 0, bottom: 0,
          width: '100%', maxWidth: 600, background: fondo, color: TEXTO_CLARO,
          overflowY: 'auto', overscrollBehavior: 'contain',
          display: 'flex', flexDirection: 'column',
        }}>
        {/* Arriba, «Ayuda» (la misma del encabezado, que la página tapa) y
            cerrar. Fija al bajar: en el celular el corazón flotante se
            esconde con la hoja abierta y esta «Ayuda» queda siempre a la vista. */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          position: 'sticky', top: 0, zIndex: 2, background: fondo, flexShrink: 0,
          padding: 'calc(env(safe-area-inset-top, 0px) + 8px) 20px 8px',
        }}>
          {onAyuda ? (
            <button type="button" onClick={onAyuda} style={{
              minHeight: 44, padding: '0 10px', marginLeft: -10,
              background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              fontSize: 16, fontWeight: 600, color: TEXTO_CLARO, textDecoration: 'underline', textUnderlineOffset: 2,
            }}>{BOTON_AYUDA}</button>
          ) : <span />}
          <button ref={cerrarRef} onClick={onCerrar} aria-label="Cerrar el plan" style={{
            width: 44, height: 44, marginRight: -8, border: 'none', background: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke={TEXTO_CLARO} strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>

        <div style={{ padding: '0 20px' }}>
          <PortadaPlan plan={plan} grande etiqueta={salaLabel(plan.sala)} fecha={fechaAfiche(plan)} onFondo={setFondo} />

          <h2 id="plan-abierto-titulo" style={{ margin: '14px 0 8px', fontFamily: FONT_DISPLAY, fontSize: 38, fontWeight: 600, lineHeight: 1.02, color: TEXTO_CLARO }}>
            {plan.titulo}
          </h2>
          <div style={{ fontSize: 17, lineHeight: 1.4, color: TEXTO_CLARO }}>
            {cuandoVisible(plan)}{textoDuracion(plan.duracion_min) ? ` · ${textoDuracion(plan.duracion_min)}` : ''}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
            {precio && <span style={pillPrecio}>{precio}</span>}
            <span style={pillStyle('verde')}>✓ Organizadora verificada</span>
            {enLinea && <span style={pillStyle('agua')}>{MODALIDAD['en-linea']}</span>}
            {plan.ejemplo && (
              <span style={{ fontSize: 12, fontWeight: 600, borderRadius: 10, padding: '3px 10px', border: `1px solid ${TEXTO_CLARO}`, color: TEXTO_CLARO }}>Ejemplo</span>
            )}
          </div>

          {/* Tres acciones, en este orden. aria-disabled y no disabled: el
              foco no se pierde al apartar (rondas-15). */}
          <button
            ref={reservarRef}
            onClick={() => !inactivo && onReservar(plan)}
            aria-disabled={inactivo}
            style={{
              width: '100%', minHeight: 52, marginTop: 18, border: 'none', borderRadius: 14,
              background: lleno ? 'rgba(247,241,247,0.75)' : '#FFFFFF',
              color: reservado ? C.olivaOscura : lleno ? C.muted : C.morado,
              fontSize: 17, fontWeight: 600, letterSpacing: '0.02em', fontFamily: 'inherit',
              cursor: inactivo ? 'default' : 'pointer',
            }}>
            {reservado ? 'Tu cupo está apartado ✓'
              : lleno ? 'Cupos llenos'
              : ocupado ? 'Apartando…'
              : 'Apartar mi cupo'}
          </button>
          <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
            <button onClick={() => onEscribir(plan)} style={{ ...botonContorno, flex: 1 }}>
              Escribirle al equipo de Ronda
            </button>
            <button onClick={() => setMasAbierto(v => !v)} aria-expanded={masAbierto} aria-controls="plan-mas" style={{ ...botonContorno, minWidth: 76 }}>
              Más
            </button>
          </div>
          {masAbierto && (
            <div id="plan-mas" role="group" aria-label="Más opciones" style={{ display: 'flex', gap: 10, marginTop: 10 }}>
              <button onClick={compartir} style={{ ...botonContorno, flex: 1 }}>Compartir</button>
              <button onClick={calendario} style={{ ...botonContorno, flex: 1 }}>Agregar al calendario</button>
            </div>
          )}
          {/* El aviso va debajo de las acciones: no las tapa (rondas-4). */}
          <div ref={avisoRef} role="status" aria-live="polite" style={{ scrollMarginBottom: 16 }}>
            {aviso && <div style={{ marginTop: 12 }}><TarjetaAviso texto={aviso} onCerrar={cerrarAviso} /></div>}
          </div>
          {/* "Ya no puedo ir": se libera el cupo, con una pregunta antes (rondas-9). */}
          {reservado && !confirmandoLiberar && (
            <button onClick={() => setConfirmandoLiberar(true)} style={{
              display: 'block', margin: '6px auto 0', minHeight: 44, padding: '0 12px', background: 'none', border: 'none',
              cursor: 'pointer', fontSize: 15, fontWeight: 500, color: TEXTO_CLARO, fontFamily: 'inherit',
              textDecoration: 'underline', textUnderlineOffset: 2,
            }}>
              Ya no puedo ir · liberar mi cupo
            </button>
          )}
          {reservado && confirmandoLiberar && (
            <div role="group" aria-labelledby="liberar-pregunta" style={{
              marginTop: 10, padding: 16, borderRadius: 14, background: C.card, border: `1px solid ${C.border}`,
            }}>
              <div id="liberar-pregunta" style={{ fontSize: 15, color: C.navy, lineHeight: 1.45 }}>
                ¿Liberas tu cupo? Queda libre para otra persona.
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <button autoFocus onClick={() => terminarLiberar(false)} disabled={ocupado} style={{
                  flex: 1, minHeight: 48, borderRadius: 14, border: `1px solid ${C.border}`,
                  background: 'transparent', color: C.muted, fontSize: 15, fontWeight: 600,
                  fontFamily: 'inherit', cursor: 'pointer',
                }}>No, lo mantengo</button>
                <button onClick={() => terminarLiberar(true)} disabled={ocupado} style={{
                  flex: 1, minHeight: 48, borderRadius: 14, border: 'none',
                  background: C.morado, color: '#FFFFFF', fontSize: 15, fontWeight: 600,
                  fontFamily: 'inherit', cursor: ocupado ? 'default' : 'pointer',
                }}>{ocupado ? 'Liberando…' : 'Sí, liberar'}</button>
              </div>
            </div>
          )}
        </div>

        {/* ── Antes de ir ── Lo más importante de la página: a la vista,
            sin botón de por medio. La hoja clara llena el alto que queda. */}
        <div style={{
          flex: 1, marginTop: 22, background: C.hoja, color: C.navy, borderRadius: '24px 24px 0 0',
          padding: '22px 20px 0', paddingBottom: ESPACIO_FLOTANTES.unoConMenu,
        }}>
          <section aria-labelledby="antes-de-ir">
            <h3 id="antes-de-ir" style={{ margin: '0 0 8px', fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 600, color: C.navy }}>
              Antes de ir
            </h3>
            <dl style={{ margin: 0 }}>
              <FilaDato label="Cuántas van">{textoGrupo(plan)}</FilaDato>
              <FilaDato label="Ruido">{RUIDO[plan.nivel_ruido]}</FilaDato>
              <FilaDato label="Cuánto dura">{textoDuracion(plan.duracion_min)}</FilaDato>
              <FilaDato label="Quién te recibe">{plan.quien_recibe || plan.anfitriona}</FilaDato>
              <FilaDato label="¿Tengo que hablar?">{textoSinHablar(plan.sin_hablar)}</FilaDato>
              <FilaDato label="Para quién">{textoAcceso(plan.acceso)}</FilaDato>
              <FilaDato label="Qué incluye">{plan.incluye}</FilaDato>
            </dl>
            <button onClick={onIrAdentro} style={{
              width: '100%', display: 'flex', gap: 12, alignItems: 'center', marginTop: 8, padding: '14px 16px', minHeight: 48,
              background: C.agua, color: C.navy, border: 'none', borderRadius: 14, cursor: 'pointer',
              fontSize: 15, lineHeight: 1.4, textAlign: 'left', fontFamily: 'inherit',
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}><path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7" fill="none" stroke={C.navy} strokeWidth="1.6" strokeLinecap="round" /></svg>
              <span>Respira 2 minutos antes de salir</span>
            </button>
          </section>

          {/* Ubicación: la zona para todas; la dirección exacta, solo con cupo. */}
          <section aria-labelledby="plan-donde" style={{ marginTop: 22 }}>
            <h3 id="plan-donde" style={{ margin: '0 0 6px', fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 600, color: C.navy }}>Dónde</h3>
            <div style={{ fontSize: 17, fontWeight: 600, color: C.navy }}>
              {enLinea ? 'En línea' : [zonaDe(plan), ciudadLabel].filter(Boolean).join(', ')}
            </div>
            {reservado && direccion ? (
              <div style={{ marginTop: 6, fontSize: 16, color: C.navy, lineHeight: 1.45 }}>
                {direccion.direccion}
                {direccion.indicaciones && <div style={{ color: C.muted, marginTop: 4 }}>{direccion.indicaciones}</div>}
              </div>
            ) : (
              <div style={{ marginTop: 4, fontSize: 15, color: C.muted, lineHeight: 1.45 }}>
                {reservado
                  ? (enLinea ? 'El enlace te llega antes del plan.' : 'La dirección te llega antes del plan.')
                  : (enLinea ? 'El enlace te llega cuando apartes tu cupo' : 'La dirección te llega cuando apartes tu cupo')}
              </div>
            )}
          </section>

          {/* Por qué Ronda lo eligió. */}
          <dl style={{ margin: '22px 0 0' }}>
            {[
              ['Por qué está aquí', plan.cedula.porque],
              ['Para quién es', plan.cedula.paraQuien],
              ['Cómo llegas', plan.cedula.comoLlegas],
            ].map(([label, texto]) => (
              <div key={label} style={{ padding: '14px 0', borderTop: '1px solid rgba(20,24,51,0.12)' }}>
                <dt style={{ ...eyebrow(C.oliva), fontSize: 11 }}>{label}</dt>
                <dd style={{ margin: '6px 0 0', fontFamily: FONT_DISPLAY, fontSize: 21, lineHeight: 1.3, color: C.navy }}>{texto}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  )
}
export default function RondasView({ user, onIrAdentro, filtro: filtroDeApp, onFiltro, onHojaAbierta, onAyuda }) {
  // La ciudad elegida se recuerda al recargar y al volver de Adentro (rondas-12).
  const [ciudad, setCiudad] = useState(() => ciudadValida(load(CIUDAD_KEY, CIUDAD_POR_DEFECTO)))
  // La sala elegida la guarda App (filtroPlanes): sigue igual al ir a Tu
  // Ronda con el botón flotante y volver.
  const [filtroPropio, setFiltroPropio] = useState('todas')
  const filtro = filtroDeApp ?? filtroPropio
  const setFiltro = onFiltro ?? setFiltroPropio
  const [data, setData] = useState(null)
  const [reservas, setReservas] = useState(() => getReservasLocales())
  const [abierto, setAbierto] = useState(null)
  const [reportando, setReportando] = useState(null)
  const [textoReporte, setTextoReporte] = useState('')
  const [errorReporte, setErrorReporte] = useState(null)
  const [enviando, setEnviando] = useState(false)
  // Id del plan que se está apartando o liberando: un solo toque cuenta.
  const [ocupado, setOcupado] = useState(null)
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    let cancelled = false
    getPlanes(ciudad).then(res => { if (!cancelled) setData({ ciudad, ...res }) })
    return () => { cancelled = true }
  }, [ciudad])

  // Las reservas salen de la cuenta, no solo del teléfono (rondas-9). Los
  // mensajes de antes que se quedaron sin enviar ya no salen solos: un
  // mensaje sobre un plan se envía solo cuando ella toca «Enviar» (ver
  // src/lib/curaduria.js).
  const userId = user?.id || null
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    getReservas({ id: userId }).then(ids => { if (!cancelled) setReservas(ids) })
    return () => { cancelled = true }
  }, [userId])

  // El aviso flotante se va solo; más tiempo si es largo (rondas-4). Dentro
  // de la hoja va en su lugar, sin tapar nada, y se queda hasta que ella lo
  // cierre o cierre la hoja: si se fuera solo, lo de abajo saltaría.
  useEffect(() => {
    if (!aviso || abierto) return
    const t = setTimeout(() => setAviso(null), Math.max(5000, aviso.length * 60))
    return () => clearTimeout(t)
  }, [aviso, abierto])

  const cargando = !data || data.ciudad !== ciudad
  const ciudadLabel = CIUDADES.find(c => c.id === ciudad)?.label

  const planes = useMemo(() => {
    if (cargando) return []
    return data.planes.filter(p => {
      if (filtro === 'todas') return true
      if (filtro === 'en-linea') return p.modalidad === 'en-linea'
      return p.sala === filtro
    })
  }, [data, cargando, filtro])

  const filtros = [
    { id: 'todas', label: 'Todas' },
    ...SALAS.map(s => ({ id: s.id, label: s.label })),
    { id: 'en-linea', label: MODALIDAD['en-linea'] },
  ]
  const salaAcompanamiento = SALAS.find(s => s.id === 'acompanamiento')
  // El enlace del final lleva a los planes de la sala de acompañamiento de
  // esta ciudad (si no hay, la lista dice que la curaduría está en camino).
  // Sube hasta la fila de salas (no al principio de la página: ahí lo primero
  // sería el plan sugerido de otra sala) y el foco queda en "Acompañamiento".
  const verAcompanamiento = () => {
    setFiltro('acompanamiento')
    setTimeout(() => {
      const nav = salasRef.current
      if (!nav) return
      const alto = document.querySelector('header')?.offsetHeight || 0
      window.scrollTo({ top: nav.getBoundingClientRect().top + window.scrollY - alto - 12, behavior: 'smooth' })
      nav.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true })
    }, 0)
  }

  // El filtro activo siempre se ve en la barra, también al cambiar de
  // ciudad (vuelve a "Todas"). Solo se mueve de lado (rondas-16).
  const salasRef = useRef(null)
  useEffect(() => {
    const nav = salasRef.current
    const activo = nav?.querySelector('[aria-pressed="true"]')
    if (!nav || !activo) return
    const n = nav.getBoundingClientRect()
    const b = activo.getBoundingClientRect()
    if (b.left < n.left) nav.scrollLeft -= n.left - b.left
    else if (b.right > n.right) nav.scrollLeft += b.right - n.right
  }, [filtro, ciudad])

  const abridorRef = useRef(null)
  const abrir = (plan) => {
    abridorRef.current = document.activeElement
    setAviso(null)
    setAbierto(plan)
    // Sin la sala: unida a la cuenta, «Acompañamiento» diría algo de su salud
    // (Ley 1581, art. 5). Lo mismo en reservar, liberar y reportar.
    track('plan_abierto', { ciudad: plan.ciudad, ejemplo: !!plan.ejemplo })
  }
  const cerrar = useCallback(() => {
    setAbierto(null)
    setAviso(null)
    setTimeout(() => abridorRef.current?.focus?.(), 0)
  }, [])
  // La hoja muestra el plan con sus cupos al día.
  const planAbierto = abierto && (data?.planes.find(p => p.id === abierto.id) || abierto)
  // App sabe si la hoja está abierta: sube el corazón por encima y deja
  // inerte lo de atrás. Al salir de los planes, ya no hay hoja.
  const hayHoja = !!planAbierto
  useEffect(() => { onHojaAbierta?.(hayHoja) }, [hayHoja, onHojaAbierta])
  useEffect(() => () => onHojaAbierta?.(false), [onHojaAbierta])

  /* Al cerrar el mensaje a la curadora (enviado o no), el texto se borra
     (rondas-3) y el foco vuelve a lo que abrió el plan (rondas-15). */
  const cerrarReporte = useCallback(() => {
    setReportando(null)
    setTextoReporte('')
    setErrorReporte(null)
    setTimeout(() => abridorRef.current?.focus?.(), 0)
  }, [])
  // Mientras se envía, no se cierra: así el resultado le llega a ella.
  const cancelarReporte = useCallback(() => { if (!enviando) cerrarReporte() }, [enviando, cerrarReporte])

  /* El mensaje a la curadora también se cierra con Escape */
  useEffect(() => {
    if (!reportando) return
    const alTeclear = (e) => { if (e.key === 'Escape') cancelarReporte() }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [reportando, cancelarReporte])
  const dialogoRef = useRef(null)
  useTrampaFoco(dialogoRef, !!reportando)

  // Cupos que quedan después de apartar o liberar. Si no se sabía cuántos
  // quedaban, solo se anota cuando el servidor dice que no queda ninguno.
  const ajustarRestantes = (id, cambio) => {
    setData(prev => prev && {
      ...prev,
      planes: prev.planes.map(p => {
        if (p.id !== id || p.cupos == null) return p
        const nuevo = cambio(p.restantes)
        return nuevo == null ? p : { ...p, restantes: Math.max(0, Math.min(p.cupos, nuevo)) }
      }),
    })
  }

  const reservar = async (plan) => {
    if (ocupado) return
    setOcupado(plan.id)
    const res = await reservarCupo(plan, user)
    setOcupado(null)
    if (res.ok) {
      setReservas(prev => [...new Set([...prev, plan.id])])
      if (!res.yaEstaba) ajustarRestantes(plan.id, n => (n == null ? null : n - 1))
      track('plan_reservado', { ciudad: plan.ciudad, ejemplo: false })
      setAviso(`Tu cupo en "${plan.titulo}" quedó apartado. Si ya no puedes ir, lo liberas aquí mismo.`)
    } else if (res.motivo === 'ejemplo') {
      // Un plan de ejemplo no se aparta ni queda marcado (rondas-19).
      track('plan_reservado', { ciudad: plan.ciudad, ejemplo: true })
      setAviso('Así se aparta un cupo. Este es un plan de ejemplo: cuando el equipo de Ronda publique planes reales, los apartas aquí.')
    } else if (res.motivo === 'lleno') {
      ajustarRestantes(plan.id, () => 0)
      setAviso('Este plan ya no tiene cupos.')
    } else {
      setAviso('No pudimos apartar tu cupo. Revisa tu conexión e inténtalo de nuevo.')
    }
  }

  const liberar = async (plan) => {
    if (ocupado) return
    setOcupado(plan.id)
    const res = await liberarCupo(plan, user)
    setOcupado(null)
    if (res.ok) {
      setReservas(prev => prev.filter(id => id !== plan.id))
      ajustarRestantes(plan.id, n => (n == null ? null : n + 1))
      track('plan_liberado', { ciudad: plan.ciudad })
      setAviso('Liberaste tu cupo. Queda libre para otra persona.')
    } else {
      setAviso('No pudimos liberar tu cupo. Revisa tu conexión e inténtalo de nuevo.')
    }
  }

  const enviar = async () => {
    const texto = textoReporte.trim()
    if (!texto || enviando) return
    setEnviando(true)
    setErrorReporte(null)
    const res = await enviarReporte(reportando, texto, user)
    setEnviando(false)
    if (!res.ok) {
      // No se cierra ni se borra: puede reintentar (rondas-1). Sin servicio
      // (sin cuenta o sin servidor configurado) no es culpa de la conexión.
      setErrorReporte(res.motivo === 'sin-servicio'
        ? 'El envío de mensajes está en pausa en este momento. Tu mensaje sigue aquí; inténtalo más tarde.'
        : 'Algo falló al enviarlo. Revisa tu conexión e inténtalo de nuevo; tu mensaje sigue aquí.')
      return
    }
    track('plan_reportado')
    cerrarReporte()
    setAviso('Gracias. Tu mensaje le llega solo a la persona de Ronda que revisa los planes, y lo lee en las siguientes 48 horas.')
  }

  // El plan sugerido es el de la ciudad y no cambia con el filtro; debajo de
  // los filtros van todos los de la sala elegida (rondas-5).
  const destacado = cargando ? null : data.planes[0]
  const resto = filtro === 'todas' ? planes.filter(p => p.id !== destacado?.id) : planes
  const textoVacio = filtro === 'todas' ? `La curaduría en ${ciudadLabel} está en camino.`
    : filtro === 'en-linea' ? 'Pronto habrá planes en línea.'
    : `La curaduría de esta sala en ${ciudadLabel} está en camino.`
  const reporteVacio = !textoReporte.trim()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 style={{ margin: '0 0 12px', fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 36, lineHeight: 1.02, color: C.navy }}>
          Para ti, esta semana
        </h1>
        <SelectorCiudad ciudad={ciudad} onChange={(c) => { setCiudad(c); save(CIUDAD_KEY, c); setFiltro('todas') }} />
      </div>

      {cargando && (
        <div style={{ fontSize: 16, color: C.muted }}>Buscando lo que vale la pena…</div>
      )}

      {!cargando && destacado && <TarjetaPlan plan={destacado} reservado={reservas.includes(destacado.id)} onAbrir={abrir} />}

      {/* Desliza de lado en el celular; con ratón los filtros bajan de línea (index.css, rondas-17). */}
      <nav ref={salasRef} aria-label="Salas" className="fila-filtros" style={{ paddingBottom: 2 }}>
        {filtros.map(f => {
          const activo = filtro === f.id
          return (
            <button key={f.id} onClick={() => setFiltro(f.id)} aria-pressed={activo} style={{
              minHeight: 40, padding: '0 14px', borderRadius: 12, border: 'none', cursor: 'pointer',
              whiteSpace: 'nowrap', fontFamily: 'inherit', fontSize: 15,
              fontWeight: activo ? 600 : 500,
              background: activo ? C.orquidea : 'transparent',
              color: activo ? C.morado : C.muted,
            }}>{f.label}</button>
          )
        })}
      </nav>

      {!cargando && resto.length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 14, rowGap: 26 }}>
          {resto.map(plan => (
            <li key={plan.id}>
              <TarjetaPlan plan={plan} compacta reservado={reservas.includes(plan.id)} onAbrir={abrir} />
            </li>
          ))}
        </ul>
      )}

      {!cargando && planes.length === 0 && (
        <div style={{
          background: C.card, borderRadius: 20, padding: 22, textAlign: 'center',
          border: `1px solid ${C.border}`, color: C.muted, fontSize: 16, lineHeight: 1.5,
        }}>
          {textoVacio}
        </div>
      )}

      {!cargando && data.ejemplo && (
        <div style={{ fontSize: 14, color: C.muted, lineHeight: 1.5 }}>
          Vista de ejemplo: así se verán los planes cuando el equipo de Ronda publique los primeros en {ciudadLabel}.
        </div>
      )}

      <button onClick={verAcompanamiento} style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
        padding: '14px 0', background: 'none', border: 'none', borderTop: '1px solid rgba(20,24,51,0.12)',
        cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', color: C.navy,
      }}>
        <span>
          <span style={{ display: 'block', fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600 }}>{salaAcompanamiento.label}</span>
          <span style={{ fontSize: 14, color: C.muted }}>{salaAcompanamiento.desc}, en {ciudadLabel}</span>
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke={C.morado} strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>

      {planAbierto && (
        <HojaPlan
          plan={planAbierto}
          reservado={reservas.includes(planAbierto.id)}
          ocupado={ocupado === planAbierto.id}
          aviso={aviso}
          onCerrarAviso={() => setAviso(null)}
          onCerrar={cerrar}
          onReservar={reservar}
          onLiberar={liberar}
          onAviso={setAviso}
          onEscribir={(p) => { setTextoReporte(''); setErrorReporte(null); setReportando(p); setAbierto(null) }}
          onIrAdentro={() => onIrAdentro?.()}
          onAyuda={onAyuda}
        />
      )}

      {/* ── Aviso ── La región está siempre montada para que el lector de
          pantalla lo anuncie; con la hoja abierta el aviso va dentro de ella.
          Sale encima de los botones flotantes (Tu Ronda y emergencia): así
          el de emergencia se sigue viendo entero mientras dura el aviso. */}
      <div role="status" aria-live="polite" style={{
        position: 'fixed', bottom: ESPACIO_FLOTANTES.dosConMenu, left: '50%', transform: 'translateX(-50%)',
        width: 'calc(100% - 32px)', maxWidth: 440, zIndex: 9999,
        pointerEvents: aviso && !abierto ? 'auto' : 'none',
      }}>
        {aviso && !abierto && <TarjetaAviso texto={aviso} onCerrar={() => {
          setAviso(null)
          // El botón se va con el aviso: el foco vuelve a lo que abrió el plan.
          setTimeout(() => {
            const destino = abridorRef.current?.isConnected ? abridorRef.current : salasRef.current?.querySelector('[aria-pressed="true"]')
            destino?.focus?.({ preventScroll: true })
          }, 0)
        }} />}
      </div>

      {/* ── Mensaje privado a la curadora ── Si no cabe (pantalla baja o
          teclado abierto) se desplaza en vez de cortarse (rondas-13).
          Lo que cuenta puede ser algo de su salud o de su intimidad (dato
          sensible, Ley 1581, art. 5): antes de «Enviar» lee para qué se usa
          y que contarlo es opcional; al enviarlo, lo autoriza (política,
          sección 3.2; textos-autorizacion-v1.md, sección h). */}
      {reportando && (
        <div onClick={cancelarReporte} style={{
          position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(20,24,51,0.45)',
          display: 'flex', padding: 20, overflowY: 'auto', overscrollBehavior: 'contain',
        }}>
          <div ref={dialogoRef} role="dialog" aria-modal="true" aria-labelledby="escribir-equipo-titulo" onClick={e => e.stopPropagation()} style={{
            background: C.hoja, borderRadius: 24, padding: 24, width: '100%', maxWidth: 420, margin: 'auto',
          }}>
            <div id="escribir-equipo-titulo" style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 600, color: C.navy }}>
              Escríbele al equipo de Ronda
            </div>
            <div style={{ fontSize: 15, color: C.muted, marginTop: 6, lineHeight: 1.45 }}>
              Sobre: {reportando.titulo}. Lo lee solo la persona de Ronda que revisa los planes, para cuidarte a ti y a las demás. Contarnos algo de tu salud o de tu intimidad es opcional. Si lo cuentas, al tocar «Enviar» autorizas que lo usemos solo para atender este caso, como explica la <EnlacePolitica />.
            </div>
            <label htmlFor="mensaje-curadora" style={{ display: 'block', ...eyebrow(C.oliva), fontSize: 11, marginTop: 16 }}>
              Tu mensaje
            </label>
            <textarea
              autoFocus
              id="mensaje-curadora"
              value={textoReporte}
              onChange={e => setTextoReporte(e.target.value)}
              rows={5}
              placeholder="Cuéntanos qué pasó"
              style={{
                width: '100%', marginTop: 6, padding: 14, borderRadius: 14,
                border: `1px solid ${C.border}`, background: C.card, color: C.navy,
                fontFamily: 'inherit', fontSize: 16, resize: 'vertical', maxHeight: '40vh',
              }}
            />
            {/* Un incidente en un plan presencial: primero emergencias (123,
                nacional) y después la línea de apoyo emocional. */}
            <div style={{ fontSize: 14, color: C.muted, marginTop: 8, lineHeight: 1.4 }}>
              Si estás en peligro en este momento, llama al <LineaCrisis numero="123">123</LineaCrisis>. Para apoyo emocional, llama a la <LineaCrisis numero="106">Línea 106</LineaCrisis>.
            </div>
            {errorReporte && (
              <div role="alert" style={{ marginTop: 12, fontSize: 15, fontWeight: 600, color: C.morado, lineHeight: 1.4 }}>
                {errorReporte}
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button onClick={cancelarReporte} disabled={enviando} style={{
                flex: 1, minHeight: 48, borderRadius: 14, border: `1px solid ${C.border}`,
                background: 'transparent', color: C.muted, fontSize: 15, fontWeight: 600,
                fontFamily: 'inherit', cursor: enviando ? 'default' : 'pointer',
              }}>Cancelar</button>
              {/* Sin texto no se puede enviar, y se ve (rondas-14); mientras
                  se envía, un segundo toque no lo manda dos veces (rondas-1). */}
              <button onClick={enviar} disabled={reporteVacio || enviando} style={{
                flex: 1.4, minHeight: 48, borderRadius: 14, border: 'none',
                background: reporteVacio ? C.border : C.morado,
                color: reporteVacio ? C.subtle : '#FFFFFF', fontSize: 15, fontWeight: 600,
                fontFamily: 'inherit', cursor: reporteVacio || enviando ? 'default' : 'pointer',
              }}>{enviando ? 'Enviando…' : 'Enviar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
