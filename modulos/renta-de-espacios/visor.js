import * as THREE from 'three'
import {crearMontajes} from './montajes.js'
import {iluminar} from './luz.js'
import {ambientarSala} from './sala.js'

const {lerp, smoothstep, degToRad, clamp} = THREE.MathUtils
const avance = (t, a, b) => smoothstep(t, a, b)
const durante = (t, a, b, c, d) => avance(t,a,b) * (1-avance(t,c,d))

function proyeccion() {
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(56,56),
    new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}))
  plano.rotation.x = -Math.PI/2
  plano.position.y = .043
  plano.visible = false
  return plano
}

// El mobiliario se releva del fondo hacia la cámara sin deformar las piezas.
// Cada grupo tiene sus planos de recorte y conserva los materiales compartidos internamente.
function prepararMontaje(grupo, inicio, fin, radio) {
  const llega = new THREE.Plane(new THREE.Vector3(0,0,-1))
  const sale = new THREE.Plane(new THREE.Vector3(0,0,1))
  const materiales = new Map()
  grupo.traverse(pieza=>{
    if (!pieza.isMesh) return
    const base = pieza.material
    if (!materiales.has(base)) {
      const copia=base.clone()
      copia.onBeforeCompile=base.onBeforeCompile
      copia.customProgramCacheKey=base.customProgramCacheKey
      copia.clippingPlanes=[llega,sale]
      copia.clipShadows=true
      materiales.set(base,copia)
    }
    pieza.material=materiales.get(base)
  })
  let anterior=-1
  return t=>{
    const entrada=avance(t,inicio-.22,inicio+.22)
    const salida=avance(t,fin-.22,fin+.22)
    grupo.visible=entrada>0 && salida<1
    llega.constant=lerp(-radio,radio,entrada)
    sale.constant=lerp(radio,-radio,salida)
    const posicion=entrada+salida
    const cambio=anterior!==posicion
    anterior=posicion
    return cambio
  }
}

function configurarCamara(camara, ancho, alto, t, giro, aperturaInicial) {
  const vertical = ancho <= alto
  const ratio = ancho/alto
  const patio = 1-avance(t,1.03,2)
  const viaje = durante(t,4.05,4.48,5.15,6)
  const fuera = patio+viaje
  const sala = avance(t,4.47,4.96)
  const desplazamiento = 32 * sala
  const angulo = lerp(.62,.18,avance(t,0,1.98)) - .35*avance(t,2,3) + .39*avance(t,3,4)
    + .35*avance(t,4.05,5)-.45*avance(t,5,6)-.28*avance(t,6,7)
  const inclinar = durante(t,0,.36,.36,.97)
  const horizontal = giro * (fuera * .65 + .28)
  const rumbo = angulo*aperturaInicial + horizontal * fuera
  const alejar = 1.0 + .07*inclinar
  const elevacion = lerp(1.56,.64 + .49*inclinar + .075*avance(t,0,1) + .16*viaje,aperturaInicial)
  const fovExterior = 17
  const amplitud = lerp(45, 15.55,sala)
  const fraccionX = vertical ? .89 : .535
  const fraccionY = vertical ? .39 : .735
  const zoom = Math.max(1/(ratio*fraccionX),.8/fraccionY)
  const apertura = amplitud * alejar * zoom
  const foco = lerp(2.45,1.05,sala)
  const altoInterior = 3.4 + .72*avance(t,2,3)-1.06*avance(t,3,4)-.92*sala
  const distanciaInterior = lerp(10.05,4.36,sala)
  const fovInterior = vertical ? 74 : clamp(91/ratio, 50, 70)
  camara.fov = lerp(fovInterior,fovExterior,fuera)
  const distancia = apertura / (2*Math.tan(degToRad(camara.fov/2)))
  const exteriorX = Math.sin(rumbo) * distancia * Math.cos(elevacion)
  const exteriorZ = Math.cos(rumbo) * distancia * Math.cos(elevacion)
  const interiorX = Math.sin(angulo) * distanciaInterior
  const interiorZ = Math.cos(angulo) * distanciaInterior
  // La cámara se eleva antes de cruzar el muro y desciende ya dentro de cada recinto.
  const radio = Math.pow(fuera,1.65)
  camara.position.set(
    desplazamiento+lerp(interiorX,exteriorX,radio),
    lerp(altoInterior, foco+distancia*Math.sin(elevacion),fuera),
    lerp(interiorZ,exteriorZ,radio)
  )
  camara.near = lerp(.08, 3, fuera)
  const sesgo = vertical ? .5 : lerp(.57,.693,fuera)
  const centroY = vertical ? lerp(.33,.265,fuera) : lerp(.48,.475,fuera)
  camara.setViewOffset(ancho,alto,(.5-sesgo)*ancho,(.5-centroY)*alto,ancho,alto)
  camara.lookAt(desplazamiento + (1-fuera)*horizontal*distanciaInterior*1.55,
    lerp(lerp(1.75,1.21,sala),foco,fuera),lerp(-2.5,-1.2,sala)*(1-fuera))
  camara.updateMatrixWorld()
}

export async function iniciarVisor(canvas, punto, repintar) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'high-performance'})
  renderer.localClippingEnabled = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const escena = new THREE.Scene()
  const camara = new THREE.PerspectiveCamera(30,1,.1,700)
  const cargador = new THREE.GLTFLoader()
  const [{scene:patio},{scene:sala},perfiles] = await Promise.all([
    cargador.loadAsync('assets/claustro.glb'),
    cargador.loadAsync('assets/sala.glb'),
    fetch('assets/perfiles.bin').then(r=>r.arrayBuffer()),
  ])
  sala.position.x = 32
  escena.add(patio, sala)
  const luz = iluminar(escena,patio,sala,new Int16Array(perfiles))
  const plano = proyeccion()
  patio.add(plano)
  new THREE.TextureLoader().load('assets/planta.svg',mapa=>{
    mapa.colorSpace = THREE.SRGBColorSpace
    mapa.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy())
    plano.material.map = mapa
    plano.material.needsUpdate = true
    plano.visible = true
    repintar()
  })

  const {boda, conferencia, coctel} = crearMontajes()
  const taller = sala.getObjectByName('Taller_MIDE')
  const editorial = sala.getObjectByName('Editorial_MIDE')
  patio.add(boda, conferencia, coctel)
  const cubierta=ambientarSala(sala,editorial,repintar)
  for(const grupo of [boda,conferencia,coctel]) {
    grupo.traverse(malla=>{
      if (malla.isMesh && malla.material.isMeshStandardMaterial) {
        malla.receiveShadow = malla.castShadow = true
      }
    })
  }

  const montajes=[
    prepararMontaje(boda,1.55,2.5,12),
    prepararMontaje(conferencia,2.5,3.5,12),
    prepararMontaje(coctel,3.5,4.29,12),
    prepararMontaje(taller,4.74,6.5,5.2),
    prepararMontaje(editorial,6.5,10,5.2),
  ]
  let ancho,alto,giro=0,inicio,origen
  const rotar = e=>{
    if (inicio===undefined) return
    giro = clamp(origen+(inicio-e.clientX)/ancho*2.2,-1,1)
    repintar()
  }
  canvas.addEventListener('pointerdown', e=>{
    inicio = e.clientX
    origen = giro
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',rotar)
  canvas.addEventListener('lostpointercapture',()=>{ inicio=undefined })
  const pin = new THREE.Vector3()
  let ultimo = -1
  function mostrar(t,aperturaInicial) {
    const w=canvas.clientWidth, h=canvas.clientHeight
    if (!w || !h) return
    if (w!==ancho || h!==alto) {
      ancho=w
      alto=h
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, Math.sqrt(2550000/(w*h))))
      renderer.setSize(w,h,false)
      renderer.shadowMap.needsUpdate=true
    }
    if (Math.abs(t-ultimo)>.001) giro *= Math.exp(-Math.abs(t-ultimo)*2)
    configurarCamara(camara,w,h,t,giro,aperturaInicial)
    cubierta.visible=t>5 && camara.position.y<3.62
    const room = avance(t,4.47,4.96)
    patio.visible = t<5
    sala.visible = t>4.34
    // Retirar la maqueta anterior al fondo del tablero antes de entrar a la otra.
    patio.position.x = -60*avance(t,4.76,5)
    sala.position.x = 32+60*(1-avance(t,4.34,4.65))
    const corte = 1-avance(t,1.39,1.95)+avance(t,4.07,4.42)
    const corteSala = 1-avance(t,5.52,5.97)
    const tinta = lerp(-25,26,avance(t,.03,.95))
    const altura = lerp(.08,10,aperturaInicial)
    const dusk = durante(t,1.4,2.05,2.26,2.94)*.86 + durante(t,3.16,3.94,4.1,4.51)
    const party = durante(t,3.25,3.96,4.07,4.47)
    luz({tinta,corte,altura,corteSala,dusk,party,room})
    if (room>0 && room<1 || ultimo<0 || (t>=4.9)!==(ultimo>=4.9)) renderer.shadowMap.needsUpdate=true
    plano.material.opacity = (1-avance(t,.55,1.14))*.83 + durante(t,4.08,4.45,4.55,4.88)*.69
    for (const montar of montajes) {
      if (montar(t)) renderer.shadowMap.needsUpdate=true
    }
    if (t<.6) {
      pin.set(0,1.55,0).project(camara)
      punto.style.left = ((pin.x+1)*w/2)+'px'
      punto.style.top = ((1-pin.y)*h/2)+'px'
    }
    renderer.render(escena,camara)
    ultimo=t
  }
  return mostrar
}
