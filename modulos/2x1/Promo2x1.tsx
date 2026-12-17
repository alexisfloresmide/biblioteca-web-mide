'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { iniciar } from './scroll'
import { promocion, type Promocion } from './contenido'
import './promo.css'

function Estrella() {
  return <path d="M50 0Q54 45 100 50Q55 55 50 100Q46 54 0 50Q46 46 50 0Z" />
}

const papel =
  'M20 0H483a17 17 0 0 0 34 0H630Q650 0 650 20V132a24 24 0 0 0 0 48V292Q650 312 630 312H517a17 17 0 0 0-34 0H20Q0 312 0 292V180a24 24 0 0 0 0-48V20Q0 0 20 0Z'

// Todas las piezas del talón son ilustrativas. El código de barras no codifica un acceso.
function Boleto({ extra = false, id }: { extra?: boolean; id?: string }) {
  return (
    <div className={extra ? 'm2-ticket m2-extra' : 'm2-ticket m2-main'} aria-hidden={extra || undefined}>
      <svg className="m2-paper" viewBox="0 0 650 312" fill="none" aria-hidden="true">
        <path d={papel} fill="var(--ink)" fillOpacity="0.38" transform="translate(0 8)" />
        <path d={papel} fill="var(--paper)" />
        <g stroke="currentColor">
          <path
            strokeWidth="2.5"
            d="M23 14H474a30 30 0 0 0 52 0H627Q636 14 636 23V121a38 38 0 0 0 0 70V289Q636 298 627 298H526a30 30 0 0 0-52 0H23Q14 298 14 289V191a38 38 0 0 0 0-70V23Q14 14 23 14Z"
          />
          <path strokeDasharray="8 8" strokeWidth="3" strokeLinecap="round" d="M500 38V278" />
        </g>
        <g fill="currentColor">
          <g transform="translate(54 105) scale(.36)">
            <Estrella />
          </g>
          <g transform="translate(407 105) scale(.36)">
            <Estrella />
          </g>
        </g>
      </svg>
      {!extra && (
        <h2 className="m2-offer" id={id} itemProp="name">
          <span>
            2<span className="m2-x">x</span>1
          </span>{' '}
          <span>
            EN EL <abbr title="Museo Interactivo de Economía">MIDE</abbr>
          </span>
        </h2>
      )}
      <div className="m2-one" aria-hidden="true">
        <span>1</span>
        <span>ENTRADA</span>
      </div>
      <div className="m2-stub" aria-hidden="true">
        <i />
        <i />
      </div>
    </div>
  )
}

function Acento({ children }: { children: string }) {
  return (
    <span className="m2-mark">
      {children}
      <svg aria-hidden="true" viewBox="0 0 184 18" preserveAspectRatio="none">
        <path
          fill="currentColor"
          d="M2 12C39 0 126 -4 180 6Q187 10 180 11C122 7 67 9 5 18Q-1 17 2 12Z"
        />
      </svg>
    </span>
  )
}

function Manita({ side }: { side: string }) {
  return (
    <div aria-hidden="true" className={'m2-hand m2-' + side}>
      <div className="m2-wrist">
        <div className="m2-arm" />
        <svg
          className="m2-rays"
          viewBox="0 0 62 92"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        >
          <path d="M12 29 23 6M28 45 54 41M21 65 40 81" />
        </svg>
      </div>
    </div>
  )
}

const piezas = [
  // posición horizontal, altura, tamaño, rotación, forma, color
  [8, 12, 21, -23, 'dash', 'rose'],
  [18, 21, 69, -12, 'star', 'cream'],
  [13, 24, 20, 10, 'star', 'cream'],
  [6, 34, 12, 34, 'dash', 'cream'],
  [4, 65, 18, -23, 'dash', 'cream'],
  [10, 79, 105, -14, 'curl', 'rose'],
  [17, 69, 14, 0, 'dot', 'rose'],
  [25, 83, 50, 11, 'star', 'cream'],
  [19, 91, 20, 23, 'dash', 'cream'],
  [32, 94, 12, 0, 'dot', 'cream'],
  [89, 7, 16, 0, 'dot', 'cream'],
  [89, 15, 94, 165, 'curl', 'rose'],
  [78, 20, 40, 9, 'star', 'cream'],
  [81, 10, 16, 28, 'dash', 'rose'],
  [96, 32, 14, 35, 'dash', 'cream'],
  [76, 72, 18, -35, 'dash', 'cream'],
  [83, 81, 75, 14, 'star', 'cream'],
  [86, 86, 29, 9, 'star', 'cream'],
  [69, 89, 16, 0, 'dot', 'rose'],
] as const

function Fiesta() {
  return (
    <div className="m2-party" aria-hidden="true">
      {piezas.map(([x, y, w, a, form, color], i) => (
        <i
          key={i}
          className={'m2-' + form}
          style={
            {
              '--x': x + '%',
              '--y': y + '%',
              '--size': w,
              '--turn': a + 'deg',
              '--speed': ((i % 3) - 1) * 0.6 + 1,
              color: 'var(--' + color + ')',
            } as CSSProperties
          }
        >
          {form === 'star' && (
            <svg viewBox="0 0 100 100" fill="currentColor">
              <Estrella />
            </svg>
          )}
          {form === 'curl' && (
            <svg viewBox="0 0 112 100" fill="none" stroke="currentColor" strokeWidth="10">
              <path d="M4 76C35 76 87 21 58 16C30 11 18 104 75 76Q96 66 107 39" />
            </svg>
          )}
        </i>
      ))}
    </div>
  )
}

function Flecha({ tipo = 'abajo' }: { tipo?: 'abajo' | 'fuera' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tipo === 'abajo' ? (
        <path d="M12 3V21 M4 13L12 21L20 13" />
      ) : (
        <path d="M5 19L19 5M6 5H19V18" />
      )}
    </svg>
  )
}

export function Promo2x1({
  id = 'mide-2x1',
  contenido = promocion,
}: {
  id?: string
  contenido?: Promocion
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (ref.current) return iniciar(ref.current)
  }, [])
  const titulo = id + '-titulo'
  return (
    <section
      ref={ref}
      id={id}
      lang="es-MX"
      className="mide2"
      aria-labelledby={titulo}
      itemScope
      itemType="https://schema.org/Offer"
    >
      <div className="m2-sticky">
        <div className="m2-frame">
          <Fiesta />
          <div className="m2-scene">
            <p className="m2-greeting">
              {contenido.saludo}
              <br />
              {contenido.invitacion} <Acento>{contenido.anio}</Acento>
            </p>
            <div className="m2-pair">
              <Boleto extra />
              <Boleto id={titulo} />
              <span className="m2-plus" aria-hidden="true">
                +
              </span>
            </div>
            <Manita side="left" />
            <Manita side="right" />
            <p className="m2-gift">{contenido.regalo}</p>
            <p className="m2-motto">
              Descubre,
              <br />
              Disfruta y <Acento>Decide.</Acento>
            </p>
            <p className="m2-two">Dos entradas por el precio de una.</p>
            <div className="m2-details">
              <p className="m2-how" itemProp="description">
                <strong>
                  {contenido.instruccion.endsWith('2x1') ? (
                    <>
                      {contenido.instruccion.slice(0, -3)}
                      <em>2x1</em>
                    </>
                  ) : (
                    contenido.instruccion
                  )}
                </strong>
              </p>
              <p className="m2-when">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  width="22"
                  height="22"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                >
                  <rect x="3" y="5" width="18" height="16" rx="3" />
                  <path d="M3 10H21M8 3V7M16 3V7M8 15H10M14 15H16" />
                </svg>
                <span>
                  Vigencia del{' '}
                  <time itemProp="validFrom" dateTime={contenido.inicio}>
                    {contenido.desde}
                  </time>{' '}
                  al{' '}
                  <time itemProp="validThrough" dateTime={contenido.fin}>
                    {contenido.hasta}
                  </time>
                </span>
              </p>
            </div>
          </div>
          <div className="m2-actions">
            {contenido.url && (
              <a className="m2-link" itemProp="url" href={contenido.url}>
                {contenido.boton}
                <Flecha tipo="fuera" />
              </a>
            )}
            <button type="button" className="m2-next">
              <span className="m2-down">
                <Flecha />
              </span>
              <span>Dezliza para descubrir</span>
            </button>
          </div>
        </div>
      </div>
      <span className="m2-viewport" aria-hidden="true" />
    </section>
  )
}
