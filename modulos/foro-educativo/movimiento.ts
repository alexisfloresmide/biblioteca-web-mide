const limitar = (valor: number) => Math.max(0, Math.min(1, valor))

// Carga primero los extremos y una muestra de la trayectoria. Se conserva siempre
// el cuadro visible si falla una petición o todavía no está listo el siguiente.
type ObtenerCuadro = (n: number) => string

function secuencia(img: HTMLImageElement, archivo?: ObtenerCuadro) {
  const portada = img.getAttribute('src')!
  const ruta = archivo ?? ((n: number) => portada.replace(/01\.webp$/, String(n).padStart(2, '0') + '.webp'))
  const cuadros = new Map<number, HTMLImageElement>()
  const cola: number[] = []
  for (const salto of [48, 24, 12, 6, 3, 1]) {
    for (let n = 1 + salto; n <= 49; n += salto) if (!cola.includes(n)) cola.push(n)
  }
  let objetivo = 1,
    actual = 1,
    detenido = true,
    enCurso = 0
  function mostrar() {
    if (detenido) return
    let mejor = 1
    for (const n of cuadros.keys()) {
      if (Math.abs(n - objetivo) < Math.abs(mejor - objetivo)) mejor = n
    }
    if (actual === mejor) return
    actual = mejor
    img.src = ruta(mejor)
  }
  function pedir() {
    while (!detenido && enCurso < 4 && cola.length) {
      const n = cola.shift()!
      const cuadro = new Image()
      cuadro.decoding = 'async'
      cuadro.fetchPriority = 'low'
      enCurso++
      cuadro.onload = () => {
        cuadros.set(n, cuadro)
        mostrar()
        terminar()
      }
      cuadro.onerror = terminar
      function terminar() {
        enCurso--
        pedir()
      }
      cuadro.src = ruta(n)
    }
  }
  return {
    dibujar(avance: number) {
      objetivo = 1 + Math.round(avance * 48)
      detenido = false
      mostrar()
      if (objetivo !== 1) pedir()
    },
    pausar() {
      detenido = true
    },
    reiniciar() {
      detenido = true
      if (actual !== 1) img.src = portada
      actual = 1
    },
  }
}

export function iniciarForo(root: HTMLElement, archivo?: ObtenerCuadro) {
  const uno = <E extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<E>(selector)!
  const todos = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector))
  const etapas = todos('.fe-scene')
  const secciones = todos('.fe-steps a')
  const palabras = todos('.fe-word')
  const anterior = uno<HTMLButtonElement>('.fe-prev')
  const siguiente = uno('.fe-next')
  const leyenda = uno('.fe-navlabel')
  const pista = uno('.fe-track')
  const marco = uno('.fe-stage')
  const modelo = secuencia(uno<HTMLImageElement>('.fe-model'), archivo)
  const respuestas = todos('.fe-answers button')
  const respuesta = uno('.fe-feedback')
  const tasa = uno<HTMLInputElement>('input[type=range]')
  const valor = uno('.fe-value')
  const verbo = uno('.fe-verb')
  const resultado = uno('output')
  const programa = uno<HTMLAnchorElement>('.fe-open')
  const detalles = uno<HTMLDialogElement>('dialog')
  const cabecera = document.querySelector<HTMLElement>('[data-header-root]')
  const menu = document.querySelector<HTMLElement>('button[aria-label="Abrir menú"]')
  const reducir = matchMedia('(prefers-reduced-motion: reduce)')
  const ahorrar = (navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData
  const control = new AbortController()
  const opciones = { signal: control.signal }
  let activo = false,
    visible = false,
    cerrado = false
  let superior = 0,
    distancia = 1,
    paso = -1,
    raf = 0,
    ajuste = 0
  let posicion = 0,
    anteriorMs = 0,
    completado = -1

  // La pregunta y el ejemplo también funcionan sin fijar la sección.
  respuestas.forEach((boton, i) =>
    boton.addEventListener(
      'click',
      () => {
        respuestas.forEach((opcion, k) => {
          opcion.setAttribute('aria-pressed', String(k === i))
          opcion.toggleAttribute('data-correct', k === 1)
        })
        respuesta.textContent =
          i === 1
            ? '¡Así es! Si la inflación sigue siendo positiva, los precios suben más despacio.'
            : 'No siempre. Una inflación menor puede significar que los precios suben más despacio.'
      },
      opciones,
    ),
  )
  function calcular(evento?: Event) {
    const n = Number(tasa.value)
    valor.textContent = n + ' %'
    tasa.setAttribute('aria-valuetext', n + ' por ciento')
    verbo.textContent = n < 0 ? 'baja a' : n > 0 ? 'sube a' : 'se mantiene en'
    resultado.textContent = '$' + (100 + n)
    const fraccion = (n - Number(tasa.min)) / (Number(tasa.max) - Number(tasa.min))
    tasa.style.setProperty('--tasa', fraccion * 100 + '%')
    if (evento && activo) girar(fraccion)
  }
  tasa.addEventListener('input', calcular, opciones)
  calcular()

  if (typeof detalles.showModal === 'function') {
    programa.setAttribute('aria-haspopup', 'dialog')
    programa.addEventListener(
      'click',
      (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        detalles.showModal()
        uno('.fe-content').scrollTop = 0
      },
      opciones,
    )
    detalles.addEventListener(
      'click',
      (event) => {
        if (event.target === detalles) detalles.close()
      },
      opciones,
    )
  }

  function mostrar(n: number) {
    if (n === paso) return
    paso = n
    const foco = document.activeElement
    const cambiarFoco = n >= 0 && etapas.some((escena, i) => i !== n && escena.contains(foco))
    etapas.forEach((escena, i) => {
      escena.inert = n >= 0 && n !== i
      escena.classList.toggle('fe-past', i < n)
      if (i === n) secciones[i].setAttribute('aria-current', 'step')
      else secciones[i].removeAttribute('aria-current')
    })
    root.dataset.slide = String(n)
    anterior.disabled = n <= 0
    leyenda.textContent = ['Ver ejemplo', 'Especialidad', 'Inicio'][n] || ''
    if (n === 0 && foco === anterior) siguiente.focus({ preventScroll: true })
    if (cambiarFoco) etapas[n].querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true })
  }

  // Solo se actualizan las palabras que atraviesa el avance entre dos cuadros.
  function llenar(t: number) {
    const fin = limitar((t - 0.185) / 0.43) * palabras.length
    if (fin === completado) return
    const inicio = completado < 0 ? 0 : Math.floor(Math.min(completado, fin))
    const limite =
      completado < 0 ? palabras.length : Math.min(palabras.length, Math.floor(Math.max(completado, fin)) + 1)
    for (let i = inicio; i < limite; i++)
      palabras[i].style.setProperty('--fill', limitar(fin - i) * 100 + '%')
    completado = fin
  }
  function girar(giro: number) {
    uno('.fe-lens').style.setProperty('--model', String(giro))
    modelo.dibujar(giro)
  }
  function dibujar(t: number) {
    mostrar(t < 0.21 ? 0 : t < 0.765 ? 1 : 2)
    llenar(t)
    const fraccion = limitar((t - 0.17) / 0.6)
    const giro = fraccion * fraccion * (3 - 2 * fraccion)
    girar(giro)
  }

  function pintar(ahora: number) {
    raf = 0
    if (!activo || !visible) return
    const destino = limitar((superior - root.getBoundingClientRect().top) / distancia)
    const dt = Math.min(40, ahora - anteriorMs)
    anteriorMs = ahora
    posicion += (destino - posicion) * (1 - Math.exp(-dt / 65))
    if (Math.abs(posicion - destino) < 0.0007) posicion = destino
    else solicitar()
    dibujar(posicion)
  }
  function solicitar() {
    if (activo && visible && !raf) raf = requestAnimationFrame(pintar)
  }
  function medir() {
    ajuste = 0
    if (cerrado) return
    superior =
      cabecera && ['fixed', 'sticky'].includes(getComputedStyle(cabecera).position)
        ? cabecera.offsetHeight
        : 0
    const inferior =
      menu && getComputedStyle(menu).position === 'fixed' && menu.offsetHeight
        ? Math.max(0, window.innerHeight - menu.getBoundingClientRect().top + 8)
        : 0
    root.style.setProperty('--top', superior + 'px')
    root.style.setProperty('--foot', inferior + 'px')
    activo =
      !reducir.matches &&
      !ahorrar &&
      'inert' in HTMLElement.prototype &&
      CSS.supports('height', '1svh') &&
      window.innerHeight - superior - inferior >= 525
    root.classList.toggle('fe-story', activo)
    root.classList.remove('fe-compact')
    // Antes de pasar a lectura continua, ajusta los márgenes al espacio que deja el menú del Home.
    if (activo) {
      const css = getComputedStyle(marco)
      const cabe = () =>
        pista.offsetHeight +
          uno('.fe-brand').offsetHeight +
          uno('.fe-nav').offsetHeight +
          parseFloat(css.paddingTop) +
          parseFloat(css.paddingBottom) <=
        marco.clientHeight + 2
      if (!cabe()) {
        root.classList.add('fe-compact')
        if (!cabe()) {
          activo = false
          root.classList.remove('fe-story', 'fe-compact')
        }
      }
    }
    if (activo) {
      distancia = Math.max(1, root.offsetHeight - marco.offsetHeight)
      posicion = limitar((superior - root.getBoundingClientRect().top) / distancia)
      if (visible) dibujar(posicion)
      else mostrar(posicion < 0.21 ? 0 : posicion < 0.765 ? 1 : 2)
    } else {
      mostrar(-1)
      modelo.reiniciar()
      uno('.fe-lens').style.removeProperty('--model')
    }
    root.classList.toggle('fe-live', activo && visible)
  }
  function reacomodar() {
    if (!cerrado && !ajuste) ajuste = requestAnimationFrame(medir)
  }
  function ir(n: number, inmediato = false) {
    if (activo) {
      const puntos = [0, 0.635, 0.958]
      window.scrollTo({
        top: window.scrollY + root.getBoundingClientRect().top - superior + distancia * puntos[n],
        behavior: inmediato ? 'instant' : 'smooth',
      })
    } else {
      etapas[n].scrollIntoView({
        block: 'start',
        behavior: reducir.matches || inmediato ? 'instant' : 'smooth',
      })
      etapas[n].querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true })
    }
  }
  function ancla() {
    const n = etapas.findIndex((el) => '#' + el.id === location.hash)
    if (n >= 0 && activo) ir(n, true)
  }
  todos('[data-go]').forEach((enlace) =>
    enlace.addEventListener(
      'click',
      (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        ir(Number(enlace.dataset.go))
      },
      opciones,
    ),
  )
  anterior.addEventListener(
    'click',
    () => {
      if (paso > 0) ir(paso - 1)
    },
    opciones,
  )
  siguiente.addEventListener('click', () => ir((paso + 1) % 3), opciones)

  root.classList.add('fe-ready')
  if (!window.IntersectionObserver || !window.ResizeObserver || !reducir.addEventListener)
    return () => {
      control.abort()
      root.classList.remove('fe-ready')
    }
  const vista = new IntersectionObserver(([item]) => {
    visible = item.isIntersecting
    if (visible) {
      root.classList.toggle('fe-live', activo)
      solicitar()
    } else modelo.pausar()
  })
  vista.observe(marco)
  const tamano = new ResizeObserver(reacomodar)
  for (const item of [root, cabecera, menu]) if (item) tamano.observe(item)
  window.addEventListener('scroll', solicitar, { ...opciones, passive: true })
  window.addEventListener('resize', reacomodar, opciones)
  window.addEventListener('hashchange', ancla, opciones)
  reducir.addEventListener('change', reacomodar, opciones)
  medir()
  ancla()
  document.fonts.ready.then(reacomodar)
  return () => {
    cerrado = true
    control.abort()
    modelo.reiniciar()
    mostrar(-1)
    tamano.disconnect()
    vista.disconnect()
    cancelAnimationFrame(raf)
    cancelAnimationFrame(ajuste)
    root.classList.remove('fe-ready', 'fe-story', 'fe-compact', 'fe-live')
    delete root.dataset.slide
    for (const key of ['--top', '--foot']) root.style.removeProperty(key)
    uno('.fe-lens').style.removeProperty('--model')
    for (const palabra of palabras) palabra.style.removeProperty('--fill')
  }
}
