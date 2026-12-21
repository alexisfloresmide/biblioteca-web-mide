# Biblioteca web MIDE

[Índice de páginas y módulos](https://alexisfloresmide.github.io/biblioteca-web-mide/).

| Página | Módulo | Archivos |
| --- | --- | --- |
| [2x1 en el MIDE](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/2x1/) | Home · Promoción de fin de año | [Carpeta](modulos/2x1) · [Descargar ZIP](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/2x1.zip) |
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
