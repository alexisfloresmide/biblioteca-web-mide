import { useState } from 'react'
import { grade, logoColors, palette, ratio, rgb, type Swatch } from './foundations'
import { Copy, Code, Icon, Options } from './ui'
import s from './system.module.css'

const groups = {
  Primarios: palette.slice(0, 4),
  Secundarios: palette.slice(4, 9),
  Tonos: palette.slice(9),
}
const ink = palette[1],
  bone = palette[3]

function Sample({ color, format }: { color: Swatch; format: string }) {
  const { name, hex, cmyk } = color
  const fg = ratio(ink.hex, hex) > ratio(bone.hex, hex) ? ink : bone
  const r = ratio(fg.hex, hex)
  const value = format === 'HEX' ? hex : format === 'RGB' ? `rgb(${rgb(hex).join(' ')})` : cmyk + ' %'
  return (
    <article className={s.sample}>
      <div className={s.paint} style={{ background: hex, color: fg.hex }}>
        <span aria-hidden="true">Aa</span>
        <span
          className={s.pair}
          style={r < 4.5 ? { color: '#000' } : undefined}
          title={'Texto ' + fg.name + ' sobre ' + name}
        >
          <span className={s.sr}>
            Texto {fg.name} sobre {name}, contraste{' '}
          </span>
          {r.toFixed(2)}:1 <b>{grade(r)}</b>
        </span>
      </div>
      <div className={s.sampleInfo}>
        <strong>{name}</strong>
        <Copy className={s.hex} label={'Copiar ' + format + ' de ' + name} value={value}>
          <span>{value}</span>
          <Icon name="content_copy" size={16} />
        </Copy>
      </div>
    </article>
  )
}

export function Colors() {
  const [group, setGroup] = useState<keyof typeof groups>('Primarios')
  const [format, setFormat] = useState('HEX')
  return (
    <>
      <div className={s.colorTools}>
        <Options
          tabs
          label="Familia de colores"
          values={['Primarios', 'Secundarios', 'Tonos']}
          current={group}
          change={setGroup}
        />
        <select aria-label="Formato del color" value={format} onChange={(e) => setFormat(e.target.value)}>
          {['HEX', 'RGB', 'CMYK'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      <div className={s.samples} data-five={group === 'Secundarios'}>
        {groups[group].map((color) => (
          <Sample key={color.id} color={color} format={format} />
        ))}
      </div>
      <p className={s.hint}>
        El contraste de cada muestra corresponde al texto «Aa» en Carbón o Blanco Hueso sobre ese fondo.
        {group === 'Secundarios' &&
          ' Sobre Frambuesa, reserva Blanco Hueso para texto grande. Para texto normal, usa Carbón sobre Frambuesa 2.'}
      </p>
      <details className={s.details}>
        <summary>Aplicaciones y valores del manual</summary>
        <p>
          Usa Verde MIDE para destacar la acción principal, Carbón para el texto, Blanco Hueso para el fondo y
          Arena para agrupar contenido. Los secundarios sirven para distinguir temas y los tonos claros para fondos
          de avisos. Acompaña cada estado con texto o un icono.
        </p>
        <p>
          El manual de 2026, pp. 26–28, imprime RGB 120 190 33 en Verde MIDE y 234 144 160 en Frambuesa 1. En web
          usamos sus HEX, equivalentes a 118 190 33 y 234 145 160. El CMYK se conserva en el orden cian, magenta,
          amarillo y negro.
        </p>
      </details>
    </>
  )
}

const all = [...palette, ...logoColors, { name: 'Blanco', hex: '#FFFFFF' }, { name: 'Negro', hex: '#000000' }]
const valid = (v: string) => /^#[a-f0-9]{6}$/i.test(v)

function ColorInput({ label, color, set }: { label: string; color: string; set: (c: string) => void }) {
  return (
    <div className={s.picker}>
      <label>
        {label}
        <select value={all.find((c) => c.hex === color)?.hex || ''} onChange={(e) => set(e.target.value)}>
          <option disabled value="">
            Personalizado
          </option>
          {all.map((c) => (
            <option key={c.hex} value={c.hex}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <div>
        <input
          aria-label={'Selector de color de ' + label}
          type="color"
          value={valid(color) ? color : '#ffffff'}
          onChange={(e) => set(e.target.value.toUpperCase())}
        />
        <input
          aria-label={'HEX de ' + label}
          value={color}
          placeholder="#000000"
          maxLength={7}
          spellCheck={false}
          aria-invalid={!valid(color)}
          onChange={(e) =>
            set(
              e.target.value
                .trim()
                .toUpperCase()
                .replace(/^([0-9A-F]{6})$/, '#$1'),
            )
          }
        />
      </div>
    </div>
  )
}

export function Contrast() {
  const [a, setA] = useState(ink.hex)
  const [b, setB] = useState(palette[0].hex)
  const ready = valid(a) && valid(b)
  const r = ready ? ratio(a, b) : 0
  return (
    <>
      <div className={s.contrast}>
        <div className={s.pickers}>
          <ColorInput label="Texto" color={a} set={setA} />
          <button
            className={s.iconBtn}
            aria-label="Intercambiar colores"
            title="Intercambiar colores"
            onClick={() => {
              setA(b)
              setB(a)
            }}
          >
            <Icon name="refresh" size={24} />
          </button>
          <ColorInput label="Fondo" color={b} set={setB} />
        </div>
        {ready ? (
          <>
            <div style={{ backgroundColor: b, color: a }} className={s.preview} aria-hidden="true">
              <strong>Tu visita al MIDE</strong>
              <span>Descubre el museo a tu ritmo.</span>
            </div>
            <div className={s.results} role="status">
              <strong>{r.toFixed(2)}:1</strong>
              {[
                ['Texto normal', grade(r) === 'AA grande' ? 'No pasa' : grade(r)],
                ['Texto grande', r >= 4.5 ? 'AAA' : r >= 3 ? 'AA' : 'No pasa'],
                ['Iconos y controles', r >= 3 ? 'AA' : 'No pasa'],
              ].map(([use, result]) => (
                <div key={use}>
                  {use}
                  <b data-fail={result === 'No pasa'}>
                    <Icon name={result === 'No pasa' ? 'close' : 'check'} size={16} />
                    {result}
                  </b>
                </div>
              ))}
            </div>
            <Code css={`.mide-muestra {\n  color: ${a};\n  background-color: ${b};\n}`} title="Par de colores" />
          </>
        ) : (
          <p role="status">Escribe un código HEX de seis dígitos, como #76BE21.</p>
        )}
      </div>
      <p className={s.hint}>
        AA requiere 4.5:1 para texto normal y 3:1 para texto grande o partes esenciales de controles e iconos. AAA
        requiere 7:1 y 4.5:1 en texto normal y grande. El texto grande empieza en 24 px o 18.67 px en negrita.
      </p>
      <details className={s.details}>
        <summary>Matriz de contraste de los nueve colores base</summary>
        <p>
          Elige un cruce para probarlo arriba. En negrita aparecen los pares con al menos 4.5:1. Los cálculos usan
          luminancia relativa sRGB y se evalúan antes de redondear.
        </p>
        <div className={s.scroll} tabIndex={0}>
          <table className={s.matrix}>
            <thead>
              <tr>
                <th>Texto / Fondo</th>
                {all.slice(0, 9).map((c) => (
                  <th key={c.hex}>{c.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {all.slice(0, 9).map((fg) => (
                <tr key={fg.hex}>
                  <th scope="row">{fg.name}</th>
                  {all.slice(0, 9).map((bg) => {
                    const score = ratio(fg.hex, bg.hex)
                    return (
                      <td key={bg.hex}>
                        {bg === fg ? (
                          '—'
                        ) : (
                          <button
                            data-aa={score >= 4.5}
                            aria-label={fg.name + ' sobre ' + bg.name + ', ' + score.toFixed(2) + ' a 1'}
                            onClick={(e) => {
                              setA(fg.hex)
                              setB(bg.hex)
                              e.currentTarget.closest('section')?.scrollIntoView()
                            }}
                          >
                            {score.toFixed(2)}
                          </button>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className={s.hint}>
        El resultado solo describe colores planos opacos. Sobre fotos o degradados comprueba la zona de menor
        contraste y revisa por separado los estados interactivos.{' '}
        <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">
          WCAG 2.2 · Contraste de texto
        </a>{' '}
        y <a href="https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html">contraste no textual</a>.
      </p>
    </>
  )
}
