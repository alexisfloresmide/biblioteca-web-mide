'use client'

import { useEffect, useRef } from 'react'
import './pagina404.css'

// La cabecera y el menú pertenecen al sitio que contiene la página.
function reservarEspacio(pagina: HTMLElement) {
  const header = document.querySelector<HTMLElement>('[data-header-root]')
  const menu = document.querySelector<HTMLElement>('button[aria-label="Abrir menú"]')
  const medir = () => {
    const alto = header && ['fixed', 'sticky'].includes(getComputedStyle(header).position)
      ? header.offsetHeight : 0
    const pie = menu && menu.offsetHeight && getComputedStyle(menu).position === 'fixed'
      ? menu.offsetHeight + (parseFloat(getComputedStyle(menu).bottom) || 0) + 8 : 0
    pagina.style.setProperty('--p404-header', alto + 'px')
    pagina.style.setProperty('--p404-menu', pie + 'px')
  }
  const observador = new ResizeObserver(medir)
  if (header) observador.observe(header)
  if (menu) observador.observe(menu)
  medir()
  window.addEventListener('resize', medir)
  return () => {
    observador.disconnect()
    window.removeEventListener('resize', medir)
  }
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
  const zona = useRef<HTMLDivElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const boton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!('ResizeObserver' in window)) return
    const limpiar = reservarEspacio(pagina.current!)
    const movimiento = matchMedia('(prefers-reduced-motion: no-preference)')
    const ahorro = (navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData
    const canvas = lienzo.current!
    let control: AbortController | undefined
    function preparar() {
      control?.abort()
      if (!movimiento.matches || ahorro || !window.WebGL2RenderingContext) return
      control = new AbortController()
      const { signal } = control
      import('./pilon')
        .then(({ activarPilon }) => {
          if (!signal.aborted) return activarPilon(zona.current!, boton.current!, canvas, assets + '/pilon.glb', signal)
        })
        .catch(() => {
          // El mensaje, la imagen y el enlace ya funcionan sin el visor.
          if (!signal.aborted) control?.abort()
        })
    }
    const detener = () => control?.abort()
    canvas.addEventListener('webglcontextlost', detener)
    movimiento.addEventListener('change', preparar)
    preparar()
    return () => {
      limpiar()
      detener()
      canvas.removeEventListener('webglcontextlost', detener)
      movimiento.removeEventListener('change', preparar)
    }
  }, [assets])

  return (
    <main ref={pagina} className="p404">
      <div className="p404-escena" ref={zona}>
        <img className="p404-cuatro p404-izquierda" src={assets + '/cuatro-izquierda.webp'} alt="" />
        <img className="p404-cuatro p404-derecha" src={assets + '/cuatro-derecha.webp'} alt="" />
        <div className="p404-pilon">
          <img src={assets + '/pilon.webp'} alt="Pilón, la alcancía del MIDE, ocupa el lugar del cero del 404." />
          <canvas aria-hidden="true" ref={lienzo} />
        </div>
        {[1, 2, 3].map((n) => (
          <img className={'p404-moneda p404-moneda-' + n} key={n} src={assets + '/moneda-' + n + '.webp'} alt="" />
        ))}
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
        <button className="p404-girar" hidden ref={boton} type="button" aria-label="¡Gírame! Soy Pilón">
          <span className="p404-guia">
            <svg viewBox="0 0 65 46" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M62 6C43 4 17 11 5 39m-1-15 1 15 15-5" />
            </svg>
            ¡Gírame!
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
