import { useEffect, useState } from 'react'
import { publicAssetPath } from '../library/asset-path'
import {
  effects,
  fonts,
  gradients,
  logoColors,
  mono,
  motionCss,
  palette,
  radii,
  spaces,
  typeScale,
  variables,
} from './foundations'
import { icons } from './icons'
import { asset, Code, Copy, Icon, normalize, Options } from './ui'
import s from './system.module.css'

export function Brand() {
  return (
    <>
      <div className={s.brand}>
        <div className={s.spaceLogo}>
          <img width={160} height={50} alt="MIDE" src={publicAssetPath('/brand/mide.svg')} />
        </div>
        <div>
          <h3>Área de seguridad</h3>
          <p>
            Reserva el ancho de la «e» en los cuatro lados. A 160 px de ancho mínimo, deja unos 42 px libres por
            lado. Conserva las proporciones y usa el original a color sobre blanco.
          </p>
          <a className={s.control} href={publicAssetPath('/brand/mide.svg')} download>
            <Icon name="download" /> Imagotipo SVG
          </a>
        </div>
      </div>
      <p className={s.hint}>
        Si el espacio se reduce, omite el identificador o el eslogan. Para fondos sólidos de otros colores, elige
        una versión a una tinta con contraste suficiente. Evita texturas bajo el imagotipo.
      </p>
      <details className={s.details}>
        <summary>Variantes monocolor del imagotipo</summary>
        <p>
          Los doce HEX del anexo 1 son exclusivos de la marca. Usa el tono oscuro sobre fondos claros de la misma
          familia y el claro sobre fondos oscuros.
        </p>
        <div className={s.scroll} tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>Familia</th>
                <th>−70 %</th>
                <th>+70 %</th>
              </tr>
            </thead>
            <tbody>
              {mono.map(([i, dark, light]) => (
                <tr key={i}>
                  <th>{palette[i].name}</th>
                  {[dark, light].map((hex) => (
                    <td key={hex}>
                      <Copy value={hex} label={'Copiar ' + hex}>
                        <i className={s.dot} style={{ background: hex }} />
                        {hex}
                      </Copy>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Code title="Imagotipo monocolor" css={variables(logoColors.map((c) => [c.id, c.hex]))} />
      </details>
    </>
  )
}

export function Typography() {
  const [screen, setScreen] = useState('Escritorio')
  const [text, setText] = useState('')
  const [family, setFamily] = useState('Auto')
  const [detected, setDetected] = useState('')
  useEffect(() => {
    let cancelled = false
    async function identify() {
      for (const name of [
        'RocGrotesk-Regular',
        'RocGroteskVariable-Regular',
        'VerdanaPro-Regular',
        'Verdana Pro',
        'Verdana',
      ]) {
        try {
          await new FontFace('FuenteDetectada', 'local("' + name + '")').load()
          if (!cancelled)
            setDetected(name.startsWith('Roc') ? 'Roc Grotesk' : name.replace('VerdanaPro-Regular', 'Verdana Pro'))
          return
        } catch {
          /* La familia no está disponible localmente. */
        }
      }
      if (!cancelled) setDetected('sans-serif del sistema')
    }
    identify()
    return () => {
      cancelled = true
    }
  }, [])
  const stack =
    family === 'Auto'
      ? fonts
      : family === 'Verdana Pro'
        ? '"Verdana Pro", Verdana, sans-serif'
        : '"Sharp Biblioteca", sans-serif'
  return (
    <>
      <div className={s.row}>
        <Options label="Escala" current={screen} values={['Escritorio', 'Móvil']} change={setScreen} />
        <select
          className={s.select}
          aria-label="Familia tipográfica"
          value={family}
          onChange={(e) => setFamily(e.target.value)}
        >
          <option value="Auto">Roc Grotesk y respaldos</option>
          <option>Verdana Pro</option>
          <option>Sharp Grotesk 20</option>
        </select>
      </div>
      <input
        className={s.input}
        type="text"
        value={text}
        maxLength={60}
        placeholder="Escribe para probar tu texto en todos los tamaños"
        aria-label="Texto de prueba"
        onChange={(e) => setText(e.target.value)}
      />
      <p className={s.hint}>
        {family === 'Auto'
          ? 'Fuente local detectada para la muestra ' + (detected ? '· ' + detected + '.' : '…')
          : family === 'Verdana Pro'
            ? 'Si falta Verdana Pro, la muestra usa Verdana o la sans serif disponible.'
            : 'Referencia de los módulos de la Biblioteca y del UI Kit original.'}{' '}
        El CSS de la escala usa la familia web de marca y sus respaldos.
      </p>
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
                  fontFamily: stack,
                  fontSize: px / 16 + 'rem',
                  fontWeight: weight,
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
        Las medidas indican tamaño, interlineado y peso. El espaciado entre letras es 0. Usa 400 para lectura, 500
        para destacar acciones y 700 para títulos. La escala se amplía desde 1024 px. Mantén el orden de los
        encabezados HTML aunque cambie su aspecto.
      </p>
    </>
  )
}

const groups = ['Todos', ...new Set(icons.map((i) => i.group))]
export function Symbols() {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('Todos')
  const [size, setSize] = useState('24 px')
  const [current, select] = useState('museum')
  const list = icons.filter(
    (i) =>
      (group === 'Todos' || i.group === group) && normalize(i.name + ' ' + i.label).includes(normalize(query)),
  )
  const item = list.find((i) => i.name === current) || list[0]
  const path = item && asset('iconos/' + item.name + '.svg')
  const px = parseInt(size)
  const iconCss = item
    ? `.mide-icono-${item.name} {
  display: inline-block;
  width: ${px}px;
  height: ${px}px;
  background: currentColor;
  mask: url("./iconos/${item.name}.svg") center / contain no-repeat;
}`
    : ''
  return (
    <>
      <div className={s.searchIcons}>
        <input
          type="search"
          aria-label="Buscar iconos"
          className={s.input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre o uso"
        />
        <select
          aria-label="Categoría"
          className={s.select}
          value={group}
          onChange={(e) => setGroup(e.target.value)}
        >
          {groups.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <Options label="Tamaño de iconos" values={['16 px', '24 px', '32 px']} current={size} change={setSize} />
      </div>
      {item ? (
        <>
          <div className={s.symbols} role="group" aria-label="Material Symbols Rounded">
            {list.map((i) => (
              <button
                type="button"
                key={i.name}
                aria-pressed={item.name === i.name}
                title={i.name}
                onClick={() => select(i.name)}
              >
                <Icon name={i.name} size={px} />
                <span>{i.label}</span>
              </button>
            ))}
          </div>
          <div className={s.row}>
            <strong className={s.iconName}>
              <Icon name={item.name} size={32} />
              {item.name}
            </strong>
            <div className={s.inline}>
              <Copy label="Copiar nombre" value={item.name} />
              <Code
                css={iconCss}
                title={item.label}
                html={`<span class="mide-icono-${item.name}" aria-hidden="true"></span>`}
              >
                <p>Descomprime el ZIP junto a tu CSS o ajusta la ruta al SVG descargado.</p>
              </Code>
              <a className={s.control} href={path} download>
                <Icon name="download" /> SVG
              </a>
            </div>
          </div>
        </>
      ) : (
        <p role="status">
          Sin coincidencias.{' '}
          <button
            className={s.control}
            onClick={() => {
              setQuery('')
              setGroup('Todos')
            }}
          >
            Ver todos
          </button>
        </p>
      )}
      <p className={s.hint}>
        Usa 16 px junto a texto auxiliar, 24 px en controles y 32 px en destacados. Oculta el icono decorativo a
        lectores de pantalla. Si es el único contenido de un botón, da un nombre accesible al botón.
      </p>
      <div className={s.inline}>
        <a className={s.control} href={publicAssetPath('/descargas/iconos-mide.zip')} download>
          <Icon name="download" /> {icons.length} SVG en ZIP
        </a>
        <a href="https://fonts.google.com/icons?icon.style=Rounded">Catálogo de Google</a>
        <a href={asset('iconos/license.txt')}>Apache 2.0</a>
      </div>
    </>
  )
}

export function Spacing() {
  const [device, set] = useState('Escritorio')
  const [cols, margin, gap] =
    device === 'Escritorio' ? [12, 72, 24] : device === 'Tableta' ? [8, 40, 16] : [2, 24, 8]
  return (
    <>
      <div className={s.spaceScale}>
        {spaces.map((n) => (
          <div key={n}>
            <i style={{ height: n }} />
            <code>{n}</code>
          </div>
        ))}
      </div>
      <p className={s.hint}>
        La escala parte de 4 px. Reserva 4–8 px para elementos asociados, 12–24 px para agrupar contenido, 32–48 px
        para bloques y 64–96 px para separar secciones.
      </p>
      <div className={s.scroll} tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Elemento</th>
              <th>Relleno vertical</th>
              <th>Relleno lateral</th>
              <th>Separación</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['Botón', 16, 24, 8],
              ['Botón compacto', 12, 24, 8],
              ['Tarjeta', 32, 32, 12],
              ['Tarjeta móvil', 16, 16, 12],
              ['Campo', 8, 16, 8],
              ['Aviso', 16, 16, 12],
              ['Etiqueta', 4, 16, 8],
            ].map(([label, y, x, g]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{y} px</td>
                <td>{x} px</td>
                <td>{g} px</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={s.row}>
        <h3>Retícula</h3>
        <Options
          values={['Móvil', 'Tableta', 'Escritorio']}
          current={device}
          change={set}
          label="Vista de retícula"
        />
      </div>
      <div
        className={s.gridDemo}
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: gap / 14 + '%',
          paddingInline: margin / 12 + '%',
        }}
      >
        {Array.from({ length: cols }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <p className={s.hint}>
        {cols} columnas · Margen {margin} px · Calle {gap} px ·{' '}
        {device === 'Escritorio' ? 'Desde 1024 px' : device === 'Móvil' ? 'Hasta 639 px' : 'De 640 a 1023 px'}.
        Esquema a escala. La vista de tableta es una adaptación entre las dos retículas de Valtech.
      </p>
    </>
  )
}

export function Radius() {
  return (
    <>
      <div className={s.radii}>
        {radii.map(([n, label]) => (
          <div key={n}>
            <i style={{ borderTopRightRadius: n }} />
            <strong>{n} px</strong>
            {label}
          </div>
        ))}
      </div>
      <p className={s.hint}>
        En tarjetas con foto, recorta la imagen al radio exterior. Si hay una segunda superficie dentro, resta al
        radio exterior el espacio entre ambas sin bajar de cero. En un botón de 56 px, el navegador limita el radio
        de 48 px a la mitad del alto.
      </p>
    </>
  )
}

export function Effects({ gradient = false }: { gradient?: boolean }) {
  const entries = gradient ? gradients : effects
  const property = gradient ? 'background' : 'box-shadow'
  return (
    <div className={s.effects}>
      {entries.map(([id, name, value, description]) => (
        <article key={id}>
          <div
            style={{
              background: gradient
                ? value +
                  (id === 'foto' || id === 'escena'
                    ? ', url("' +
                      publicAssetPath('/secciones/renta-de-espacios/assets/arcos.webp') +
                      '") center / cover'
                    : '')
                : undefined,
            }}
          >
            {!gradient && <span style={{ boxShadow: value, background: id === 'luz' ? '#76BE21' : 'white' }} />}
          </div>
          <strong>{name}</strong>
          <p>{description}</p>
          <Copy label={'Copiar CSS de ' + name} className={s.effectValue} value={property + ': ' + value + ';'}>
            <code>{value}</code>
            <Icon name="content_copy" size={16} />
          </Copy>
        </article>
      ))}
    </div>
  )
}

export function Motion() {
  const [n, set] = useState(0)
  return (
    <>
      <div className={s.stage}>
        <div key={n}>
          <h3 className="mide-entrada">Tus decisiones tienen un museo</h3>
          <p className="mide-entrada">Explora las historias detrás de cada elección.</p>
        </div>
        <button className={s.control} onClick={() => set(n + 1)}>
          <Icon name="refresh" /> Repetir entrada
        </button>
      </div>
      <div className={s.dims}>
        <div>
          <strong>300 ms</strong>Botones y enlaces
        </div>
        <div>
          <strong>400 ms</strong>Entrada de texto
        </div>
        <div>
          <strong>80 ms</strong>Entre elementos
        </div>
        <div>
          <strong>12 px</strong>Recorrido vertical
        </div>
      </div>
      <p className={s.hint}>
        Aplica la clase al entrar por primera vez en pantalla. En paneles, presenta primero el título y después los
        controles. Con movimiento reducido, muestra el contenido de inmediato y conserva los cambios de color y
        foco.
      </p>
      <Code
        css={motionCss}
        html={
          '<h2 class="mide-entrada">Tus decisiones tienen un museo</h2>\n<p class="mide-entrada">Explora las historias detrás de cada elección.</p>'
        }
        title="Entrada de texto"
      />
    </>
  )
}

export function Download() {
  return (
    <a className={s.primary} href={asset('mide.css')} download="mide.css">
      <Icon name="download" /> Descargar CSS
    </a>
  )
}
