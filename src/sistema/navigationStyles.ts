import { fonts } from './foundations'

const base = `font: 400 1rem/1.5 var(--mide-fuente, ${fonts});
  color: var(--mide-texto, #262420);`

const focus = `outline: 3px solid var(--mide-foco, #22304c);
  outline-offset: 2px;`

const tabsBase = `.mide-vistas {
  ${base}
  display: grid;
  container-type: inline-size;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}
.mide-pestanas {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: stretch;
}
.mide-pestanas [role="tab"] {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 52px;
  padding: 12px 16px;
  border: 1px solid transparent;
  color: inherit;
  background: transparent;
  font: inherit;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.mide-pestanas [role="tab"]:enabled:hover {
  background: var(--mide-hueso, #fcfaf5);
}
.mide-pestanas [role="tab"]:disabled {
  color: #64635e;
  cursor: not-allowed;
  text-decoration: line-through;
}
.mide-pestanas [aria-selected="true"] { font-weight: 500; }
.mide-pestanas [role="tab"]:focus-visible,
.mide-panel:focus-visible {
  ${focus}
}
.mide-panel:not([hidden]) {
  display: grid;
  align-content: center;
  gap: 8px;
  padding: 20px;
  border-radius: 12px;
  background: var(--mide-hueso, #fcfaf5);
  overflow-wrap: anywhere;
}
.mide-panel strong { font-weight: 500; font-size: 1.25rem; }
@container (max-width: 26rem) {
  .mide-pestanas[aria-orientation="horizontal"] { gap: 4px; }
  .mide-pestanas[aria-orientation="horizontal"] [role="tab"] {
    flex: 1 0 auto;
    flex-direction: column;
    gap: 2px;
    padding: 3px 6px;
    font-size: .875rem;
    line-height: 1rem;
  }
}`

const compact = `.mide-pestanas--compactas [role="tab"] {
  min-height: 44px;
  padding: 8px 12px;
  font-size: .875rem;
}`

const tabVariants = {
  Subrayadas: `.mide-pestanas--linea { border-bottom: 1px solid #cccac4; }
.mide-pestanas--linea [role="tab"] { border-bottom-width: 3px; }
.mide-pestanas--linea [aria-selected="true"] { border-bottom-color: currentColor; }`,
  Segmentadas: `.mide-pestanas--segmento {
  padding: 6px;
  background: #f3f3f0;
  border-radius: var(--mide-radio-16, 16px);
}
.mide-pestanas--segmento [role="tab"] {
  flex: 1 0 auto;
  border-radius: 12px;
}
.mide-pestanas--segmento [aria-selected="true"] {
  border-color: currentColor;
  background: white;
  box-shadow: var(--mide-sombra-base, 0 1px 2px rgb(0 0 0 / 25%));
}`,
  Cápsulas: `.mide-pestanas--capsula [role="tab"] {
  border-radius: var(--mide-radio-48, 48px);
  border-color: currentColor;
}
.mide-pestanas--capsula [aria-selected="true"] {
  background: var(--mide-accion, #76be21);
}
.mide-pestanas--capsula [role="tab"]:enabled:hover {
  background: var(--mide-arena, #eae0cc);
}`,
  Verticales: `.mide-pestanas--vertical {
  flex-direction: column;
  align-self: start;
}
.mide-pestanas--vertical [role="tab"] {
  justify-content: flex-start;
  border-left-width: 4px;
  border-radius: 0 8px 8px 0;
}
.mide-pestanas--vertical [aria-selected="true"] {
  border-left-color: currentColor;
  background: var(--mide-indigo-2, #d3dffa);
}
@media (min-width: 40rem) {
  .mide-vistas--vertical {
    grid-template-columns: minmax(9rem, 30%) minmax(0, 1fr);
  }
}`,
}

export function tabCss(variant: keyof typeof tabVariants, small: boolean) {
  return [tabsBase, small && compact, tabVariants[variant]].filter(Boolean).join('\n')
}

const accordionBase = `.mide-acordeon {
  ${base}
  border-bottom: 1px solid #d5d4cc;
}
.mide-acordeon summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px;
  font-weight: 500;
  list-style: none;
  cursor: pointer;
  overflow-wrap: anywhere;
}
.mide-acordeon summary::-webkit-details-marker { display: none; }
.mide-acordeon summary:focus-visible {
  ${focus}
}
.mide-acordeon p { margin: 0; padding: 0 16px 20px; }
.mide-acordeon summary span {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
}
@media (prefers-reduced-motion: no-preference) {
  .mide-acordeon summary span { transition: transform var(--mide-tiempo-control, 300ms) ease; }
}`

const simple = `.mide-acordeon--linea summary:hover {
  background: var(--mide-hueso, #fcfaf5);
}
.mide-acordeon--linea summary span::before {
  content: "";
  width: 10px;
  height: 10px;
  border: solid currentColor;
  border-width: 0 2px 2px 0;
  transform: translateY(-3px) rotate(45deg);
}
.mide-acordeon--linea[open] summary span { transform: rotate(180deg); }`

const tonal = `.mide-acordeon--color {
  border: 1px solid #d5d4cc;
  border-radius: var(--mide-radio-12, 12px);
}
.mide-acordeon--color + .mide-acordeon--color { margin-top: 8px; }
.mide-acordeon--color:is([open], :hover) {
  background: var(--mide-tono, var(--mide-ambar-2, #feeab7));
}
.mide-acordeon--color summary span {
  border-radius: 50%;
  background: var(--mide-carbon, #262420);
  color: var(--mide-verde, #76be21);
}
.mide-acordeon--color summary span::before,
.mide-acordeon--color summary span::after {
  content: "";
  grid-area: 1 / 1;
  width: 14px;
  border-top: 2px solid currentColor;
}
.mide-acordeon--color summary span::after { transform: rotate(90deg); }
.mide-acordeon--color[open] summary span::after { display: none; }`

export function accordionCss(color: boolean) {
  return accordionBase + '\n' + (color ? tonal : simple)
}

export const crumbsCss = `.mide-ruta {
  ${base}
}
.mide-ruta ol {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 12px;
  list-style: none;
  padding: 0;
  margin: 0;
}
.mide-ruta li {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  overflow-wrap: anywhere;
}
.mide-ruta li:not(:last-child)::after {
  content: "";
  width: 7px;
  height: 7px;
  border: solid currentColor;
  border-width: 2px 2px 0 0;
  transform: rotate(45deg);
}
.mide-ruta a {
  color: inherit;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  text-underline-offset: 4px;
}
.mide-ruta a:hover { text-decoration-thickness: 2px; }
.mide-ruta a:focus-visible {
  ${focus}
}
.mide-ruta [aria-current] {
  font-weight: 500;
  color: var(--mide-indigo, #3369e9);
}
@media (max-width: 39.99rem) {
  .mide-ruta li:not(:nth-last-child(2)) { display: none; }
  .mide-ruta li:nth-last-child(2)::after {
    order: -1;
    transform: rotate(-135deg);
  }
}`

export const paginationCss = `.mide-paginacion {
  ${base}
  display: grid;
  gap: 16px;
}
.mide-paginacion ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.mide-paginacion li {
  padding: 12px 0;
  border-bottom: 1px solid #d5d4cc;
}
.mide-paginacion a {
  color: inherit;
  text-underline-offset: 4px;
}
.mide-paginacion strong { font-weight: 500; }
.mide-paginacion [role="status"] { font-size: .875rem; }
.mide-paginacion nav {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mide-paginacion button {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  min-height: 44px;
  min-width: 44px;
  padding: 6px;
  border: 1px solid transparent;
  border-radius: 50%;
  font: inherit;
  background: none;
  color: inherit;
  cursor: pointer;
}
.mide-paginacion button[aria-disabled="true"] {
  color: #77766f;
  cursor: not-allowed;
}
.mide-paginacion button[aria-current] {
  background: var(--mide-accion, #76be21);
  font-weight: 500;
  border-color: currentColor;
}
.mide-paginacion button:not([aria-disabled="true"]):hover {
  border-color: currentColor;
}
.mide-paginacion :is(button, a):focus-visible {
  ${focus}
}`

export const navigationCss = [
  tabsBase,
  compact,
  ...Object.values(tabVariants),
  accordionBase,
  simple,
  tonal,
  crumbsCss,
  paginationCss,
].join('\n\n')
