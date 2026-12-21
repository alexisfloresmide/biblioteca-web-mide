'use client'

import { useId, useRef, useState } from 'react'
import { dialogCss } from './dialogStyles'
import { Code, Options } from './ui'
import styles from './patterns.module.css'

const dialogJs = `// Ejecuta después de insertar el HTML.
document.querySelectorAll('.mide-lectura').forEach(root => {
  const button = root.querySelector('button[aria-haspopup]');
  const dialog = root.querySelector('dialog');
  const form = dialog.querySelector('form');
  const sample = root.querySelector('.mide-lectura__texto');
  const preview = dialog.querySelector('.mide-lectura__texto');
  const night = form.querySelector('[role="switch"]');

  function update(target) {
    target.dataset.talla = form.elements.namedItem('talla').value;
    target.dataset.noche = String(night.checked);
  }

  button.addEventListener('click', () => {
    button.focus();
    form.elements.namedItem('talla').value = sample.dataset.talla;
    night.checked = sample.dataset.noche === 'true';
    update(preview);
    dialog.showModal();
  });
  form.addEventListener('change', () => update(preview));
  form.addEventListener('submit', event => {
    if (event.submitter?.value === 'aplicar') {
      update(sample);
      root.querySelector('[role="status"]').textContent =
        'Preferencias aplicadas · ' + sample.dataset.talla + ' px · ' +
        (night.checked ? 'Fondo oscuro' : 'Fondo claro');
    }
  });
  dialog.addEventListener('close', () => button.focus());
});`

const variants = ['Diálogo centrado', 'Panel lateral'] as const
const sizes = [16, 20, 24]
const initial = { size: 16, dark: false }

export function DialogExamples() {
  const [variant, setVariant] = useState<(typeof variants)[number]>(variants[0])
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const [message, setMessage] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  const side = variant === 'Panel lateral'

  function open() {
    trigger.current?.focus()
    setDraft(saved)
    panel.current?.showModal()
  }

  function apply() {
    setSaved(draft)
    setMessage('Preferencias aplicadas · ' + draft.size + ' px · ' + (draft.dark ? 'Fondo oscuro' : 'Fondo claro'))
  }

  return (
    <div className={styles.stack}>
      <div className={styles.toolbar}>
        <Options label="Presentación del diálogo" values={variants} current={variant} change={setVariant} />
        <Code
          title={variant}
          css={dialogCss}
          html={() => root.current?.outerHTML.replaceAll('><', '>\n<') || ''}
          js={dialogJs}
        />
      </div>
      <div className="mide-lectura" ref={root}>
        <div className="mide-lectura__texto" data-talla={saved.size} data-noche={saved.dark}>
          <strong>La economía en tu día a día</strong>
          <p>¿Qué cambia en tu lista de compras cuando suben los precios?</p>
        </div>
        <div className="mide-lectura__fila">
          <button type="button" aria-haspopup="dialog" ref={trigger} onClick={open}>
            {side ? 'Abrir panel de lectura' : 'Abrir diálogo de lectura'}
          </button>
          <span role="status">{message}</span>
        </div>
        <dialog ref={panel} aria-labelledby={id} data-panel={side} onClose={() => trigger.current?.focus()}>
          <form method="dialog">
            <h3 id={id}>Preferencias de lectura</h3>
            <fieldset>
              <legend>Tamaño del texto</legend>
              <div className="mide-lectura__fila">
                {sizes.map((size) => (
                  <label key={size}>
                    <input
                      type="radio"
                      name="talla"
                      value={size}
                      checked={draft.size === size}
                      onChange={() => setDraft({ ...draft, size })}
                    />
                    {size} px
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mide-lectura__fila">
              <label>
                <input
                  type="checkbox"
                  role="switch"
                  checked={draft.dark}
                  onChange={(e) => setDraft({ ...draft, dark: e.target.checked })}
                />
                Fondo oscuro
              </label>
            </div>
            <div className="mide-lectura__texto" data-talla={draft.size} data-noche={draft.dark}>
              <strong>Vista previa</strong>
              <p>La economía en tu día a día</p>
            </div>
            <div className="mide-lectura__fila">
              <button type="submit" value="aplicar" onClick={apply}>Aplicar</button>
              <button type="submit" value="cancelar">Cancelar</button>
            </div>
          </form>
        </dialog>
      </div>
      <p className={styles.note}>
        {side
          ? 'Usa el panel para ajustar varias opciones sin perder de vista el contenido.'
          : 'Usa el diálogo centrado para una decisión breve.'}{' '}
        Aplicar cambia solo la muestra. Cancelar o Esc descarta los ajustes y devuelve el foco al botón de apertura.
      </p>
    </div>
  )
}
