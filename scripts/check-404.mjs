import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (path) => readFileSync(new URL('../out/' + path, import.meta.url), 'utf8')
const html = read('404.html')

test('La 404 y su vista de catálogo comparten el HTML y el enlace de regreso', () => {
  assert.equal(read('404/index.html'), html)
  assert.equal(read('secciones/404/index.html'), html)
  assert.match(html, /<h1[^>]*>.*Error 404/)
  assert.match(html, /<a href="https:\/\/www\.mide\.org\.mx\/"/)
  assert.match(html, /<meta name="robots" content="noindex/)
  assert.doesNotMatch(html, /moneda-/)
})

test('La carga inicial incluye imágenes adaptables y deja el visor para la interacción', () => {
  const images = html.match(/<img [^>]*>/g)
  assert.equal(images.length, 3)
  for (const img of images) {
    assert.match(img, /srcSet="\//i)
    assert.match(img, /sizes="/)
    assert.match(img, /width="\d+" height="\d+"/)
  }
  assert.match(images.find((img) => img.includes('/pilon.webp')), /fetchpriority="high"/i)
  assert.doesNotMatch(html, /_next\/|<link [^>]*\.glb/)
  const scripts = [...html.matchAll(/<script [^>]*src="[^"]*\/(inicio-[^"]+\.js)"/g)]
  assert.equal(scripts.length, 1)
  const script = read('modulos/404/' + scripts[0][1])
  const visor = script.match(/import\("\.\/(pilon-[^"]+\.js)"\)/)
  assert.ok(visor)
  assert.ok(read('modulos/404/' + visor[1]).length > script.length)
})
