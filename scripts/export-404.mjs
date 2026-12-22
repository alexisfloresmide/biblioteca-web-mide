// GitHub Pages solo necesita el HTML de la 404 y el control de Pilón.
// Reutilizamos el componente de Next y sus estilos sin enviar React al navegador.
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
const carpeta = 'out/modulos/404'

await build({
  stdin: {
    contents: `export { default, metadata } from './src/app/not-found'
               export { fontFaces, sharpFiles } from './src/sistema/foundations'`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: 'node',
  packages: 'external',
  format: 'esm',
  jsx: 'automatic',
  outfile: '.next/pagina404.mjs',
  minify: true,
})
const { default: NotFound, metadata, fontFaces, sharpFiles } = await import('../.next/pagina404.mjs')

// El módulo de entrada y el visor se exportan por separado para respetar import().
const { metafile } = await build({
  stdin: {
    contents: "import { iniciar } from './modulos/404/iniciar'; iniciar(document.querySelector('.p404'))",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'esm',
  splitting: true,
  minify: true,
  metafile: true,
  entryNames: 'inicio-[hash]',
  outdir: carpeta,
})
const entrada = Object.keys(metafile.outputs).find((ruta) => metafile.outputs[ruta].entryPoint === '<stdin>')
const fuentes = sharpFiles.filter(([ancho, peso]) => ancho === 20 && peso <= 600)
const css = [
  fontFaces(base, fuentes),
  readFileSync('src/app/globals.css', 'utf8'),
  readFileSync('.next/pagina404.css', 'utf8'),
].join('\n')

const cuerpo = renderToStaticMarkup(createElement(NotFound))
const html = `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${metadata.title.absolute}</title>
<meta name="description" content="${metadata.description}">
<link rel="icon" href="${metadata.icons.icon}">
<style>${css}</style>
<script type="module" src="${base}/modulos/404/${basename(entrada)}"></script>
</head>
<body>${cuerpo}</body>
</html>`

for (const archivo of ['404.html', '404/index.html', 'secciones/404/index.html']) {
  writeFileSync('out/' + archivo, html)
}
