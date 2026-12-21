import { fonts } from './foundations'

// Los estados simulados comparten reglas con los pseudoestados sin añadir
// atributos del muestrario al CSS que se distribuye.
function interactions(hover: string, focus: string, active: string) {
  const over = `.mide-btn:is(${hover}, ${focus}):not(:disabled)`
  return `${over} {
  color: var(--over);
  font-weight: 500;
}
${over}::before { clip-path: circle(150% at 50% 100%); }
${over} > .mide-btn__arrow { transform: rotate(45deg); }
.mide-btn${focus} {
  outline: 3px solid var(--mide-foco, #22304C);
  outline-offset: 4px;
  box-shadow: 0 0 0 4px white, inset 0 0 0 1px var(--edge);
}
@media (prefers-reduced-motion: no-preference) {
  .mide-btn${active}:not(:disabled) { transform: translateY(2px); }
}`
}

export const demoButtonStates = interactions(
  '[data-muestra="Hover"], [data-muestra="Presionado"]',
  '[data-muestra="Foco"]',
  '[data-muestra="Presionado"]',
)

export const linkCss = `.mide-link {
  color: var(--mide-noche, #22304C);
  font: 500 1rem/1.5rem var(--mide-fuente, ${fonts});
  text-decoration: underline;
  text-underline-offset: 4px;
  background: linear-gradient(currentColor, currentColor) left bottom / 0% 2px no-repeat;
}
.mide-link--inverse { color: var(--mide-hueso, #FCFAF5); }
.mide-link:is(:hover, :focus-visible) { background-size: 100% 2px; }
.mide-link:focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 4px;
}
@media (prefers-reduced-motion: no-preference) {
  .mide-link { transition: background-size var(--mide-tiempo-control, 300ms) ease-out; }
}`

export const controlCss = `.mide-btn {
  --base: var(--mide-accion, #76BE21);
  --ink: var(--mide-texto, #262420);
  --hover: var(--mide-carbon, #262420);
  --over: var(--mide-hueso, #FCFAF5);
  --edge: var(--mide-carbon, #262420);
  --size: 56px;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--mide-espacio-8, 8px);
  min-height: var(--size);
  max-width: 100%;
  padding: 16px 24px;
  border: 0;
  border-radius: var(--mide-radio-48, 48px);
  box-shadow: inset 0 0 0 1px var(--edge);
  font: 400 1rem/1.5rem var(--mide-fuente, ${fonts});
  overflow-wrap: anywhere;
  text-align: center;
  text-decoration: none;
  color: var(--ink);
  background: var(--base);
  cursor: pointer;
}
.mide-btn--sm { --size: 48px; padding: 12px 24px; }
.mide-btn--block { width: 100%; }
.mide-btn--icon { width: var(--size); padding: 0; flex: none; }
.mide-btn--secondary { --base: #FFFFFF; }
.mide-btn--dark {
  --base: var(--mide-carbon, #262420);
  --ink: var(--mide-hueso, #FCFAF5);
  --hover: var(--mide-accion, #76BE21);
  --over: var(--mide-texto, #262420);
}
.mide-btn--tonal {
  --base: var(--mide-indigo-2, #D3DFFA);
  --ink: var(--mide-noche, #22304C);
  --edge: var(--mide-noche, #22304C);
  --hover: var(--mide-noche, #22304C);
}
.mide-btn--quiet {
  --base: transparent;
  --edge: transparent;
  --hover: var(--mide-arena, #EAE0CC);
  --over: var(--mide-texto, #262420);
}
.mide-btn--danger {
  --base: var(--mide-frambuesa-2, #F7D6DB);
  --edge: var(--mide-frambuesa, #DA3C56);
}
.mide-btn[aria-pressed="true"] {
  --base: var(--mide-accion, #76BE21);
  --ink: var(--mide-texto, #262420);
  --edge: var(--mide-carbon, #262420);
}
.mide-btn::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 1px;
  border-radius: inherit;
  background: var(--hover);
  clip-path: circle(0% at 50% 100%);
}
.mide-btn > svg { flex: none; }
${interactions(':hover', ':focus-visible', ':active')}
.mide-btn:disabled:not([aria-busy="true"]) {
  color: #605E59;
  background: #F3F3F3;
  box-shadow: inset 0 0 0 1px #BDBDBD;
  cursor: not-allowed;
}
.mide-btn[aria-busy="true"] { cursor: progress; }
.mide-btn[aria-busy="true"]::after {
  content: "";
  box-sizing: border-box;
  flex: none;
  order: -1;
  width: 20px;
  height: 20px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
}
.mide-btn-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--mide-espacio-16, 16px);
}
.mide-btn-group output {
  font: 400 1rem/1.5rem var(--mide-fuente, ${fonts});
  font-variant-numeric: tabular-nums;
}
@media (prefers-reduced-motion: no-preference) {
  .mide-btn::before { transition: clip-path var(--mide-tiempo-control, 300ms) ease-out; }
  .mide-btn__arrow { transition: transform var(--mide-tiempo-control, 300ms) ease-out; }
  .mide-btn[aria-busy="true"]::after { animation: mide-giro 800ms linear infinite; }
}
@keyframes mide-giro { to { transform: rotate(1turn); } }
@media (forced-colors: active) {
  .mide-btn { border: 1px solid ButtonText; }
  .mide-btn:disabled { border-color: GrayText; }
  .mide-btn[aria-pressed="true"] { border: 2px solid Highlight; }
}`

export const buttonCss = controlCss + '\n\n' + linkCss
