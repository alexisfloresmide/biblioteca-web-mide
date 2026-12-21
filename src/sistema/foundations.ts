// Manual de marca 2026, pp. 26–29. El HEX determina el color sRGB de pantalla.
export type Swatch = { id: string; name: string; hex: string; cmyk?: string }
export const palette: Swatch[] = [
  { id: 'verde', name: 'Verde MIDE', hex: '#76BE21', cmyk: '54 0 98 0' },
  { id: 'carbon', name: 'Carbón', hex: '#262420', cmyk: '69 62 63 77' },
  { id: 'arena', name: 'Arena', hex: '#EAE0CC', cmyk: '10 11 22 0' },
  { id: 'hueso', name: 'Blanco Hueso', hex: '#FCFAF5', cmyk: '1 1 4 0' },
  { id: 'ambar', name: 'Ámbar', hex: '#FDB602', cmyk: '0 32 93 0' },
  { id: 'frambuesa', name: 'Frambuesa', hex: '#DA3C56', cmyk: '8 87 53 0' },
  { id: 'ciruela', name: 'Ciruela', hex: '#A53FDC', cmyk: '63 78 0 0' },
  { id: 'indigo', name: 'Índigo', hex: '#3369E9', cmyk: '82 60 0 0' },
  { id: 'noche', name: 'Noche', hex: '#22304C', cmyk: '93 78 41 41' },
  { id: 'ambar-1', name: 'Ámbar 1', hex: '#FED56F', cmyk: '0 17 64 0' },
  { id: 'frambuesa-1', name: 'Frambuesa 1', hex: '#EA91A0', cmyk: '4 54 22 0' },
  { id: 'ciruela-1', name: 'Ciruela 1', hex: '#CB90EB', cmyk: '33 48 0 0' },
  { id: 'indigo-1', name: 'Índigo 1', hex: '#8BAAF3', cmyk: '49 29 0 0' },
  { id: 'ambar-2', name: 'Ámbar 2', hex: '#FEEAB7', cmyk: '1 7 35 0' },
  { id: 'frambuesa-2', name: 'Frambuesa 2', hex: '#F7D6DB', cmyk: '1 21 8 0' },
  { id: 'ciruela-2', name: 'Ciruela 2', hex: '#ECD5F7', cmyk: '9 20 0 0' },
  { id: 'indigo-2', name: 'Índigo 2', hex: '#D3DFFA', cmyk: '20 10 0 0' },
]

// Anexo 1, pp. 43–44. Estos tonos se reservan para el imagotipo monocolor.
export const mono = [
  [0, '#243909', '#B7E27D'],
  [4, '#4A3600', '#FFE08A'],
  [5, '#3F1018', '#F08A9B'],
  [6, '#311241', '#D19AF0'],
  [7, '#0F1F46', '#8FB0F7'],
  [8, '#0A0E16', '#6F89BD'],
] as const
export const logoColors: Swatch[] = mono.flatMap(([i, dark, light]) =>
  [dark, light].map((hex, j) => ({
    id: 'marca-' + palette[i].id + (j ? '-claro' : '-oscuro'),
    hex,
    name: palette[i].name + (j ? ' +70 %' : ' −70 %'),
  })),
)

export function rgb(hex: string) {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
}

function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((n) => {
    const c = n / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function ratio(ink: string, surface: string) {
  const a = luminance(ink),
    b = luminance(surface)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

export const grade = (r: number) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA grande' : 'No pasa')

// Nombres propios para que un archivo de escritorio no cambie la composición.
export const fonts = '"MIDE Sharp 20", Arial, sans-serif'
export const libraryUrl = 'https://alexisfloresmide.github.io/biblioteca-web-mide'
export const sharpFiles = [
  [15, 300, 'sistema/fuentes/SharpGrotesk-Light15'],
  [15, 400, 'secciones/renta-de-espacios/assets/SharpGrotesk-Book15'],
  [15, 600, 'sistema/fuentes/SharpGrotesk-SemiBold15'],
  [20, 400, 'modulos/foro-educativo/SharpGrotesk-Book20'],
  [20, 500, 'modulos/2x1/fuentes/SharpGrotesk-Medium20'],
  [20, 600, 'modulos/2x1/fuentes/SharpGrotesk-SemiBold20'],
  [20, 700, 'modulos/2x1/fuentes/SharpGrotesk-Bold20'],
  [25, 400, 'sistema/fuentes/SharpGrotesk-Book25'],
] as const

// Las descargas conservan las URL absolutas para poder usarse en otros sitios.
export function fontFaces(base = libraryUrl, files: readonly (typeof sharpFiles)[number][] = sharpFiles) {
  return files
    .map(
      ([width, weight, file]) => `@font-face {
  font-family: "MIDE Sharp ${width}";
  font-weight: ${weight};
  font-style: normal;
  font-display: swap;
  src: url("${base}/${file}.woff2") format("woff2");
}`,
    )
    .join('\n\n')
}

export const typeScale = [
  // Clase, función, ejemplo, peso, escritorio, interlínea, móvil, interlínea.
  ['h1', 'Título de página', 'Explora el MIDE', 600, 72, 84, 40, 48],
  ['h2', 'Sección', 'Visita el museo', 600, 48, 60, 36, 44],
  ['h3', 'Subsección', 'Exposiciones', 500, 36, 44, 28, 36],
  ['h4', 'Tarjeta', 'Decisiones cotidianas', 500, 28, 36, 24, 32],
  ['h5', 'Grupo', 'Antes de tu visita', 500, 24, 32, 20, 28],
  ['h6', 'Encabezado menor', 'Cómo llegar', 500, 20, 28, 18, 24],
  ['intro', 'Introducción', 'La economía está en tu día a día.', 400, 24, 32, 18, 24],
  ['cuerpo', 'Párrafo', 'Descubre lo que hay detrás de cada decisión.', 400, 16, 24, 16, 24],
  ['accion', 'Botón y enlace', 'Ver actividades', 500, 16, 24, 16, 24],
  ['nota', 'Pie de foto', 'Tacuba 17, Centro Histórico', 400, 14, 18, 14, 18],
] as const

export const tracking = (weight: number) => (weight >= 600 ? '0.01em' : '0')

export const typeCss = typeScale
  .map(
    ([id, , , weight, size, line, small, leading]) =>
      `.mide-${id} {
  font: ${weight} ${small / 16}rem/${leading / 16}rem var(--mide-fuente, ${fonts});
  letter-spacing: ${tracking(weight)};
}` +
      (size === small
        ? ''
        : `
@media (min-width: 64rem) {
  .mide-${id} { font-size: ${size / 16}rem; line-height: ${line / 16}rem; }
}`),
  )
  .join('\n\n')

export const spaces = [4, 8, 12, 16, 24, 32, 40, 48, 64, 72, 96]
export const radii = [
  [0, 'Campo'],
  [8, 'Tarjeta móvil'],
  [12, 'Aviso'],
  [16, 'Tarjeta'],
  [24, 'Panel'],
  [32, 'Etiqueta'],
  [48, 'Botón'],
] as const
export const effects = [
  ['borde', 'Separación', 'inset 0 -1px 0 #C6C6C6', 'Listas y divisiones'],
  ['base', 'Reposo', '0 1px 2px rgb(0 0 0 / 25%)', 'Controles sobre blanco'],
  ['media', 'Elevación', '0 4px 12px rgb(38 36 32 / 12%)', 'Tarjetas interactivas'],
  ['alta', 'Flotante', '0 16px 40px -8px rgb(34 48 76 / 24%)', 'Menús y diálogos'],
  ['luz', 'Luz superior', 'inset 0 2px 2px rgb(255 255 255 / 70%)', 'Volumen sobre color'],
  ['halo', 'Halo', '0 0 24px 4px rgb(118 190 33 / 38%)', 'Acento decorativo'],
] as const
export const gradients = [
  ['calido', 'Luz cálida', 'linear-gradient(120deg, #FCFAF5, #EAE0CC)', 'Fondo para texto Carbón'],
  ['frio', 'Luz fría', 'linear-gradient(120deg, #D3DFFA, #ECD5F7)', 'Fondo para texto Noche'],
  ['solar', 'Solar', 'radial-gradient(circle at 20% 20%, #FEEAB7, #FDB602)', 'Iluminación de una ilustración'],
  [
    'espectro',
    'Espectro',
    'linear-gradient(135deg, #3369E9, #A53FDC 60%, #DA3C56)',
    'Acento decorativo sin texto',
  ],
  [
    'foto',
    'Velo fotográfico',
    'linear-gradient(180deg, transparent 45%, rgb(0 0 0 / 50%) 73%)',
    'Pie de imagen del UI Kit',
  ],
  ['escena', 'Escena', 'linear-gradient(0deg, #22304C 0%, transparent 100%)', 'Transición hacia un bloque oscuro'],
] as const
export const paddingCss = `.mide-relleno-tarjeta { padding: var(--mide-espacio-16, 16px); }
@media (min-width: 40rem) {
  .mide-relleno-tarjeta { padding: var(--mide-espacio-32, 32px); }
}
.mide-relleno-boton { padding: 16px 24px; }
.mide-relleno-compacto { padding: 12px 24px; }
.mide-relleno-campo { padding: 8px 16px; }
.mide-relleno-aviso { padding: 16px; }
.mide-etiqueta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 16px;
  border-radius: var(--mide-radio-32, 32px);
  background: var(--mide-arena, #EAE0CC);
  color: var(--mide-texto, #262420);
  font: 500 .875rem/1.25rem var(--mide-fuente, ${fonts});
}
@media (min-width: 40rem) {
  .mide-etiqueta { line-height: 1.5rem; }
}`

export const gridCss = `.mide-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-inline: 24px;
}
@media (min-width: 40rem) {
  .mide-grid {
    grid-template-columns: repeat(8, minmax(0, 1fr));
    gap: 16px;
    margin-inline: 40px;
  }
}
@media (min-width: 64rem) {
  .mide-grid {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 24px;
    margin-inline: 72px;
  }
}`

export function variables(values: readonly (readonly [string, string])[]) {
  return ':root {\n' + values.map(([key, value]) => '  --mide-' + key + ': ' + value + ';').join('\n') + '\n}'
}

const colorVars = palette.concat(logoColors).map(({ id, hex }) => [id, hex] as const)
export const paletteCss = variables(colorVars)
export const spaceCss = variables(spaces.map((n) => ['espacio-' + n, n + 'px']))
export const radiusCss = variables(radii.map(([n]) => ['radio-' + n, n + 'px']))
export const gradientCss = variables(gradients.map(([id, , value]) => ['gradiente-' + id, value]))
export const effectCss = variables(effects.map(([id, , value]) => ['sombra-' + id, value]))

export const curves = {
  Entrada: [0.22, 1, 0.36, 1],
  Estándar: [0.4, 0, 0.2, 1],
  Salida: [0.4, 0, 1, 1],
  Lineal: [0, 0, 1, 1],
} as const
export type Curve = keyof typeof curves
export const curveValue = (name: Curve) =>
  name === 'Lineal' ? 'linear' : 'cubic-bezier(' + curves[name].join(', ') + ')'
export const motionTokens = variables([
  ['tiempo-rapido', '150ms'],
  ['tiempo-color', '180ms'],
  ['tiempo-panel', '250ms'],
  ['tiempo-control', '300ms'],
  ['tiempo-entrada', '400ms'],
  ['intervalo', '80ms'],
  ['recorrido', '12px'],
  ['curva-entrada', curveValue('Entrada')],
  ['curva-estandar', curveValue('Estándar')],
  ['curva-salida', curveValue('Salida')],
  ['curva-lineal', curveValue('Lineal')],
])

export const tokens = [
  paletteCss,
  variables([
    ['texto', 'var(--mide-carbon)'],
    ['fondo', 'var(--mide-hueso)'],
    ['accion', 'var(--mide-verde)'],
    ['foco', 'var(--mide-noche)'],
    ['fuente', fonts],
    ['fuente-estrecha', '"MIDE Sharp 15", ' + fonts],
    ['fuente-ancha', '"MIDE Sharp 25", ' + fonts],
  ]),
  motionTokens,
  spaceCss,
  radiusCss,
  gradientCss,
  effectCss,
].join('\n\n')
