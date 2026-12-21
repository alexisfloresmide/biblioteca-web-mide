import { fonts, gridCss, motionCss, paddingCss, tokens, typeCss } from './foundations'

// Las vistas, los paneles de código y el archivo público comparten estas reglas.
export const brandCss = `.mide-marca {
  display: block;
  width: max(160px, 10rem);
  height: auto;
  margin: max(42px, 2.625rem);
}
.mide-zona {
  display: flow-root;
  background: white;
}`

export const buttonCss = `.mide-btn {
  --base: var(--mide-accion, #76BE21);
  --ink: var(--mide-texto, #262420);
  --hover: var(--mide-carbon, #262420);
  --over: var(--mide-hueso, #FCFAF5);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--mide-espacio-8, 8px);
  min-height: 56px;
  padding: 16px 24px;
  border: 0;
  border-radius: var(--mide-radio-48, 48px);
  box-shadow: inset 0 0 0 1px #262420;
  font: 400 1rem/1.5rem var(--mide-fuente, ${fonts});
  text-align: center;
  text-decoration: none;
  color: var(--ink);
  background: var(--base);
  cursor: pointer;
}
.mide-btn--sm { min-height: 48px; padding: 12px 24px; }
.mide-btn--secondary { --base: #fff; }
.mide-btn--dark {
  --base: var(--mide-carbon, #262420);
  --ink: var(--mide-hueso, #FCFAF5);
  --hover: var(--mide-accion, #76BE21);
  --over: var(--mide-texto, #262420);
}
.mide-btn::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 1px;
  border-radius: inherit;
  background: var(--hover);
  clip-path: circle(0% at 50% 100%);
  transition: clip-path var(--mide-tiempo-control, 300ms) ease-out;
}
.mide-btn > svg { transition: transform var(--mide-tiempo-control, 300ms) ease-out; }
.mide-btn:is(:hover, :focus-visible):not(:disabled) {
  color: var(--over);
  font-weight: 500;
}
.mide-btn:is(:hover, :focus-visible):not(:disabled)::before {
  clip-path: circle(150% at 50% 100%);
}
.mide-btn:is(:hover, :focus-visible):not(:disabled) > svg {
  transform: rotate(45deg);
}
.mide-btn:focus-visible, .mide-link:focus-visible {
  outline: 3px solid var(--mide-foco, #22304C);
  outline-offset: 4px;
  box-shadow: 0 0 0 4px white, inset 0 0 0 1px #262420;
}
.mide-btn:active:not(:disabled) { transform: translateY(2px); }
.mide-btn:disabled {
  color: #605E59;
  background: #F3F3F3;
  box-shadow: inset 0 0 0 1px #BDBDBD;
  cursor: not-allowed;
}
.mide-link {
  color: #22304C;
  font: 500 1rem/1.5rem var(--mide-fuente, ${fonts});
  text-decoration: underline;
  text-underline-offset: 4px;
  background: linear-gradient(currentColor, currentColor) left bottom / 0% 2px no-repeat;
  transition: background-size var(--mide-tiempo-control, 300ms) ease-out;
}
.mide-link:is(:hover, :focus-visible) { background-size: 100% 2px; }
@media (prefers-reduced-motion: reduce) {
  .mide-btn::before, .mide-btn > svg, .mide-link { transition: none; }
  .mide-btn:active:not(:disabled) { transform: none; }
}
@media (forced-colors: active) {
  .mide-btn { border: 1px solid ButtonText; }
}`

export const cardCss = `.mide-ficha {
  font-family: var(--mide-fuente, ${fonts});
  --mide-ficha-padding: var(--mide-espacio-32, 32px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #e1e1dc;
  border-radius: var(--mide-radio-16, 16px);
  background: #fff;
  color: var(--mide-texto, #262420);
  line-height: 1.5;
  text-decoration: none;
  overflow-wrap: anywhere;
}
.mide-ficha__portada {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
.mide-ficha__contenido {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  padding: var(--mide-ficha-padding);
}
.mide-ficha__contenido strong {
  font-size: 1.5rem;
  line-height: 2rem;
  letter-spacing: 0;
  font-weight: 700;
}
@media (min-width: 64rem) {
  .mide-ficha__contenido strong { font-size: 1.75rem; line-height: 2.25rem; }
}
.mide-ficha__accion {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  color: #22304c;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.mide-ficha:hover,
.mide-ficha:focus-visible {
  border-color: var(--mide-texto, #262420);
  box-shadow: var(--mide-sombra-media, 0 4px 12px rgb(38 36 32 / 12%));
}
.mide-ficha:focus-visible {
  outline: 3px solid var(--mide-foco, #22304c);
  outline-offset: 3px;
}
@media (prefers-reduced-motion: no-preference) {
  .mide-ficha { transition: box-shadow 300ms, border-color 300ms; }
  .mide-ficha__accion > * { transition: transform 300ms; }
  .mide-ficha:is(:hover, :focus-visible) .mide-ficha__accion > * {
    transform: translateX(4px);
  }
}
@media (width < 40rem) {
  .mide-ficha { --mide-ficha-padding: var(--mide-espacio-16, 16px); border-radius: var(--mide-radio-8, 8px); }
}`

export const formCss = `.mide-form {
  font-family: var(--mide-fuente, ${fonts});
  display: grid;
  gap: 24px;
  color: var(--mide-texto, #262420);
  font-size: 1rem;
  line-height: 1.5;
}
.mide-form__fila {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 24px;
  align-items: start;
}
.mide-campo {
  min-width: 0;
  display: grid;
  gap: 8px;
}
.mide-campo label, .mide-form legend { font-weight: 700; }
.mide-campo :is(input, select) {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 48px;
  padding: 8px 16px;
  border: 1px solid #262420;
  border-radius: 0;
  color: var(--mide-texto, #262420);
  background: #fff;
  font: inherit;
}
.mide-campo input::placeholder { color: #625e57; }
.mide-campo :is(input, select):hover:not(:disabled) {
  box-shadow: inset 0 0 0 1px currentColor;
}
.mide-campo :is(input, select):disabled {
  color: #625e57;
  background: #eae0cc;
  border-color: #625e57;
  cursor: not-allowed;
}
.mide-campo [aria-invalid="true"] {
  border-color: #da3c56;
  box-shadow: inset 0 0 0 1px #da3c56;
}
.mide-campo small { font-size: 0.875rem; line-height: 1.125rem; }
.mide-campo__error, .mide-form__ok {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background: var(--mide-frambuesa-2, #f7d6db);
}
.mide-form__ok { background: #fcfaf5; border-left: 4px solid #76be21; }
.mide-form fieldset, .mide-form legend {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.mide-form__opciones {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  align-items: center;
}
.mide-form__opciones label {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  cursor: pointer;
}
.mide-form__opciones input {
  width: 20px;
  height: 20px;
  margin: 0;
  accent-color: #22304c;
}
.mide-form :is(input, select):focus-visible {
  outline: 3px solid var(--mide-foco, #22304c);
  outline-offset: 3px;
}`

export const noticeCss = `.mide-aviso {
  font-family: var(--mide-fuente, ${fonts});
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-radius: var(--mide-radio-12, 12px);
  color: var(--mide-texto, #262420);
  font-size: 1rem;
  line-height: 1.5;
}
.mide-aviso > :first-child { flex: none; }
.mide-aviso strong { display: block; }
.mide-aviso--info { background: var(--mide-indigo-2, #d3dffa); }
.mide-aviso--exito { background: #fcfaf5; border-left: 4px solid #76be21; }
.mide-aviso--advertencia { background: var(--mide-ambar-2, #feeab7); }
.mide-aviso--error { background: var(--mide-frambuesa-2, #f7d6db); }`

export const tabsCss = `.mide-pestanas {
  font-family: var(--mide-fuente, ${fonts});
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  border-bottom: 1px solid #e1e1dc;
}
.mide-pestanas [role="tab"] {
  min-height: 48px;
  padding: 8px 12px;
  border: 0;
  border-bottom: 3px solid transparent;
  background: transparent;
  color: var(--mide-texto, #262420);
  font: inherit;
  cursor: pointer;
}
.mide-pestanas [role="tab"]:hover { background: #fcfaf5; }
.mide-pestanas [aria-selected="true"] {
  font-weight: 700;
  border-bottom-color: currentColor;
}
.mide-panel:not([hidden]) {
  display: grid;
  gap: 8px;
  padding: 24px 12px;
  color: var(--mide-texto, #262420);
  line-height: 1.5;
}
.mide-panel strong { font-size: 1.25rem; }
.mide-pestanas [role="tab"]:focus-visible, .mide-panel:focus-visible {
  outline: 3px solid var(--mide-foco, #22304c);
  outline-offset: 2px;
}`

export const accordionCss = `.mide-acordeon {
  font-family: var(--mide-fuente, ${fonts});
  border-bottom: 1px solid #e1e1dc;
  color: var(--mide-texto, #262420);
  line-height: 1.5;
}
.mide-acordeon summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px 12px;
  font-weight: 700;
  list-style: none;
  cursor: pointer;
}
.mide-acordeon summary::-webkit-details-marker { display: none; }
.mide-acordeon summary:hover { background: #fcfaf5; }
.mide-acordeon summary:focus-visible {
  outline: 3px solid var(--mide-foco, #22304c);
  outline-offset: 2px;
}
.mide-acordeon summary > * { flex: none; }
.mide-acordeon[open] summary > * { transform: rotate(180deg); }
.mide-acordeon p { margin: 0; padding: 0 12px 16px; }
@media (prefers-reduced-motion: no-preference) {
  .mide-acordeon summary > * { transition: transform 300ms; }
}`

export const toolkit = [
  '/* Sistema de diseño web MIDE · 1.0 */',
  tokens, typeCss, paddingCss, gridCss, brandCss, motionCss, buttonCss,
  cardCss, formCss, noticeCss, tabsCss, accordionCss,
].join('\n\n') + '\n'
