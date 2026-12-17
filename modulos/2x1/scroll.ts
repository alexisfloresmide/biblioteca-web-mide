import { movimiento } from './movimiento'

// El scroll sigue siendo el del documento. No se interceptan gestos, rueda ni teclado.
export function iniciar(root: HTMLElement) {
  if (!('ResizeObserver' in window) || !CSS.supports('width', '1cqw') || !CSS.supports('height', '1svh'))
    return
  const media = matchMedia('(prefers-reduced-motion: no-preference)')
  if (!media.addEventListener) return

  const frame = root.querySelector<HTMLElement>('.m2-frame')!
  const sticky = root.querySelector<HTMLElement>('.m2-sticky')!
  const scene = root.querySelector<HTMLElement>('.m2-scene')!
  const viewport = root.querySelector<HTMLElement>('.m2-viewport')!
  const header = document.querySelector<HTMLElement>('[data-header-root]')
  const menu = document.querySelector<HTMLElement>('button[aria-label="Abrir menú"]')
  const next = root.querySelector<HTMLButtonElement>('.m2-next')!
  const link = root.querySelector<HTMLAnchorElement>('.m2-link')
  let motion: ReturnType<typeof movimiento> | undefined
  let step = -1,
    raf = 0,
    distance = 1,
    lastProgress = -1
  let lastSize = ''

  const render = () => {
    raf = 0
    if (!motion) return
    const p = Math.max(0, Math.min(1, -root.getBoundingClientRect().top / distance))
    if (p === lastProgress) return
    lastProgress = p
    motion.render?.(p)
    // El botón y su foco solo cambian en los límites de las escenas.
    const current = p < 0.255 ? 0 : p < 0.821 ? 1 : 2
    if (current !== step) {
      step = current
      if (step === 2 && document.activeElement === next) link?.focus({ preventScroll: true })
      frame.dataset.step = String(step)
    }
  }
  const schedule = () => {
    if (!raf && motion) raf = requestAnimationFrame(render)
  }
  const advance = () => {
    if (!motion || step === 2) return
    window.scrollTo({
      top: window.scrollY + root.getBoundingClientRect().top + distance * (step === 0 ? 0.48 : 1),
      behavior: 'smooth',
    })
  }
  const update = () => {
    const top =
      header && ['fixed', 'sticky'].includes(getComputedStyle(header).position) ? header.offsetHeight : 0
    const bottom =
      menu && getComputedStyle(menu).position === 'fixed' && menu.offsetHeight
        ? menu.offsetHeight + (parseFloat(getComputedStyle(menu).bottom) || 0) + 8
        : 0
    sticky.style.setProperty('--m2-header-height', top + 'px')
    sticky.style.setProperty('--menu-space', bottom + 'px')
    // El CSS elige la mayor reserva. Solo se mide al inicializar o cambiar de tamaño.
    const reserved = parseFloat(getComputedStyle(sticky).paddingTop) || top
    const active = media.matches && viewport.offsetHeight - reserved - bottom >= 480 && root.clientWidth >= 310
    root.classList.toggle('m2-animated', active)
    const size = active
      ? [frame.clientWidth, frame.clientHeight, scene.clientHeight, viewport.offsetHeight].join('/')
      : ''
    if (size === lastSize) return
    lastSize = size
    cancelAnimationFrame(raf)
    raf = 0
    motion?.destroy()
    motion = undefined
    lastProgress = -1
    if (active) {
      distance = Math.max(1, root.getBoundingClientRect().height - sticky.getBoundingClientRect().height)
      motion = movimiento(root, frame, distance)
      render()
    } else {
      frame.removeAttribute('data-step')
      step = -1
    }
  }
  // El cambio entre lectura continua y animación redimensiona la sección observada.
  // Aplicarlo fuera de ResizeObserver evita ciclos al girar el teléfono.
  let resizeRaf = 0
  const scheduleUpdate = () => {
    if (!resizeRaf)
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0
        update()
      })
  }
  const observer = new ResizeObserver(scheduleUpdate)
  for (const el of [root, viewport, scene, header, menu]) if (el) observer.observe(el)
  const entrance =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            if (!entries[0].isIntersecting || !motion) return
            frame.classList.add('m2-enter')
            entrance?.disconnect()
          },
          { threshold: 0.35 },
        )
      : null
  entrance?.observe(sticky)
  window.addEventListener('scroll', schedule, { passive: true })
  media.addEventListener('change', scheduleUpdate)
  next.addEventListener('click', advance)
  update()
  return () => {
    observer.disconnect()
    cancelAnimationFrame(resizeRaf)
    entrance?.disconnect()
    motion?.destroy()
    frame.classList.remove('m2-enter')
    sticky.style.removeProperty('--menu-space')
    sticky.style.removeProperty('--m2-header-height')
    frame.removeAttribute('data-step')
    window.removeEventListener('scroll', schedule)
    media.removeEventListener('change', scheduleUpdate)
    next.removeEventListener('click', advance)
    cancelAnimationFrame(raf)
    root.classList.remove('m2-animated')
  }
}
