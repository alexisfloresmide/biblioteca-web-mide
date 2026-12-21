import { socialCss } from './socialStyles'
import { readingCss } from './readingStyles'
import { motionCss } from './motionStyles'
import { dialogCss } from './dialogStyles'
import { buttonCss } from './buttonStyles'
import { navigationCss } from './navigationStyles'
import { galleryCss } from './cardStyles'
import { utilityCss } from './utilityStyles'
import { fonts, gridCss, paddingCss, tokens, typeCss } from './foundations'

export { buttonCss }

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
  font-weight: 500;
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
.mide-campo label, .mide-form legend, .mide-form h3 { font-weight: 500; }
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
.mide-aviso strong { display: block; font-weight: 500; }
.mide-aviso--info { background: var(--mide-indigo-2, #d3dffa); }
.mide-aviso--exito { background: #fcfaf5; border-left: 4px solid #76be21; }
.mide-aviso--advertencia { background: var(--mide-ambar-2, #feeab7); }
.mide-aviso--error { background: var(--mide-frambuesa-2, #f7d6db); }`

export const toolkit =
  [
    '/* Sistema de diseño web MIDE · 1.2 */',
    tokens,
    typeCss,
    paddingCss,
    gridCss,
    brandCss,
    motionCss,
    readingCss,
    socialCss,
    buttonCss,
    cardCss,
    galleryCss,
    formCss,
    noticeCss,
    navigationCss,
    utilityCss,
    dialogCss,
  ].join('\n\n') + '\n'
