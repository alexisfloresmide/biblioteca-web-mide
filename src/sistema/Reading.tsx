import { useRef, useState } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { asset, Code, Options } from './ui'
import { readingCss } from './readingStyles'
import s from './system.module.css'

export function Reading() {
  const [mode, setMode] = useState('Normal')
  const [zoom, setZoom] = useState('100 %')
  const [focus, setFocus] = useState(false)
  const example = useRef<HTMLElement>(null)
  const target = publicAssetPath('/secciones/renta-de-espacios/')
  const classes = 'mide-lectura-web' + (mode === 'Normal' ? '' : ' mide-espaciado-prueba')
  const size = parseInt(zoom) / 100 + 'rem'
  const css = readingCss + '\n\n.mide-lectura-web { --mide-tamano-lectura: ' + size + '; }'
  function markup() {
    const copy = example.current!.cloneNode(true) as HTMLElement
    copy.removeAttribute('data-foco')
    copy.removeAttribute('style')
    return copy.outerHTML.replaceAll('><', '>\n<')
  }
  return (
    <>
      <div className={s.row}>
        <Options
          label="Espaciado de lectura"
          current={mode}
          values={['Normal', 'Espaciado WCAG']}
          change={setMode}
        />
        <Options
          label="Ampliación del texto"
          current={zoom}
          values={['100 %', '150 %', '200 %']}
          change={setZoom}
        />
      </div>
      <article ref={example} className={classes} data-foco={focus} style={{ fontSize: size }}>
        <h3>Conoce el Claustro Principal</h3>
        <p>
          En el centro del museo hay un patio rodeado de arcos de cantera. Explora sus detalles en el{' '}
          <a href={target} className="mide-foco">
            recorrido virtual
          </a>
          .
        </p>
        <p>¿Quieres organizar un evento? Consulta cómo cambia el espacio con cada tipo de montaje.</p>
        <footer>
          <a className="mide-foco" href={target} aria-label="Consultar los espacios del MIDE">
            <img src={asset('iconos/arrow_forward.svg')} width="20" height="20" alt="" />
          </a>
          <span>Ver espacios</span>
        </footer>
      </article>
      <div className={s.row}>
        <label className={s.includeFonts}>
          <input type="checkbox" checked={focus} onChange={(e) => setFocus(e.target.checked)} /> Simular foco en el
          enlace con icono
        </label>
        <Code css={css} html={markup} title="Lectura, foco y área táctil" />
      </div>
      <div className={s.dims}>
        <div>
          <strong>1.5</strong>Interlineado
        </div>
        <div>
          <strong>2 em</strong>Después del párrafo
        </div>
        <div>
          <strong>0.12 em</strong>Entre letras
        </div>
        <div>
          <strong>0.16 em</strong>Entre palabras
        </div>
      </div>
      <p className={s.hint}>
        Activa «Espaciado WCAG» y comprueba que el texto se redistribuya sin recortarse ni tapar controles. Es una
        prueba para detectar problemas cuando alguien cambia el espaciado. La escala de uso habitual está en{' '}
        <a href="#tipografia">Tipografía</a>.
      </p>
      <p className={s.hint}>
        Usa Tab para recorrer los dos enlaces. El icono de 20 px tiene un área activa de 44 × 44 px. WCAG 2.2 AA
        establece un mínimo de 24 × 24 px con excepciones, entre ellas los enlaces dentro de un párrafo.
      </p>
    </>
  )
}
