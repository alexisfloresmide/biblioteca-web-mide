import { curveValue, type Curve } from './foundations'

export const motionNames = ['Entrada', 'Fundido', 'Panel', 'Énfasis', 'Secuencia'] as const
export type MotionName = (typeof motionNames)[number]
export const motions: Record<
  MotionName,
  {
    id: string
    curve: Curve
    duration: number
    token: string
    frames: string
    usage: string
  }
> = {
  Entrada: {
    id: 'entrada',
    curve: 'Entrada',
    duration: 400,
    token: 'entrada',
    frames: 'from { opacity: 0; transform: translateY(var(--mide-recorrido, 12px)); }',
    usage: 'Presenta un título o una ficha desde 12 px por debajo de su posición final.',
  },
  Fundido: {
    id: 'fundido',
    curve: 'Estándar',
    duration: 150,
    token: 'rapido',
    frames: 'from { opacity: 0; }',
    usage: 'Revela una imagen o una vista secundaria sin desplazar los elementos cercanos.',
  },
  Panel: {
    id: 'deslizar',
    curve: 'Entrada',
    duration: 250,
    token: 'panel',
    frames: 'from { opacity: 0; transform: translateX(24px); }',
    usage: 'Muestra un panel desde el borde derecho. Mantén el foco y el cierre al alcance del teclado.',
  },
  Énfasis: {
    id: 'enfasis',
    curve: 'Estándar',
    duration: 300,
    token: 'control',
    frames: '0%, 100% { transform: scale(1); }\n  45% { transform: scale(1.04); }',
    usage: 'Confirma una selección con un solo pulso. Acompaña el cambio con un mensaje que permanezca visible.',
  },
  Secuencia: {
    id: 'secuencia',
    curve: 'Entrada',
    duration: 400,
    token: 'entrada',
    frames: 'from { opacity: 0; transform: translateY(var(--mide-recorrido, 12px)); }',
    usage:
      'Presenta tres elementos en orden de lectura con 80 ms entre inicios. Evita retrasar acciones esenciales.',
  },
}

export function motionRule(name: MotionName, duration?: number, curve?: Curve) {
  const m = motions[name]
  const selector = '.mide-' + m.id + (name === 'Secuencia' ? ' > *' : '')
  const time = duration === undefined ? `var(--mide-tiempo-${m.token}, ${m.duration}ms)` : duration + 'ms'
  const easing = curve
    ? curveValue(curve)
    : `var(--mide-curva-${m.curve === 'Entrada' ? 'entrada' : 'estandar'}, ${curveValue(m.curve)})`
  const delays =
    name === 'Secuencia'
      ? `
  .mide-secuencia > :nth-child(2) { animation-delay: var(--mide-intervalo, 80ms); }
  .mide-secuencia > :nth-child(n + 3) { animation-delay: calc(2 * var(--mide-intervalo, 80ms)); }`
      : name === 'Entrada'
        ? `
  .mide-entrada + .mide-entrada { animation-delay: var(--mide-intervalo, 80ms); }`
        : ''
  if (duration === 0) return selector + ' { animation: none; }'
  return `@keyframes mide-animar-${m.id} {
  ${m.frames}
}
@media (prefers-reduced-motion: no-preference) {
  ${selector} {
    animation: mide-animar-${m.id} ${time} ${easing} backwards;
  }${delays}
}`
}
export const motionCss = motionNames.map((name) => motionRule(name)).join('\n\n')
