# 404 · Página no encontrada

[Ver la página](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/404/) · [Descargar el módulo](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/404.zip)

Pilón ocupa el lugar del cero. Al mover el cursor sobre el 404, la alcancía mira hacia el puntero. Un clic o un toque en Pilón o en «¡Gírame!» lo hace saltar y dar una vuelta. Con teclado, usa Tab y pulsa Intro o Espacio. «Volver al inicio del MIDE» abre [el sitio del museo](https://www.mide.org.mx/).

## Integración en el sitio

La biblioteca usa Next.js 15, React 19, Three.js 0.180.0 y @types/three 0.180.0. Instala las dependencias en el proyecto que reciba el módulo y conserva juntos `Pagina404.tsx`, `pagina404.css` y `pilon.ts`. Copia el contenido de `assets/` a `public/modulos/404/`. Carga la [hoja del sistema de diseño](https://alexisfloresmide.github.io/biblioteca-web-mide/sistema/mide.css) en el layout si el sitio todavía no la incluye.

En el archivo `app/not-found.tsx` del sitio, importa el componente desde su ubicación y úsalo a todo el ancho. El componente ya incluye el elemento `main` y el título `h1`.

```tsx
import { Pagina404 } from '../modulos/404/Pagina404'

export default function NotFound() {
  return <Pagina404 assets="/modulos/404" inicio="/" />
}
```

- `assets` debe comenzar en la raíz del sitio, incluir el prefijo del despliegue y omitir la diagonal final. Así los recursos se encuentran también desde rutas rotas con varios niveles. El enlace `inicio` apunta de forma predeterminada a https://www.mide.org.mx/.
- El encabezado del sitio queda fuera del componente. El espacio superior sigue las medidas de Día Nu y 2x1, con mínimos aproximados de 116 px en 1440 × 900, 122 px en 768 × 1024, 92 px en 390 × 844 y 54 px en 375 × 667. Si la cabecera fija o adhesiva `[data-header-root]` es más alta, se respeta su altura. Se reserva por separado el espacio del botón fijo `button[aria-label="Abrir menú"]` y de las áreas seguras del dispositivo.
- En el servidor conserva el estado HTTP 404 y la dirección solicitada. La ruta de demostración devuelve 200 para que se pueda compartir. En la biblioteca ambas vistas usan `src/app/not-found.tsx` y los estilos de `src/sistema/`. El comando `pnpm run build` genera `out/404.html` para GitHub Pages y el ZIP para integración.

## Recursos y accesibilidad

`pilon.glb` es una versión para web del modelo de Pilón del MIDE con oclusión ambiental en los vértices y compresión Meshopt. Se carga con GLTFLoader de Three.js. El visor dibuja cuando cambia el tamaño, el puntero o la animación. Si se activa el ahorro de datos o el movimiento reducido, no hay JavaScript o WebGL 2, o falla el modelo, se conserva `pilon.webp` y se oculta el control de giro. El mensaje y el enlace funcionan desde el HTML inicial.

Los cuatros y las monedas son renders de Blender con Sharp Grotesk 20. La flecha del botón usa Material Symbols Rounded de Google, con licencia Apache 2.0 en `Material-Symbols-LICENSE.txt`.
