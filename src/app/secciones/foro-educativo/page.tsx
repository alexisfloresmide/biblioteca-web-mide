import type { Metadata } from 'next'
import { ForoEducativo } from '../../../../modulos/foro-educativo/ForoEducativo'
import { publicAssetPath } from '../../../library/asset-path'

export const metadata: Metadata = {
  title: 'Foro Educativo · Especialidad 2027',
  description: 'Conoce la Especialidad en Indicadores Macroeconómicos de Coyuntura del MIDE. Dos semestres presenciales en el Centro Histórico de la Ciudad de México.',
}

export default function ForoPage() {
  return (
    <main>
      <ForoEducativo assets={publicAssetPath('/modulos/foro-educativo')} />
    </main>
  )
}
