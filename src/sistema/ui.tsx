import { useEffect, useLayoutEffect, useId, useRef, useState, type ReactNode } from 'react'
import { publicAssetPath } from '../library/asset-path'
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

export function Code({
  css,
  html,
  label = 'Ver CSS',
  title = 'Código',
  children,
}: {
  css: string
  html?: string
  label?: string
  title?: string
  children?: ReactNode
}) {
  const [mode, set] = useState<'CSS' | 'HTML' | null>(null)
  const value = mode === 'HTML' && html ? html : css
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
            {html ? (
              <Options values={['CSS', 'HTML']} current={mode} change={set} label="Lenguaje" />
            ) : (
              <strong>CSS</strong>
            )}
            <Copy key={mode} label={'Copiar ' + mode} value={value} />
          </div>
          <pre tabIndex={0}>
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
