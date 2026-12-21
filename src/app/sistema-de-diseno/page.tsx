import type { Metadata } from 'next'
import { System } from '../../sistema/System'

export const metadata: Metadata = {
  title: 'Sistema de diseño',
  description: 'Identidad, colores, contraste WCAG, tipografía y componentes interactivos con CSS para la web del MIDE.',
}

export default function Page() {
  return <System />
}
