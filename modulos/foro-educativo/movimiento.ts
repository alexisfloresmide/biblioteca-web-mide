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

type Punto = { x: number; y: number; giro: number; escala: number }

function interpolar(a: Punto, b: Punto, t: number): Punto {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    giro: a.giro + (b.giro - a.giro) * t,
    escala: a.escala + (b.escala - a.escala) * t,
  }
}

// Las coordenadas de diseño ignoran las transformaciones de entrada y salida de las escenas.
function caja(el: HTMLElement, marco: HTMLElement) {
  let x = 0,
    y = 0
  for (
    let nodo: HTMLElement | null = el;
    nodo && nodo !== marco;
    nodo = nodo.offsetParent as HTMLElement | null
  ) {
    x += nodo.offsetLeft
    y += nodo.offsetTop
  }
  return { x, y, ancho: el.offsetWidth, alto: el.offsetHeight }
}

export function iniciarForo(root: HTMLElement, archivo?: ObtenerCuadro) {
  const uno = <E extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<E>(selector)!
  const todos = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector))
  const etapas = todos('.fe-scene')
  const secciones = todos('.fe-steps a')
  const palabras = todos('.fe-word')
  const mano = uno('.fe-hand')
  const grupo = uno('.fe-answers')
  const enlaces = uno('.fe-actions')
  const controles = todos('.fe-answers button, .fe-actions a')
  const estrecho = matchMedia('(max-width: 890px), (max-aspect-ratio: 1/1)')
  const marco = uno('.fe-stage')
  const modelo = secuencia(uno<HTMLImageElement>('.fe-model'), archivo)
  const respuestas = todos('.fe-answers button')
  const respuesta = uno('.fe-feedback')
  const tasa = uno<HTMLInputElement>('input[type=range]')
  const valor = uno('.fe-value')
  const verbo = uno('.fe-verb')
  const resultado = uno('output')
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

  let tasaActual = 0.5
  let usoControl = false
  let seleccionado = -1
  let focoMano = -1
  let sobre = -1
  let puntero: Punto | undefined
  let destinos: ReturnType<typeof medirDestinos>
  let tPrevio = -1

  // Solo se mide al cambiar el diseño. La animación mueve un único SVG con la punta como origen.
  function medirDestinos() {
    const ancho = marco.offsetWidth
    const movil = estrecho.matches
    const escala = movil ? Math.min(0.76, ancho / 790) : Math.min(1.34, ancho / 1230)
    const botonera = caja(grupo, marco)
    const acciones = caja(enlaces, marco)
    const etiqueta = caja(valor, marco)
    const control = caja(tasa, marco)
    const botones = controles.map((el) => caja(el, marco))
    const mensaje = caja(respuesta, marco)
    return { ancho, movil, escala, botonera, acciones, control, botones, mensaje, etiqueta }
  }

  function apuntar(t: number, dt: number) {
    const { ancho, movil, escala, botonera, acciones, control, botones, mensaje, etiqueta } = destinos
    const indice = sobre >= 0 ? sobre : focoMano
    const junto = (c: typeof acciones, final: boolean): Punto => {
      const cerca = final ? indice >= 2 : indice >= 0 && indice < 2 && seleccionado < 0
      const objetivo = cerca ? botones[indice] : c
      const debajo = movil || (cerca && indice % 2 === 0)
      if (debajo)
        return {
          x: objetivo.x + objetivo.ancho * (!movil ? 0.32 : cerca ? 0.61 : 0.81),
          y: objetivo.y + objetivo.alto + 40 * escala,
          giro: !movil ? -82 : cerca ? -42 : -27,
          escala,
        }
      return {
        x: objetivo.x + objetivo.ancho + (cerca ? 48 : 77) * escala,
        y: objetivo.y + objetivo.alto * 0.5,
        giro: final ? 1 : 5,
        escala,
      }
    }
    const inicial = junto(botonera, false)
    if (!movil && indice < 0) inicial.x -= 27 * escala * limitar(t / 0.12)
    if (movil && seleccionado >= 0) {
      inicial.x = ancho * 0.87
      inicial.y = mensaje.y + mensaje.alto + 5
      inicial.giro = -24
    }
    const moneda = {
      x: control.x + 12 + (control.ancho - 24) * tasaActual + 24 * escala,
      y: control.y + control.alto / 2 + 36 * escala,
      giro: -28 - 20 * tasaActual,
      escala: escala * 0.91,
    }
    // Entra desde el valor de la tasa y sigue al dedo mientras se arrastra el control.
    const referencia = movil
      ? {
          ...moneda,
          x: control.x + control.ancho * 0.82,
          giro: -21,
        }
      : {
          x: Math.min(etiqueta.x + etiqueta.ancho + 58 * escala, ancho - 105 * escala),
          y: etiqueta.y + etiqueta.alto / 2,
          giro: -5,
          escala: escala * 0.84,
        }
    const fin = junto(acciones, true)
    const fase = (n: number) => n * n * (3 - 2 * n)
    const a = fase(limitar((t - 0.12) / 0.19))
    const alControl = usoControl ? 1 : fase(limitar((t - 0.285) / 0.19))
    const alPrograma = fase(limitar((t - 0.61) / 0.145))
    const durante = interpolar(referencia, moneda, alControl)
    // La trayectoria rodea el texto del cálculo.
    if (!movil) {
      durante.y += Math.sin(Math.PI * alControl) * 45 * escala
      durante.x += Math.sin(Math.PI * alControl) * 25 * escala
    }
    const objetivo = interpolar(interpolar(inicial, durante, a), fin, alPrograma)
    // Arco al pasar de una acción a la siguiente. También recorre la ruta al volver hacia arriba.
    const arco = Math.sin(Math.PI * (a + alPrograma))
    objetivo.y += Math.abs(arco) * 37 * escala
    objetivo.x += arco * 24 * escala
    objetivo.giro += arco * 9
    if (!puntero) puntero = objetivo
    const diferencia =
      Math.abs(objetivo.x - puntero.x) +
      Math.abs(objetivo.y - puntero.y) +
      Math.abs(objetivo.giro - puntero.giro)
    if (diferencia > 0.25) {
      puntero = interpolar(puntero, objetivo, 1 - Math.exp(-dt / 54))
      solicitar()
    } else puntero = objetivo
    const { x, y, giro, escala: e } = puntero
    mano.style.transform =
      'translate3d(' + x + 'px,' + y + 'px,0) scale(' + -e + ',' + e + ') rotate(' + giro + 'deg)'
  }

  controles.forEach((el, i) => {
    el.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType === 'mouse') {
          sobre = i
          solicitar()
        }
      },
      opciones,
    )
    el.addEventListener(
      'pointerleave',
      () => {
        sobre = -1
        solicitar()
      },
      opciones,
    )
    el.addEventListener(
      'focus',
      () => {
        if (el.matches(':focus-visible')) {
          focoMano = i
          solicitar()
        }
      },
      opciones,
    )
    el.addEventListener(
      'blur',
      () => {
        focoMano = -1
        solicitar()
      },
      opciones,
    )
  })

  // La pregunta y el ejemplo también funcionan sin fijar la sección.
  respuestas.forEach((boton, i) =>
    boton.addEventListener(
      'click',
      () => {
        seleccionado = i
        if (activo) solicitar()
        else reacomodar()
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
    tasaActual = fraccion
    if (evento && activo) {
      usoControl = true
      girar(fraccion)
      solicitar()
    }
  }
  tasa.addEventListener('input', calcular, opciones)
  calcular()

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
    if (cambiarFoco) etapas[n].querySelector<HTMLElement>('[tabindex="-1"]')?.focus({ preventScroll: true })
  }

  // Solo se actualizan las palabras que atraviesa el avance entre dos cuadros.
  function llenar(t: number) {
    const fin = limitar((t - 0.19) / 0.415) * palabras.length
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
  function escena(t: number) {
    return t < 0.185 ? 0 : t < 0.665 ? 1 : 2
  }
  function dibujar(t: number, dt: number) {
    if (t !== tPrevio) {
      mostrar(escena(t))
      llenar(t)
      const fraccion = limitar((t - 0.155) / 0.51)
      girar(fraccion * fraccion * (3 - 2 * fraccion))
      tPrevio = t
    }
    apuntar(t, dt)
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
    dibujar(posicion, dt)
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
    if (activo) {
      const espacio =
        window.innerHeight -
        superior -
        inferior -
        uno('.fe-brand').offsetHeight -
        uno('.fe-steps').offsetHeight
      const cabe = () => Math.max(etapas[0].offsetHeight, etapas[1].offsetHeight) <= espacio + 2
      if (!cabe() || (estrecho.matches && espacio < 515)) root.classList.add('fe-compact')
      if (!cabe()) {
        activo = false
        root.classList.remove('fe-story', 'fe-compact')
      }
    }
    tPrevio = -1
    puntero = undefined
    if (activo) {
      distancia = Math.max(1, root.offsetHeight - marco.offsetHeight)
      posicion = limitar((superior - root.getBoundingClientRect().top) / distancia)
      destinos = medirDestinos()
      if (visible) dibujar(posicion, 0)
      else mostrar(escena(posicion))
    } else {
      mostrar(-1)
      modelo.reiniciar()
      uno('.fe-lens').style.removeProperty('--model')
      destinos = medirDestinos()
      apuntar(0, 0)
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
    mano.style.removeProperty('transform')
    delete root.dataset.slide
    for (const key of ['--top', '--foot']) root.style.removeProperty(key)
    uno('.fe-lens').style.removeProperty('--model')
    for (const palabra of palabras) palabra.style.removeProperty('--fill')
  }
}
