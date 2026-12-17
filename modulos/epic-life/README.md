# Epic Life · MIDE y Profuturo

[Ver la página](https://alexisfloresmide.github.io/biblioteca-web-mide/secciones/epic-life/) · [Descargar el módulo](https://alexisfloresmide.github.io/biblioteca-web-mide/descargas/epic-life.zip)

Desplázate para girar el teléfono y entrar en la escena de carrera. Toca la pantalla del teléfono para que el personaje salte. Con la opción de movimiento reducido del dispositivo, la portada y el texto se muestran de forma estática.

## Vista local

Descomprime el ZIP y, dentro de la carpeta `epic-life/`, ejecuta el siguiente comando.

```sh
python3 -m http.server 4196 --bind 127.0.0.1
```

Abre [la vista local](http://127.0.0.1:4196/). El navegador necesita un servidor HTTP para cargar los módulos JavaScript y los modelos 3D.

## Integración

Publica la carpeta completa en una ruta propia y enlaza a esa ruta con la barra final. Conserva los nombres de los archivos y las rutas relativas. La página usa el desplazamiento de la ventana para controlar la escena. Incluye modelos GLB para escritorio y móvil, una alternativa para equipos sin WebGL y la [licencia de Three.js](licencias.txt).

El MIDE y Profuturo desarrollaron [Epic Life](https://www.epic-life.com.mx/). Esta página presenta el juego y enlaza a [Google Play](https://play.google.com/store/apps/details?id=com.Macula.Epic_Life) y [App Store](https://apps.apple.com/mx/app/epiclife/id6749398903). La animación promocional usa ilustraciones del proyecto, una panorámica nocturna generada para esta página y modelos de teléfono y monedas creados en Blender. Las marcas, las ilustraciones y los personajes pertenecen a sus titulares.
