'use client'

import { useEffect, useState } from 'react'
import { palette, ratio } from './foundations'
import { asset, Code, Copy, Icon, Options } from './ui'
import { publicAssetPath } from '../library/asset-path'
import { socialCss } from './socialStyles'
import s from './social.module.css'

// Los enlaces de perfil proceden del sitio oficial del museo. Las plataformas
// complementarias solo incluyen un ejemplo gráfico, sin inventar un destino.
type Network = { id: string; name: string; color: string; guide: string; profile?: string }
const networks: Network[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    color: '#0866FF',
    profile: 'https://www.facebook.com/museomide/',
    guide: 'https://about.meta.com/brand/resources/facebook/logo',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    color: '#FF0069',
    profile: 'https://www.instagram.com/museomide/',
    guide: 'https://about.meta.com/brand/resources/instagram',
  },
  {
    id: 'x',
    name: 'X',
    color: '#000000',
    profile: 'https://x.com/museomide',
    guide: 'https://about.x.com/en/who-we-are/brand-toolkit',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    color: '#FF0000',
    profile: 'https://www.youtube.com/midemuseo',
    guide: 'https://www.youtube.com/howyoutubeworks/resources/brand-resources/',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    color: '#0A66C2',
    profile: 'https://www.linkedin.com/company/museo-mide',
    guide: 'https://brand.linkedin.com/linkedin-logo',
  },
  {
    id: 'threads',
    name: 'Threads',
    color: '#000000',
    profile: 'https://www.threads.com/@museomide',
    guide: 'https://www.meta.com/brand/resources/instagram/threads',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    color: '#000000',
    profile: 'https://www.tiktok.com/@museomide',
    guide: 'https://developers.tiktok.com/docs/en/getting-started-design-guidelines',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    color: '#25D366',
    guide: 'https://about.meta.com/brand/resources/whatsapp/whatsapp-brand',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    color: '#1ED760',
    guide: 'https://developer.spotify.com/documentation/design',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    color: '#BD081C',
    guide: 'https://business.pinterest.com/en/brand-guidelines',
  },
  { id: 'telegram', name: 'Telegram', color: '#26A5E4', guide: 'https://telegram.org/tour/screenshots' },
  { id: 'bluesky', name: 'Bluesky', color: '#1185FE', guide: 'https://bsky.social/about/blog/press-faq' },
]

const variants = ['Marca', 'Blanco', 'Negro', 'Icono MIDE', 'Fondo MIDE'] as const
type Variant = (typeof variants)[number]
const file = (network: Network) => asset('redes/' + network.id + '.svg')

function colors(network: Network, mode: Variant, tone: string) {
  if (mode === 'Fondo MIDE') {
    return { foreground: ratio('#FFFFFF', tone) > ratio('#000000', tone) ? '#FFFFFF' : '#000000', surface: tone }
  }
  const foreground =
    mode === 'Marca' ? network.color : mode === 'Blanco' ? '#FFFFFF' : mode === 'Negro' ? '#000000' : tone
  return { foreground, surface: ratio(foreground, '#FFFFFF') >= 3 ? '#FFFFFF' : '#262420' }
}

function variantSvg(
  svg: string,
  network: Network,
  mode: Variant,
  size: number,
  foreground: string,
  surface: string,
) {
  const glyph = svg
    .replaceAll(network.color, foreground)
    .replace('width="32" height="32"', `width="${size}" height="${size}"`)
  if (mode !== 'Fondo MIDE') return glyph
  // La versión con soporte conserva el dibujo original y centra el icono en 64 px.
  const inset = (64 - size) / 2
  const inner = glyph
    .replace('<svg ', `<svg x="${inset}" y="${inset}" `)
    .replace('role="img"', 'aria-hidden="true"')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img">
  <title>${network.name}</title>
  <rect width="64" height="64" rx="12" fill="${surface}"/>
  ${inner}
</svg>`
}

function Downloads({
  network,
  mode,
  size,
  foreground,
  surface,
  toneId,
}: {
  network: Network
  mode: Variant
  size: number
  foreground: string
  surface: string
  toneId: string
}) {
  const [source, setSource] = useState('')
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch(file(network), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('SVG')
        return response.text()
      })
      .then((text) => setSource(text.trim()))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [network, retry])

  if (failed)
    return (
      <button
        type="button"
        className={s.download}
        onClick={() => {
          setFailed(false)
          setRetry(retry + 1)
        }}
      >
        Volver a cargar el SVG
      </button>
    )
  if (!source) return <span role="status">Cargando SVG…</span>

  const svg = variantSvg(source, network, mode, size, foreground, surface)
  const suffix =
    mode === 'Icono MIDE' ? 'icono-' + toneId : mode === 'Fondo MIDE' ? 'fondo-' + toneId : mode.toLowerCase()
  const name = network.id + '-' + suffix + '-' + size
  const classes = 'mide-social mide-social--' + name
  const html =
    network.profile && mode === 'Marca'
      ? `<a class="${classes}" href="${network.profile}" aria-label="MIDE en ${network.name}">
  ${svg.replace('role="img"', 'aria-hidden="true"')}
</a>`
      : `<span class="${classes}">
  ${svg}
</span>`
  const css = socialCss + `\n\n.mide-social--${name} { --mide-social-fondo: ${surface}; }`
  return (
    <>
      <Code css={css} html={html} title={network.name + ' · ' + mode} />
      <Copy key={name} label="Copiar SVG" value={svg} />
      <a
        className={s.download}
        href={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)}
        download={name + '.svg'}
      >
        <Icon name="download" size={18} /> Descargar SVG
      </a>
    </>
  )
}

export function Social() {
  const [network, select] = useState(networks[0])
  const [mode, setMode] = useState<Variant>('Marca')
  const [size, setSize] = useState('32 px')
  const [tone, setTone] = useState(palette[0])
  const custom = mode === 'Icono MIDE' || mode === 'Fondo MIDE'
  const px = parseInt(size)
  const { foreground, surface } = colors(network, mode, tone.hex)
  const contrast = ratio(foreground, surface).toFixed(2)
  return (
    <div className={s.social}>
      <div className={s.controls}>
        <Options label="Color de redes sociales" values={variants} current={mode} change={setMode} />
        <Options
          label="Tamaño del símbolo social"
          values={['24 px', '32 px', '40 px']}
          current={size}
          change={setSize}
        />
      </div>
      {custom && (
        <div className={s.palette}>
          <div className={s.colors} role="group" aria-label="Colores del MIDE">
            {palette.map((color) => (
              <button
                type="button"
                key={color.id}
                title={color.name + ' · ' + color.hex}
                aria-label={color.name}
                aria-pressed={color === tone}
                onClick={() => setTone(color)}
              >
                <span
                  style={{
                    backgroundColor: color.hex,
                    color: colors(network, 'Fondo MIDE', color.hex).foreground,
                  }}
                >
                  {tone === color && <Icon name="check" size={16} />}
                </span>
              </button>
            ))}
          </div>
          <span>
            {tone.name} · {tone.hex}
          </span>
        </div>
      )}
      <div className={s.grid} role="group" aria-label="Seleccionar red social">
        {networks.map((item) => {
          const { foreground, surface } = colors(item, mode, tone.hex)
          const mask = `url("${file(item)}") center/contain no-repeat`
          return (
            <button type="button" key={item.id} aria-pressed={item === network} onClick={() => select(item)}>
              <span className={s.canvas} style={{ backgroundColor: surface }}>
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: foreground, width: px, height: px, mask, WebkitMask: mask }}
                />
              </span>
              <span>{item.name}</span>
            </button>
          )
        })}
      </div>
      <div className={s.details}>
        <div className={s.controls}>
          <div className={s.selection} aria-live="polite">
            <h3>{network.name}</h3>
            <span>
              {mode} · {size}
            </span>
          </div>
          <div className={s.links}>
            {network.profile && (
              <a href={network.profile}>
                Perfil del museo <Icon name="arrow_outward" size={16} />
              </a>
            )}
            <a href={network.guide}>
              Recursos de la marca <Icon name="arrow_outward" size={16} />
            </a>
          </div>
        </div>
        <div className={s.values}>
          <Copy
            key={'icono-' + foreground}
            label={'Copiar color del icono ' + foreground}
            value={foreground}
            className={s.value}
          >
            <i style={{ backgroundColor: foreground }} /> Icono {foreground}
            <Icon name="content_copy" size={16} />
          </Copy>
          <Copy
            key={'fondo-' + surface}
            label={'Copiar color del fondo ' + surface}
            value={surface}
            className={s.value}
          >
            <i style={{ backgroundColor: surface }} /> Fondo {surface}
            <Icon name="content_copy" size={16} />
          </Copy>
          <span>Contraste {contrast}:1</span>
        </div>
        <p className={s.note}>
          {mode === 'Fondo MIDE'
            ? 'El SVG incluye el soporte de 64 px y un símbolo blanco o negro según el contraste.'
            : 'El SVG tiene fondo transparente. El CSS incluye el fondo de la muestra.'}
        </p>
        <div className={s.actions}>
          <Downloads
            key={network.id}
            network={network}
            mode={mode}
            size={px}
            foreground={foreground}
            surface={surface}
            toneId={tone.id}
          />
        </div>
      </div>
      <p className={s.note}>
        «Marca» usa referencias de una tinta. Los colores MIDE y las versiones monocromas son pruebas visuales.
        Antes de publicar, verifica los permisos, los colores permitidos, el tamaño mínimo y el área de protección
        en la guía de cada red.
      </p>
      <div className={s.links}>
        <a className={s.download} href={publicAssetPath('/descargas/redes-mide.zip')} download>
          <Icon name="download" size={18} /> {networks.length} SVG de referencia
        </a>
        <a href={asset('redes/fuentes.txt')}>Fuentes y derechos de marca</a>
      </div>
    </div>
  )
}
