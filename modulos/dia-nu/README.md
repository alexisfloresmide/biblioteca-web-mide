# Día Nu en el MIDE

Módulo en React con estilos CSS y secuencia WebP. [Ver página](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/dia-nu/).

Importa `DiaNuSection` y usa el contenido de ejemplo de `content.ts`. Sirve `assets/` en `/modulos/dia-nu/` o pasa las rutas públicas del proyecto en la prop `assets`.

```tsx
import { DiaNuSection } from './DiaNuSection'
import { diaNuAssets, diaNuDemo } from './content'

<DiaNuSection id="dia-nu" content={diaNuDemo} assets={diaNuAssets} />
```

El módulo sirve Nu Sans Display desde `assets/fonts/`, con Regular 400, Medium 500 y Semibold 600 en formato WOFF2. El navegador descarga las fuentes que necesita y usa Arial durante la carga. Si el sitio anfitrión ya sirve Nu Sans Display, puede indicar su familia mediante `--font-nu-sans-display`.

La secuencia usa Canvas 2D. [Ubicación del MIDE](https://www.mide.org.mx/ven-al-mide).

## Animación del croquis

La composición vectorial de seis segundos, creada en After Effects y exportada con Bodymovin 5.12.2, transforma el logotipo de la colaboración Nu–MIDE en el pin del Museo Interactivo de Economía. Los rótulos se trazaron con Nu Sans Display. El archivo [Lottie](assets/tacuba-allende-nu-lottie.json) y el [fotograma estático](assets/tacuba-allende-nu-poster.webp) se incluyen en el ZIP.

El croquis sitúa el museo al poniente de Metro Allende y muestra el tramo por la calle de Tacuba. [Ubicación de Metro Allende](https://www.mexicocity.cdmx.gob.mx/venues/metro-allende/).

Instala `lottie-web@5.13.0` en el proyecto que integre el módulo. La variante ligera se carga cuando la tarjeta entra en pantalla. El loop arranca automáticamente al entrar en pantalla y se pausa al salir. Con la preferencia de movimiento reducido se muestra el fotograma del croquis.

## Calendario del bento

El [calendario](assets/calendario-hoja-blanca.webp) se renderizó en Blender con hoja blanca, tipografía morada y materiales del proyecto de la caja y el boleto en el soporte. Se exportó como WebP con transparencia. La fecha y el horario también aparecen como texto en la tarjeta.
