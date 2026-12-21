import { useLayoutEffect, useRef, useState } from 'react'
import { grade, ratio } from './foundations'
import { buttonCss, controlCss, demoButtonStates } from './buttonStyles'
import { asset, Code, Options } from './ui'
import s from './system.module.css'
import b from './buttons.module.css'

const variants = {
  Primario: ['', 'Destaca la acción principal de cada paso.'],
  Secundario: [' mide-btn--secondary', 'Acompaña la acción principal con una alternativa.'],
  Oscuro: [' mide-btn--dark', 'Usa Carbón para destacar la acción en una superficie clara.'],
  Tonal: [' mide-btn--tonal', 'Agrupa tareas relacionadas con una superficie Índigo 2.'],
  Discreto: [' mide-btn--quiet', 'Reserva esta variante para acciones auxiliares sobre fondos claros.'],
  Crítico: [' mide-btn--danger', 'Nombra el elemento que se eliminará y ofrece una forma de deshacer la acción.'],
}
type Variant = keyof typeof variants
const positions = ['Sin icono', 'Al inicio', 'Al final', 'Solo icono']
const hovers = {
  Normal: ['', 'Cambio inmediato, sin movimiento.'],
  'Color gradual': [' mide-btn--fade', 'El fondo cambia de tono en 180 ms.'],
  Circular: [' mide-btn--circle', 'El relleno parte de la base en 300 ms y la flecha gira 45°.'],
  Barrido: [' mide-btn--sweep', 'El color entra desde la izquierda en 300 ms.'],
}
type Hover = keyof typeof hovers
const states = ['Reposo', 'Hover', 'Foco', 'Presionado', 'Cargando', 'Deshabilitado']

// Material Symbols Rounded de Google. Trazados de public/sistema/iconos/ (Apache 2.0).
// Se incluyen en el HTML para que el ejemplo funcione sin rutas a recursos externos.
const paths = {
  arrow_outward:
    'M640-624 284-268q-11 11-28 11t-28-11q-11-11-11-28t11-28l356-356H280q-17 0-28.5-11.5T240-720q0-17 11.5-28.5T280-760h400q17 0 28.5 11.5T720-720v400q0 17-11.5 28.5T680-280q-17 0-28.5-11.5T640-320v-304Z',
  schedule:
    'M520-496v-144q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640v159q0 8 3 15.5t9 13.5l132 132q11 11 28 11t28-11q11-11 11-28t-11-28L520-496ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z',
  check:
    'm382-354 339-339q12-12 28-12t28 12q12 12 12 28.5T777-636L410-268q-12 12-28 12t-28-12L182-440q-12-12-11.5-28.5T183-497q12-12 28.5-12t28.5 12l142 143Z',
  bookmark:
    'm480-240-168 72q-40 17-76-6.5T200-241v-519q0-33 23.5-56.5T280-840h400q33 0 56.5 23.5T760-760v519q0 43-36 66.5t-76 6.5l-168-72Zm0-88 200 86v-518H280v518l200-86Zm0-432H280h400-200Z',
  add: 'M440-440H240q-17 0-28.5-11.5T200-480q0-17 11.5-28.5T240-520h200v-200q0-17 11.5-28.5T480-760q17 0 28.5 11.5T520-720v200h200q17 0 28.5 11.5T760-480q0 17-11.5 28.5T720-440H520v200q0 17-11.5 28.5T480-200q-17 0-28.5-11.5T440-240v-200Z',
  remove:
    'M240-440q-17 0-28.5-11.5T200-480q0-17 11.5-28.5T240-520h480q17 0 28.5 11.5T760-480q0 17-11.5 28.5T720-440H240Z',
  download:
    'M480-337q-8 0-15-2.5t-13-8.5L308-492q-12-12-11.5-28t11.5-28q12-12 28.5-12.5T365-549l75 75v-286q0-17 11.5-28.5T480-800q17 0 28.5 11.5T520-760v286l75-75q12-12 28.5-11.5T652-548q11 12 11.5 28T652-492L508-348q-6 6-13 8.5t-15 2.5ZM240-160q-33 0-56.5-23.5T160-240v-80q0-17 11.5-28.5T200-360q17 0 28.5 11.5T240-320v80h480v-80q0-17 11.5-28.5T760-360q17 0 28.5 11.5T800-320v80q0 33-23.5 56.5T720-160H240Z',
}
type Glyph = keyof typeof paths

function SymbolIcon({ name }: { name: Glyph }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 -960 960 960"
      fill="currentColor"
      className={name === 'arrow_outward' ? 'mide-btn__arrow' : undefined}
    >
      <path d={paths[name]} />
    </svg>
  )
}

function svg(name: Glyph) {
  const cls = name === 'arrow_outward' ? ' class="mide-btn__arrow"' : ''
  return `<svg aria-hidden="true" width="24" height="24" viewBox="0 -960 960 960" fill="currentColor"${cls}><path d="${paths[name]}"/></svg>`
}

export function Buttons() {
  const [size, setSize] = useState('56 px')
  const [variant, setVariant] = useState<Variant>('Primario')
  const [state, setState] = useState('Reposo')
  const [position, setPosition] = useState('Al final')
  const [hover, setHover] = useState<Hover>('Normal')
  const [still, setStill] = useState(false)
  const [full, setFull] = useState(false)
  const [applied, setApplied] = useState(false)
  const sample = useRef<HTMLButtonElement>(null)
  const [scores, setScores] = useState<number[]>([])
  useLayoutEffect(() => {
    // Los valores resueltos de la propia variante evitan duplicar la paleta.
    const style = getComputedStyle(sample.current!)
    const color = (name: string) => style.getPropertyValue(name).trim()
    const base = color('--base') === 'transparent' ? color('--mide-fondo-muestra') : color('--base')
    setScores([ratio(color('--ink'), base), ratio(color('--over'), color('--hover'))])
  }, [variant, hover])
  const small = size === '48 px'
  const busy = state === 'Cargando'
  const disabled = state === 'Deshabilitado' || busy
  const critical = variant === 'Crítico'
  const iconOnly = position === 'Solo icono'
  const cls =
    'mide-btn' +
    variants[variant][0] +
    hovers[hover][0] +
    (still ? ' mide-btn--still' : '') +
    (small ? ' mide-btn--sm' : '') +
    (iconOnly ? ' mide-btn--icon' : full ? ' mide-btn--block' : '')
  const label = busy
    ? 'Cargando…'
    : critical
      ? applied
        ? 'Restaurar visita'
        : 'Quitar visita'
      : applied
        ? 'Ocultar horarios'
        : 'Ver horarios'
  const icon = critical ? (applied ? 'add' : 'remove') : position === 'Al final' ? 'arrow_outward' : 'schedule'
  const start = !busy && (position === 'Al inicio' || iconOnly)
  const end = !busy && position === 'Al final'
  const message = critical ? 'Visita de ejemplo retirada.' : 'Ejemplo de horario · 10:00 a 18:00 h'
  const attributes =
    (iconOnly ? ` aria-label="${label}" title="${label}"` : '') +
    (disabled ? ' disabled' : '') +
    (busy ? ' aria-busy="true"' : '')
  const content = [start && svg(icon), !iconOnly && label, end && svg(icon)].filter(Boolean).join('\n  ')
  const layer = !busy && (hover === 'Circular' || hover === 'Barrido')
  const layerHtml = layer
    ? `
  <span class="mide-btn__layer" aria-hidden="true">
    ${content}
  </span>`
    : ''
  const html = `<button type="button" class="${cls}"${attributes}>
  ${content}${layerHtml}
</button>`
  const face = (
    <>
      {start && <SymbolIcon name={icon} />}
      {!iconOnly && label}
      {end && <SymbolIcon name={icon} />}
    </>
  )

  return (
    <>
      <style>{demoButtonStates}</style>
      <div className={b.palette} role="group" aria-label="Variante de botón">
        {(Object.keys(variants) as Variant[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === variant}
            onClick={() => {
              setVariant(name)
              setApplied(false)
            }}
          >
            <span className={'mide-btn mide-btn--sm' + variants[name][0]}>{name}</span>
          </button>
        ))}
      </div>
      <div className={s.row}>
        <Options values={positions} current={position} change={setPosition} label="Posición del icono" />
        <Options values={['56 px', '48 px']} label="Alto del botón" current={size} change={setSize} />
        <label className={b.full}>
          <input
            type="checkbox"
            checked={full && !iconOnly}
            onChange={(e) => setFull(e.target.checked)}
            disabled={iconOnly}
          />
          Ancho completo
        </label>
      </div>
      <div className={s.row}>
        <div className={b.hoverOptions}>
          <strong>Hover</strong>
          <Options
            values={Object.keys(hovers) as Hover[]}
            current={hover}
            change={setHover}
            label="Estilo de hover"
          />
        </div>
        <label className={b.full}>
          <input type="checkbox" checked={still} onChange={(e) => setStill(e.target.checked)} />
          Reducir movimiento
        </label>
      </div>
      <div className={b.preview}>
        <button
          type="button"
          className={cls}
          disabled={disabled}
          aria-busy={busy || undefined}
          aria-label={iconOnly ? label : undefined}
          title={iconOnly ? label : undefined}
          ref={sample}
          data-muestra={state}
          onClick={() => setApplied(!applied)}
        >
          {face}
          {layer && (
            <span className="mide-btn__layer" aria-hidden="true">
              {face}
            </span>
          )}
        </button>
        <div className={b.status} role="status">
          {busy ? 'Carga simulada. Elige Reposo para continuar.' : applied ? message : variants[variant][1]}
        </div>
        <div className={b.scores}>
          <a href="#contraste">WCAG · {iconOnly ? 'Icono' : 'Texto'}</a>
          {scores.map((score, i) => (
            <span key={i}>
              {i ? 'Hover y foco' : 'Reposo'}{' '}
              <b>
                {score.toFixed(2)}:1 ·{' '}
                {iconOnly
                  ? score >= 3
                    ? 'AA'
                    : 'No pasa'
                  : grade(score) === 'AA grande'
                    ? 'No pasa'
                    : grade(score)}
              </b>
            </span>
          ))}
        </div>
      </div>
      <div className={s.row}>
        <Options
          values={states}
          current={state}
          change={(v) => {
            setState(v)
            setApplied(false)
          }}
          label="Simular estado"
        />
        <Code css={controlCss} html={html} title={`Botón · ${variant} · ${hover}`} />
      </div>
      <p className={s.hint}>
        <strong>{hover}.</strong> {still ? 'Vista sin animaciones.' : hovers[hover][1]} Prueba el puntero o Tab en
        Reposo. El texto conserva el peso 500 y el foco se separa 4 px. Todos los estilos respetan la preferencia
        de movimiento reducido del dispositivo. El HTML refleja la variante elegida.
      </p>
      <div className={s.dims}>
        {[
          [size, 'Alto mínimo'],
          [iconOnly ? '0 px' : small ? '12 × 24 px' : '16 × 24 px', 'Relleno vertical y lateral'],
          [iconOnly || (!busy && position === 'Sin icono') ? '—' : '8 px', 'Entre icono y texto'],
          [iconOnly ? size : '48 px', iconOnly ? 'Ancho' : 'Radio'],
        ].map(([value, name]) => (
          <div key={name}>
            <strong>{value}</strong>
            {name}
          </div>
        ))}
      </div>
      <Examples />
    </>
  )
}

const exampleScript = `// Ejecuta el ejemplo después de insertar el HTML.
document.querySelectorAll('[data-visitantes]').forEach(grupo => {
  const [menos, mas] = grupo.querySelectorAll('button')
  const salida = grupo.querySelector('output')
  let total = parseInt(salida.value, 10)

  function ajustar(cambio) {
    total = Math.min(6, Math.max(1, total + cambio))
    salida.value = total + (total === 1 ? ' visitante' : ' visitantes')
    menos.disabled = total === 1
    mas.disabled = total === 6
  }

  menos.addEventListener('click', () => ajustar(-1))
  mas.addEventListener('click', () => ajustar(1))
})

document.querySelectorAll('[data-guardar-visita]').forEach(boton => {
  boton.addEventListener('click', () => {
    const guardada = boton.getAttribute('aria-pressed') !== 'true'
    boton.setAttribute('aria-pressed', String(guardada))
    boton.querySelector('path').setAttribute('d', guardada
      ? '${paths.check}'
      : '${paths.bookmark}')
  })
})`

function Examples() {
  const [linkHover, setLinkHover] = useState(false)
  const [count, setCount] = useState(2)
  const [saved, setSaved] = useState(false)
  const file = asset('mide.css')
  const html = `<div class="mide-btn-group" role="group" aria-label="Visitantes" data-visitantes="">
  <button type="button" class="mide-btn mide-btn--sm mide-btn--icon mide-btn--secondary" aria-label="Quitar visitante"${count === 1 ? ' disabled' : ''}>
    ${svg('remove')}
  </button>
  <output>${count} ${count === 1 ? 'visitante' : 'visitantes'}</output>
  <button type="button" class="mide-btn mide-btn--sm mide-btn--icon" aria-label="Agregar visitante"${count === 6 ? ' disabled' : ''}>
    ${svg('add')}
  </button>
</div>

<button type="button" class="mide-btn mide-btn--sm mide-btn--secondary" aria-pressed="${saved}" data-guardar-visita="">
  ${svg(saved ? 'check' : 'bookmark')}
  Guardar visita
</button>

<a class="mide-btn mide-btn--sm mide-btn--dark" href="${file}" download="mide.css">
  ${svg('download')}
  Descargar CSS
</a>

<a class="mide-link" href="#tarjetas">Ver tarjetas</a>
<div style="background: #22304C; padding: 16px; border-radius: 8px;">
  <a class="mide-link mide-link--inverse" href="#iconografia">Ver iconos</a>
</div>`

  return (
    <>
      <div className={s.row}>
        <h3>Acciones frecuentes</h3>
        <Code
          css={buttonCss}
          html={html}
          js={exampleScript}
          title="Grupos, selección y enlaces"
          label="Ver código de ejemplos"
        />
      </div>
      <div className={b.examples}>
        <article>
          <h4>Grupo de botones</h4>
          <div className="mide-btn-group" role="group" aria-label="Visitantes" data-visitantes="">
            <button
              className="mide-btn mide-btn--sm mide-btn--icon mide-btn--secondary"
              type="button"
              aria-label="Quitar visitante"
              disabled={count === 1}
              onClick={() => setCount(count - 1)}
            >
              <SymbolIcon name="remove" />
            </button>
            <output>
              {count} {count === 1 ? 'visitante' : 'visitantes'}
            </output>
            <button
              className="mide-btn mide-btn--sm mide-btn--icon"
              type="button"
              aria-label="Agregar visitante"
              disabled={count === 6}
              onClick={() => setCount(count + 1)}
            >
              <SymbolIcon name="add" />
            </button>
          </div>
          <p>
            Elige de 1 a 6 visitantes. Cada icono tiene un nombre accesible y se desactiva al llegar a su límite.
          </p>
        </article>
        <article>
          <h4>Botón de selección</h4>
          <button
            type="button"
            className="mide-btn mide-btn--sm mide-btn--secondary"
            aria-pressed={saved}
            data-guardar-visita=""
            onClick={() => setSaved(!saved)}
          >
            <SymbolIcon name={saved ? 'check' : 'bookmark'} />
            Guardar visita
          </button>
          <p>
            Activa y desactiva la opción. Mantén la etiqueta y actualiza el icono y <code>aria-pressed</code> al
            cambiar de estado.
          </p>
        </article>
        <article>
          <h4>Descarga</h4>
          <a className="mide-btn mide-btn--sm mide-btn--dark" href={file} download="mide.css">
            <SymbolIcon name="download" />
            Descargar CSS
          </a>
          <p>
            Identifica el tipo de archivo y usa el atributo <code>download</code> con una ruta de tu sitio.
          </p>
        </article>
        <article>
          <h4>Enlaces en contexto</h4>
          <div className={b.links}>
            <a className="mide-link" href="#tarjetas" data-hover={linkHover}>
              Ver tarjetas
            </a>
            <div>
              <a className="mide-link mide-link--inverse" href="#iconografia" data-hover={linkHover}>
                Ver iconos
              </a>
            </div>
          </div>
          <label className={b.full}>
            <input type="checkbox" checked={linkHover} onChange={(e) => setLinkHover(e.target.checked)} />
            Simular hover de enlaces
          </label>
          <p>El subrayado pasa de 1 a 2 px al instante. El color y el peso se mantienen en ambos fondos.</p>
        </article>
      </div>
    </>
  )
}
