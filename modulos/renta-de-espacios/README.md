# Renta de espacios

[Explorar el recorrido](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/renta-de-espacios/)

El plano del Claustro Principal se convierte en una maqueta 3D. Al avanzar cambian la cámara, las luces y el mobiliario. El patio muestra una boda, una conferencia y un cóctel. La Sala Aristóteles muestra un taller y una presentación editorial.

## Uso

- Desplázate por la página o usa las flechas y las teclas de avance y retroceso. Arrastra en horizontal para cambiar el punto de vista.
- Abre **Espacios y eventos** para ir directamente a un montaje. Pulsa el aforo para consultar los servicios del recinto.
- **Ver fotos** abre imágenes del museo y de eventos reales. Dentro de la galería funcionan las flechas izquierda y derecha. Esc cierra el diálogo.
- **Cotizar evento** prepara un correo para mievento@mide.org.mx. El visitante revisa y envía la solicitud desde su aplicación de correo. La página no guarda los datos ni confirma una reserva.

## Instalación

Sirve esta carpeta por HTTP o HTTPS conservando sus rutas relativas. Para verla localmente, ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` desde aquí y abre [la vista local](http://127.0.0.1:8000/). Al compilar la biblioteca se generan la sección autónoma y el ZIP.

## Edición

- `espacios.js` contiene los textos, fichas y fotografías de cada etapa. Los datos se basan en la [página de renta del MIDE](https://www.mide.org.mx/renta-de-espacios) y el [folleto del museo](https://www.mide.org.mx/api/files/file/Brochure_Renta_de_Espacios_MIDE.pdf). Para la Sala Aristóteles se usa el aforo de la página vigente.
- Los modelos de Blender, el dibujo y las distribuciones son ilustrativos. El número de sillas dibujadas no determina el aforo. Actualiza el campo `m2` de cada ficha cuando Eventos confirme la superficie útil. El tamaño de la tarima corresponde únicamente al equipo opcional.
- `recorrido.js` coordina el desplazamiento, la navegación accesible, las fotografías y el correo. `estilos.css` controla el encuadre del texto y los diálogos.
- `visor.js` dirige la cámara y la sustitución de montajes. `luz.js` dibuja el paso del plano al render. `montajes.js` crea el mobiliario del patio y `sala.js` completa la ambientación de la sala. Si se modifica el Claustro, hay que regenerar también sus aristas en `assets/perfiles.bin`.
- `lib/` incluye [Three.js](https://threejs.org/) con GLTFLoader y [GSAP](https://gsap.com/) con ScrollTrigger. Se sirven desde el mismo sitio. Sin WebGL se activa el recorrido fotográfico. Con movimiento reducido se presentan vistas fijas.
