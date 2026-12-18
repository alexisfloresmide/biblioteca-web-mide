# Renta de espacios

[Explorar el recorrido](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/renta-de-espacios/)

El recorrido de 14 vistas empieza con una fotografía de un banquete en el MIDE. La cámara se acerca a los pendones de Tacuba 17, atraviesa el portón y da paso al plano de la planta baja. Los planos de los dos pisos permiten entrar directamente a cada espacio. Al avanzar cambian la iluminación, el encuadre y el mobiliario. El patio muestra una boda, una conferencia y un cóctel. La Sala Aristóteles muestra un taller y una presentación editorial.

## Uso

- Desplázate por la página o usa las flechas y las teclas de avance y retroceso. Arrastra en horizontal para cambiar el punto de vista.
- Abre **Espacios y eventos** para ir directamente a un montaje. Pulsa los m² o el aforo para consultar las dimensiones y los servicios del recinto.
- **Ver fotos** abre imágenes del museo y de eventos reales. Dentro de la galería funcionan las flechas izquierda y derecha. Esc cierra el diálogo.
- **Cotizar evento** prepara un correo para mievento@mide.org.mx. El visitante revisa y envía la solicitud desde su aplicación de correo. La página no guarda los datos ni confirma una reserva.

## Instalación

Sirve esta carpeta por HTTP o HTTPS conservando sus rutas relativas. Para verla localmente, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` desde aquí y abre [la vista local](http://127.0.0.1:8000/). Al compilar la biblioteca se generan la sección autónoma y el ZIP.

## Superficies pendientes de confirmación

La [página 9 del folleto](https://www.mide.org.mx/api/files/file/Brochure_Renta_de_Espacios_MIDE.pdf#page=9) muestra las plantas sin cotas. Se estimó la escala comparando el contorno con el predio de Tacuba y Bolívar en los [datos catastrales de la Ciudad de México](https://sig.cdmx.gob.mx/datos/descarga). Se redondearon las longitudes y las áreas por separado.

- **Claustro Principal, aproximadamente 460 m²**. Se tomó el patio central de unos 21.5 × 21.5 m, incluida la fuente y sin los corredores.
- **Sala Aristóteles, aproximadamente 72 m²**. Se tomó como referencia el recinto de unos 12 × 6 m rotulado «Auditorio I». Eventos debe confirmar la equivalencia y las medidas. El plano interactivo señala esa ubicación provisional.

Estas cifras orientan la elección del espacio. Para contratar o preparar un montaje, confirma la superficie útil con Eventos. Cuando lleguen las medidas, actualiza `m2`, `lados` y `nota` en `espacios.js`, y revisa la zona de cada plano en `estilos.css`. La tarima es equipo opcional.

## Edición

- `espacios.js` contiene los textos, fichas y fotografías de cada etapa. Los datos se basan en la [página de renta del MIDE](https://www.mide.org.mx/renta-de-espacios) y el [folleto del museo](https://www.mide.org.mx/api/files/file/Brochure_Renta_de_Espacios_MIDE.pdf). Para la Sala Aristóteles se usa el aforo de la página vigente.
- Los modelos de Blender, el dibujo y las distribuciones son ilustrativos. El número de sillas dibujadas no determina el aforo. La web superpone el logotipo institucional a la tela de los pendones y a la placa del museo.
- `recorrido.js` coordina el desplazamiento, la navegación accesible, las fotografías y el correo. `estilos.css` controla el encuadre del texto y los diálogos.
- `visor.js` dirige la cámara y la sustitución de montajes. `luz.js` controla las texturas y la luz. `fachada.js` completa la entrada, `montajes.js` crea el mobiliario del patio y `sala.js` incorpora la proyección.
- `lib/` incluye [Three.js](https://threejs.org/) con GLTFLoader, [Meshoptimizer](https://github.com/zeux/meshoptimizer) y [GSAP](https://gsap.com/) con ScrollTrigger. Se sirven desde el mismo sitio. La portada usa AVIF con alternativa WebP. Three.js y los tres modelos GLB comprimidos se cargan por etapas al iniciar el recorrido. El visor dibuja al cambiar la vista. Sin WebGL 2, con ahorro de datos o si falla el modelo se mantienen las fotografías y los controles. Con movimiento reducido se presentan vistas fijas.
