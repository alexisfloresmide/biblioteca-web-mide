import { useEffect, useLayoutEffect, useId, useRef, useState, type ReactNode } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { fontFaces, libraryUrl, sharpFiles } from './foundations'
import s from './system.module.css'

export const asset = (name: string) => publicAssetPath('/sistema/' + name)

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const mask = `url("${asset('iconos/' + name + '.svg')}") center / contain no-repeat`
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        flexShrink: 0,
        backgroundColor: 'currentColor',
        mask,
        WebkitMask: mask,
      }}
    />
  )
}

export function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useLayoutEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-labelledby={id}
      onCancel={close}
      onClick={(event) => {
        if (event.target === dialog.current) close()
      }}
    >
      <div>
        <div className={s.row}>
          <h3 id={id}>{title}</h3>
          <button type="button" aria-label="Cerrar" className={s.iconBtn} onClick={close}>
            <Icon name="close" size={24} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Copy({
  value,
  label,
  children,
  className = s.control,
}: {
  value: string
  label: string
  children?: ReactNode
  className?: string
}) {
  const [status, set] = useState<'idle' | 'done' | 'manual'>('idle')
  useEffect(() => {
    if (status !== 'done') return
    const t = setTimeout(() => set('idle'), 1800)
    return () => clearTimeout(t)
  }, [status])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      set('done')
    } catch {
      set('manual')
    }
  }
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={copy}
        title={label}
        aria-label={status === 'done' ? 'Copiado' : children ? undefined : label}
      >
        {status === 'done' ? (
          <>
            <Icon name="check" size={18} /> Copiado
          </>
        ) : children ? (
          <>
            <span className={s.sr}>{label} </span>
            {children}
          </>
        ) : (
          <>
            <Icon name="content_copy" size={18} /> {label}
          </>
        )}
      </button>
      <span role="status" className={s.sr}>
        {status === 'done' ? 'Copiado al portapapeles' : ''}
      </span>
      {status === 'manual' && (
        <Dialog title="Copia manual" close={() => set('idle')}>
          <p>El navegador bloqueó el portapapeles. Selecciona el contenido y pulsa ⌘ C o Ctrl C.</p>
          <textarea aria-label={label} readOnly rows={6} onFocus={(e) => e.target.select()} value={value} />
        </Dialog>
      )}
    </>
  )
}

const interfaceFonts = fontFaces(
  libraryUrl,
  sharpFiles.filter(([width]) => width === 20),
)

// Los ejemplos copiados pueden vivir fuera del dominio de la Biblioteca.
function exampleHtml(html: string | (() => string)) {
  const value = typeof html === 'function' ? html() : html
  return value
    .replaceAll('src="' + publicAssetPath('/'), 'src="' + libraryUrl + '/')
    .replaceAll('href="' + publicAssetPath('/'), 'href="' + libraryUrl + '/')
}

export function Code({
  css,
  html,
  js,
  label = 'Ver CSS',
  title = 'Código',
  children,
}: {
  css: string
  html?: string | (() => string)
  js?: string
  label?: string
  title?: string
  children?: ReactNode
}) {
  const [mode, set] = useState<string | null>(null)
  const [includeFonts, setIncludeFonts] = useState(true)
  const hasFontOption = css.includes('MIDE Sharp 20') && !css.includes('@font-face')
  const snippet = mode === 'CSS' && hasFontOption && includeFonts ? css + '\n\n' + interfaceFonts : css
  const languages = ['CSS', ...(html ? ['HTML'] : []), ...(js ? ['JS'] : [])]
  const value = mode === 'HTML' && html ? exampleHtml(html) : mode === 'JS' && js ? js : snippet
  return (
    <>
      <button
        type="button"
        className={s.control}
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus()
          set('CSS')
        }}
      >
        <Icon name="code" />
        {label}
      </button>
      {mode && (
        <Dialog title={title} close={() => set(null)}>
          {children}
          <div className={s.row}>
            {languages.length > 1 ? (
              <Options values={languages} current={mode} change={set} label="Lenguaje" />
            ) : (
              <strong>CSS</strong>
            )}
            <Copy key={mode + String(includeFonts)} label={'Copiar ' + mode} value={value} />
          </div>
          {mode === 'CSS' && hasFontOption && (
            <label className={s.includeFonts}>
              <input type="checkbox" checked={includeFonts} onChange={(e) => setIncludeFonts(e.target.checked)} />
              Incluir Sharp Grotesk 20 desde la Biblioteca
            </label>
          )}
          <pre key={mode} tabIndex={0}>
            <code>{value}</code>
          </pre>
        </Dialog>
      )}
    </>
  )
}

export function Options<T extends string>({
  label,
  values,
  current,
  change,
  tabs = false,
}: {
  label: string
  values: readonly T[]
  current: T
  change: (v: T) => void
  tabs?: boolean
}) {
  return (
    <div className={tabs ? s.tabs : s.options} role="group" aria-label={label}>
      {values.map((v) => (
        <button key={v} type="button" aria-pressed={current === v} onClick={() => change(v)}>
          {v}
        </button>
      ))}
    </div>
  )
}

export const normalize = (v: string) =>
  v
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
