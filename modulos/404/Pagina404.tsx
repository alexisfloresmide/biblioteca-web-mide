'use client'

import { useEffect, useRef } from 'react'
import { iniciar } from './iniciar'
import './pagina404.css'

function Cuatro({ assets, lado }: { assets: string; lado: 'izquierda' | 'derecha' }) {
  const ruta = assets + '/cuatro-' + lado
  return (
    <img
      className={'p404-cuatro p404-' + lado}
      src={ruta + '.webp'}
      srcSet={ruta + '-192.webp 192w, ' + ruta + '-384.webp 384w, ' + ruta + '.webp 576w'}
      sizes="(max-height: 34rem) and (orientation: landscape) and (min-width: 35rem) 10vw, (max-width: 40rem) 24vw, min(21vw, 265px)"
      width={576}
      height={lado === 'izquierda' ? 634 : 638}
      alt=""
    />
  )
}

function Volver() {
  return (
    <>
      <svg width="24" height="24" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">
        <path d="m313-440 196 196q12 12 11.5 28T508-188q-12 11-28 11.5T452-188L188-452q-6-6-8.5-13t-2.5-15q0-8 2.5-15t8.5-13l264-264q11-11 27.5-11t28.5 11q12 12 12 28.5T508-715L313-520h447q17 0 28.5 11.5T800-480q0 17-11.5 28.5T760-440H313Z" />
      </svg>
      Volver al inicio del MIDE
    </>
  )
}

export function Pagina404({ assets, inicio = 'https://www.mide.org.mx/' }: { assets: string; inicio?: string }) {
  const pagina = useRef<HTMLElement>(null)
  useEffect(() => iniciar(pagina.current!), [assets])
  const pilon = assets + '/pilon'
  return (
    <main ref={pagina} className="p404">
      <div className="p404-escena">
        <Cuatro assets={assets} lado="izquierda" />
        <Cuatro assets={assets} lado="derecha" />
        <div className="p404-pilon">
          <img
            src={pilon + '.webp'}
            srcSet={pilon + '-336.webp 336w, ' + pilon + '-576.webp 576w, ' + pilon + '.webp 864w'}
            sizes="(max-height: 34rem) and (orientation: landscape) and (min-width: 35rem) 17vw, (max-width: 40rem) 42vw, min(36vw, 464px)"
            fetchPriority="high"
            width={864}
            height={864}
            alt="Pilón, la alcancía del MIDE, ocupa el lugar del cero del 404."
          />
          <canvas aria-hidden="true" data-modelo={pilon + '.glb'} />
        </div>
        <svg className="p404-brillos" viewBox="0 0 1000 420" aria-hidden="true">
          <defs>
            <path id="p404-estrella" d="M0 -20Q2 -2 20 0Q2 2 0 20Q-2 2 -20 0Q-2 -2 0 -20" />
          </defs>
          <g className="p404-destellos">
            <use href="#p404-estrella" x="35" y="232" />
            <use href="#p404-estrella" transform="translate(13 251) scale(.46)" />
          </g>
          <use href="#p404-estrella" transform="translate(317 57) scale(.78)" />
          <use href="#p404-estrella" transform="translate(920 53) scale(1.15)" />
          <use href="#p404-estrella" transform="translate(949 74) scale(.54)" />
          <use href="#p404-estrella" transform="translate(683 333) scale(.7)" />
        </svg>
        <button className="p404-girar" hidden type="button" aria-label="¡Gírame! Soy Pilón">
          <span className="p404-guia">
            <svg viewBox="0 0 65 46" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M62 6C43 4 17 11 5 39m-1-15 1 15 15-5" />
            </svg>
            <span>¡Gírame!</span>
          </span>
        </button>
      </div>
      <div className="p404-mensaje">
        <h1 className="mide-h1"><span className="p404-sr">Error 404. </span>¡Algo no cuadra!</h1>
        <p className="mide-intro">Esta página salió de circulación. Pilón te lleva de vuelta.</p>
        <a href={inicio} className="mide-btn mide-btn--dark mide-btn--sweep">
          <Volver />
          <span aria-hidden="true" className="mide-btn__layer"><Volver /></span>
        </a>
      </div>
    </main>
  )
}
