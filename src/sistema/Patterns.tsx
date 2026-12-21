'use client'

import { useId, useRef, useState } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { cardCss, formCss, noticeCss, buttonCss } from './stylesheet'
import { Code, Icon } from './ui'
import styles from './patterns.module.css'

const spaces = publicAssetPath('/secciones/renta-de-espacios/')
const photo = (name: string) => spaces + 'assets/' + name + '.webp'
const symbol = (name: string) => publicAssetPath('/sistema/iconos/' + name + '.svg')

const cards = [
  {
    photo: 'arcos',
    alt: 'Fuente de piedra entre los arcos de cantera del patio central del MIDE',
    title: 'Claustro Principal',
    description: 'Explora el patio en 3D y descubre cómo cambia para cada evento.',
    action: 'Iniciar recorrido',
    href: spaces,
  },
  {
    photo: 'auditorio',
    alt: 'Filas de sillas bajo las arcadas iluminadas en violeta',
    title: 'Renta de espacios',
    description: 'Consulta el aforo, el equipo disponible y cómo pedir una cotización.',
    action: 'Ver preguntas frecuentes',
    href: spaces + '#preguntas-frecuentes',
  },
]

const cardHtml = cards
  .map(
    (card) => `<a class="mide-ficha" href="${card.href}">
  <img class="mide-ficha__portada" loading="lazy"
    src="${photo(card.photo)}" alt="${card.alt}">
  <span class="mide-ficha__contenido">
    <strong>${card.title}</strong>
    <span>${card.description}</span>
    <span class="mide-ficha__accion">
      ${card.action}
      <img src="${symbol('arrow_forward')}" width="24" height="24" alt="">
    </span>
  </span>
</a>`,
  )
  .join('\n\n')

export function Cards() {
  const [measure, setMeasure] = useState(false)
  return (
    <div className={styles.stack}>
      <div className={styles.toolbar}>
        <span>Portada 16:9 · Separación de 12 px</span>
        <label className={styles.measure}>
          <input type="checkbox" checked={measure} onChange={(e) => setMeasure(e.target.checked)} />
          Mostrar padding
        </label>
      </div>
      <div className={styles.pair} data-measure={measure}>
        {cards.map((card) => (
          <a key={card.href} href={card.href} className="mide-ficha">
            <img loading="lazy" className="mide-ficha__portada" src={photo(card.photo)} alt={card.alt} />
            <span className="mide-ficha__contenido">
              <strong>{card.title}</strong>
              <span>{card.description}</span>
              <span className="mide-ficha__accion">
                {card.action}
                <Icon name="arrow_forward" size={24} />
              </span>
            </span>
          </a>
        ))}
      </div>
      <p className={styles.note}>
        El área de texto lleva 32 px de padding y la tarjeta tiene un radio de 16 px. En pantallas de menos de 640
        px se reducen a 16 y 8 px, respectivamente. Toda la tarjeta abre un solo destino. Describe la foto si
        aporta información o deja <code>alt=""</code> si es decorativa.
      </p>
      <Code css={cardCss} html={cardHtml} title="Tarjetas" />
    </div>
  )
}

const validationJs = `document.querySelectorAll('.mide-form').forEach(form => {
  const fields = [...form.querySelectorAll('[required]')]
  const status = form.querySelector('[role="status"]')
  let attempted = false
  function validate(submit) {
    let firstError
    for (const field of fields) {
      const help = field.closest('.mide-campo').querySelector('small')
      const invalid = attempted && !field.validity.valid
      field.setAttribute('aria-invalid', String(invalid))
      help.classList.toggle('mide-campo__error', invalid)
      help.textContent = !invalid ? 'Obligatorio' :
        field.tagName === 'SELECT' ? 'Elige uno de los espacios.' :
        field.validity.valueMissing ? 'Escribe un correo de prueba.' :
        'Usa un correo como hola@ejemplo.mx.'
      if (invalid && !firstError) firstError = field
    }
    const valid = submit && !firstError
    status.textContent = valid ? 'Campos válidos' : ''
    status.classList.toggle('mide-form__ok', valid)
    if (submit) firstError?.focus()
  }
  form.addEventListener('submit', event => {
    event.preventDefault()
    attempted = true
    validate(true)
  })
  form.addEventListener('input', () => { if (attempted) validate(false) })
  form.addEventListener('reset', () => { attempted = false; validate(false) })
})`

export function Forms() {
  const id = useId()
  const email = useRef<HTMLInputElement>(null)
  const room = useRef<HTMLSelectElement>(null)
  const [errors, setErrors] = useState({ email: '', room: '' })
  const [validated, setValidated] = useState(false)
  const valid = validated && !errors.email && !errors.room

  // Exportar la plantilla inicial evita incluir datos o errores de la demostración.
  function markup() {
    const sample = email.current?.form?.cloneNode(true) as HTMLFormElement | undefined
    if (!sample) return ''
    sample.className = 'mide-form'
    sample.querySelector('p')?.removeAttribute('class')
    sample.querySelector('input[type="email"]')?.removeAttribute('value')
    sample.querySelectorAll('[required]').forEach((field) => field.setAttribute('aria-invalid', 'false'))
    sample.querySelectorAll('small').forEach((help) => {
      help.removeAttribute('class')
      help.textContent = 'Obligatorio'
    })
    sample.querySelector('[role="status"]')?.replaceChildren()
    return sample.outerHTML.replaceAll(id, 'consulta').replaceAll('><', '>\n<')
  }

  function validate(submit: boolean) {
    const input = email.current
    const select = room.current
    if (!input || !select) return
    const emailError = input.validity.valueMissing
      ? 'Escribe un correo de prueba.'
      : input.validity.typeMismatch
        ? 'Usa un correo como hola@ejemplo.mx.'
        : ''
    const roomError = select.value ? '' : 'Elige uno de los espacios.'
    setErrors({ email: emailError, room: roomError })
    setValidated(submit)
    if (submit) {
      if (emailError) input.focus()
      else if (roomError) select.focus()
    }
  }

  return (
    <div className={styles.stack}>
      <form
        className={`mide-form ${styles.sample}`}
        noValidate
        autoComplete="off"
        onSubmit={(event) => {
          event.preventDefault()
          validate(true)
        }}
        onChange={() => {
          if (validated || errors.email || errors.room) validate(false)
        }}
        onReset={() => {
          setValidated(false)
          setErrors({ email: '', room: '' })
        }}
      >
        <div>
          <h3>Consulta de espacios</h3>
          <p className={styles.note}>
            Usa datos de prueba. Esta demostración valida los campos en tu navegador sin enviar ni guardar
            información.
          </p>
        </div>
        <div className="mide-form__fila">
          <div className="mide-campo">
            <label htmlFor={id + '-email'}>Correo electrónico</label>
            <input
              id={id + '-email'}
              ref={email}
              type="email"
              placeholder="hola@ejemplo.mx"
              required
              aria-invalid={!!errors.email}
              aria-describedby={id + '-email-help'}
            />
            <small id={id + '-email-help'} className={errors.email ? 'mide-campo__error' : undefined}>
              {errors.email ? (
                <>
                  <Icon name="error" size={16} />
                  {errors.email}
                </>
              ) : (
                'Obligatorio'
              )}
            </small>
          </div>
          <div className="mide-campo">
            <label htmlFor={id + '-room'}>Espacio</label>
            <select
              id={id + '-room'}
              ref={room}
              required
              defaultValue=""
              aria-invalid={!!errors.room}
              aria-describedby={id + '-room-help'}
            >
              <option value="">Elige un espacio</option>
              <option>Claustro Principal</option>
              <option>Sala Aristóteles</option>
            </select>
            <small id={id + '-room-help'} className={errors.room ? 'mide-campo__error' : undefined}>
              {errors.room ? (
                <>
                  <Icon name="error" size={16} />
                  {errors.room}
                </>
              ) : (
                'Obligatorio'
              )}
            </small>
          </div>
        </div>
        <div className="mide-form__fila">
          <fieldset>
            <legend>Montaje</legend>
            <div className="mide-form__opciones">
              <label>
                <input type="radio" name={id + '-format'} value="auditorio" defaultChecked />
                Auditorio
              </label>
              <label>
                <input type="radio" name={id + '-format'} value="coctel" />
                Cóctel
              </label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Servicios opcionales</legend>
            <div className="mide-form__opciones">
              <label>
                <input type="checkbox" />
                Proyección
              </label>
              <label>
                <input type="checkbox" />
                Sonido
              </label>
            </div>
          </fieldset>
        </div>
        <div className="mide-form__opciones">
          <button type="submit" className="mide-btn mide-btn--sm">
            Validar ejemplo
          </button>
          <button type="reset" className="mide-btn mide-btn--sm mide-btn--secondary">
            Limpiar
          </button>
          <span role="status">
            {valid && (
              <span className="mide-form__ok">
                <Icon name="check_circle" size={24} />
                Campos válidos
              </span>
            )}
          </span>
        </div>
      </form>
      <p className={styles.note}>
        Altura mínima de 48 px, padding de 8 px en vertical y 16 px en horizontal, esquinas rectas. Deja 8 px entre
        etiqueta, campo y ayuda. Al validar, dirige el foco al primer error y explica cómo corregirlo.
      </p>
      <Code css={formCss + '\n\n' + buttonCss} title="Formulario" html={markup} js={validationJs} />
    </div>
  )
}

const notices = [
  {
    key: 'info',
    icon: 'info',
    title: 'Información',
    message: 'Puedes pausar el recorrido y explorar el patio a tu ritmo.',
  },
  { key: 'exito', icon: 'check_circle', title: 'Éxito', message: 'El correo tiene un formato válido.' },
  {
    key: 'advertencia',
    icon: 'warning',
    title: 'Advertencia',
    message: 'Si sales ahora, perderás los cambios sin guardar.',
  },
  {
    key: 'error',
    icon: 'error',
    title: 'Error',
    message: 'Falta el espacio del evento. Elige una opción de la lista.',
  },
]

export function Alerts() {
  const id = useId()
  const [current, setCurrent] = useState(notices[0])
  const urgent = current.key === 'error'
  const message = (
    <div className={'mide-aviso mide-aviso--' + current.key}>
      <Icon name={current.icon} size={24} />
      <div>
        <strong>{current.title}</strong>
        {current.message}
      </div>
    </div>
  )
  const html = `<div role="${urgent ? 'alert' : 'status'}" aria-atomic="true">
  <div class="mide-aviso mide-aviso--${current.key}">
    <img src="${symbol(current.icon)}" width="24" height="24" alt="">
    <div>
      <strong>${current.title}</strong>
      ${current.message}
    </div>
  </div>
</div>`
  return (
    <div className={styles.stack}>
      <div className={styles.sample}>
        <fieldset className={styles.choices}>
          <legend>Tipo de aviso</legend>
          {notices.map((item) => (
            <label key={item.key}>
              <input
                type="radio"
                name={id}
                value={item.key}
                onChange={() => setCurrent(item)}
                checked={current === item}
              />
              {item.title}
            </label>
          ))}
        </fieldset>
        <div role="status" aria-atomic="true">
          {!urgent && message}
        </div>
        <div role="alert" aria-atomic="true">
          {urgent && message}
        </div>
      </div>
      <p className={styles.note}>
        Combina texto e icono con 12 px de separación y 16 px de padding. Usa <code>role="status"</code> para
        novedades y reserva <code>role="alert"</code> para errores que requieren atención inmediata.
      </p>
      <Code css={noticeCss} html={html} title={'Avisos · ' + current.title} />
    </div>
  )
}

export { Navigation } from './Navigation'
