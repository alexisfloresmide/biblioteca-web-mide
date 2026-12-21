import { fonts } from './foundations'

export const readingCss = `.mide-lectura-web {
  color: var(--mide-carbon, #262420);
  background: var(--mide-hueso, #fcfaf5);
  font: 400 var(--mide-tamano-lectura, 1rem)/1.5 var(--mide-fuente, ${fonts});
  border-radius: 16px;
  padding: clamp(16px, 3vw, 32px);
  overflow-wrap: anywhere;
}
.mide-lectura-web h3 {
  font: 500 1.375em/1.3 var(--mide-fuente, ${fonts});
  margin: 0 0 .5em;
}
.mide-lectura-web p { max-width: 62ch; margin: 0 0 1em; }
.mide-lectura-web a { color: inherit; text-underline-offset: .2em; }
.mide-lectura-web a:hover { text-decoration-thickness: 2px; }
.mide-lectura-web footer { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; }
.mide-lectura-web footer a {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--mide-verde, #76be21);
}
.mide-lectura-web footer a:hover { background: var(--mide-ambar, #fdb602); }
.mide-foco:focus-visible {
  outline: 3px solid var(--mide-foco, #22304c);
  outline-offset: 3px;
  box-shadow: 0 0 0 3px #fff;
}
@media (forced-colors: active) {
  .mide-foco:focus-visible { outline-color: Highlight; }
}

/* Prueba de espaciado. Activa esta clase sobre la muestra para comprobar si el texto se recorta. */
.mide-lectura-web.mide-espaciado-prueba :is(h3, p, a, span) {
  line-height: 1.5;
  letter-spacing: .12em;
  word-spacing: .16em;
}
.mide-espaciado-prueba p { margin-block-end: 2em; }`
