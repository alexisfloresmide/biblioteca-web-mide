import { fonts } from './foundations'

export const utilityCss = `.mide-catalogo {
  font: 400 1rem/1.5 var(--mide-fuente, ${fonts});
  color: var(--mide-texto, #262420);
  background: #fff;
  padding: clamp(16px, 3vw, 32px);
  border: 1px solid #dbdad4;
  border-radius: 18px;
  container-type: inline-size;
}
.mide-catalogo [hidden] { display: none; }
.mide-catalogo input {
  box-sizing: border-box;
  width: 100%;
  padding: 10px 16px;
  min-height: 48px;
  border: 1px solid #79766f;
  border-radius: 0;
  font: inherit;
  color: inherit;
  background: #fff;
}
.mide-catalogo input::placeholder { color: #615f59; }
.mide-catalogo button {
  font: 500 .875rem/1.4 var(--mide-fuente, ${fonts});
  min-height: 40px;
  color: inherit;
  background: transparent;
  border: 0;
  cursor: pointer;
  padding: 0;
}
.mide-catalogo [role="group"] {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-block: 16px;
}
.mide-catalogo button[aria-pressed], .mide-catalogo [data-recuperar] {
  border: 1px solid #76736d;
  border-radius: 28px;
  padding: 8px 16px;
}
.mide-catalogo button:hover { text-decoration: underline; text-underline-offset: .2em; }
.mide-catalogo button[aria-pressed="true"], .mide-catalogo [data-recuperar] {
  background: var(--mide-carbon, #262420);
  color: white;
  border-color: transparent;
}
.mide-catalogo :is(button, input, a):focus-visible {
  outline: 3px solid var(--mide-foco, #22304c);
  outline-offset: 2px;
}
.mide-catalogo [role="status"] {
  display: block;
  font-size: .875rem;
  margin: 20px 0 12px;
  color: #57544e;
}
.mide-catalogo table {
  border-collapse: collapse;
  text-align: left;
  width: 100%;
  font-size: .9375rem;
  overflow-wrap: anywhere;
}
.mide-catalogo :is(th,td) {
  padding: 12px;
  border-bottom: 1px solid #deddd9;
  font-weight: 400;
}
.mide-catalogo thead th {
  background: var(--mide-hueso, #fcfaf5);
  padding-block: 6px;
  font-size: .875rem;
  font-weight: 500;
}
.mide-catalogo :is(td,th):last-child { text-align: right; }
.mide-catalogo tbody tr:hover { background: #f4f9ef; }
.mide-catalogo a { color: #22304c; text-underline-offset: .22em; }
.mide-catalogo a:hover { text-decoration-thickness: 2px; }
.mide-catalogo [data-aviso] {
  border-radius: 12px;
  background: #f7f4ed;
  text-align: center;
  padding: 28px 12px;
}
.mide-catalogo [data-aviso] strong { font-weight: 500; }
.mide-catalogo [data-aviso] p { margin: 6px 0 18px; }
.mide-catalogo [data-carga] i {
  display: block;
  height: 40px;
  margin: 12px 0;
  background: linear-gradient(100deg,#efefec 25%,#fafaf7 50%,#efefec 75%) 0 0/220% 100%;
  border-radius: 6px;
}
@media (prefers-reduced-motion: no-preference) {
  .mide-catalogo [data-carga] i { animation: mide-espera 1.6s linear 3; }
}
@keyframes mide-espera { to { background-position: -220% 0; } }
@container (max-width: 480px) {
  .mide-catalogo table, .mide-catalogo thead th, .mide-catalogo button { font-size: .8125rem; }
  .mide-catalogo :is(th,td) { padding: 10px 4px; }
  .mide-catalogo thead th, .mide-catalogo td { white-space: nowrap; }
  .mide-catalogo button[aria-pressed] { padding-inline: 10px; }
}`
