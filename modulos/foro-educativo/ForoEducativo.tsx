'use client'

import { useEffect, useRef } from 'react'
import { especialidad, type Especialidad } from './contenido'
import { iniciarForo } from './movimiento'
import './foro.css'

const trazos = {
  calendario: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M7.5 3v4m9-4v4M3 10h18m-13.5 4h1m3 0h1m3 0h1m-9 3.5h1m3 0h1" />
    </>
  ),
  reloj: (
    <>
      <circle cx="12" cy="12" r="9.4" />
      <path d="M12 6.2V12l3.7 2.4" />
    </>
  ),
  libro: (
    <path d="M12 6C9 4 6 3.6 2 4v14.6c4-.4 7 0 10 2 3-2 6-2.4 10-2V4c-4-.4-7 0-10 2v14.6M5.4 8l3.1.55m-3.1 3.4 3.1.55" />
  ),
  sede: (
    <>
      <path d="M19.9 10c0 5.6-7.9 12-7.9 12S4.1 15.6 4.1 10a7.9 7.9 0 0 1 15.8 0Z" />
      <circle cx="12" cy="10" r="2.9" />
    </>
  ),
  abrir: <path d="M5 19 19 5M6 5h13v13" />,
  whatsapp: (
    <>
      <path d="M3.6 16.7a9.6 9.6 0 1 1 3.7 3.6L2 22Z" />
      <path
        d="M8.2 6.7c.3-.1 1 0 1.2.4l1 2.3c.2.5-.3.97-1 1.78.77 1.49 1.95 2.64 3.55 3.26l1.2-1.38c.2-.19.39-.23.74-.08l2.32 1.09c.36.16.34.56.21 1.22-.29 1.45-2.03 2.07-3.25 1.86-3.16-.57-6.29-3.46-7.28-6.04-.72-1.88-.14-3.79 1.31-4.41Z"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
}

function Icono({ tipo }: { tipo: keyof typeof trazos }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {trazos[tipo]}
    </svg>
  )
}

function Marca() {
  return (
    <div className="fe-brand">
      <svg aria-hidden="true" viewBox="0 0 40 49" width="40" height="49">
        <path fill="#bdd66b" d="M3 0l6 2v27l-6-2zm10 12 6 2v16l-6-2zm10-6 6 2v21l-6-2zm10 10 6 2v10l-6-2z" />
        <path
          fill="#008994"
          fillOpacity=".91"
          d="M1 28l4-1v16l-4-1zm7-9 5-2v28l-5-1zm9 5 6-2v25l-6-2zm10-9 7-2v36l-7-2z"
        />
      </svg>
      Foro Educativo <span>Generación 2027</span>
    </div>
  )
}

function Manita({ assets }: { assets: string }) {
  return (
    <span className="fe-hand" aria-hidden="true">
      <img src={assets + '/manita.svg'} width="1690" height="310" alt="" />
      <svg viewBox="0 0 36 58" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
        <path d="m11 12 8-9M19 26l14-1M14 40l10 8" />
      </svg>
    </span>
  )
}

function Pregunta({ data, assets, id }: { data: Especialidad; assets: string; id: string }) {
  return (
    <div className="fe-ask fe-scene" id={id + '-pregunta'}>
      <img className="fe-peso" src={assets + '/peso.webp'} alt="" width="450" height="450" />
      <img className="fe-rate" src={assets + '/tasa.webp'} alt="" width="450" height="450" />
      <i className="fe-star fe-west" aria-hidden="true" />
      <i className="fe-star fe-east" aria-hidden="true" />
      <div className="fe-challenge">
        <h2 tabIndex={-1} className="fe-degree" id={id + '-titulo'}>
          <span>Especialidad en</span> {data.titulo.replace(/ de Coyuntura$/, ' de Coyuntura')}
        </h2>
        <p className="fe-byline">Con el {data.coordinador}, coordinador académico</p>
        <p id={id + '-reto'} className="fe-question">
          {data.pregunta}{' '}
          <span>
            {data.segundaLinea}
            <svg aria-hidden="true" viewBox="0 0 590 36" preserveAspectRatio="none">
              <path
                d="M7 27C132 2 414 -3 581 16Q595 19 579 25C406 13 179 19 8 36Q-6 35 7 27Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </p>
        <div role="group" aria-labelledby={id + '-reto'} className="fe-answers">
          <button type="button" aria-pressed="false">
            <span aria-hidden="true">A</span>Sí
          </button>
          <button type="button" aria-pressed="false">
            <span aria-hidden="true">B</span>No necesariamente
          </button>
        </div>
        <p className="fe-feedback" role="status" aria-live="polite" aria-atomic="true" />
      </div>
    </div>
  )
}

function Indicadores({ data, assets, id }: { data: Especialidad; assets: string; id: string }) {
  // Los porcentajes se mantienen en una sola línea. El lector de pantalla recibe el párrafo completo.
  const palabras = data.lectura.replace(/(\d) %/g, '$1\u00A0%').split(' ')
  return (
    <div className="fe-learn fe-scene" id={id + '-indicadores'}>
      <div className="fe-insight">
        <h3 tabIndex={-1} className="fe-sr">
          Cómo interpretar la inflación
        </h3>
        <p className="fe-reading">
          <span className="fe-sr">{data.lectura}</span>
          <span aria-hidden="true">
            {palabras.map((text, i) => (
              <span key={i}>
                <span className={/%|México|economía|subiendo/.test(text) ? 'fe-word fe-strong' : 'fe-word'}>
                  {text}
                </span>{' '}
              </span>
            ))}
          </span>
        </p>
      </div>
      <div className="fe-experiment">
        <div className="fe-lens" aria-hidden="true">
          <div className="fe-disc" />
          <img
            className="fe-model"
            decoding="sync"
            src={assets + '/serie/01.webp'}
            alt=""
            width="1640"
            height="1435"
          />
        </div>
        <div className="fe-test">
          <label htmlFor={id + '-tasa'}>
            Prueba otra tasa de inflación <b className="fe-value">4 %</b>
          </label>
          <p id={id + '-calculo'}>
            Una canasta de $100 <span className="fe-verb">sube a</span>{' '}
            <output htmlFor={id + '-tasa'}>$104</output> en un año.
          </p>
          <input
            type="range"
            id={id + '-tasa'}
            min="-2"
            max="10"
            step="1"
            defaultValue="4"
            aria-describedby={id + '-calculo'}
          />
        </div>
      </div>
    </div>
  )
}

function EspecialidadMide({ data, assets, id }: { data: Especialidad; assets: string; id: string }) {
  return (
    <div className="fe-course fe-scene" id={id + '-programa'}>
      <div className="fe-program">
        <h3 tabIndex={-1}>Programa de estudios</h3>
        {data.semestres.map(({ titulo, texto }) => (
          <div key={titulo} className="fe-block">
            <h4>{titulo}</h4>
            <p>{texto}</p>
          </div>
        ))}
      </div>
      <figure className="fe-profile">
        <div className="fe-portrait">
          <img src={assets + '/heath.webp'} alt="" decoding="async" width="840" height="840" />
        </div>
        <figcaption>
          <span>{data.coordinador}</span>
          Coordinador académico
        </figcaption>
        <p>{data.perfil}</p>
      </figure>
      <ul className="fe-facts">
        <li>
          <Icono tipo="calendario" />
          Inicia el {data.inicio}
        </li>
        <li>
          <Icono tipo="reloj" />
          {data.dias} de {data.horario}
        </li>
        <li>
          <Icono tipo="libro" />
          {data.duracion} · {data.modalidad}
        </li>
        <li>
          <Icono tipo="sede" />
          {data.sede}
        </li>
      </ul>
      <div className="fe-actions">
        <a
          className="fe-btn"
          href={'https://wa.me/' + data.whatsapp + '?text=' + encodeURIComponent(data.mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Pide informes por WhatsApp (abre en otra pestaña)"
        >
          <Icono tipo="whatsapp" /> Pide informes
        </a>
        <a className="fe-btn fe-primary" href={data.admision} target="_blank" rel="noopener noreferrer">
          Inicia tu solicitud <Icono tipo="abrir" />
        </a>
      </div>
    </div>
  )
}

type Props = { id?: string; assets?: string; contenido?: Especialidad }

export function ForoEducativo({
  id = 'foro-educativo',
  assets = './assets',
  contenido: data = especialidad,
}: Props) {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    if (root.current) return iniciarForo(root.current)
  }, [assets, data])
  const opciones = [
    ['pregunta', 'Pregunta'],
    ['indicadores', 'Indicadores'],
    ['programa', 'Programa'],
  ]
  return (
    <section
      ref={root}
      className="mide-foro"
      id={id}
      aria-label={'Foro Educativo. Especialidad en ' + data.titulo}
    >
      <div className="fe-stage">
        <Marca />
        <div className="fe-track">
          <Pregunta {...{ data, assets, id }} />
          <Indicadores {...{ data, assets, id }} />
          <EspecialidadMide {...{ data, assets, id }} />
        </div>
        <Manita assets={assets} />
        <nav className="fe-steps" aria-label="Recorrido de la especialidad">
          {opciones.map(([clave, nombre], i) => (
            <a key={clave} href={'#' + id + '-' + clave} data-go={i} aria-label={nombre} title={nombre}>
              <span />
            </a>
          ))}
        </nav>
      </div>
    </section>
  )
}
