import { publicAssetPath } from './asset-path'

type LibraryModule = {
  slug: string
  title: string
  folderUrl: string
  downloadUrl: string
}

type LibraryPage = {
  slug: string
  title: string
  href: string
  modules: readonly LibraryModule[]
}

const repository = 'https://github.com/alexisfloresmide/biblioteca-web-mide'

export const libraryPages: readonly LibraryPage[] = [
  {
    slug: '2x1',
    title: '2x1 en el MIDE',
    href: '/secciones/2x1/',
    modules: [
      {
        slug: '2x1',
        title: 'Home · Promoción de fin de año',
        folderUrl: repository + '/tree/main/modulos/2x1',
        downloadUrl: publicAssetPath('/descargas/2x1.zip'),
      },
    ],
  },
  {
    slug: '404',
    title: '404 · Página no encontrada',
    href: '/secciones/404/',
    modules: [
      {
        slug: '404',
        title: 'Pilón interactivo en 3D',
        folderUrl: repository + '/tree/main/modulos/404',
        downloadUrl: publicAssetPath('/descargas/404.zip'),
      },
    ],
  },
  {
    slug: 'dia-nu',
    title: 'Día Nu en el MIDE',
    href: '/secciones/dia-nu/',
    modules: [
      {
        slug: 'dia-nu',
        title: 'Día Nu',
        folderUrl: repository + '/tree/main/modulos/dia-nu',
        downloadUrl: publicAssetPath('/descargas/dia-nu.zip'),
      },
    ],
  },
  {
    slug: 'epic-life',
    title: 'Epic Life',
    href: '/secciones/epic-life/',
    modules: [
      {
        slug: 'epic-life',
        title: 'Recorrido interactivo en 3D',
        folderUrl: repository + '/tree/main/modulos/epic-life',
        downloadUrl: publicAssetPath('/descargas/epic-life.zip'),
      },
    ],
  },
  {
    slug: 'foro-educativo',
    title: 'Foro Educativo',
    href: '/secciones/foro-educativo/',
    modules: [
      {
        slug: 'foro-educativo',
        title: 'Home · Especialidad en Indicadores Macroeconómicos de Coyuntura 2027',
        folderUrl: repository + '/tree/main/modulos/foro-educativo',
        downloadUrl: publicAssetPath('/descargas/foro-educativo.zip'),
      },
    ],
  },
  {
    slug: 'renta-de-espacios',
    title: 'Renta de espacios',
    href: '/secciones/renta-de-espacios/',
    modules: [
      {
        slug: 'renta-de-espacios',
        title: 'Recorrido 3D · Claustro Principal y Sala Aristóteles',
        folderUrl: repository + '/tree/main/modulos/renta-de-espacios',
        downloadUrl: publicAssetPath('/descargas/renta-de-espacios.zip'),
      },
    ],
  },
]
