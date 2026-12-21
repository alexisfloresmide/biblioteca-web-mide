import { useRef, useState } from 'react'
import { publicAssetPath } from '../library/asset-path'
import { libraryPages } from '../library/catalog'
import { Code, Options, normalize } from './ui'
import { utilityCss } from './utilityStyles'
import s from './system.module.css'

const categories: Record<string, string> = {
  'dia-nu': 'Promoción',
  '2x1': 'Promoción',
  'epic-life': 'Recorrido',
  'renta-de-espacios': 'Recorrido',
  'foro-educativo': 'Educación',
}
const pages = libraryPages.map(({ title, slug, href, modules }) => ({
  title,
  type: categories[slug] || 'Página',
  href: publicAssetPath(href),
  file: modules[0].downloadUrl,
}))
const groups = ['Todos', ...new Set(pages.map((p) => p.type))]
const modes = ['Datos', 'Cargando', 'Sin resultados', 'Error'] as const

// Ejemplo autónomo para el marcado exportado. El filtro y el orden se aplican en el cliente.
const js = `document.querySelectorAll('.mide-catalogo').forEach(root => {
  const input = root.querySelector('input')
  const table = root.querySelector('table')
  const body = table.tBodies[0]
  const filters = root.querySelectorAll('[aria-pressed]')
  const columns = root.querySelectorAll('th button')
  const message = root.querySelector('[role="status"]')
  const notice = root.querySelector('[data-aviso]')
  const loading = root.querySelector('[data-carga]')
  const recovery = root.querySelector('[data-recuperar]')
  const clean = s => s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').trim()
  function update(state = 'Datos') {
    const filter = root.querySelector('[aria-pressed="true"]').textContent
    let count = 0
    for (const row of body.rows) {
      row.hidden = (filter !== 'Todos' && row.cells[1].textContent !== filter) ||
        !clean(row.cells[0].textContent).includes(clean(input.value))
      if (!row.hidden) count++
    }
    const failed = state === 'Error'
    const busy = state === 'Cargando'
    loading.hidden = !busy
    table.hidden = busy || failed || !count
    notice.hidden = busy || !table.hidden
    message.textContent = busy ? 'Cargando proyectos…' : failed ? 'Error de carga' :
      count === 1 ? '1 proyecto' : count + ' proyectos'
    notice.querySelector('strong').textContent = failed ? 'No se pudo cargar la lista' : 'Sin coincidencias'
    notice.querySelector('p').textContent = failed ? 'Comprueba tu conexión e inténtalo de nuevo.' :
      'Prueba otro nombre o elimina los filtros.'
    recovery.textContent = failed ? 'Reintentar' : 'Limpiar filtros'
  }
  input.addEventListener('input', () => update())
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === btn)))
    update()
  }))
  recovery.addEventListener('click', () => {
    if (recovery.textContent === 'Limpiar filtros') {
      input.value = ''
      filters[0].click()
    } else update()
    input.focus()
  })
  columns.forEach((button, i) => button.addEventListener('click', () => {
    const asc = button.parentElement.getAttribute('aria-sort') !== 'ascending'
    columns.forEach(item => {
      item.parentElement.removeAttribute('aria-sort')
      item.querySelector('span').textContent = '↕'
    })
    button.parentElement.setAttribute('aria-sort', asc ? 'ascending' : 'descending')
    button.querySelector('span').textContent = asc ? '↑' : '↓'
    const value = row => row.cells[i].textContent
    const rows = [...body.rows].sort((a,b) =>
      value(a).localeCompare(value(b),'es') * (asc ? 1 : -1))
    body.append(...rows)
  }))
  update(root.dataset.estado)
})`

export function Catalog() {
  const [state, setState] = useState<(typeof modes)[number]>('Datos')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState(groups[0])
  const [sort, setSort] = useState<{ by: 'title' | 'type'; asc: boolean }>({ by: 'title', asc: true })
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const busy = state === 'Cargando'
  const failed = state === 'Error'
  const rows = [...pages].sort((a, b) => a[sort.by].localeCompare(b[sort.by], 'es') * (sort.asc ? 1 : -1))
  const matches = (page: (typeof rows)[number]) =>
    (filter === groups[0] || page.type === filter) && normalize(page.title).includes(normalize(query))
  const total = rows.filter(matches).length

  function show(mode: typeof state) {
    setState(mode)
    setQuery(mode === 'Sin resultados' ? 'Planetario' : '')
    setFilter(groups[0])
  }
  function markup() {
    const sample = root.current!.cloneNode(true) as HTMLDivElement
    sample.querySelector('input')?.setAttribute('value', query)
    return sample.outerHTML.replaceAll('><', '>\n<')
  }

  return (
    <>
      <div className={s.row}>
        <Options
          label="Estado del catálogo"
          values={modes}
          current={state === 'Datos' && !total ? 'Sin resultados' : state}
          change={show}
        />
        <Code title="Tabla con búsqueda, filtros y orden" css={utilityCss} html={markup} js={js} />
      </div>
      <div ref={root} className="mide-catalogo" data-estado={state}>
        <input
          type="search"
          ref={input}
          placeholder="Buscar proyecto"
          aria-label="Buscar proyecto"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setState('Datos')
          }}
        />
        <div role="group" aria-label="Tipo de proyecto">
          {groups.map((group) => (
            <button
              type="button"
              key={group}
              aria-pressed={filter === group}
              onClick={() => {
                setFilter(group)
                setState('Datos')
              }}
            >
              {group}
            </button>
          ))}
        </div>
        <span role="status">
          {busy
            ? 'Cargando proyectos…'
            : failed
              ? 'Error de carga'
              : total === 1
                ? '1 proyecto'
                : total + ' proyectos'}
        </span>
        <div hidden={!busy} data-carga="" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div hidden={busy || (!failed && !!total)} data-aviso="">
          <strong>{failed ? 'No se pudo cargar la lista' : 'Sin coincidencias'}</strong>
          <p>
            {failed ? 'Comprueba tu conexión e inténtalo de nuevo.' : 'Prueba otro nombre o elimina los filtros.'}
          </p>
          <button
            type="button"
            data-recuperar=""
            onClick={() => {
              show('Datos')
              input.current?.focus()
            }}
          >
            {failed ? 'Reintentar' : 'Limpiar filtros'}
          </button>
        </div>
        <table hidden={busy || failed || !total} aria-label="Proyectos de la Biblioteca web MIDE">
          <thead>
            <tr>
              {(['title', 'type'] as const).map((by) => {
                const active = sort.by === by
                return (
                  <th
                    key={by}
                    scope="col"
                    aria-sort={active ? (sort.asc ? 'ascending' : 'descending') : undefined}
                  >
                    <button type="button" onClick={() => setSort({ by, asc: !active || !sort.asc })}>
                      {by === 'title' ? 'Proyecto' : 'Tipo'}{' '}
                      <span aria-hidden="true">{active ? (sort.asc ? '↑' : '↓') : '↕'}</span>
                    </button>
                  </th>
                )
              })}
              <th scope="col">Archivo</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((page) => (
              <tr key={page.href} hidden={!matches(page)}>
                <th scope="row">
                  <a href={page.href}>{page.title}</a>
                </th>
                <td>{page.type}</td>
                <td>
                  <a href={page.file} download="" aria-label={'Descargar ZIP de ' + page.title}>
                    ZIP
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={s.hint}>
        Los filtros y la búsqueda se combinan. Elige Proyecto o Tipo para cambiar el orden. La demostración simula
        la espera y el error. En producción, conserva los filtros al reintentar una solicitud y anuncia el número
        de resultados al actualizar la lista.
      </p>
    </>
  )
}
