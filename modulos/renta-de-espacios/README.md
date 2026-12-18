# Renta de espacios

[Explorar el recorrido](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/renta-de-espacios/)

El recorrido de 14 vistas empieza frente a un pendón del MIDE en Tacuba 17. La cámara abre el encuadre, se acerca al portón y atraviesa el zaguán. La fuente del Claustro se convierte en el dibujo de la planta baja al subir la cámara. Sobre el plano se levantan las arcadas y aparecen las cotas aproximadas. Aparecen los materiales, la luz y los montajes para boda, conferencia y cóctel. El patio vuelve al papel y se separan las dos plantas del edificio. En la Sala Aristóteles, las mesas del taller se retiran y las sillas se alinean a ambos lados del pasillo. Se monta la tarima de la presentación editorial y se despliega la pantalla. La cámara atraviesa la pantalla y regresa al patio iluminado.

## Uso

- Desplázate por la página o arrastra la barra de tiempo para construir o desmontar cada escena. Las flechas permiten avanzar por capítulos. Arrastra en horizontal sobre la maqueta para girarla.
- El portón se abre al acercarse y se cierra después de pasar. En **Del otro lado** también puedes pulsar **Cerrar portón** y **Abrir portón** para ver el giro de las hojas sin mover la cámara.
- Pulsa **Reproducir** para ver el recorrido completo en unos 91 segundos. Puedes pausarlo en cualquier punto, volver a controlar la cámara y reanudar desde ahí.
- Abre **Espacios y eventos** para ir directamente a un montaje. Pulsa los m² o el aforo para consultar las dimensiones y los servicios del recinto.
- **Ver fotos** abre imágenes del museo y de eventos reales. Dentro de la galería funcionan las flechas izquierda y derecha. Esc cierra el diálogo.
- **Cotizar evento** prepara un correo para mievento@mide.org.mx. El visitante revisa y envía la solicitud desde su aplicación de correo. La página no guarda los datos ni confirma una reserva.

## Instalación

Sirve esta carpeta por HTTP o HTTPS conservando sus rutas relativas. Para verla localmente, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` desde aquí y abre [la vista local](http://127.0.0.1:8000/). Al compilar la biblioteca se generan la sección autónoma y el ZIP.

## Superficies pendientes de confirmación

La [página 9 del folleto](https://www.mide.org.mx/api/files/file/Brochure_Renta_de_Espacios_MIDE.pdf#page=9) muestra las plantas sin cotas. Se estimó la escala comparando el contorno con el predio de Tacuba y Bolívar en los [datos catastrales de la Ciudad de México](https://sig.cdmx.gob.mx/datos/descarga). Se redondearon las longitudes y las áreas por separado.

- **Claustro Principal, aproximadamente 460 m²**. Se tomó el patio central de unos 21.5 × 21.5 m, incluida la fuente y sin los corredores.
- **Sala Aristóteles, aproximadamente 72 m²**. Se tomó como referencia el recinto de unos 12 × 6 m rotulado «Auditorio I». Eventos debe confirmar la equivalencia y las medidas. El plano interactivo señala esa ubicación provisional.

Estas cifras orientan la elección del espacio. Para contratar o preparar un montaje, confirma la superficie útil con Eventos. Cuando lleguen las medidas, actualiza `m2`, `lados` y `nota` en `espacios.js`, y revisa la zona de cada plano en `estilos.css` y `planos.js`. La tarima es equipo opcional.

## Edición

- `espacios.js` contiene los textos, fichas y fotografías de cada etapa. Los datos se basan en la [página de renta del MIDE](https://www.mide.org.mx/renta-de-espacios) y el [folleto del museo](https://www.mide.org.mx/api/files/file/Brochure_Renta_de_Espacios_MIDE.pdf). Para la Sala Aristóteles se usa el aforo de la página vigente.
- Los modelos de Blender, el dibujo y las distribuciones son ilustrativos. El número de sillas dibujadas no determina el aforo. La web superpone el logotipo institucional a la tela de los pendones y a la placa del museo.
- `recorrido.js` coordina el desplazamiento, la navegación accesible, las fotografías y el correo. `estilos.css` controla el encuadre del texto y los diálogos.
- `titulos.js` anima las letras con GSAP. `camara.js` define el recorrido y sincroniza la perspectiva con el plano. `planos.js` proyecta los SVG y traza las aristas extraídas de cada modelo en `assets/claustro.bin` y `assets/sala.bin`. Al sustituir los modelos hay que volver a exportar esos contornos.
- `visor.js` coordina las escenas 3D y la proyección en vivo del patio. `luz.js` controla los materiales, el paso de maqueta a espacio y la luz. En `fachada.js` las dos hojas giran sobre los nodos `HojaIzquierda_MIDE` y `HojaDerecha_MIDE` del GLB. Los pendones están tensos entre dos barras. El archivo `tacuba.js` recrea el entorno de la calle. Las construcciones vecinas, los carteles de las vitrinas y las decoraciones son ilustrativos. `montajes.js` anima mesas, sillas, centros de mesa, barras y luminarias del patio. `asientos.js` lee los puntos de colocación de la sala en el GLB. `sala.js` mueve los muebles, dirige los giros de cada silla y despliega la pantalla.
- `texturas.js` aplica el relieve y las vetas de `assets/grano.webp`. `optica.js` calcula los reflejos de la fuente y de la duela, las sombras de contacto y la respuesta de la cámara a la luz. Las sombras bajo los muebles siguen a cada pieza durante el cambio de montaje. `assets/sala-sombras.webp` guarda la sombra de cada distribución de la sala. Hay que regenerarla si se mueve el mobiliario en Blender.
- `lib/` incluye [Three.js](https://threejs.org/) con GLTFLoader, [Meshoptimizer](https://github.com/zeux/meshoptimizer) y [GSAP](https://gsap.com/) con ScrollTrigger. Se sirven desde el mismo sitio. El primer fotograma del modelo se sirve en AVIF con alternativa WebP. Three.js y los tres modelos GLB comprimidos se cargan por etapas al iniciar el recorrido. El visor dibuja al cambiar la vista. Sin WebGL 2, con ahorro de datos o si falla el modelo se mantienen las fotografías y los controles. Con movimiento reducido se presentan vistas fijas.
