import { fonts } from './foundations'

const common = `.mide-tarjeta {
  container-type: inline-size;
  box-sizing: border-box;
  border: 1px solid #e1e1dc;
  border-radius: var(--mide-radio-16, 16px);
  font: 400 1rem/1.5 var(--mide-fuente, ${fonts});
  background: white;
  color: var(--mide-texto, #262420);
  overflow-wrap: anywhere;
}
.mide-tarjeta__cuerpo {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 12px;
  padding: var(--mide-espacio-32, 32px);
}
.mide-tarjeta__tipo {
  font-size: .875rem;
  font-weight: 500;
}
.mide-tarjeta h4 {
  margin: 0;
  font: 700 1.75rem/2.25rem var(--mide-fuente, ${fonts});
  text-wrap: balance;
}
.mide-tarjeta p { margin: 0; }
.mide-tarjeta__acciones {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 24px;
}
.mide-tarjeta a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  color: inherit;
  font-weight: 500;
  text-underline-offset: 4px;
}
.mide-tarjeta a:hover { text-decoration-thickness: 2px; }
.mide-tarjeta :is(a, input):focus-visible {
  outline: 3px solid currentColor;
  outline-offset: 4px;
}
@container (width < 36rem) {
  .mide-tarjeta__cuerpo { padding: var(--mide-espacio-16, 16px); }
  .mide-tarjeta h4 { font-size: 1.5rem; line-height: 2rem; }
}
@media (width < 40rem) {
  .mide-tarjeta { border-radius: var(--mide-radio-8, 8px); }
}`

const agenda = `.mide-tarjeta--agenda .mide-tarjeta__cuerpo {
  grid-template-columns: 7rem minmax(0, 1fr);
  gap: 12px 24px;
}
.mide-tarjeta--agenda time {
  display: grid;
  justify-items: center;
  align-content: center;
  grid-row: 1 / 5;
  align-self: start;
  width: 100%;
  min-height: 8rem;
  background: var(--mide-ambar, #FDB602);
  border-radius: var(--mide-radio-12, 12px);
  line-height: 1.25;
}
.mide-tarjeta--agenda time b { font-size: 3rem; line-height: 1; }
.mide-tarjeta--agenda label {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.mide-tarjeta--agenda input {
  width: 20px;
  height: 20px;
  margin: 0;
  accent-color: var(--mide-noche, #22304C);
  cursor: pointer;
}
@container (width < 36rem) {
  .mide-tarjeta--agenda .mide-tarjeta__cuerpo { grid-template-columns: minmax(0, 1fr); }
  .mide-tarjeta--agenda time {
    grid-row: auto;
    display: flex;
    align-items: baseline;
    gap: 6px;
    box-sizing: border-box;
    min-height: 0;
    width: auto;
    padding: 8px 12px;
  }
  .mide-tarjeta--agenda time b { font-size: 1.25rem; }
}`

const horizontal = `.mide-tarjeta--horizontal .mide-tarjeta__fila {
  display: grid;
  grid-template-columns: 44% minmax(0, 1fr);
  align-items: center;
  padding: var(--mide-espacio-32, 32px);
  gap: var(--mide-espacio-32, 32px);
}
@container (width >= 36rem) {
  .mide-tarjeta--horizontal .mide-tarjeta__cuerpo { padding: 0; }
}
.mide-tarjeta--horizontal .mide-tarjeta__imagen {
  width: 100%;
  height: auto;
  display: block;
  border-radius: var(--mide-radio-8, 8px);
}
@container (width < 36rem) {
  .mide-tarjeta--horizontal .mide-tarjeta__fila {
    grid-template-columns: minmax(0, 1fr);
    padding: 0;
    gap: 0;
  }
  .mide-tarjeta--horizontal .mide-tarjeta__imagen { border-radius: 8px 8px 0 0; }
}`

const resource = `.mide-tarjeta--recurso {
  background: var(--mide-noche, #22304C);
  color: var(--mide-hueso, #FCFAF5);
  border-color: transparent;
}
.mide-tarjeta--recurso .mide-tarjeta__tipo {
  border-radius: var(--mide-radio-32, 32px);
  padding: 4px 16px;
  color: var(--mide-carbon, #262420);
  background: var(--mide-indigo-2, #D3DFFA);
}
.mide-tarjeta--recurso a img {
  padding: 8px;
  border-radius: 50%;
  background: var(--mide-verde, #76BE21);
  box-sizing: content-box;
}
@media (prefers-reduced-motion: no-preference) {
  .mide-tarjeta--recurso a img { transition: transform 200ms ease-out; }
  .mide-tarjeta--recurso a:is(:hover, :focus-visible) img { transform: translateY(3px); }
}`

export const galleryStyles = {
  Agenda: common + '\n' + agenda,
  Horizontal: common + '\n' + horizontal,
  Recurso: common + '\n' + resource,
}
export const galleryCss = [common, agenda, horizontal, resource].join('\n\n')
