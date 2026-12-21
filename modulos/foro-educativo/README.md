# Foro Educativo del MIDE · Especialidad 2027

[Ver la sección](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/foro-educativo/) · [Descargar el módulo](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/foro-educativo.zip)

Versión 3.0.0 para el Home, por Diseño Web y Multimedia del MIDE. Para consultar la demostración local, descomprime el ZIP y abre `MIDE-Foro-Educativo.html`. Conserva junto al HTML el archivo `foro.css` y la carpeta `assets/`.

## Cómo recorrer la sección

El nombre de la **Especialidad en Indicadores Macroeconómicos de Coyuntura** encabeza la sección sobre un fondo claro y liso. Todos los textos usan Sharp Grotesk Book 20 con peso 400. La Manita te acompaña a medida que desplazas la página.

1. La Manita señala las **respuestas** a la pregunta sobre inflación y precios. Puedes elegir una, cambiarla o pasar directamente al ejemplo.
2. El párrafo se colorea palabra por palabra mientras la lupa recorre la gráfica. La Manita te indica dónde **cambiar la tasa de inflación** para calcular cuánto costaría una canasta de $100 al cabo de un año. Las tasas son ilustrativas.
3. Al terminar de llenar el párrafo, aparece el **programa** con el contenido de los dos semestres, los datos del curso y la semblanza del Dr. Jonathan Heath, coordinador académico. La Manita señala los enlaces para iniciar la solicitud o pedir informes por WhatsApp. Puedes editar el mensaje antes de enviarlo.

## Integración en el Home

Coloca el componente a todo el ancho, después del encabezado principal. Mantén el desplazamiento de la página y evita contenedores intermedios con desplazamiento propio. El módulo considera la cabecera `[data-header-root]` y el menú fijo `button[aria-label="Abrir menú"]` cuando existen.

```tsx
import { ForoEducativo } from './foro-educativo/ForoEducativo'
import { especialidad } from './foro-educativo/contenido'

<ForoEducativo id="foro-educativo" assets="/modulos/foro-educativo" contenido={especialidad} />
```

Conserva `ForoEducativo.tsx`, `movimiento.ts`, `contenido.ts`, `foro.css` y `assets/` juntos. El CSS carga la fuente mediante una ruta relativa. Sirve las imágenes en la ruta indicada por `assets`, incluido el prefijo del sitio y sin diagonal final. Asigna un `id` único a cada instancia. Los enlaces a las escenas usan los sufijos `-pregunta`, `-indicadores` y `-programa`.

La biblioteca utiliza Next.js 15.5.18 y React y React DOM 19.1.7, bajo licencia MIT. El movimiento usa CSS y las API del navegador. La secuencia de Blender consta de 49 imágenes WebP. Los cuadros adicionales se solicitan al avanzar, con hasta cuatro descargas simultáneas. Desde la raíz de la biblioteca, ejecuta `pnpm run check:types` para revisar los tipos y `pnpm run build` para generar la página y el ZIP.

## Campos propuestos para Payload

Usa el objeto `especialidad` de `contenido.ts` como contenido inicial. Sus campos son obligatorios para el componente.

| Campos | Tipo y uso |
| --- | --- |
| `pregunta`, `segundaLinea`, `lectura` | Textos de la pregunta y la explicación. Si cambia el tema, revisa también las opciones, las respuestas y el cálculo en el código. |
| `titulo` | Nombre del programa. El componente agrega «Especialidad en». |
| `coordinador`, `perfil` | Nombre con tratamiento y semblanza breve. Si cambia la persona, actualiza `assets/heath.webp`. |
| `inicio`, `dias`, `horario`, `duracion`, `modalidad`, `sede` | Textos de la ficha académica. |
| `semestres` | Lista ordenada de grupos con `titulo` y `texto`. |
| `admision`, `whatsapp`, `mensaje` | URL HTTPS, teléfono internacional con solo dígitos y texto inicial del mensaje. |

## Accesibilidad

Desplaza la página en ambos sentidos para avanzar o volver a una escena. Los lectores de pantalla reciben el párrafo completo y anuncian la respuesta a cada elección. El control de inflación admite las flechas del teclado. El programa aparece en la misma página al terminar la lectura.

Con movimiento reducido, ahorro de datos detectado o espacio insuficiente, las escenas aparecen en lectura continua. Sin JavaScript se conservan la explicación, el programa, la semblanza del coordinador y los enlaces al micrositio y a WhatsApp.

## Fuentes y créditos

Los datos académicos y el perfil del coordinador proceden del [micrositio oficial del Foro Educativo](https://www.foroeducativomide.com/especialidad-indicadores2027). El retrato en WebP procede del [PNG oficial del Dr. Jonathan Heath](https://static.wixstatic.com/media/36cd44_c7769f8df7514e128b6b2214b5d51244~mv2.png). El ejemplo de precios se apoya en la definición de inflación del [Banco de México](https://www.banxico.org.mx/footer-es/preguntas-frecuentes-dudas-ba.html).

La Manita adapta el SVG de [2x1 en el MIDE](../2x1/) a la paleta de la Especialidad. La gráfica y las fichas se modelaron para esta sección. La marca, el retrato y la tipografía Sharp Grotesk 20 conservan los derechos de sus respectivos titulares.
