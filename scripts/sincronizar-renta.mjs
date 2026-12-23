// El ZIP debe funcionar sin la Biblioteca ni un servidor de fuentes.
// Comparte las definiciones con /sistema/mide.css sin enviar todos sus componentes.
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { basename, join } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const directory = join(root, 'modulos/renta-de-espacios')
const icons = join(root, 'public/sistema/iconos')
const check = process.argv.includes('--check')
function update(file, content) {
  const path = join(directory, file)
  const data = Buffer.from(content)
  if (check) {
    if (!readFileSync(path).equals(data)) throw Error('Actualiza ' + file + ' con node scripts/sincronizar-renta.mjs')
  } else writeFileSync(path, data)
}

const result = await build({
  stdin: {
    resolveDir: join(root, 'src/sistema'),
    contents: `
      import { tokens, typeCss, gridCss, paddingCss, sharpFiles, fontFaces } from './foundations'
      import { buttonCss, formCss, noticeCss } from './stylesheet'
      import { motionCss } from './motionStyles'
      import { readingCss } from './readingStyles'
      import { galleryStyles } from './cardStyles'
      import { accordionCss } from './navigationStyles'
      export const fonts = sharpFiles.filter(([width, weight]) => width === 20 && weight <= 600)
      export const css = [
        fontFaces('assets', fonts.map(([w, n, path]) => [w, n, path.split('/').pop()])),
        tokens, typeCss, gridCss, paddingCss, motionCss, readingCss, buttonCss,
        galleryStyles.Horizontal, accordionCss(true), formCss, noticeCss
      ].join('\\n\\n')
    `,
  },
  bundle: true, write: false, format: 'esm', platform: 'node',
})
const { css, fonts } = await import('data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64'))
update('sistema.css', '/* Generado desde src/sistema por scripts/sincronizar-renta.mjs */\n' + css + '\n')
for (const [, , font] of fonts) {
  const path = font.replace(/^(modulos\/[^/]+)\//, '$1/assets/')
  update('assets/' + basename(font) + '.woff2', readFileSync(join(root, path + '.woff2')))
}

const symbols = {
  flecha: 'south', salir: 'arrow_outward', info: 'info', pin: 'location_on', foto: 'image',
  cerrar: 'close', lista: 'menu', play: 'relleno/play_arrow', pause: 'relleno/pause',
  correo: 'mail', telefono: 'call', giro: 'refresh', desplegar: 'expand_more',
}
const sprite = Object.entries(symbols).map(([id, name]) => {
  const svg = readFileSync(join(icons, name + '.svg'), 'utf8')
  const [, viewBox, content] = svg.match(/<svg [^>]*viewBox="([^"]+)"[^>]*>([\s\S]+)<\/svg>/)
  return '  <symbol id="' + id + '" viewBox="' + viewBox + '">' + content + '</symbol>'
}).join('\n')
const html = readFileSync(join(directory, 'index.html'), 'utf8')
const pattern = /(<svg class="iconos"[^>]*>)[\s\S]*?<\/svg>/
if (!pattern.test(html)) throw Error('No se encontró el bloque de símbolos de Renta')
update('index.html', html.replace(pattern, '$1\n' + sprite + '\n</svg>'))
update('assets/licencia-iconos.txt', readFileSync(join(icons, 'license.txt')))
