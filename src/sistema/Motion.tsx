import { useEffect, useState, type CSSProperties } from 'react'
import { motionTokens, curves, curveValue, type Curve } from './foundations'
import { motions, motionRule, motionNames, type MotionName } from './motionStyles'
import { Icon, Code, Copy, Options } from './ui'
import s from './system.module.css'
import m from './motion.module.css'

const labels = ['Planea tu visita', 'Explora las salas', 'Consulta la agenda']
const icons = ['museum', 'map', 'calendar_month']
const presets = [
  ['0 ms', 'Enlaces y hover normal'],
  ['150–180 ms', 'Fundido y color gradual'],
  ['250 ms', 'Paneles'],
  ['300 ms', 'Circular y barrido'],
  ['400 ms', 'Entrada de contenido'],
  ['80 ms', 'Intervalo de secuencia'],
]

function Graph({ curve, run }: { curve: Curve; run: boolean }) {
  const [a, b, c, d] = curves[curve]
  const path = 'M0 100 C' + [a * 200, (1 - b) * 100, c * 200, (1 - d) * 100, 200, 0].join(' ')
  return (
    <div className={m.graph}>
      <div className={m.plot} aria-hidden="true">
        <svg viewBox="0 0 200 100" preserveAspectRatio="none" fill="none">
          <path
            d="M0 0H200V100H0Z M50 0V100 M100 0V100 M150 0V100 M0 50H200"
            stroke="#ffffff40"
            strokeWidth="0.8"
          />
          <path d="M0 100L200 0" stroke="#ffffff88" strokeDasharray="3 4" />
          <path d={path} stroke="#a5dd62" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </svg>
        <span data-active={run} />
      </div>
      <div className={m.axis}>
        <span>0 %</span>
        <span>Tiempo</span>
        <span>100 %</span>
      </div>
      <code>{curveValue(curve)}</code>
    </div>
  )
}

export function Motion() {
  const [name, setName] = useState<MotionName>('Entrada')
  const item = motions[name]
  const [curve, setCurve] = useState<Curve>(item.curve)
  const [duration, setDuration] = useState(item.duration)
  const [slow, setSlow] = useState(false)
  const [reduce, setReduce] = useState(false)
  const [system, setSystem] = useState(false)
  const [version, setVersion] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const read = () => {
      setSystem(query.matches)
      setPlaying(false)
    }
    read()
    query.addEventListener('change', read)
    return () => query.removeEventListener('change', read)
  }, [])
  const instant = reduce || system || duration === 0
  const factor = slow ? 4 : 1
  const sequence = name === 'Secuencia'
  const total = duration + (sequence ? 160 : 0)
  function play() {
    setPaused(false)
    setVersion((n) => n + 1)
    setPlaying(true)
  }
  function preset(next: MotionName) {
    setPlaying(false)
    setName(next)
    setDuration(motions[next].duration)
    setCurve(motions[next].curve)
  }
  const css = motionRule(name, reduce ? 0 : duration, curve)
  const html = sequence
    ? '<ul class="mide-secuencia">\n' + labels.map((l) => '  <li>' + l + '</li>').join('\n') + '\n</ul>'
    : '<div class="mide-' +
      item.id +
      '">\n  <strong>' +
      (name === 'Énfasis' ? 'Visita guardada' : 'Planea tu visita') +
      '</strong>\n  <p>Museo Interactivo de Economía</p>\n</div>'
  const run = playing && !instant
  const custom = {
    ['--mide-tiempo-' + item.token]: duration * factor + 'ms',
    ['--mide-curva-' + (item.curve === 'Entrada' ? 'entrada' : 'estandar')]: curveValue(curve),
    '--mide-intervalo': 80 * factor + 'ms',
    '--duracion': duration * factor + 'ms',
    '--curva': curveValue(curve),
  } as CSSProperties

  return (
    <>
      <div className={s.row}>
        <Options label="Patrón de movimiento" values={motionNames} current={name} change={preset} />
        <Code title={'Motion design · ' + name} label="Ver CSS" css={css} html={html}>
          <p className={s.hint}>
            Aplica la clase al mostrar el contenido. La velocidad de ensayo solo afecta a la vista previa.
          </p>
        </Code>
      </div>
      <div className={m.workbench}>
        <div className={m.stage} style={custom} key={version} data-paused={paused && run}>
          <div className={m.scene}>
            <div
              className={run ? 'mide-' + item.id : undefined}
              data-patron={name}
              onAnimationEnd={(e) => {
                if (!sequence || e.target === e.currentTarget.lastElementChild) setPlaying(false)
              }}
            >
              {(sequence ? labels : [name === 'Énfasis' ? 'Visita guardada' : labels[0]]).map((label, i) => (
                <div className={m.ticket} key={label}>
                  <span>
                    <Icon name={name === 'Énfasis' ? 'check_circle' : icons[i]} size={26} />
                  </span>
                  <div>
                    <strong>{label}</strong>
                    {!sequence && <p>Museo Interactivo de Economía</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Graph curve={curve} run={run} />
        </div>
        <div className={m.controls}>
          <div className={s.inline}>
            <button className={s.primary} type="button" onClick={play} disabled={instant}>
              <Icon name={run ? 'refresh' : 'play_arrow'} />
              {instant ? 'Sin animación' : run ? 'Reiniciar' : 'Reproducir'}
            </button>
            <button type="button" className={s.control} onClick={() => setPaused(!paused)} disabled={!run}>
              <Icon name={run && paused ? 'play_arrow' : 'pause'} />
              {run && paused ? 'Continuar' : 'Pausar'}
            </button>
          </div>
          <span role="status">
            {system
              ? 'Movimiento reducido del sistema'
              : instant
                ? 'Cambio inmediato'
                : (paused && run ? 'En pausa · ' : '') +
                  total +
                  ' ms en total' +
                  (slow ? ' · Ensayo a 0.25×' : '')}
          </span>
        </div>
      </div>
      <div className={m.settings}>
        <label>
          Duración por elemento
          <span>
            <input
              type="range"
              min="0"
              max="800"
              step="10"
              value={duration}
              aria-label="Duración por elemento"
              aria-valuetext={duration + ' ms'}
              onChange={(e) => {
                setPlaying(false)
                setDuration(+e.target.value)
              }}
            />
            <span>{duration} ms</span>
          </span>
        </label>
        <label>
          Curva de velocidad
          <select
            className={s.select}
            value={curve}
            onChange={(e) => {
              setCurve(e.target.value as Curve)
              setPlaying(false)
            }}
          >
            {Object.keys(curves).map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </label>
        <Copy label="Copiar curva" value={curveValue(curve)} />
      </div>
      <div className={m.toggles}>
        <label>
          <input
            type="checkbox"
            checked={slow}
            disabled={instant}
            onChange={(e) => {
              setPlaying(false)
              setSlow(e.target.checked)
            }}
          />{' '}
          Cámara lenta
        </label>
        <label>
          <input
            type="checkbox"
            checked={reduce}
            onChange={(e) => {
              setPlaying(false)
              setReduce(e.target.checked)
            }}
          />{' '}
          Sin movimiento
        </label>
        <button
          type="button"
          className={s.control}
          onClick={() => {
            preset(name)
            setReduce(false)
            setSlow(false)
          }}
        >
          <Icon name="refresh" size={18} /> Restablecer
        </button>
      </div>
      <p className={s.hint}>
        {item.usage} La curva representa el avance de cada transición a lo largo del tiempo.{' '}
        {sequence && 'El gráfico sigue el primer elemento.'} Activa «Sin movimiento» para copiar una versión
        instantánea.
      </p>
      <div className={s.row}>
        <h3>Ritmo de la interfaz</h3>
        <Code title="Tiempos y curvas" label="Ver variables" css={motionTokens} />
      </div>
      <div className={m.presets}>
        {presets.map(([time, label]) => (
          <div key={label}>
            <strong>{time}</strong>
            {label}
          </div>
        ))}
      </div>
      <p className={s.hint}>
        Mantén el contenido visible en reposo. Si la persona activa la reducción de movimiento en su dispositivo,
        los ejemplos muestran el resultado de inmediato. Usa un cambio de color o un mensaje para confirmar la
        acción y conserva el foco.
      </p>
    </>
  )
}
