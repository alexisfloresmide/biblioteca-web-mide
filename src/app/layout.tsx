import { fontFaces } from '../sistema/foundations'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Biblioteca web MIDE', template: '%s · Biblioteca web MIDE' },
  description: 'Biblioteca de componentes, secciones y páginas del Museo Interactivo de Economía.',
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-MX">
      <head>
        <style>{fontFaces(process.env.NEXT_PUBLIC_BASE_PATH || '')}</style>
      </head>
      <body>{children}</body>
    </html>
  )
}
