import type { Metadata } from 'next'
import { libraryPages } from '../library/catalog'
import { publicAssetPath } from '../library/asset-path'
import { Artwork } from '../sistema/Artwork'
import styles from './catalog.module.css'

export const metadata: Metadata = {
  title: 'Biblioteca web MIDE',
  description: 'Índice de páginas y módulos descargables del MIDE.',
}

export default function LibraryPage() {
  return (
    <main className={styles.library}>
      <header className={styles.masthead}>
        <img src={publicAssetPath('/brand/mide.svg')} alt="MIDE" width={104} height={32} />
      </header>

      <h1>Biblioteca web</h1>
      <p className={styles.intro}>Páginas del MIDE y sus módulos descargables.</p>

      <a className={styles.guide} href={publicAssetPath('/sistema-de-diseno/')}>
        <div>
          <h2>Sistema de diseño</h2>
          <p>Colores, tipografía, iconos y componentes con CSS.</p>
          <span>Abrir sistema <span aria-hidden="true">↗</span></span>
        </div>
        <Artwork />
      </a>

      <div className={styles.pages}>
        {libraryPages.map((page) => (
          <section key={page.slug} className={styles.page} aria-labelledby={`pagina-${page.slug}`}>
            <div className={styles.pageHeading}>
              <h2 id={`pagina-${page.slug}`}>{page.title}</h2>
              <a className={styles.textLink} href={publicAssetPath(page.href)} aria-label={`Ver página: ${page.title}`}>
                Ver página
              </a>
            </div>
            <ul className={styles.modules}>
              {page.modules.map((module) => (
                <li key={module.slug} className={styles.module}>
                  <h3>{module.title}</h3>
                  <div className={styles.actions}>
                    <a className={styles.textLink} href={module.folderUrl} aria-label={`Ver carpeta de ${module.title}`}>
                      Ver carpeta
                    </a>
                    <a
                      className={styles.download}
                      href={module.downloadUrl}
                      aria-label={`Descargar ${module.title} en ZIP`}
                      download
                    >
                      Descargar ZIP
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  )
}
