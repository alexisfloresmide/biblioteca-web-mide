import { useState } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { effects, gradients, logoColors, mono, palette, radii, spaces, variables } from './foundations'
import { asset, Code, Copy, Icon, Options } from './ui'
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

export function Download() {
  return (
    <a className={s.primary} href={asset('mide.css')} download="mide.css">
      <Icon name="download" /> Descargar CSS
    </a>
  )
}
