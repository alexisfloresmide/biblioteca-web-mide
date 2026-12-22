import type { Metadata } from 'next'
import { Pagina404 } from '../../modulos/404/Pagina404'
import { publicAssetPath } from '../library/asset-path'
import { controlCss } from '../sistema/buttonStyles'
import { tokens, typeCss } from '../sistema/foundations'

export const metadata: Metadata = {
  icons: { icon: publicAssetPath('/modulos/404/pilon-48.webp') },
  title: { absolute: '404 · Página no encontrada | MIDE' },
  description: 'No encontramos esta página. Pilón te ayuda a volver al inicio del Museo Interactivo de Economía.',
}

export default function NotFound() {
  return (
    <>
      <style>{tokens + typeCss + controlCss}</style>
      <Pagina404 assets={publicAssetPath('/modulos/404')} />
    </>
  )
}
