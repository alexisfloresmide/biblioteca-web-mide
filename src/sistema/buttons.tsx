import { useState } from 'react'
import { buttonCss } from './stylesheet'
import { Code, Icon, Options } from './ui'
import s from './system.module.css'

const states = ['Reposo', 'Hover', 'Foco', 'Presionado', 'Deshabilitado']
const variants = { Primario: '', Secundario: ' mide-btn--secondary', Oscuro: ' mide-btn--dark' }
const path = 'M5 17 17 5M5 5h12v12'
const arrow = `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
const buttonHTML = (size: string) =>
  Object.values(variants)
    .map((v) => `<button type="button" class="mide-btn${v}${size}">Ver horarios ${arrow}</button>`)
    .join('\n\n') + '\n\n<a href="#tarjetas" class="mide-link">Ver tarjetas</a>'

// Se conservan los pseudoestados reales y se añaden equivalentes solo al muestrario.
const demoStates = buttonCss
  .slice(buttonCss.indexOf('.mide-btn:is('), buttonCss.indexOf('.mide-btn:disabled'))
  .replaceAll(':hover', '[data-muestra="Hover"], [data-muestra="Presionado"]')
  .replaceAll(':focus-visible', '[data-muestra="Foco"]')
  .replaceAll(':active', '[data-muestra="Presionado"]')

export function Buttons() {
  const [size, setSize] = useState('56 px')
  const [variant, setVariant] = useState<keyof typeof variants>('Primario')
  const [state, setState] = useState('Reposo')
  const [message, setMessage] = useState('')
  const small = size === '48 px' ? ' mide-btn--sm' : ''
  return (
    <>
      <style>{demoStates}</style>
      <div className={s.row}>
        <Options
          values={['Primario', 'Secundario', 'Oscuro']}
          label="Variante de botón"
          current={variant}
          change={(v) => {
            setVariant(v)
            setMessage('')
          }}
        />
        <Options values={['56 px', '48 px']} label="Alto del botón" current={size} change={setSize} />
      </div>
      <div className={s.stage}>
        <button
          type="button"
          className={'mide-btn' + variants[variant] + small}
          disabled={state === 'Deshabilitado'}
          data-muestra={state}
          onClick={() => setMessage(message ? '' : 'Ejemplo de horario · 10:00 a 18:00 h')}
        >
          Ver horarios
          <svg
            aria-hidden="true"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={path} />
          </svg>
        </button>
        <span role="status">{message}</span>
      </div>
      <div className={s.row}>
        <Options
          values={states}
          current={state}
          change={(v) => {
            setState(v)
            setMessage('')
          }}
          label="Simular estado"
        />
        <Code css={buttonCss} html={buttonHTML(small)} title="Botones y enlaces" />
      </div>
      <p className={s.hint}>
        Prueba el puntero o Tab en Reposo. El relleno circular y el giro de 45° duran 300 ms. El foco conserva 4 px
        de separación. Usa un botón para ejecutar una acción y un enlace para cambiar de destino.
      </p>
      <div className={s.dims}>
        {[
          [size, 'Alto mínimo'],
          [small ? '12 × 24 px' : '16 × 24 px', 'Relleno vertical y lateral'],
          ['8 px', 'Separación'],
          ['48 px', 'Radio'],
        ].map(([value, label]) => (
          <div key={label}>
            <strong>{value}</strong>
            {label}
          </div>
        ))}
      </div>
      <div className={s.linkDemo}>
        <a className="mide-link" href="#tarjetas">
          Ver tarjetas
        </a>
        <Icon name="arrow_forward" size={16} />
      </div>
    </>
  )
}
