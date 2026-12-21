'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { libraryPages } from '../library/catalog'
import { accordionCss, crumbsCss, paginationCss, tabCss } from './navigationStyles'
import { asset, Code, Options } from './ui'
import styles from './patterns.module.css'
import nav from './navigation.module.css'

// Al abrir el panel se leen la variante, los atributos ARIA y el estado que tiene la muestra.
function markup(sample: HTMLElement | null, id = '') {
  if (!sample) return ''
  const root = sample.cloneNode(true) as HTMLElement
  function indent(el: Element, depth = 0) {
    if (!el.children.length || [...el.childNodes].some((node) => node.nodeType === 3)) return
    const pad = '\n' + '  '.repeat(depth)
    for (const child of [...el.children]) {
      child.before(pad + '  ')
      indent(child, depth + 1)
    }
    el.append(pad)
  }
  indent(root)
  return id ? root.outerHTML.replaceAll(id, 'espacios') : root.outerHTML
}

const tabs = [
  {
    label: 'Museo',
    icon: 'museum',
    title: 'Museo Interactivo de Economía',
    text: 'La entrada está en Tacuba 17, esquina con Bolívar, en el Centro Histórico de la Ciudad de México.',
  },
  {
    label: 'Claustro',
    icon: 'groups',
    title: 'Claustro Principal',
    text: 'El patio de la planta baja cuenta con una velaria retráctil que protege del sol y la lluvia.',
  },
  {
    label: 'Sala',
    icon: 'school',
    title: 'Sala Aristóteles',
    text: 'En el tercer piso puedes organizar talleres, reuniones y presentaciones de libros.',
  },
]
const variants = {
  Subrayadas: 'linea',
  Segmentadas: 'segmento',
  Cápsulas: 'capsula',
  Verticales: 'vertical',
}

const tabsJs = `document.querySelectorAll('.mide-pestanas').forEach(list => {
  const tabs = [...list.querySelectorAll('[role="tab"]:enabled')]
  const vertical = list.getAttribute('aria-orientation') === 'vertical'

  function select(tab) {
    tabs.forEach(item => {
      const active = item === tab
      item.tabIndex = active ? 0 : -1
      item.setAttribute('aria-selected', String(active))
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active
    })
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab))
    tab.addEventListener('keydown', event => {
      const next = {
        [vertical ? 'ArrowDown' : 'ArrowRight']: (index + 1) % tabs.length,
        [vertical ? 'ArrowUp' : 'ArrowLeft']: (index + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key]
      if (next === undefined) return
      event.preventDefault()
      select(tabs[next])
      tabs[next].focus()
    })
  })
})`

function Tabs() {
  const id = useId()
  const sample = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [variant, setVariant] = useState<keyof typeof variants>('Subrayadas')
  const [size, setSize] = useState('52 px')
  const [icons, setIcons] = useState(true)
  const [disabled, setDisabled] = useState(false)
  const vertical = variant === 'Verticales'
  const small = size === '44 px'
  const enabled = tabs.length - Number(disabled)

  function onKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = {
      [vertical ? 'ArrowDown' : 'ArrowRight']: (index + 1) % enabled,
      [vertical ? 'ArrowUp' : 'ArrowLeft']: (index + enabled - 1) % enabled,
      Home: 0,
      End: enabled - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(next)
    document.getElementById(id + '-tab-' + next)?.focus()
  }

  return (
    <>
      <div className={nav.heading}>
        <h3>Pestañas</h3>
        <Code
          css={tabCss(variant, small)}
          html={() => markup(sample.current, id)}
          js={tabsJs}
          title={'Pestañas · ' + variant}
          label="Ver CSS de pestañas"
        >
          <p>
            Usa identificadores únicos por grupo y carga el JavaScript después del HTML.
          </p>
        </Code>
      </div>
      <div className={nav.settings}>
        <Options
          label="Variante de pestañas"
          values={['Subrayadas', 'Segmentadas', 'Cápsulas', 'Verticales']}
          current={variant}
          change={setVariant}
        />
        <Options label="Altura mínima de pestaña" values={['52 px', '44 px']} current={size} change={setSize} />
      </div>
      <div className={styles.sample}>
        <div ref={sample} className={vertical ? 'mide-vistas mide-vistas--vertical' : 'mide-vistas'}>
          <div
            className={
              'mide-pestanas mide-pestanas--' + variants[variant] + (small ? ' mide-pestanas--compactas' : '')
            }
            role="tablist"
            aria-label="Espacios del MIDE"
            aria-orientation={vertical ? 'vertical' : 'horizontal'}
          >
            {tabs.map((tab, index) => (
              <button
                type="button"
                role="tab"
                key={tab.label}
                id={id + '-tab-' + index}
                aria-controls={id + '-panel-' + index}
                aria-selected={active === index}
                tabIndex={active === index ? 0 : -1}
                disabled={index >= enabled}
                onClick={() => setActive(index)}
                onKeyDown={(event) => onKey(event, index)}
              >
                {icons && (
                  <img
                    src={asset('iconos/' + tab.icon + '.svg')}
                    alt=""
                    width={small ? 16 : 24}
                    height={small ? 16 : 24}
                  />
                )}
                {tab.label}
              </button>
            ))}
          </div>
          {tabs.map((tab, index) => (
            <div
              className="mide-panel"
              key={tab.label}
              id={id + '-panel-' + index}
              role="tabpanel"
              aria-labelledby={id + '-tab-' + index}
              tabIndex={0}
              hidden={active !== index}
            >
              <strong>{tab.title}</strong>
              <span>{tab.text}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.toolbar}>
        <label className={styles.measure}>
          <input type="checkbox" checked={icons} onChange={(e) => setIcons(e.target.checked)} />
          Mostrar iconos
        </label>
        <label className={styles.measure}>
          <input
            type="checkbox"
            checked={disabled}
            onChange={(e) => {
              if (e.target.checked && active === tabs.length - 1) setActive(0)
              setDisabled(e.target.checked)
            }}
          />
          Deshabilitar «Sala»
        </label>
      </div>
      <p className={styles.note}>
        Usa las flechas {vertical ? 'arriba y abajo' : 'izquierda y derecha'} para cambiar de vista. Inicio y Fin
        llevan a los extremos y Tab entra al panel. La selección es inmediata porque las vistas están precargadas.{' '}
        <a href="https://www.w3.org/WAI/ARIA/apg/patterns/tabs/">Patrón de pestañas del W3C</a>
      </p>
    </>
  )
}

const questions = [
  {
    question: '¿Cómo llego al MIDE en Metro?',
    answer: 'Baja en Allende, en la línea 2, o en Bellas Artes, en las líneas 2 y 8.',
  },
  {
    question: '¿Qué datos necesito para cotizar un evento?',
    answer:
      'Indica la fecha tentativa, el horario, el tipo de evento, el número de asistentes y los servicios que necesitas.',
  },
  {
    question: '¿Qué equipo incluye la Sala Aristóteles?',
    answer: 'La sala cuenta con wifi, proyector, Apple TV, sonido e iluminación básica.',
  },
]

const tones = {
  Lineal: '',
  Ámbar: 'var(--mide-ambar-2, #feeab7)',
  Índigo: 'var(--mide-indigo-2, #d3dffa)',
  Ciruela: 'var(--mide-ciruela-2, #ecd5f7)',
}

function Accordion() {
  const id = useId()
  const sample = useRef<HTMLDivElement>(null)
  const [tone, setTone] = useState<keyof typeof tones>('Ámbar')
  const [exclusive, setExclusive] = useState(false)
  const color = tone !== 'Lineal'
  return (
    <>
      <div className={nav.heading}>
        <h3>Acordeón</h3>
        <Code
          css={accordionCss(color)}
          html={() => markup(sample.current, id)}
          title={'Acordeón · ' + tone}
          label="Ver CSS del acordeón"
        />
      </div>
      <div className={nav.settings}>
        <Options
          label="Estilo del acordeón"
          values={['Lineal', 'Ámbar', 'Índigo', 'Ciruela']}
          current={tone}
          change={setTone}
        />
        <label className={styles.measure}>
          <input type="checkbox" checked={exclusive} onChange={(e) => setExclusive(e.target.checked)} />
          Una respuesta a la vez
        </label>
      </div>
      <div
        ref={sample}
        key={String(exclusive)}
        style={color ? ({ '--mide-tono': tones[tone] } as React.CSSProperties) : undefined}
      >
        {questions.map((item, i) => (
          <details
            key={item.question}
            open={i === 0}
            name={exclusive ? id + '-faq' : undefined}
            className={'mide-acordeon mide-acordeon--' + (color ? 'color' : 'linea')}
          >
            <summary>
              {item.question}
              <span aria-hidden="true" />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
      <p className={styles.note}>
        Enter o Espacio alternan cada respuesta.{' '}
        {exclusive ? (
          <>
            El mismo atributo <code>name</code> agrupa los elementos <code>details</code> para cerrar la respuesta
            anterior.
          </>
        ) : (
          <>Deja las preguntas independientes para poder comparar sus respuestas.</>
        )}
      </p>
    </>
  )
}

function Breadcrumbs() {
  const sample = useRef<HTMLElement>(null)
  return (
    <>
      <div className={nav.heading}>
        <h3>Migas de pan</h3>
        <Code
          css={crumbsCss}
          html={() => markup(sample.current)}
          title="Migas de pan"
          label="Ver CSS de la ruta"
        />
      </div>
      <div className={styles.sample}>
        <nav className="mide-ruta" aria-label="Ubicación en la biblioteca" ref={sample}>
          <ol>
            <li>
              <a href={publicAssetPath('/')}>Biblioteca web</a>
            </li>
            <li>
              <a href="#inicio">Sistema de diseño</a>
            </li>
            <li aria-current="location">Navegación</li>
          </ol>
        </nav>
      </div>
      <p className={styles.note}>
        Indica la jerarquía del sitio y deja la ubicación actual sin enlace. Si hay más de cuatro niveles, muestra
        los tres últimos. En móvil, ofrece un enlace al nivel superior.
      </p>
    </>
  )
}

const paginationJs = `document.querySelectorAll('.mide-paginacion').forEach(root => {
  const pages = [...root.querySelectorAll('[data-pagina]')]
  const items = root.querySelectorAll('li')
  const prev = root.querySelector('[data-anterior]')
  const next = root.querySelector('[data-siguiente]')
  const count = Number(root.dataset.cantidad)
  let current = pages.findIndex(page => page.hasAttribute('aria-current'))
  function show(index) {
    if (index < 0 || index >= pages.length) return
    current = index
    pages.forEach((page, i) => {
      if (i === index) page.setAttribute('aria-current', 'page')
      else page.removeAttribute('aria-current')
    })
    items.forEach((item, i) => item.hidden = Math.floor(i / count) !== index)
    prev.setAttribute('aria-disabled', String(index === 0))
    next.setAttribute('aria-disabled', String(index === pages.length - 1))
    root.querySelector('[role="status"]').textContent =
      'Página ' + (index + 1) + ' de ' + pages.length
  }
  pages.forEach((page, i) => page.addEventListener('click', () => show(i)))
  prev.addEventListener('click', () => show(current - 1))
  next.addEventListener('click', () => show(current + 1))
})`

function Pagination() {
  const sample = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(0)
  const size = 2
  const count = Math.ceil(libraryPages.length / size)
  return (
    <>
      <div className={nav.heading}>
        <h3>Paginación</h3>
        <Code
          css={paginationCss}
          html={() => markup(sample.current)}
          js={paginationJs}
          title="Paginación"
          label="Ver CSS de paginación"
        />
      </div>
      <div className={styles.sample}>
        <div ref={sample} className="mide-paginacion" data-cantidad={size}>
          <strong>Proyectos de la Biblioteca web</strong>
          <ul>
            {libraryPages.map((entry, index) => (
              <li key={entry.slug} hidden={Math.floor(index / size) !== page}>
                <a href={publicAssetPath(entry.href)}>{entry.title}</a>
              </li>
            ))}
          </ul>
          <span role="status" aria-atomic="true">
            Página {page + 1} de {count}
          </span>
          <nav aria-label="Páginas de proyectos">
            <button
              type="button"
              data-anterior=""
              aria-disabled={page === 0}
              aria-label="Página anterior"
              onClick={() => {
                if (page > 0) setPage(page - 1)
              }}
            >
              ←
            </button>
            {Array.from({ length: count }, (_, index) => (
              <button
                key={index}
                type="button"
                data-pagina={index + 1}
                aria-current={index === page ? 'page' : undefined}
                aria-label={'Página ' + (index + 1)}
                onClick={() => setPage(index)}
              >
                {index + 1}
              </button>
            ))}
            <button
              type="button"
              data-siguiente=""
              aria-disabled={page === count - 1}
              aria-label="Página siguiente"
              onClick={() => {
                if (page < count - 1) setPage(page + 1)
              }}
            >
              →
            </button>
          </nav>
        </div>
      </div>
      <p className={styles.note}>
        Usa botones cuando la lista cambia en la misma vista y enlaces cuando cada página tiene su propia URL.
        Anuncia la página actual y conserva el foco en el control utilizado.
      </p>
    </>
  )
}

export function Navigation() {
  return (
    <div className={styles.stack}>
      <Tabs />
      <Accordion />
      <Breadcrumbs />
      <Pagination />
    </div>
  )
}
