const smooth = (a: number, b: number, p: number) => {
  const x = Math.max(0, Math.min(1, (p - a) / (b - a)))
  return x * x * (3 - 2 * x)
}

// Una sola curva para ambas direcciones y para los navegadores sin ViewTimeline.
function pose(p: number) {
  const open = smooth(0.015, 0.41, p)
  const end = smooth(0.555, 0.948, p)
  return {
    p,
    end,
    split: open - end,
    lift: Math.sin(Math.PI * open) - Math.sin(Math.PI * end),
    intro: 1 - smooth(0.09, 0.175, p),
    middle: smooth(0.175, 0.273, p) - smooth(0.565, 0.67, p),
    details: smooth(0.71, 0.822, p),
    single: smooth(0.222, 0.246, p) - smooth(0.71, 0.734, p),
    offer: 1 - smooth(0.198, 0.222, p) + smooth(0.734, 0.758, p),
    plus: smooth(0.335, 0.41, p) - smooth(0.555, 0.63, p),
  }
}

type Pose = ReturnType<typeof pose>
type Motion = (s: Pose) => { transform?: string; opacity?: number }
type Track = { node: HTMLElement | SVGElement; at: Motion; linear?: boolean }
type ViewConstructor = new (options: { subject: Element; inset: string }) => AnimationTimeline

// Las medidas se leen solo al montar o cambiar el tamaño de la composición.
function tracksFor(frame: HTMLElement) {
  const tracks: Track[] = []
  function add(selector: string, at: Motion) {
    frame.querySelectorAll<HTMLElement | SVGElement>(selector).forEach((node) => tracks.push({ node, at }))
  }
  const format = getComputedStyle(frame).getPropertyValue('--format').trim()
  const portrait = format !== 'wide'
  const phone = format === 'phone'
  const short = phone && frame.clientHeight <= 680
  const ticket = frame.querySelector<HTMLElement>('.m2-pair')!.getBoundingClientRect().width
  const rise = frame.querySelector<HTMLElement>('.m2-scene')!.getBoundingClientRect().height * 0.21
  const hand = parseFloat(getComputedStyle(frame.querySelector('.m2-hand')!).fontSize)

  add('.m2-pair', ({ end }) => ({ transform: `translate(-50%, calc(-50% - ${rise * end}px))` }))
  add('.m2-main', ({ split, lift, end }) => ({
    transform: portrait
      ? `translate(${-22 * split}%,${-47 * split - 9 * lift}%) rotate(${-7 + 4 * end + 5 * lift}deg) scale(${1 - 0.335 * split - 0.285 * end})`
      : `translate(${-39 * split}%,${-11 * lift}%) rotate(${-7 + 3 * end - 7 * lift}deg) scale(${1 - 0.36 * split - 0.28 * end})`,
  }))
  add('.m2-extra', ({ split, lift, end }) => ({
    transform: portrait
      ? `translate(${2 + 20 * split}%,${1 + 46 * split + 9 * lift}%) rotate(${6 - 3 * end - 3 * lift}deg) scale(${0.98 - 0.315 * split - 0.28 * end})`
      : `translate(${2 + 37 * split}%,${1 + 11 * lift}%) rotate(${6 - 3 * end + 7 * lift}deg) scale(${0.98 - 0.34 * split - 0.28 * end})`,
  }))
  add('.m2-plus', ({ split, plus }) => ({
    opacity: plus,
    transform: `translate(-50%, -50%) scale(${split})`,
  }))
  add('.m2-extra .m2-stub', ({ split }) => ({ opacity: split }))
  add('.m2-offer', ({ offer }) => ({ opacity: offer }))
  add('.m2-one', ({ single }) => ({ opacity: single }))

  for (const right of [false, true]) {
    add(right ? '.m2-right .m2-wrist' : '.m2-left .m2-wrist', ({ split, lift, end }) => {
      let x, y, angle
      if (phone) {
        x = ticket * (0.226 + 0.075 * split + 0.255 * end + 0.235 * lift * lift)
        y = ticket * (short ? 0.37 - 0.168 * split - 0.296 * end : 0.385 - 0.159 * split - 0.311 * end)
        angle = -22 + 6 * lift + 18 * end
      } else if (portrait) {
        x = ticket * (0.61 - 0.291 * split - 0.115 * end + 0.141 * lift * lift)
        y = ticket * (0.175 + 0.027 * split - 0.115 * end)
        angle = -9 + 6 * lift - 7 * split + 5 * end
      } else {
        x = ticket * (0.613 + 0.18 * split - 0.083 * end + 0.056 * lift * lift)
        // Al subir el boleto, el brazo izquierdo sigue entrando por el borde lateral.
        y = hand * (30 - 28 * split - 20 * end)
        angle = right ? -10 * lift + 4 * end : -10 * Math.abs(lift) - 15 * end
      }
      // La mano derecha está girada 180° respecto a la izquierda.
      y += (right ? 1 : -1) * rise * end
      return { transform: `translate(${-x}px,${y}px) rotate(${angle}deg)` }
    })
  }
  add('.m2-rays', ({ split }) => ({ transform: `rotate(-8deg) scale(${1 - 0.32 * split})` }))
  add('.m2-greeting', ({ intro }) => ({ opacity: intro, transform: `translate(-50%,${-75 + intro * 25}%)` }))
  add('.m2-motto', ({ middle }) => ({ opacity: middle, transform: `translate(-50%,${-28 - middle * 22}%)` }))
  add('.m2-details', ({ details }) => ({
    opacity: details,
    transform: `translate(-50%,${-32 - details * 18}%)`,
  }))
  add('.m2-gift', ({ p }) => ({ opacity: 1 - smooth(0.24, 0.3, p) }))
  add('.m2-two', ({ p }) => ({ opacity: smooth(0.3, 0.39, p) - smooth(0.64, 0.71, p) }))

  frame.querySelectorAll<HTMLElement>('.m2-party i').forEach((node) => {
    const style = getComputedStyle(node)
    if (style.display === 'none') return
    const fade = style.getPropertyValue('--fade').trim()
    const speed = Number(node.style.getPropertyValue('--speed'))
    const angle = parseFloat(node.style.getPropertyValue('--turn'))
    tracks.push({
      node,
      linear: fade !== 'end' && fade !== 'split',
      at: ({ p, split, end }) => ({
        opacity: fade === 'split' ? 1 - split - end : fade === 'end' ? 1 - end : 1,
        transform: `translate(-50%,${-50 - p * 50 * speed}%) rotate(${angle + p * 140 * speed}deg)`,
      }),
    })
  })
  return tracks
}

// El navegador interpola entre estas muestras en función del scroll, sin un reloj adicional.
const offsets = [
  ...new Set([
    ...Array.from({ length: 41 }, (_, i) => i / 40),
    0.015,
    0.09,
    0.198,
    0.222,
    0.24,
    0.246,
    0.273,
    0.335,
    0.39,
    0.41,
    0.555,
    0.565,
    0.63,
    0.64,
    0.67,
    0.71,
    0.734,
    0.758,
    0.822,
    0.948,
  ]),
]
  .sort((a, b) => a - b)
  .map(pose)

function keyframes({ at, linear }: Track): Keyframe[] {
  if (linear) return [at(offsets[0]), at(offsets[offsets.length - 1])]
  const keys = offsets.map((s) => ({ offset: s.p, ...at(s) }))
  // En los tramos en reposo solo hacen falta los dos extremos.
  return keys.filter((key, i) => {
    const prev = keys[i - 1],
      next = keys[i + 1]
    return (
      !prev ||
      !next ||
      key.opacity !== prev.opacity ||
      key.opacity !== next.opacity ||
      key.transform !== prev.transform ||
      key.transform !== next.transform
    )
  })
}

export function movimiento(root: HTMLElement, frame: HTMLElement, distance: number) {
  const tracks = tracksFor(frame)
  const View = (window as Window & { ViewTimeline?: ViewConstructor }).ViewTimeline
  if (
    View &&
    'Animation' in window &&
    'rangeStart' in Animation.prototype &&
    CSS.supports('animation-range', 'contain 0% contain 100%')
  ) {
    const animations: Animation[] = []
    try {
      const timeline = new View({ subject: root, inset: '0px' })
      // La distancia real de fijación usa svh y no cambia al ocultarse la barra móvil.
      const options = {
        timeline,
        rangeStart: 'contain 0%',
        rangeEnd: `contain ${distance}px`,
        fill: 'both' as const,
      }
      for (const track of tracks) {
        animations.push(track.node.animate(keyframes(track), options))
      }
      return { render: null, destroy: () => animations.forEach((a) => a.cancel()) }
    } catch {
      animations.forEach((a) => a.cancel())
    }
  }
  // En navegadores anteriores se actualizan solo las propiedades que cambian.
  const writers = tracks.map(({ node, at }) => {
    let last: ReturnType<Motion> = {}
    return (s: Pose) => {
      const value = at(s)
      if (value.transform !== undefined && value.transform !== last.transform)
        node.style.transform = value.transform
      if (value.opacity !== last.opacity) node.style.opacity = String(value.opacity)
      last = value
    }
  })
  return {
    render(p: number) {
      const s = pose(p)
      for (const write of writers) write(s)
    },
    destroy() {
      for (const { node } of tracks) {
        node.style.removeProperty('transform')
        node.style.removeProperty('opacity')
      }
    },
  }
}
