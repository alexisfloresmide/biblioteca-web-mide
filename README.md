# Biblioteca web MIDE

[Índice de páginas y módulos](https://alexisfloresmide.github.io/biblioteca-web-mide/).

## Sistema de diseño

[Consultar la guía interactiva](https://alexisfloresmide.github.io/biblioteca-web-mide/sistema-de-diseno/) · [Hoja de estilos](https://alexisfloresmide.github.io/biblioteca-web-mide/sistema/mide.css) · [Descargar iconos](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/iconos-mide.zip) · [Descargar símbolos sociales](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/redes-mide.zip)

La documentación se mantiene en `src/sistema/`. Las variables y el cálculo WCAG están en `foundations.ts`. Las reglas de los componentes en `stylesheet.ts` se usan en las demos y se exportan con Next en `/sistema/mide.css`. No edites la copia de `out/`.

Para reutilizar los estilos, carga `mide.css` y copia el código del ejemplo. Las clases y variables llevan el prefijo `mide-`. La hoja descargable enlaza los ocho WOFF2 de Sharp Grotesk en la Biblioteca mediante URL absolutas. La página carga los mismos archivos con la ruta base del despliegue, sin depender de las fuentes instaladas. Anchos y pesos disponibles en `foundations.ts` para Sharp 15 (300, 400, 600), 20 (400, 500, 600, 700) y 25 (400). Roc Grotesk y Verdana Pro se muestran como referencias gráficas del manual, p. 25.

En los ejemplos interactivos, copia también el HTML y el JavaScript disponibles. Los ejemplos HTML enlazan los recursos de la Biblioteca. Para usar los iconos sin conexión, conserva la licencia y sustituye la URL del SVG por su ruta en la carpeta `iconos/` del ZIP. La guía incluye variantes y estados de botones, pestañas, tarjetas, acordeones, paginación, tablas filtrables y diálogos.

En la versión 1.2 la escala utiliza 400 para lectura, 500 para controles y títulos de H3 a H6, y 600 para H1 y H2. El probador conserva el 700. En [Lectura y foco](https://alexisfloresmide.github.io/biblioteca-web-mide/sistema-de-diseno/#lectura) puedes simular los ajustes de espaciado de WCAG y probar el texto al 200 %.

El hover de botón predeterminado cambia de color al instante. Las variantes de color gradual, circular y barrido son opcionales. Copia el HTML de la variante elegida para incluir la capa del relleno. Los enlaces cambian el grosor del subrayado. [Motion design](https://alexisfloresmide.github.io/biblioteca-web-mide/sistema-de-diseno/#movimiento) genera CSS para cinco transiciones, con duración y curva configurables. La cámara lenta solo modifica la vista previa.

El paquete de Material Symbols contiene 90 pares de contorno y relleno. Google conserva 38 trazados en ambas variantes. Los doce símbolos sociales se incluyen en un paquete separado, con referencias de color de una tinta y los enlaces a las guías de cada marca en `redes/fuentes.txt`. Las variantes de prueba se descargan individualmente desde la guía.

El Manual de marca MIDE 2026 prevalece para identidad, color y tipografía web. La retícula, los controles y los símbolos recuperan criterios del UI Kit y los componentes de Valtech. Las propuestas de adaptación están señaladas en la guía.

Después de `pnpm run build`, ejecuta `node --test scripts/check-sistema.mjs` para verificar las razones de contraste, la hoja publicada, las fuentes WOFF2 y los SVG.

## Páginas y módulos

| Página | Módulo | Archivos |
| --- | --- | --- |
| [2x1 en el MIDE](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/2x1/) | Home · Promoción de fin de año | [Carpeta](modulos/2x1) · [Descargar ZIP](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/2x1.zip) |
| [404 · Página no encontrada](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/404/) | Pilón interactivo en 3D | [Carpeta](modulos/404) · [Descargar ZIP](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/404.zip) |
| [Día Nu en el MIDE](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/dia-nu/) | Día Nu | [Carpeta](modulos/dia-nu) · [Descargar ZIP](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/dia-nu.zip) |
| [Epic Life](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/epic-life/) | Recorrido interactivo en 3D | [Carpeta](modulos/epic-life) · [Descargar ZIP](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/epic-life.zip) |
| [Foro Educativo](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/foro-educativo/) | Home · Especialidad en Indicadores Macroeconómicos de Coyuntura 2027 | [Carpeta](modulos/foro-educativo) · [Descargar ZIP](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/foro-educativo.zip) |
| [Renta de espacios](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/renta-de-espacios/) | Recorrido 3D · Claustro Principal y Sala Aristóteles | [Carpeta](modulos/renta-de-espacios) · [Descargar ZIP](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/renta-de-espacios.zip) |

Cada módulo tiene su propia carpeta en `modulos/`. Al iniciar o compilar la biblioteca se generan los ZIP en `public/descargas/`. Los módulos con un `index.html` propio se copian a `public/secciones/` para abrirlos a pantalla completa. Edita los originales en `modulos/` y vuelve a ejecutar el comando para actualizar las copias.

## Vista local

Node.js 24, pnpm y `zip`.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```
