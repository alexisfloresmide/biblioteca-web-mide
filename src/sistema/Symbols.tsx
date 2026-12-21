'use client'

import { useEffect, useState } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { libraryUrl } from './foundations'
import { icons } from './icons'
import { asset, Code, Copy, Icon, normalize, Options } from './ui'
import s from './system.module.css'
import styles from './symbols.module.css'

const groups = ['Todos', ...new Set(icons.map((icon) => icon.group))]
const variants = ['Contorno', 'Relleno'] as const

// Pares FILL 0 y FILL 1 idénticos en la revisión de Google citada en license.txt.
const unchanged = new Set([
  'accessible',
  'add',
  'arrow_back',
  'arrow_forward',
  'arrow_outward',
  'check',
  'chevron_left',
  'chevron_right',
  'close',
  'code',
  'contrast',
  'directions_bike',
  'directions_walk',
  'download',
  'expand_less',
  'expand_more',
  'family_restroom',
  'filter_list',
  'format_size',
  'language',
  'link',
  'local_parking',
  'menu',
  'more_horiz',
  'north',
  'open_in_new',
  'qr_code',
  'refresh',
  'remove',
  'restaurant',
  'rounded_corner',
  'search',
  'south',
  'text_fields',
  'tune',
  'upload',
  'wc',
  'wifi',
])

function SvgCopy({ path }: { path: string }) {
  const [source, setSource] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    fetch(path, { signal: controller.signal })
      .then((response) => (response.ok ? response.text() : ''))
      .then((text) => setSource(text.startsWith('<svg ') ? text : ''))
      .catch(() => {
        /* La descarga directa sigue disponible. */
      })
    return () => controller.abort()
  }, [path])

  return source ? <Copy label="Copiar SVG" value={source} /> : null
}

export function Symbols() {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('Todos')
  const [size, setSize] = useState('24 px')
  const [variant, setVariant] = useState<(typeof variants)[number]>('Contorno')
  const [distinctOnly, setDistinctOnly] = useState(false)
  const [current, select] = useState('home')
  const list = icons.filter(
    (icon) =>
      (!distinctOnly || !unchanged.has(icon.name)) &&
      (group === 'Todos' || icon.group === group) &&
      normalize(icon.name + ' ' + icon.label).includes(normalize(query)),
  )
  const item = list.find((icon) => icon.name === current) || list[0]
  const filled = variant === 'Relleno'
  const prefix = filled ? 'relleno/' : ''
  const px = parseInt(size)
  const file = item && 'iconos/' + prefix + item.name + '.svg'
  const path = item && asset(file)
  const className = item && 'mide-icono-' + item.name + (filled ? '-relleno' : '')
  const iconCss = item
    ? `.${className} {
  display: inline-block;
  width: ${px}px;
  height: ${px}px;
  background: currentColor;
  mask: url("${libraryUrl}/sistema/${file}") center / contain no-repeat;
}`
    : ''

  return (
    <>
      <div className={s.row}>
        <div className={s.options} role="group" aria-label="Estilo de iconos">
          {variants.map((v) => (
            <button
              type="button"
              className={styles.variant}
              key={v}
              aria-pressed={variant === v}
              onClick={() => setVariant(v)}
            >
              <Icon name={v === 'Relleno' ? 'relleno/favorite' : 'favorite'} size={20} />
              {v}
            </button>
          ))}
        </div>
        <Options label="Tamaño de iconos" values={['16 px', '24 px', '32 px']} current={size} change={setSize} />
      </div>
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
        <label className={styles.distinct}>
          <input
            type="checkbox"
            checked={distinctOnly}
            onChange={(event) => setDistinctOnly(event.target.checked)}
          />
          Solo formas distintas
        </label>
      </div>
      {item ? (
        <>
          <div className={s.symbols} role="group" aria-label={'Material Symbols Rounded · ' + variant}>
            {list.map((icon) => (
              <button
                type="button"
                key={icon.name}
                aria-pressed={item.name === icon.name}
                title={icon.name + ' · ' + variant}
                onClick={() => select(icon.name)}
              >
                <Icon name={prefix + icon.name} size={px} />
                <span>{icon.label}</span>
              </button>
            ))}
          </div>
          <div className={styles.inspector}>
            <div className={s.row}>
              <strong className={s.iconName} role="status">
                <Icon name={prefix + item.name} size={32} />
                {item.name} · {variant}
              </strong>
              <div className={s.inline}>
                <Copy key={item.name} label="Copiar nombre" value={item.name} />
                <SvgCopy key={path} path={path} />
                <Code
                  css={iconCss}
                  title={item.label + ' · ' + variant}
                  html={`<span class="${className}" aria-hidden="true"></span>`}
                >
                  <p>
                    El CSS carga el SVG desde la Biblioteca. Para usar el ZIP, reemplaza la URL por{' '}
                    <code>./{file}</code>.
                  </p>
                </Code>
                <a className={s.control} href={path} download>
                  <Icon name="download" /> Descargar SVG
                </a>
              </div>
            </div>
            <p className={s.hint}>
              {unchanged.has(item.name)
                ? 'Google conserva el mismo trazado para este símbolo en contorno y relleno.'
                : 'Alterna entre contorno y relleno para comparar las dos formas de este símbolo.'}
            </p>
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
              setDistinctOnly(false)
            }}
          >
            Ver todos
          </button>
        </p>
      )}
      <p className={s.hint}>
        De los {icons.length} símbolos, {icons.length - unchanged.size} cambian de forma al activar el relleno. En
        los otros {unchanged.size}, como las flechas, el dibujo es idéntico. Para indicar una selección, acompaña
        el cambio visual con un estado accesible como <code>aria-pressed</code>.
      </p>
      <p className={s.hint}>
        Usa 16 px junto a texto auxiliar, 24 px en controles y 32 px en destacados. Oculta el icono decorativo a
        lectores de pantalla. Si es el único contenido de un botón, da un nombre accesible al botón.
      </p>
      <div className={s.inline}>
        <a className={s.control} href={publicAssetPath('/descargas/iconos-mide.zip')} download>
          <Icon name="download" /> {icons.length * 2} SVG en ZIP
        </a>
        <a href="https://fonts.google.com/icons?icon.style=Rounded">Catálogo de Google</a>
        <a href={asset('iconos/license.txt')}>Apache 2.0</a>
      </div>
    </>
  )
}
