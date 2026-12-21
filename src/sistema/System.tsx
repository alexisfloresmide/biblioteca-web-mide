'use client'

import { useEffect, useRef, useState } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { Artwork } from './Artwork'
import { CardGallery } from './CardGallery'
import { Catalog } from './Utilities'
import { DialogExamples } from './DialogExamples'
import { Symbols } from './Symbols'
import { Social } from './Social'
import { Reading } from './Reading'
import { Motion } from './Motion'
import { Typography } from './Typography'
import { Buttons } from './buttons'
import { brandCss, toolkit } from './stylesheet'
import { Colors, Contrast } from './Colors'
import {
  fontFaces,
  effectCss,
  gradientCss,
  gridCss,
  paddingCss,
  paletteCss,
  radiusCss,
  spaceCss,
  tokens,
  typeCss,
} from './foundations'
import { Cards, Forms, Alerts, Navigation } from './Patterns'
import { Brand, Download, Effects, Radius, Spacing } from './Specs'
import { Code, Copy, Dialog, Icon, normalize } from './ui'
import s from './system.module.css'

const sections = [
  {
    id: 'color',
    title: 'Color',
    icon: 'palette',
    group: 'Fundamentos',
    css: paletteCss,
    view: Colors,
    keywords:
      'paleta tonos hex cmyk rgb verde carbon arena hueso ambar frambuesa ciruela indigo noche primarios secundarios',
    intro: 'Colores de marca y contraste del texto según WCAG 2.2.',
  },
  {
    id: 'contraste',
    title: 'Contraste WCAG',
    icon: 'contrast',
    group: 'Fundamentos',
    view: Contrast,
    keywords: 'accesibilidad comparador matriz aa aaa color',
    intro: 'Elige dos colores de la paleta o introduce tus propios valores HEX.',
  },
  {
    id: 'tipografia',
    title: 'Tipografía',
    icon: 'text_fields',
    group: 'Fundamentos',
    css: fontFaces() + '\n\n' + typeCss,
    view: Typography,
    keywords:
      'texto fuentes pesos tamaños interlineado roc grotesk verdana sharp woff2 probador escala ancho webfonts',
    intro:
      'Sharp Grotesk se carga desde la Biblioteca. Prueba sus ocho combinaciones de ancho y peso sin instalar fuentes en tu equipo.',
  },
  {
    id: 'lectura',
    title: 'Lectura y foco',
    icon: 'accessible',
    group: 'Fundamentos',
    view: Reading,
    keywords:
      'accesibilidad wcag zoom espaciado de texto interlineado foco area tactil objetivos teclado legibilidad',
    intro: 'Amplía la letra, cambia el espaciado y prueba el foco de teclado sobre una ficha del museo.',
  },
  {
    id: 'iconografia',
    title: 'Iconografía',
    icon: 'grid_view',
    group: 'Fundamentos',
    view: Symbols,
    keywords: 'iconos simbolos google material symbols svg contorno relleno filled outline',
    intro:
      'Material Symbols Rounded de Google. Compara contorno y relleno con peso 400, grado 0 y tamaño óptico 24.',
  },
  {
    id: 'redes',
    title: 'Redes sociales',
    icon: 'share',
    group: 'Fundamentos',
    view: Social,
    keywords:
      'iconos redes sociales logotipos marcas svg instagram facebook x twitter threads youtube tiktok linkedin spotify whatsapp telegram bluesky pinterest blanco negro',
    intro:
      'Explora los símbolos de doce plataformas en sus colores de referencia, en blanco y negro o con la paleta del MIDE.',
  },
  {
    id: 'espaciado',
    title: 'Espaciado y retícula',
    icon: 'padding',
    group: 'Fundamentos',
    css: [spaceCss, paddingCss, gridCss].join('\n\n'),
    view: Spacing,
    keywords: 'padding margin grid layout gap rejilla columnas responsive',
    intro: 'Usa múltiplos de cuatro para alinear texto, controles y contenedores.',
  },
  {
    id: 'radios',
    title: 'Radios de borde',
    icon: 'rounded_corner',
    group: 'Fundamentos',
    css: radiusCss,
    view: Radius,
    keywords: 'border radius redondeo esquinas',
    intro: 'Los campos son rectos. Las superficies de contenido y los botones usan curvas de distinto tamaño.',
  },
  {
    id: 'gradientes',
    title: 'Gradientes',
    icon: 'gradient',
    group: 'Fundamentos',
    css: gradientCss,
    view: () => <Effects gradient />,
    keywords: 'degradados fondos imagen',
    intro: 'Los degradados combinan colores de la paleta. Copia cada fondo o consulta todas las variables.',
  },
  {
    id: 'sombras',
    title: 'Luces y sombras',
    icon: 'layers',
    group: 'Fundamentos',
    css: effectCss,
    view: Effects,
    keywords: 'elevacion profundidad box shadow iluminacion',
    intro: 'La sombra separa capas. Usa luz para dar volumen y conserva un borde visible en los controles.',
  },
  {
    id: 'movimiento',
    title: 'Motion design',
    icon: 'play_arrow',
    group: 'Fundamentos',
    view: Motion,
    keywords:
      'animacion microinteracciones transicion easing duracion curva movimiento reducido css secuencia motion design',
    intro:
      'Elige un efecto, ajusta su duración y ensaya distintas curvas de velocidad. Reproduce la transición para comparar el resultado.',
  },
  {
    id: 'marca',
    title: 'Imagotipo',
    icon: 'image',
    group: 'Fundamentos',
    css: brandCss,
    view: Brand,
    keywords: 'marca logo identidad seguridad monocolor',
    intro: 'El imagotipo a color sobre blanco es la versión preferente del museo.',
  },
  {
    id: 'botones',
    title: 'Botones y enlaces',
    icon: 'arrow_outward',
    group: 'Componentes',
    view: Buttons,
    keywords:
      'links cta hover normal gradual circular barrido foco deshabilitado button estado primario secundario oscuro tonal discreto critico carga cargando icono contador grupo favorito',
    intro:
      'Reserva el verde para la acción principal. El hover normal es inmediato. Prueba también el cambio gradual, el círculo y el barrido.',
  },
  {
    id: 'tarjetas',
    title: 'Tarjetas',
    icon: 'space_dashboard',
    group: 'Componentes',
    view: () => (
      <>
        <Cards />
        <CardGallery />
      </>
    ),
    keywords: 'card cards foto imagen padding agenda horizontal recurso favorito',
    intro: 'Combina una imagen, un título breve y una acción que anticipe el destino.',
  },
  {
    id: 'formularios',
    title: 'Formularios',
    icon: 'tune',
    group: 'Componentes',
    view: Forms,
    keywords: 'inputs campos checkbox radio select validacion error',
    intro: 'Prueba los estados de foco, validación y error con el teclado o el puntero.',
  },
  {
    id: 'avisos',
    title: 'Avisos',
    icon: 'notifications',
    group: 'Componentes',
    view: Alerts,
    keywords: 'alertas mensajes exito error advertencia notificaciones',
    intro: 'La combinación de texto, símbolo y color identifica el estado y explica qué hacer.',
  },
  {
    id: 'navegacion',
    title: 'Pestañas y navegación',
    icon: 'menu',
    group: 'Componentes',
    view: Navigation,
    keywords:
      'menu acordeon tabs pestañas subrayadas segmentadas capsulas verticales paginacion migas de pan breadcrumb ruta',
    intro: 'Usa pestañas para alternar vistas relacionadas y acordeones para consultar respuestas por separado.',
  },
  {
    id: 'filtros',
    title: 'Filtros y tablas',
    icon: 'filter_list',
    group: 'Componentes',
    view: Catalog,
    keywords:
      'busqueda buscador chips ordenar tabla datos vacio error sin resultados carga esqueleto estados skeleton',
    intro:
      'Busca entre los proyectos de la Biblioteca y prueba cómo responde la tabla durante la carga o cuando faltan datos.',
  },
  {
    id: 'dialogos',
    title: 'Diálogos y paneles',
    icon: 'devices',
    group: 'Componentes',
    view: DialogExamples,
    keywords: 'modal ventana emergente panel lateral dialog drawer switch interruptor preferencias',
    intro:
      'El diálogo centra una decisión breve. El panel lateral permite ajustar opciones mientras mantienes la página a la vista.',
  },
  {
    id: 'tokens',
    title: 'Tokens y CSS',
    icon: 'code',
    group: 'Recursos',
    view: Resources,
    keywords: 'codigo descargar variables documentacion referencias fuentes',
    intro:
      'Las variables con prefijo --mide- definen los valores del sistema. La hoja completa añade tipografía, retícula y clases para los componentes.',
  },
]

function Resources() {
  const href = publicAssetPath('/sistema/mide.css')
  const [url, setUrl] = useState(href)
  useEffect(() => {
    setUrl(new URL(href, location.origin).href)
  }, [href])
  return (
    <>
      <div className={s.inline}>
        <Download />
        <Code title="Variables del sistema" css={tokens} label="Ver variables" />
        <Copy label="Copiar variables" value={tokens} />
        <Copy label="Copiar enlace CSS" value={url} />
        <Copy label="Copiar etiqueta HTML" value={'<link rel="stylesheet" href="' + url + '">'} />
      </div>
      <p className={s.hint}>
        Carga mide.css antes de tus estilos. Por ejemplo, aplica <code>color: var(--mide-texto)</code> y{' '}
        <code>padding: var(--mide-espacio-24)</code>. El archivo incluye las reglas @font-face y carga Sharp
        Grotesk desde la Biblioteca por HTTPS. Para los ejemplos interactivos, copia también el HTML y el
        JavaScript del panel de código cuando estén disponibles. Los ejemplos HTML enlazan las imágenes y los
        iconos de la Biblioteca.
      </p>
      <h3>Fuentes y criterios</h3>
      <p>
        El Manual de marca MIDE 2026 define el imagotipo, los colores y las familias web. El UI Kit y la Librería
        de componentes de Valtech aportan la retícula, los iconos, las dimensiones base y las microinteracciones.
        Los módulos anteriores conservan su propia identidad.
      </p>
      <p>
        La escala de títulos, los puntos de cambio entre pantallas, las variantes de espaciado, la elevación y los
        gradientes de color son propuestas para la web. El velo sobre fotografía y los dos primeros niveles de
        sombra proceden del kit. La Biblioteca usa Sharp Grotesk al igual que la web del MIDE. Las variantes nuevas
        de los controles amplían el kit para cubrir más casos de uso.
      </p>
      <ul className={s.refs}>
        <li>
          <a href="https://designsystem.digital.gov/design-tokens/">USWDS</a> · Variables de diseño
        </li>
        <li>
          <a href="https://carbondesignsystem.com/components/button/style/">Carbon</a> · Estados y medidas de
          botones
        </li>
        <li>
          <a href="https://design-system.service.gov.uk/components/button/">GOV.UK</a> · Ejemplos de uso y código
        </li>
        <li>
          <a href="https://developers.google.com/fonts/docs/material_symbols">Google</a> · Material Symbols
        </li>
        <li>
          <a href="https://www.w3.org/TR/WCAG22/#contrast-minimum">W3C</a> · Contraste y accesibilidad WCAG 2.2
        </li>
        <li>
          <a href="https://www.w3.org/WAI/ARIA/apg/patterns/tabs/">Pestañas</a>,{' '}
          <a href="https://www.w3.org/WAI/ARIA/apg/patterns/button/">botones</a> y{' '}
          <a href="https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/">diálogos del W3C</a> · Teclado y foco
        </li>
        <li>
          <a href="https://carbondesignsystem.com/components/data-table/usage/">Tablas</a> y{' '}
          <a href="https://carbondesignsystem.com/patterns/empty-states-pattern/">estados vacíos de Carbon</a> ·
          Búsqueda y recuperación
        </li>
        <li>
          <a href="https://carbondesignsystem.com/elements/motion/overview/">Motion de Carbon</a> y{' '}
          <a href="https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html">W3C</a> · Curvas y
          movimiento reducido
        </li>
        <li>
          <a href="https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html">Espaciado del texto</a> y{' '}
          <a href="https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html">
            tamaño de los controles
          </a>{' '}
          · Pruebas WCAG 2.2
        </li>
        <li>
          <a href="https://design-system.service.gov.uk/get-started/focus-states/">GOV.UK</a> · Indicadores de foco
        </li>
        <li>
          <a href={publicAssetPath('/sistema/redes/fuentes.txt')}>Fuentes de los símbolos sociales</a> ·
          Referencias y guías de marca
        </li>
      </ul>
      <a className={s.control} href="#inicio">
        <Icon name="north" /> Volver al inicio
      </a>
    </>
  )
}

function Index({ current, close, mobile = false }: { current: string; close?: () => void; mobile?: boolean }) {
  const [term, setTerm] = useState('')
  const list = sections.filter((section) =>
    normalize(section.title + ' ' + section.keywords).includes(normalize(term)),
  )
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    if (mobile || term || !nav.current) return
    const link = nav.current.querySelector<HTMLElement>('[aria-current]')
    if (link) {
      const { top, bottom } = link.getBoundingClientRect()
      const rect = nav.current.getBoundingClientRect()
      if (bottom > rect.bottom) nav.current.scrollTop += bottom - rect.bottom + 16
      if (top < rect.top) nav.current.scrollTop += top - rect.top - 16
    }
  }, [current, mobile, term])
  function clear() {
    setTerm('')
    close?.()
  }
  return (
    <>
      <label className={s.search}>
        <Icon name="search" size={22} />
        <input
          id={mobile ? 'buscar-movil' : 'buscar'}
          aria-label="Buscar sección"
          type="search"
          placeholder="Buscar"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && list.length) {
              location.hash = list[0].id
              clear()
            }
          }}
        />
        {!term && !mobile && <kbd>/</kbd>}
      </label>
      <nav ref={nav} aria-label="Índice del sistema de diseño" className={s.nav}>
        {!list.length && <p role="status">Sin coincidencias</p>}
        {list.map(({ id, group, title, icon }, i) => (
          <div key={id}>
            {group !== list[i - 1]?.group && <strong>{group}</strong>}
            <a href={'#' + id} aria-current={current === id ? 'location' : undefined} onClick={clear}>
              <Icon name={icon} size={20} />
              {title}
            </a>
          </div>
        ))}
      </nav>
    </>
  )
}

export function System() {
  const [current, setCurrent] = useState('color')
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)!)
    function update() {
      const last = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const index = last
        ? targets.length - 1
        : targets.filter((el) => el.getBoundingClientRect().top <= 124).length - 1
      setCurrent(sections[Math.max(index, 0)].id)
    }
    function shortcut(e: KeyboardEvent) {
      if (
        document.querySelector('dialog[open]') ||
        (e.target as HTMLElement).matches('input, select, textarea, [contenteditable]')
      )
        return
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) {
        e.preventDefault()
        if (matchMedia('(max-width: 900px)').matches) setMenu(true)
        else document.getElementById('buscar')?.focus()
      }
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    addEventListener('keydown', shortcut)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
      removeEventListener('keydown', shortcut)
    }
  }, [])
  return (
    <div className={s.system} id="inicio">
      <style>{toolkit}</style>
      <a className={s.skip} href="#contenido">
        Saltar al contenido
      </a>
      <aside className={s.sidebar}>
        <a className={s.logo} href={publicAssetPath('/')}>
          <img alt="MIDE · Biblioteca web" src={publicAssetPath('/brand/mide.svg')} width={160} height={50} />
        </a>
        <Index current={current} />
      </aside>
      <div className={s.main}>
        <header className={s.top}>
          <button
            type="button"
            className={s.menu}
            onClick={(event) => {
              event.currentTarget.focus()
              setMenu(true)
            }}
            aria-haspopup="dialog"
          >
            <Icon name="menu" size={24} /> Índice
          </button>
          <a className={s.back} href={publicAssetPath('/')}>
            <Icon name="arrow_back" /> Biblioteca web
          </a>
          <div className={s.inline}>
            <a
              className={s.source}
              href="https://github.com/alexisfloresmide/biblioteca-web-mide/tree/main/src/sistema"
            >
              GitHub <Icon name="arrow_outward" size={16} />
            </a>
            <Download />
          </div>
        </header>
        <main id="contenido">
          <div className={s.hero}>
            <div>
              <span className={s.version}>
                MIDE WEB <i /> V1.2
              </span>
              <h1>Sistema de diseño</h1>
              <p>Estilos, componentes y código para diseñar y construir la web del MIDE.</p>
            </div>
            <Artwork />
          </div>
          <div className={s.shortcuts} role="group" aria-label="Accesos rápidos">
            <a href="#tipografia">
              <Icon name="text_fields" />
              Tipografía
            </a>
            <a href="#botones">
              <Icon name="arrow_outward" />
              Botones
            </a>
            <a href="#navegacion">
              <Icon name="menu" />
              Pestañas
            </a>
            <a href="#redes">
              <Icon name="share" />
              Redes
            </a>
            <a href="#movimiento">
              <Icon name="play_arrow" />
              Motion
            </a>
            <a href="#tokens">
              <Icon name="code" />
              Código
            </a>
          </div>
          {sections.map(({ id, title, view: View, intro, css }) => (
            <section key={id} id={id} aria-labelledby={'title-' + id} tabIndex={-1} className={s.section}>
              <div className={s.heading}>
                <h2 id={'title-' + id}>{title}</h2>
                {css && <Code css={css} title={title} />}
              </div>
              <p className={s.intro}>{intro}</p>
              <View />
            </section>
          ))}
        </main>
      </div>
      {menu && (
        <Dialog title="Índice" close={() => setMenu(false)}>
          <a className={s.mobileBack} href={publicAssetPath('/')}>
            <Icon name="arrow_back" /> Biblioteca web
          </a>
          <Index current={current} mobile close={() => setMenu(false)} />
        </Dialog>
      )}
    </div>
  )
}
