import { fonts } from './foundations'

export const dialogCss = `.mide-lectura, .mide-lectura dialog {
  font: 400 1rem/1.5 var(--mide-fuente, ${fonts});
  color: var(--mide-texto, #262420);
  overflow-wrap: anywhere;
}
.mide-lectura *, .mide-lectura *::before { box-sizing: border-box; }
.mide-lectura :is(p, h3, fieldset, legend) { margin: 0; padding: 0; border: 0; }
.mide-lectura :is(legend, strong, h3) { font-weight: 500; }
.mide-lectura h3 { font-size: 1.5rem; line-height: 1.25; }
.mide-lectura, .mide-lectura form, .mide-lectura__texto {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
}
.mide-lectura__texto {
  padding: clamp(16px, 3vw, 32px);
  background: var(--mide-hueso, #FCFAF5);
  border-radius: var(--mide-radio-16, 16px);
  gap: 8px;
}
.mide-lectura__texto[data-talla="20"] { font-size: 1.25rem; }
.mide-lectura__texto[data-talla="24"] { font-size: 1.5rem; }
.mide-lectura__texto[data-noche="true"] {
  background: var(--mide-noche, #22304C);
  color: var(--mide-hueso, #FCFAF5);
}
.mide-lectura__fila {
  display: flex;
  gap: 8px 16px;
  align-items: center;
  flex-wrap: wrap;
}
.mide-lectura button, .mide-lectura label {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  gap: 8px;
  cursor: pointer;
}
.mide-lectura button {
  padding: 10px 20px;
  border-radius: var(--mide-radio-48, 48px);
  border: 1px solid currentColor;
  font: inherit;
  color: inherit;
  background: #fff;
}
.mide-lectura button[value="aplicar"] { background: var(--mide-verde, #76BE21); }
.mide-lectura button:hover {
  color: #FCFAF5;
  background: #262420;
}
.mide-lectura :is(button, input):focus-visible {
  outline: 3px solid var(--mide-foco, #22304C);
  outline-offset: 3px;
}
.mide-lectura dialog {
  width: min(30rem, 100% - 32px);
  max-width: none;
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: clamp(20px, 4vw, 32px);
  border: none;
  border-radius: var(--mide-radio-24, 24px);
  box-shadow: var(--mide-sombra-alta, 0 16px 40px rgb(34 48 76 / 24%));
  background: white;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.mide-lectura dialog::backdrop { background: rgb(34 48 76 / 55%); }
body:has(.mide-lectura dialog[open]) { overflow: hidden; }
.mide-lectura dialog[data-panel="true"] {
  margin: 0 0 0 auto;
  height: 100dvh;
  max-height: none;
  width: min(100%, 28rem);
  border-radius: 0;
}
.mide-lectura fieldset { min-width: 0; }
.mide-lectura input {
  margin: 0;
  accent-color: #22304C;
  cursor: pointer;
  width: 20px;
  height: 20px;
}
.mide-lectura [role="switch"] {
  appearance: none;
  width: 44px;
  height: 26px;
  background: white;
  border: 2px solid #22304C;
  border-radius: 32px;
  padding: 2px;
}
.mide-lectura [role="switch"]::before {
  content: "";
  display: block;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #22304C;
}
.mide-lectura [role="switch"]:checked { background: #76BE21; }
.mide-lectura [role="switch"]:checked::before { transform: translateX(18px); }
@media (prefers-reduced-motion: no-preference) {
  .mide-lectura [role="switch"]::before { transition: transform var(--mide-tiempo-rapido, 150ms) ease-out; }
  .mide-lectura dialog[data-panel="true"][open] { animation: mide-panel-entrada var(--mide-tiempo-panel, 250ms) ease-out; }
  @keyframes mide-panel-entrada { from { transform: translateX(100%); } }
}
@media (forced-colors: active) {
  .mide-lectura [role="switch"] { appearance: auto; }
  .mide-lectura [role="switch"]::before { display: none; }
}`
