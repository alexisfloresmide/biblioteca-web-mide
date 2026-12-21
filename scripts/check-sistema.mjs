import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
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
  const files = archiveFiles('iconos-mide')
  assert.equal(files.filter((s) => s.endsWith('.svg')).length, icons.length * 2)
  let distinct = 0
  for (const { name } of icons) {
    const paths = ['iconos/' + name + '.svg', 'iconos/relleno/' + name + '.svg']
    for (const file of paths) {
      assert.ok(files.includes(file), file)
      assert.match(output('sistema/' + file), /<svg /)
    }
    if (output('sistema/' + paths[0]) !== output('sistema/' + paths[1])) distinct++
  }
  assert.equal(distinct, 52)
  assert.ok(files.includes('iconos/license.txt'))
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

function archiveFiles(name) {
  const path = fileURLToPath(new URL('../out/descargas/' + name + '.zip', import.meta.url))
  return execFileSync('unzip', ['-Z1', path], { encoding: 'utf8' }).trim().split('\n')
}

test('La descarga de redes incluye los SVG de referencia y sus fuentes', () => {
  const files = archiveFiles('redes-mide')
  const svg = files.filter((name) => name.endsWith('.svg'))
  assert.equal(svg.length, 12)
  assert.ok(files.includes('redes/fuentes.txt'))
  const html = output('sistema-de-diseno/index.html')
  for (const file of svg) {
    assert.match(output('sistema/' + file), /<title>.+<\/title>/)
    assert.ok(html.includes('/sistema/' + file), file)
  }
})

test('La escala prioriza la lectura y el CSS mantiene la animación opcional', () => {
  assert.deepEqual(
    typeScale.slice(0, 6).map((row) => row[3]),
    [600, 600, 500, 500, 500, 500],
  )
  const css = output('sistema/mide.css').slice(fontFaces().length)
  assert.doesNotMatch(css, /font(?:-weight)?:\s*700\b/)
  assert.doesNotMatch(css.match(/\.mide-link \{[^}]+\}/)[0], /transition|animation|gradient/)
  assert.doesNotMatch(css.match(/\.mide-btn \{[^}]+\}/)[0], /transition|animation/)
  for (const name of ['fade', 'circle', 'sweep', 'still']) assert.ok(css.includes('.mide-btn--' + name))
  for (const name of ['entrada', 'fundido', 'deslizar', 'enfasis', 'secuencia']) {
    const block = css.split('@keyframes mide-animar-' + name + ' {')[1]
    assert.ok(block, name)
    assert.match(block.split('@keyframes')[0], /@media \(prefers-reduced-motion: no-preference\)/)
  }
  for (const token of [
    '.mide-foco:focus-visible',
    '.mide-espaciado-prueba',
    '.mide-social',
    '--mide-curva-estandar',
  ])
    assert.ok(css.includes(token), token)
})
