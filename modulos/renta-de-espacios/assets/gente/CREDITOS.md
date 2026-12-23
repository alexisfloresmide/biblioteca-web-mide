# Visitantes del MIDE

## Personajes y animaciones de base

[Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox/tree/0943055db6ec570bcef9f2c8b41c9e5467c808f9), Copyright (c) 2020 Microsoft. [Licencia MIT](LICENSE.md).

El recorrido usa doce modelos con esqueletos y animaciones de marcha y reposo. Se adaptaron las mallas en Blender, se combinaron las texturas, se ajustaron las pisadas y se generaron versiones con tres densidades de geometría para la web.

| Archivo GLB, también en versión móvil `-m` | Modelo de origen |
| --- | --- |
| anfitriona | Female_Adult_07 |
| invitado | Male_Adult_08 |
| salida | Female_Adult_14 |
| ejecutivo | Business_Male_02 |
| estudiante | Female_Adult_08 |
| movil | Female_Adult_01 |
| urbano | Male_Adult_07 |
| paseo | Male_Adult_02 |
| nino | Male_Child_01 |
| deporte | Sports_Female_02 |
| turista | Male_Adult_12 |
| museo | Business_Female_01 |

## Capturas de movimiento

[Open Motion Project, ACCAD / The Ohio State University](https://accad.osu.edu/research/motion-lab/mocap-system-and-data). [Creative Commons Attribution 3.0 Unported](https://creativecommons.org/licenses/by/3.0/).

- [Female1_B03_Walk1](https://accad.osu.edu/sites/accad.osu.edu/files/Female1_bvh.zip) se usa en `anfitriona` y `museo`.
- [Male1_B3_Walk](https://accad.osu.edu/sites/accad.osu.edu/files/Male1_bvh.zip) se usa en `invitado` y `turista`.

Para el MIDE se seleccionaron dos pasos por ciclo, se suavizó la unión, se transfirieron las rotaciones al esqueleto de Rocketbox y se corrigieron los apoyos y la longitud de zancada. Las acciones con objetos, los giros y el pedaleo se ajustan en Three.js durante la visita.

Al reutilizar estos archivos se deben conservar los créditos y las licencias correspondientes.
