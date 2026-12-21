'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { cardCss, formCss, noticeCss, tabsCss, accordionCss, buttonCss } from './stylesheet'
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

export function Forms() {
  const id = useId()
  const email = useRef<HTMLInputElement>(null)
  const room = useRef<HTMLSelectElement>(null)
  const [errors, setErrors] = useState({ email: '', room: '' })
  const [validated, setValidated] = useState(false)
  const valid = validated && !errors.email && !errors.room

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
      <Code css={formCss + '\n\n' + buttonCss} title="Formulario" />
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

const tabs = [
  {
    label: 'Museo',
    title: 'Museo Interactivo de Economía',
    text: 'La entrada está en Tacuba 17, esquina con Bolívar, en el Centro Histórico de la Ciudad de México.',
  },
  {
    label: 'Claustro',
    title: 'Claustro Principal',
    text: 'El patio de la planta baja cuenta con una velaria retráctil que protege del sol y la lluvia.',
  },
  {
    label: 'Sala',
    title: 'Sala Aristóteles',
    text: 'En el tercer piso puedes organizar talleres, reuniones y presentaciones de libros.',
  },
]

const questions = [
  {
    question: '¿Cómo llego al MIDE en Metro?',
    answer: 'Baja en Allende, en la línea 2, o en Bellas Artes, en las líneas 2 y 8.',
  },
  {
    question: '¿Qué datos necesito para cotizar un evento?',
    answer:
      'Indica la fecha tentativa, el horario, el tipo de evento, el número de asistentes y los servicios que necesitas.',
  },
  {
    question: '¿Qué equipo incluye la Sala Aristóteles?',
    answer: 'La sala cuenta con wifi, proyector, Apple TV, sonido e iluminación básica.',
  },
]

const accordionHtml = questions
  .map(
    (item) => `<details class="mide-acordeon">
  <summary>
    ${item.question}
    <img src="${symbol('expand_more')}" width="24" height="24" alt="">
  </summary>
  <p>${item.answer}</p>
</details>`,
  )
  .join('\n')

export function Navigation() {
  const id = useId()
  const [active, setActive] = useState(0)
  function onKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(next)
    document.getElementById(id + '-tab-' + next)?.focus()
  }

  return (
    <div className={styles.stack}>
      <h3>Pestañas</h3>
      <div className={styles.sample}>
        <div className="mide-pestanas" role="tablist" aria-label="Espacios del MIDE">
          {tabs.map((tab, index) => (
            <button
              type="button"
              role="tab"
              key={tab.label}
              id={id + '-tab-' + index}
              aria-controls={id + '-panel-' + index}
              aria-selected={active === index}
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => onKey(event, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {tabs.map((tab, index) => (
          <div
            className="mide-panel"
            key={tab.label}
            id={id + '-panel-' + index}
            role="tabpanel"
            aria-labelledby={id + '-tab-' + index}
            tabIndex={0}
            hidden={active !== index}
          >
            <strong>{tab.title}</strong>
            <span>{tab.text}</span>
          </div>
        ))}
      </div>
      <p className={styles.note}>
        Usa las flechas izquierda y derecha para cambiar de pestaña, Inicio y Fin para ir a los extremos y Tab para
        entrar al panel. Sincroniza <code>aria-selected</code>, <code>tabindex</code> y <code>hidden</code> con
        JavaScript.
      </p>
      <Code css={tabsCss} title="Pestañas" label="Ver CSS de pestañas" />
      <h3>Acordeón</h3>
      <div>
        {questions.map((item) => (
          <details key={item.question} className="mide-acordeon">
            <summary>
              {item.question}
              <Icon name="expand_more" size={24} />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
      <p className={styles.note}>
        Usa <code>details</code> y <code>summary</code> para que cada respuesta pueda abrirse de forma
        independiente con Enter o Espacio.
      </p>
      <Code css={accordionCss} html={accordionHtml} title="Acordeón" label="Ver CSS del acordeón" />
    </div>
  )
}
