import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const modules = fileURLToPath(new URL('../modulos/', import.meta.url))
const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url))
const publicAssets = join(publicDirectory, 'modulos')
const staticPages = join(publicDirectory, 'secciones')
const downloads = join(publicDirectory, 'descargas')
for (const generated of [publicAssets, staticPages, downloads]) {
  rmSync(generated, { recursive: true, force: true })
  mkdirSync(generated, { recursive: true })
}

for (const entry of readdirSync(modules, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const name = entry.name
  const directory = join(modules, name)
  const assets = join(directory, 'assets')
  const archive = join(downloads, name + '.zip')
  if (existsSync(join(directory, 'index.html'))) {
    // Las páginas autónomas conservan sus rutas relativas y su propio documento HTML.
    cpSync(directory, join(staticPages, name), {
      recursive: true,
      filter: (path) => !path.endsWith('.DS_Store') && !path.endsWith('.md'),
    })
  } else if (existsSync(assets)) {
    cpSync(assets, join(publicAssets, name), { recursive: true })
  }
  execFileSync('zip', ['-q', '-r', archive, name, '-x', '*/.DS_Store'], { cwd: modules })
}

// Catálogo de Material Symbols Rounded y su licencia, disponible también sin conexión.
execFileSync('zip', ['-q', '-r', join(downloads, 'iconos-mide.zip'), 'iconos', '-x', '*/.DS_Store'], {
  cwd: join(publicDirectory, 'sistema'),
})

// Paquete de redes separado de Material Symbols para incluir sus fuentes de marca.
execFileSync('zip', ['-q', '-r', join(downloads, 'redes-mide.zip'), 'redes', '-x', '*/.DS_Store'], {
  cwd: join(publicDirectory, 'sistema'),
})
