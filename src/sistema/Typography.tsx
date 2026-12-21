import { useEffect, useState } from 'react'
import { fontFaces, fonts, libraryUrl, sharpFiles, tracking, typeScale } from './foundations'
import { asset, Code, Icon, Options } from './ui'
import s from './system.module.css'
import t from './typography.module.css'

const widths = [
  [15, 'Estrecha'],
  [20, 'Normal'],
  [25, 'Ancha'],
] as const
const names = { 300: 'Light', 400: 'Book', 500: 'Medium', 600: 'SemiBold', 700: 'Bold' }

export function Typography() {
  const [screen, setScreen] = useState('Escritorio')
  const [text, setText] = useState('')
  const [width, setWidth] = useState<(typeof widths)[number][0]>(20)
  const [weight, setWeight] = useState(500)
  const [size, setSize] = useState(52)
  const [spacing, setSpacing] = useState<number | null>(null)
  const space = spacing === null ? tracking(weight) : spacing / 100 + 'em'
  const [status, setStatus] = useState('')
  const family = '"MIDE Sharp ' + width + '"'
  const choices = sharpFiles.filter(([w]) => w === width)
  const selected = choices.filter(([, value]) => weight === value)
  useEffect(() => {
    let active = true
    setStatus('Cargando fuente…')
    document.fonts
      .load(weight + ' 16px ' + family, 'Economía')
      .then((faces) => {
        if (active) setStatus(faces.length ? 'Fuente web cargada' : 'Se usa la fuente de respaldo')
      })
      .catch(() => {
        if (active) setStatus('Se usa la fuente de respaldo')
      })
    return () => {
      active = false
    }
  }, [weight, family])

  const css =
    fontFaces(libraryUrl, selected) +
    `

.mide-muestra {
  font-family: ${family}, Arial, sans-serif;
  font-weight: ${weight};
  font-size: ${size / 16}rem;
  line-height: 1.15;
  font-synthesis: none;
  letter-spacing: ${space};
  overflow-wrap: anywhere;
}`
  return (
    <>
      <div className={t.widths} role="group" aria-label="Ancho de Sharp Grotesk">
        {widths.map(([w, label]) => (
          <button
            type="button"
            key={w}
            aria-pressed={width === w}
            onClick={() => {
              setWidth(w)
              if (!sharpFiles.some(([a, b]) => a === w && b === weight)) setWeight(400)
            }}
          >
            <span aria-hidden="true" style={{ fontFamily: '"MIDE Sharp ' + w + '", sans-serif' }}>
              Aa
            </span>
            <strong>Sharp {w}</strong>
            <small>{label}</small>
            {width === w && <Icon name="check_circle" size={18} />}
          </button>
        ))}
      </div>
      <div className={t.workbench}>
        <div className={t.tools}>
          <input
            className={s.input}
            type="text"
            value={text}
            maxLength={64}
            placeholder="Escribe para probar la tipografía"
            aria-label="Texto de prueba"
            onChange={(e) => setText(e.target.value)}
          />
          <select
            className={s.select}
            value={weight}
            onChange={(e) => setWeight(+e.target.value)}
            aria-label="Peso de Sharp Grotesk"
          >
            {choices.map(([, value]) => (
              <option key={value} value={value}>
                {names[value]} · {value}
              </option>
            ))}
          </select>
          <label>
            <input
              type="range"
              min="12"
              max="96"
              step="1"
              value={size}
              onChange={(e) => setSize(+e.target.value)}
              aria-label="Tamaño de la muestra"
              aria-valuetext={size + ' px'}
            />
            <span>{size} px</span>
          </label>
        </div>
        <label className={t.spacing}>
          Espacio entre letras
          <input
            aria-label="Espacio entre letras"
            type="range"
            min="0"
            max="12"
            step="1"
            value={spacing ?? Math.round(parseFloat(space) * 100)}
            aria-valuetext={space}
            onChange={(e) => setSpacing(Number(e.target.value))}
          />
          <span>{space === '0' ? '0em' : space}</span>
        </label>
        <p
          data-tipografia={width}
          style={{
            fontFamily: family + ', Arial, sans-serif',
            fontSize: size / 16 + 'rem',
            fontWeight: weight,
            lineHeight: 1.15,
            fontSynthesis: 'none',
            letterSpacing: space,
            overflowWrap: 'anywhere',
          }}
        >
          {text || '¿Qué es la economía?'}
        </p>
        <div className={s.row}>
          <span className={t.status} role="status">
            {status}
          </span>
          <div className={s.inline}>
            <button
              className={s.control}
              type="button"
              onClick={() => {
                setWidth(20)
                setWeight(500)
                setSize(52)
                setSpacing(null)
                setText('')
              }}
            >
              <Icon name="refresh" size={18} />
              Restablecer
            </button>
            <Code label="CSS de muestra" title={'Sharp Grotesk ' + width + ' · ' + weight} css={css} />
          </div>
        </div>
      </div>
      <div className={s.row}>
        <h3>Escala de Sharp Grotesk 20</h3>
        <Options label="Escala" current={screen} values={['Escritorio', 'Móvil']} change={setScreen} />
      </div>
      <div className={s.typeTable}>
        {typeScale.map(([key, label, sample, weight, size, line, small, leading]) => {
          const [px, lh] = screen === 'Escritorio' ? [size, line] : [small, leading]
          return (
            <div key={key}>
              <div>
                <b>
                  {key.toUpperCase()} · {label}
                </b>
                <span>
                  {px}/{lh} px · {weight}
                </span>
              </div>
              <span
                style={{
                  fontFamily: fonts,
                  fontSize: px / 16 + 'rem',
                  fontWeight: weight,
                  letterSpacing: tracking(weight),
                  lineHeight: lh / 16 + 'rem',
                }}
              >
                {text || sample}
              </span>
            </div>
          )
        })}
      </div>
      <p className={s.hint}>
        Cada fila indica tamaño, interlineado y peso. Usa 400 para lectura, 500 para acciones y títulos de H3 a H6,
        y 600 con 0.01 em de espacio entre letras para H1 y H2. El peso 700 queda disponible para pruebas. La
        escala cambia a partir de 1024 px. Conserva el orden de los encabezados HTML aunque cambie su aspecto.
      </p>
      <h3>Referencias del manual de marca</h3>
      <div className={t.samples}>
        {[
          ['roc-grotesk', 'Roc Grotesk', 'ExtraBold'],
          ['verdana-pro', 'Verdana Pro', 'Black'],
        ].map(([slug, name, style]) => (
          <figure key={slug}>
            <img
              src={asset('muestras/' + slug + '.png')}
              loading="lazy"
              width="840"
              height="210"
              alt={'Aa Bb Cc en ' + name}
            />
            <figcaption>
              {name} <span>{style}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className={s.hint}>
        El manual de marca de 2026 presenta Roc Grotesk como familia principal y Verdana Pro como alternativa en
        Windows. Estas dos muestras reproducen la página 25 del manual. La interfaz y el texto editable de la
        biblioteca usan los archivos web de Sharp Grotesk del MIDE.
      </p>
    </>
  )
}
