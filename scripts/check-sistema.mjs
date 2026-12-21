import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  fontFaces,
  grade,
  logoColors,
  palette,
  ratio,
  sharpFiles,
  tokens,
  typeScale,
} from '../src/sistema/foundations.ts'
import { icons } from '../src/sistema/icons.ts'

const output = (name) => readFileSync(new URL('../out/' + name, import.meta.url), 'utf8')

test('Contraste sRGB de referencia y umbrales WCAG antes del redondeo', () => {
  assert.equal(ratio('#000000', '#FFFFFF'), 21)
  assert.equal(ratio('#262420', '#76BE21').toFixed(2), '6.76')
  assert.equal(ratio('#FCFAF5', '#76BE21').toFixed(2), '2.20')
  assert.equal(ratio('#FCFAF5', '#DA3C56').toFixed(2), '4.23')
  assert.equal(grade(2.9999), 'No pasa')
  assert.equal(grade(3), 'AA grande')
  assert.equal(grade(4.4999), 'AA grande')
  assert.equal(grade(4.5), 'AA')
  assert.equal(grade(6.9999), 'AA')
  assert.equal(grade(7), 'AAA')
  for (const a of palette) {
    assert.equal(ratio(a.hex, a.hex), 1)
    for (const b of palette) assert.equal(ratio(a.hex, b.hex), ratio(b.hex, a.hex))
  }
})

test('La hoja de estilos publicada contiene todas las variables y coincide con la demostración', () => {
  const css = output('sistema/mide.css')
  assert.ok(css.includes(tokens))
  const ids = new Set()
  for (const { id, hex } of [...palette, ...logoColors]) {
    assert.match(hex, /^#[0-9A-F]{6}$/)
    assert.ok(!ids.has(id))
    ids.add(id)
    assert.ok(css.includes('--mide-' + id + ': ' + hex + ';'))
  }
  assert.ok(css.startsWith(fontFaces()))
  assert.ok(output('sistema-de-diseno/index.html').includes(css.slice(fontFaces().length).trim()))
  for (const cls of [
    '.mide-btn--danger',
    '.mide-pestanas',
    '.mide-acordeon',
    '.mide-paginacion',
    '.mide-lectura',
    '.mide-catalogo',
  ]) {
    assert.ok(css.includes(cls), cls)
  }
  assert.ok(output('index.html').includes('/sistema-de-diseno/'))
})

test('El catálogo no repite nombres y se exporta con sus SVG y licencia', () => {
  assert.equal(new Set(icons.map((icon) => icon.name)).size, icons.length)
  for (const { name } of icons) {
    assert.match(output('sistema/iconos/' + name + '.svg'), /<svg /)
  }
  assert.match(output('sistema/iconos/license.txt'), /Apache License/)
  assert.ok(output('descargas/iconos-mide.zip').startsWith('PK'))
})

test('La escala usa pesos reales y los WOFF2 publicados funcionan sin fuentes locales', () => {
  const html = output('sistema-de-diseno/index.html')
  const css = output('sistema/mide.css')
  assert.equal(sharpFiles.length, 8)
  assert.equal(new Set(sharpFiles.map(([w, weight]) => w + '-' + weight)).size, sharpFiles.length)
  assert.ok(!css.includes('local('))
  assert.equal((css.match(/@font-face\s*{/g) || []).length, sharpFiles.length)
  for (const [, , file] of sharpFiles) {
    const bytes = readFileSync(new URL('../out/' + file + '.woff2', import.meta.url))
    assert.equal(bytes.toString('ascii', 0, 4), 'wOF2')
    assert.equal(bytes.readUInt32BE(8), bytes.length)
    assert.ok(html.includes('/' + file + '.woff2'))
  }
  for (const [, , , weight] of typeScale) {
    assert.ok(sharpFiles.some(([w, n]) => w === 20 && n === weight))
  }
})
