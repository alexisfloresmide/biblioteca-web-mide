'use client'

import { useEffect, useRef, useState } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { especialidad } from '../../modulos/foro-educativo/contenido'
import { galleryStyles } from './cardStyles'
import { icons } from './icons'
import { Code, Options } from './ui'
import styles from './cardGallery.module.css'

const variants = ['Agenda', 'Horizontal', 'Recurso'] as const
const notes = {
  Agenda:
    'Destaca la fecha de inicio y separa el enlace del control de favoritos. Prueba la casilla con la barra espaciadora. La selección solo dura mientras se muestra el ejemplo.',
  Horizontal:
    'Reserva el 44 % de la fila para la imagen. Cuando la tarjeta mide menos de 576 px de ancho, la imagen pasa arriba y el padding se reduce de 32 a 16 px.',
  Recurso:
    'Identifica el formato y el contenido antes de descargar. Para una sola acción, usa un enlace descriptivo con el atributo download.',
}

function Agenda() {
  return (
    <article className="mide-tarjeta mide-tarjeta--agenda">
      <div className="mide-tarjeta__cuerpo">
        <time dateTime="2027-02-25" aria-label={'Inicio el ' + especialidad.inicio}>
          <b>25</b> febrero <span>2027</span>
        </time>
        <span className="mide-tarjeta__tipo">Foro Educativo · Especialidad</span>
        <h4>{especialidad.titulo}</h4>
        <p>
          {especialidad.modalidad} · {especialidad.dias} de {especialidad.horario}
        </p>
        <div className="mide-tarjeta__acciones">
          <a href={publicAssetPath('/secciones/foro-educativo/')}>
            Conocer la especialidad
            <img src={publicAssetPath('/sistema/iconos/arrow_forward.svg')} width="20" height="20" alt="" />
          </a>
          <label>
            <input type="checkbox" /> Favorito
          </label>
        </div>
      </div>
    </article>
  )
}

function Horizontal() {
  return (
    <article className="mide-tarjeta mide-tarjeta--horizontal">
      <div className="mide-tarjeta__fila">
        <img
          className="mide-tarjeta__imagen"
          alt="Personaje de Epic Life que salta para recoger monedas en el primer nivel"
          src={publicAssetPath('/secciones/epic-life/portada.webp')}
          width="1200"
          height="560"
        />
        <div className="mide-tarjeta__cuerpo">
          <span className="mide-tarjeta__tipo">Experiencia digital</span>
          <h4>Epic Life</h4>
          <p>Gira el teléfono en 3D y salta para recoger monedas en el juego del MIDE y Profuturo.</p>
          <a href={publicAssetPath('/secciones/epic-life/')}>
            Explorar Epic Life
            <img src={publicAssetPath('/sistema/iconos/arrow_forward.svg')} width="20" height="20" alt="" />
          </a>
        </div>
      </div>
    </article>
  )
}

function Resource() {
  return (
    <article className="mide-tarjeta mide-tarjeta--recurso">
      <div className="mide-tarjeta__cuerpo">
        <span className="mide-tarjeta__tipo">ZIP · {icons.length * 2} SVG</span>
        <h4>Iconos para la web del MIDE</h4>
        <p>Material Symbols Rounded de Google para navegación, visitas, agenda y comunicación.</p>
        <a href={publicAssetPath('/descargas/iconos-mide.zip')} download>
          <img src={publicAssetPath('/sistema/iconos/download.svg')} width="24" height="24" alt="" />
          Descargar iconos
        </a>
      </div>
    </article>
  )
}

const previews = { Agenda, Horizontal, Recurso: Resource }

export function CardGallery() {
  const [variant, setVariant] = useState<(typeof variants)[number]>('Agenda')
  const [html, setHtml] = useState('')
  const preview = useRef<HTMLDivElement>(null)
  const Example = previews[variant]

  // El HTML copiable conserva las mismas rutas públicas y el contenido de la muestra activa.
  useEffect(() => {
    const card = preview.current?.querySelector('article')
    if (card) setHtml(card.outerHTML.replaceAll('><', '>\n<'))
  }, [variant])

  return (
    <div className={styles.gallery}>
      <h3>Tarjetas por uso</h3>
      <div className={styles.toolbar}>
        <Options label="Tipo de tarjeta" values={variants} current={variant} change={setVariant} />
        <Code title={'Tarjeta · ' + variant} css={galleryStyles[variant]} html={html} />
      </div>
      <div ref={preview}>
        <Example />
      </div>
      <p className={styles.note}>{notes[variant]}</p>
    </div>
  )
}
