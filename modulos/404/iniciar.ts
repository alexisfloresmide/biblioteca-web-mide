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

async function cargar(zona: HTMLElement, canvas: HTMLCanvasElement, signal: AbortSignal) {
  // El código y la geometría viajan en paralelo, solo después de la primera interacción.
  const [{ activarPilon }, datos] = await Promise.all([
    import('./pilon'),
    fetch(canvas.dataset.modelo!, { signal }).then((respuesta) => {
      if (!respuesta.ok) throw new Error('No se pudo cargar a Pilón')
      return respuesta.arrayBuffer()
    }),
  ])
  if (!signal.aborted) return activarPilon(zona, canvas, datos, signal)
}

export function iniciar(pagina: HTMLElement) {
  if (!('ResizeObserver' in window)) return
  const limpiar = reservarEspacio(pagina)
  const zona = pagina.querySelector<HTMLElement>('.p404-escena')!
  const boton = pagina.querySelector<HTMLButtonElement>('.p404-girar')!
  const canvas = pagina.querySelector<HTMLCanvasElement>('canvas')!
  const movimiento = matchMedia('(prefers-reduced-motion: no-preference)')
  const ahorro = (navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData
  let control: AbortController | undefined

  function preparar() {
    control?.abort()
    if (!movimiento.matches || ahorro || !window.WebGL2RenderingContext) return

    const sesion = new AbortController()
    control = sesion
    const { signal } = sesion
    let visor: Awaited<ReturnType<typeof cargar>>
    let cargando = false
    let posicion: PointerEvent | undefined
    let giroPendiente = false
    boton.hidden = false

    async function activar() {
      if (cargando || visor) return
      cargando = true
      try {
        visor = await cargar(zona, canvas, signal)
        if (!visor || signal.aborted) return sesion.abort()
        boton.removeAttribute('aria-busy')
        if (posicion) visor.mirar(posicion)
        if (giroPendiente) visor.saltar()
      } catch {
        // La imagen y el enlace permanecen disponibles si falla la red o WebGL.
        sesion.abort()
      }
    }

    zona.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return
      posicion = event
      if (visor) visor.mirar(event)
      else activar()
    }, { signal })
    zona.addEventListener('pointerleave', () => {
      posicion = undefined
      visor?.volver()
    }, { signal })
    boton.addEventListener('focus', activar, { signal })
    boton.addEventListener('pointerdown', activar, { signal })
    boton.addEventListener('click', () => {
      if (visor) return visor.saltar()
      // Conserva el primer toque o Intro aunque la red siga ocupada.
      giroPendiente = true
      boton.setAttribute('aria-busy', 'true')
      activar()
    }, { signal })
    canvas.addEventListener('webglcontextlost', () => sesion.abort(), { signal })
    signal.addEventListener('abort', () => {
      boton.hidden = true
      boton.removeAttribute('aria-busy')
    })
  }
  movimiento.addEventListener('change', preparar)
  preparar()
  return () => {
    control?.abort()
    movimiento.removeEventListener('change', preparar)
    limpiar()
  }
}
