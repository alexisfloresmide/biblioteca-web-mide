import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  NeutralToneMapping,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// Las sombras de contacto están horneadas en los vértices del GLB.
function estudio(modelo: Group) {
  const escena = new Scene()
  const camara = new OrthographicCamera(-1.65, 1.65, 1.65, -1.65, 0.1, 12)
  camara.position.z = 6
  const giro = new Group()
  modelo.position.set(0, -1.01, -0.17)
  giro.add(modelo)
  escena.add(giro, new HemisphereLight(0xfff9ed, 0xffe4b0, 1.25))

  const iluminar = (x: number, y: number, z: number, color: number, intensidad: number) => {
    const luz = new DirectionalLight(color, intensidad)
    luz.position.set(x, y, z)
    escena.add(luz)
  }
  iluminar(-3, 7, 4, 0xfff8ee, 2.65)
  iluminar(5, 3, 5, 0xcbeaff, 1.65)
  iluminar(0, 5, -4, 0xfff2b8, 4.25)
  modelo.traverse((pieza) => {
    if (!(pieza instanceof Mesh)) return
    if (pieza.material.name === 'Jade') pieza.material.roughness = 0.46
    if (pieza.material.name === 'Eucalipto') pieza.material.color.multiplyScalar(1.35)
  })
  return { escena, camara, giro }
}

export async function activarPilon(
  zona: HTMLElement,
  boton: HTMLButtonElement,
  canvas: HTMLCanvasElement,
  url: string,
  signal: AbortSignal,
) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl || signal.aborted) return
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const { scene: modelo } = await loader.loadAsync(url)
  if (signal.aborted || gl.isContextLost()) return

  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  renderer.toneMapping = NeutralToneMapping
  const { escena, camara, giro } = estudio(modelo)
  const nariz = modelo.getObjectByName('Nariz')!
  const reposo = { x: 0.365, y: 0.535 }
  let destino = reposo
  let x = reposo.x
  let y = reposo.y
  let inicio: number | null = null
  let ultimo = 0
  let cuadro = 0

  function dibujar(t: number) {
    cuadro = 0
    // Amortiguación independiente de la frecuencia de la pantalla.
    const paso = 1 - Math.exp(-Math.min(t - ultimo, 50) / 105)
    ultimo = t
    x += (destino.x - x) * paso
    y += (destino.y - y) * paso
    const u = inicio === null ? 0 : Math.max(0, Math.min(1, (t - inicio) / 950))
    const salto = 4 * u * (1 - u)
    const vuelta = 2 * Math.PI * (u * u * (3 - 2 * u))
    // El hocico sobresale del eje. Compensamos su desplazamiento entre los dos cuatros.
    // Durante la vuelta reduce la compensación para mantener la cola dentro del encuadre.
    const ajuste = 0.116 * (Math.sin(2 * reposo.y) - Math.sin(2 * (y + vuelta)))
    giro.position.x = ajuste * (1 - salto)
    giro.rotation.set(x, y + vuelta, 0.115 + 0.14 * Math.sin(2 * Math.PI * u))
    nariz.rotation.z = 0.22 * Math.sin(4 * Math.PI * u)
    canvas.style.transform = 'translateY(' + -11 * salto + '%)'
    renderer.render(escena, camara)
    if (u === 1) {
      inicio = null
      zona.removeAttribute('data-girando')
    }
    if (inicio !== null || Math.abs(x - destino.x) + Math.abs(y - destino.y) > 0.0005) solicitar()
  }
  function solicitar() {
    if (!cuadro) cuadro = requestAnimationFrame(dibujar)
  }
  function ajustar() {
    const lado = Math.min(1080, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2.5)))
    renderer.setSize(lado, lado, false)
    solicitar()
  }
  function mirar(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    const rect = zona.getBoundingClientRect()
    destino = {
      x: 0.21 + 0.32 * Math.max(0, (event.clientY - rect.top) / rect.height),
      y: 1.95 * ((event.clientX - rect.left) / rect.width - 0.5),
    }
    solicitar()
  }
  function volver() {
    destino = reposo
    solicitar()
  }
  function saltar() {
    if (inicio !== null) return
    inicio = performance.now()
    zona.setAttribute('data-girando', '')
    solicitar()
    zona.querySelectorAll('.p404-moneda').forEach((moneda, i) => {
      moneda.animate?.(
        [{ transform: 'translateY(-18%) rotate(18deg)', offset: 0.4 }, { transform: 'none' }],
        { duration: 650, delay: i * 80, easing: 'ease-in-out' },
      )
    })
  }
  const observador = new ResizeObserver(ajustar)
  observador.observe(canvas)
  ajustar()
  zona.addEventListener('pointermove', mirar, { signal })
  zona.addEventListener('pointerleave', volver, { signal })
  boton.addEventListener('click', saltar, { signal })
  signal.addEventListener('abort', () => {
    observador.disconnect()
    cancelAnimationFrame(cuadro)
    boton.hidden = true
    zona.removeAttribute('data-3d')
    zona.removeAttribute('data-girando')
    modelo.traverse((objeto) => {
      if (objeto instanceof Mesh) {
        objeto.geometry.dispose()
        objeto.material.dispose()
      }
    })
    renderer.dispose()
  })
  renderer.render(escena, camara)
  boton.hidden = false
  zona.setAttribute('data-3d', '')
}
