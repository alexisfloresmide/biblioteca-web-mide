# 2x1 en el MIDE · Fin de año 2026–2027

[Ver la sección](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/2x1/) · [Descargar el módulo](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/2x1.zip)

Para revisar la sección sin conexión, abre `MIDE-2x1.html` en el navegador. Es una copia independiente que contiene los tres pasos del recorrido. Los boletos ilustran la promoción y sus códigos de barras son decorativos.

## Integrar en el Home

Conserva la carpeta `assets` junto a `promo.css`. El componente usa React, CSS y las API del navegador. Se probó con Next.js 15.5.18 y React 19.1.7.

```tsx
import { Promo2x1 } from './Promo2x1'
import { promocion } from './contenido'

<Promo2x1 id="mide-2x1" contenido={promocion} />
```

Colócalo después del hero, a todo el ancho disponible y fuera de contenedores con scroll propio. Contiene un H2, las instrucciones y la vigencia del 19 de diciembre de 2026 al 3 de enero de 2027. Los microdatos de la oferta se obtienen del HTML. La programación del bloque en producción corresponde al CMS.

El espacio superior sigue las reglas de [Día Nu](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/dia-nu/). La reserva mide aproximadamente 116 px en 1440 × 900, 122 px en 768 × 1024, 92 px en 390 × 844 y 54 px en 375 × 667. Cuando la cabecera fija o adhesiva del CMS ocupa más, el módulo usa su altura en lugar de la reserva. No hace falta añadir otra cabecera ni un margen extra. El botón fijo del menú se mide por separado. Con menos de 480 px de altura útil, la sección pasa a lectura continua. El módulo detecta la cabecera con `[data-header-root]` y el menú con `button[aria-label="Abrir menú"]`.

El botón [Comprar boletos en línea](https://boletos.mide.org.mx/) permanece visible en la misma posición durante las tres escenas. La flecha desaparece en la última y el recorrido termina con las instrucciones y la vigencia. Para cambiar el texto o destino, edita `boton` y `url` en `contenido.ts`. Si `url` está vacía, se omite el botón de compra. La flecha permite avanzar con clic, toque o teclado. Puedes recorrer la sección en ambas direcciones con el desplazamiento normal de la página. Con movimiento reducido, sin JavaScript o con muy poca altura disponible, se muestran todas las instrucciones en lectura continua.

Para integrar esta versión, incluye también `movimiento.ts`. El recorrido usa `ViewTimeline` cuando está disponible y `requestAnimationFrame` en los demás navegadores compatibles. Las manos y los boletos se animan con transformaciones y opacidad. La altura de la sección se mantiene estable cuando aparece o se oculta la barra del navegador móvil.

El arte adapta la mano de la plantilla vertical del MIDE «Versión 02 _ Instagram post». La campaña usa verde `#007951`, formas en `#00724A`, crema `#E4F4DC` y rosa `#F59BD4`. La mano usa rosa `#F59BD6` con contorno blanco. Para facilitar la lectura sobre rosa, los boletos y el botón usan tinta verde `#003E2A`. La sección sirve Sharp Grotesk 20 en WOFF2 en los pesos Medium, SemiBold y Bold. Marca, gráficos y tipografía pertenecen a sus respectivos titulares.
