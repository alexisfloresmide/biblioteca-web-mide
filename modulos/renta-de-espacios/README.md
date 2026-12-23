# Renta de espacios

[Explorar el recorrido](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/renta-de-espacios/)

El recorrido de 14 vistas empieza frente a un pendón del MIDE en Tacuba 17. La cámara se aleja para mostrar la esquina de Tacuba y Bolívar, se acerca al portón y atraviesa el zaguán. Al elevarse sobre la fuente, descubre el plano de la planta baja. Del dibujo surgen las arcadas del Claustro Principal y las cotas aproximadas del patio.

Las ventanas iluminadas del Claustro enmarcan los montajes de boda, conferencia y cóctel. En la **vista 09/14** se despliega la **velaria retráctil** sobre el patio. El recorrido vuelve a un único plano del edificio. La cámara se acerca a la zona señalada y allí toma volumen la Sala Aristóteles.

Las mesas del taller se retiran y las sillas se alinean a ambos lados del pasillo para la presentación editorial. Se monta la tarima y se despliega la pantalla. La cámara atraviesa la proyección y regresa al patio iluminado.

## Uso

- Desplázate por la página o arrastra la barra de tiempo para construir o desmontar cada escena. Las flechas permiten avanzar por capítulos. Arrastra en horizontal sobre la maqueta para girarla.
- El portón se abre automáticamente al acercarte y se cierra al cruzar el zaguán. Retrocede para ver el movimiento en sentido inverso.
- Al cambiar de evento, las mesas y sillas se desplazan sobre el piso y aparecen o se desvanecen gradualmente. Para ver cómo se recoge la velaria, retrocede desde la vista 09/14 hacia **Cóctel**.
- Pulsa **Reproducir** para ver el recorrido completo en unos 94 segundos. Puedes pausarlo en cualquier punto, volver a controlar la cámara y reanudar desde ahí.
- Abre **Espacios y eventos** para ir directamente a un montaje. Pulsa el icono de información junto al aforo para consultar las dimensiones y los servicios del recinto.
- **Ver fotos** abre imágenes del museo y de eventos reales. Dentro de la galería funcionan las flechas izquierda y derecha. Esc cierra el diálogo.
- **Cotizar evento** prepara un correo para mievento@mide.org.mx. El visitante revisa y envía la solicitud desde su aplicación de correo. La página no guarda los datos ni confirma una reserva.

## Instalación

Sirve esta carpeta por HTTP o HTTPS conservando sus rutas relativas. Para verla localmente, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` desde aquí y abre [la vista local](http://127.0.0.1:8000/). Al compilar la biblioteca se generan la sección autónoma y el ZIP.

## Sistema de diseño

La portada, el recorrido, los beneficios, las preguntas y los diálogos comparten la [guía web del MIDE](https://alexisfloresmide.github.io/biblioteca-web-mide/sistema-de-diseno/). La sección usa Sharp Grotesk 20 en Book para lectura, Medium para acciones y SemiBold para los títulos principales. Los iconos Material Symbols Rounded están incluidos en el HTML con su [licencia](assets/licencia-iconos.txt). Las fuentes, los iconos y las reglas del sistema se sirven desde el propio módulo.

Desde la raíz de la biblioteca, ejecuta `node scripts/sincronizar-renta.mjs` al actualizar las fuentes, los símbolos o los componentes del sistema. Guarda los cambios generados junto con el módulo. La opción `--check` compara los archivos sin modificarlos. Evita editar `sistema.css` directamente. Las reglas específicas de la cámara están en `estilos.css`, las de los paneles en `dialogos.css` y las de las secciones de lectura en `informacion.css`.

Los planos en WebGL interpretan el papel, las líneas y los acentos a partir de Blanco Hueso, Noche y Verde MIDE. El visor mide de nuevo el plano táctil y el espacio disponible para la maqueta al cambiar el tamaño del texto. Los botones con barrido mantienen una copia decorativa del rótulo, oculta para lectores de pantalla. Al cambiar una etiqueta durante el recorrido se actualizan ambas capas.

## Superficies pendientes de confirmación

La [página 9 del folleto](https://www.mide.org.mx/api/files/file/Brochure_Renta_de_Espacios_MIDE.pdf#page=9) muestra las plantas sin cotas. Se estimó la escala comparando el contorno con el predio de Tacuba y Bolívar en los [datos catastrales de la Ciudad de México](https://sig.cdmx.gob.mx/datos/descarga). Se redondearon las longitudes y las áreas por separado.

- **Claustro Principal, aproximadamente 460 m²**. Se tomó el patio central de unos 21.5 × 21.5 m, incluida la fuente y sin los corredores.
- **Sala Aristóteles, aproximadamente 72 m²**. Se tomó como referencia el recinto de unos 12 × 6 m rotulado «Auditorio I». Eventos debe confirmar la equivalencia y las medidas. El plano interactivo señala esa ubicación provisional.

Estas cifras orientan la elección del espacio. Para contratar o preparar un montaje, confirma la superficie útil con Eventos. Cuando lleguen las medidas, actualiza `m2`, `lados` y `nota` en `espacios.js`, y revisa la zona de cada plano en `estilos.css` y `planos.js`. La tarima es equipo opcional.

## Edición

- `espacios.js` contiene los textos, fichas y fotografías de cada etapa. Los datos se basan en la [página de renta del MIDE](https://www.mide.org.mx/renta-de-espacios) y el [folleto del museo](https://www.mide.org.mx/api/files/file/Brochure_Renta_de_Espacios_MIDE.pdf). Para la Sala Aristóteles se usa el aforo de la página vigente.
- Los modelos de Blender, el dibujo y las distribuciones son ilustrativos. El número de sillas dibujadas no determina el aforo. La web superpone el logotipo institucional a la tela de los pendones y a la placa del museo.
- `recorrido.js` coordina el desplazamiento, la navegación accesible, las fotografías y el correo. `estilos.css` controla el encuadre del texto, los diálogos y el llenado de los botones de izquierda a derecha al pasar el cursor o navegar con el teclado.
- `titulos.js` anima las letras con GSAP. `camara.js` define el recorrido y sincroniza la perspectiva con el plano. `planos.js` proyecta los SVG y traza las aristas extraídas de cada modelo en `assets/claustro.bin` y `assets/sala.bin`. Al sustituir los modelos hay que volver a exportar esos contornos.
- `visor.js` coordina las escenas 3D y la proyección en vivo del patio. `luz.js` controla los materiales, la iluminación y el paso de maqueta a espacio.
- `fachada.js` hace girar las hojas del portón sobre los nodos `HojaIzquierda_MIDE` y `HojaDerecha_MIDE` del GLB. Los pendones están tensos entre dos barras. Los carteles de las vitrinas y las decoraciones son ilustrativos.
- La planta baja y la planta superior del [folleto del MIDE](https://www.mide.org.mx/api/files/file/Brochure_Renta_de_Espacios_MIDE.pdf#page=9) sirven de guía junto con las fotos de la institución y el inicio del video del museo. En Tacuba hay cinco vanos altos, ocho ventanas bajas y el portón. Sobre Bolívar hay trece ejes superiores y se alternan vitrinas y carpinterías en planta baja. El último cierre de madera se modeló contra un muro ciego. `vitrinas.js` contiene las coordenadas que exporta Blender para los carteles.
- El andador junto al museo queda por debajo de la banqueta. Las rampas de los [extremos de Tacuba](https://www.google.com/maps/@?api=1&map_action=pano&pano=Vwf4r5mrLGVU81CwTpUBDg&heading=129&pitch=-7&fov=75) y [Bolívar](https://www.google.com/maps/@?api=1&map_action=pano&pano=NcTYMeDbBjUsiA7Z0bRdJw&heading=270&pitch=-9&fov=75) y el rebaje en la esquina son interpretaciones visuales. La diferencia de altura se estimó con la [ficha del INAH](https://catalogonacionalmhi.inah.gob.mx/consulta_publica/detalle/85108). Las pendientes, anchos y recorridos de acceso requieren comprobación en sitio.
- `tacuba.js`, `arbolado.js`, `vecinos.js` y `calle.js` recrean el entorno con geometría propia de Three.js. Para situar los edificios vecinos, los postes y los árboles se consultaron las vistas de [Tacuba](https://www.google.com/maps/@?api=1&map_action=pano&pano=YiTZT88jpRrkLWDUhBGOEw&heading=251.28&pitch=13.78&fov=75) y [Bolívar](https://www.google.com/maps/@?api=1&map_action=pano&pano=PX2jzBGyNBJ1-WG7WV3oRg&heading=327.47&pitch=24.21&fov=75) de octubre de 2024 en Google Street View. La reconstrucción es aproximada y el recorrido no incluye fotografías de Google.
- `exterior.js` aplica el microrrelieve del tezontle y la cantera de Bolívar (`assets/piedra.webp`). La sombra de contacto se calcula sobre los dos alzados de `fachada.glb` y se guarda en `assets/fachada-ambiente.webp`. Si cambia la geometría, vuelve a generar ese mapa y las portadas horizontal y vertical.
- La luz del sol y el sombreado de las copas comparten dirección. Para los cristales se calculan dos vistas de las calles al cargar la escena. Luego cada ventana refleja su entorno según la posición de la cámara. El sol y la vegetación son interpretaciones visuales.
- `velaria.js` anima la lona, los arcos y los carros que se desplazan por las guías del Claustro. Para ajustar el momento en que se despliega, revisa también el encuadre en `camara.js`.
- `montajes.js` anima las mesas, las sillas, los centros de mesa, las barras y las luminarias del patio. `asientos.js` lee los puntos de colocación de la sala en el GLB. `sala.js` mueve los muebles, dirige los giros de cada silla y despliega la pantalla. `fundidos.js` regula la visibilidad de las piezas durante los cambios de montaje en ambos espacios.
- `texturas.js` aplica el relieve y las vetas de `assets/grano.webp`. `optica.js` calcula los reflejos de la fuente y de la duela, las sombras de contacto y la respuesta de la cámara a la luz. Las sombras bajo los muebles siguen a cada pieza durante el cambio de montaje. `assets/sala-sombras.webp` guarda la sombra de cada distribución de la sala. Hay que regenerarla si se mueve el mobiliario en Blender.
- `lib/` incluye [Three.js](https://threejs.org/) con GLTFLoader, [Meshoptimizer](https://github.com/zeux/meshoptimizer) y [GSAP](https://gsap.com/) con ScrollTrigger. Se sirven desde el mismo sitio. El primer fotograma del modelo se sirve en AVIF con alternativa WebP. Three.js, los tres espacios y los personajes se cargan por etapas al iniciar el recorrido. El interior se dibuja al cambiar la vista. Sin WebGL 2, con ahorro de datos o si falla el modelo se mantienen las fotografías y los controles. Con movimiento reducido se presentan vistas fijas.

## Vida en Tacuba y Bolívar

- `ciudad.js` distribuye a los peatones, sigue las pendientes y reserva el paso del portón. Las rutas de calle usan un reloj independiente del desplazamiento de la cámara. La distancia recorrida marca el paso de cada persona. La entrada y salida por el zaguán se coordinan con la apertura de las hojas.
- `personas.js` mezcla marcha y descanso. Cada agarre orienta la palma y los dedos en relación con la cámara, el teléfono o el manubrio. El movimiento fino de muñecas y falanges se atenúa entre 8 y 13 metros. Los pies de la ciclista siguen los pedales de `trafico.js`.
- `rostros.js` mueve los huesos de la cara en los modelos existentes. Los párpados, las cejas, los labios y la mirada acompañan la acción. El detalle facial disminuye entre 7 y 12 metros y recupera la posición de reposo al salir de esa zona.
- `visor.js` reúne los gestos, los cambios de escena y el avance de la cámara en un solo dibujo por cuadro. Al pausar o arrastrar el control de tiempo, `recorrido.js` sincroniza la reproducción y el desplazamiento manual. En `camara.js` la curva de aproximación al portón termina con la velocidad a la que empieza la toma del patio.
- `brisa.js`, `arbolado.js`, `exterior.js` y `tacuba.js` animan las aves, el follaje, las sombras y el cielo. Durante las pausas de la cámara, el exterior se actualiza a un máximo aproximado de 30 cuadros por segundo. El movimiento se suspende en interiores, al abrir un diálogo, al ocultar la pestaña o con la preferencia de movimiento reducido.
- Las doce personas de [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) tienen proporciones, ropa y esqueletos propios. Cuatro incorporan capturas de marcha del [Open Motion Project de ACCAD / The Ohio State University](https://accad.osu.edu/research/motion-lab/mocap-system-and-data). Se conservan la [licencia MIT](assets/gente/LICENSE.txt) y los [créditos de las adaptaciones, incluidas las que usan CC BY 3.0](assets/gente/CREDITOS.txt).
- `assets/gente/` contiene dos variantes con compresión Meshopt. El visor carga doce archivos en escritorio u once con sufijo `-m` para pantalla pequeña o puntero grueso. Cada archivo comparte esqueleto y textura entre tres niveles de detalle que cambian con la distancia. Las personas fuera de cámara no recalculan sus poses. Si falla la descarga de un modelo, se omiten sólo sus personajes. Las rutas y los gestos son una recreación ilustrativa.

## Beneficios de rentar en el MIDE

[Ver las cuatro animaciones](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/renta-de-espacios/#beneficios). La sección se encuentra después de la vista 14 y al inicio del menú «Espacios y eventos». Cada tarjeta enlaza a una vista del recorrido o al formulario de cotización.

Los collages combinan fotografías de los espacios y recortes del Foro Educativo del MIDE con ilustraciones animadas en After Effects. En `assets/beneficios/` cada JSON de Lottie incluye sus imágenes WebP. El WebP separado del mismo nombre es el primer fotograma exportado con fondo transparente. Al reproducir el JSON se omite la capa «Papel» para que ambas versiones usen el mismo color de fondo de `informacion.css`. Conserva ambos archivos al sustituir una pieza.

`beneficios.js` carga el reproductor local [lottie-web](https://github.com/airbnb/lottie-web) 5.13.0, versión SVG ligera ([licencia MIT](lib/lottie-LICENSE.txt)), cuando las tarjetas se acercan a la pantalla. Las piezas son cuadradas y se repiten en bucle mientras están a la vista. Se detienen fuera de la pantalla, al ocultar la pestaña o al abrir un diálogo. Con movimiento reducido o ahorro de datos se muestra la portada estática.

## Preguntas, accesibilidad y vista previa social

[Preguntas frecuentes](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/renta-de-espacios/#preguntas-frecuentes) se puede abrir desde el índice y desde Beneficios. Cada pregunta tiene su propio enlace. Por ejemplo, [aforo del Claustro](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/renta-de-espacios/#aforo-claustro). El contenido se sirve en HTML con `details` y `summary`. Al editar una respuesta en `index.html`, actualiza también su entrada con el mismo identificador en `FAQPage.mainEntity` del JSON-LD. La ubicación y el transporte se basan en [Ven al MIDE](https://www.mide.org.mx/ven-al-mide).

La portada y los collages tienen sus textos alternativos en `index.html`. En `espacios.js`, `fotos` separa la descripción visual (`alt`) del pie de la galería (`pie`) y `etapas` describe los planos y cada vista 3D. La imagen de respaldo y el modelo se alternan también para lectores de pantalla.

La tarjeta social usa `assets/renta-de-espacios-mide.jpg` (1200 × 630), con la fotografía del Claustro, el logo y Sharp Grotesk del MIDE. Al migrar la sección a otro dominio, sustituye la base `https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/renta-de-espacios/` en la URL canónica, Open Graph, X y los datos estructurados de `index.html`. Conserva las direcciones absolutas y los identificadores de las preguntas.
