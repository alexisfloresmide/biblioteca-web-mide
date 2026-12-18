import * as THREE from 'three'
import {MeshoptDecoder} from './lib/meshopt.js'
import {iluminar} from './luz.js?v=2'

const {lerp, smoothstep:avance,clamp}=THREE.MathUtils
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


function colocarCamara(camara,nombre,w,h,t,giro){
  const vertical=w<=h, ratio=w/h
  let centro=.5, altura=vertical?.347:.48
  let x,y,z,ox,oy,oz
  if(nombre==='fachada'){
    const entrar=avance(t,1,2)
    const cruzar=avance(t,2,2.51)
    const llegada=avance(t,0,1)
    x=lerp(vertical?-1.5:-7.2,0,entrar)-(1-llegada)*4
    y=lerp(2.42,1.79,entrar)
    z=lerp(vertical?17:15.45,4.64,entrar)-cruzar*8.55+(1-llegada)*3
    ox=0
    oy=lerp(5.96,2.32,entrar)-cruzar*.48
    oz=-.25-cruzar*7.3
    camara.fov=vertical?74:clamp(78/ratio,33,62)
    centro=vertical?.5:lerp(.387,.668,entrar)-cruzar*.168
    altura=vertical?.35+entrar*.07:.49
  }else if(nombre==='claustro'){
    const boda=avance(t,4.15,5)
    const auditorio=avance(t,5,6)
    const fiesta=avance(t,6,7)
    const salida=avance(t,7,7.94)
    x=-3.3+5.18*boda-4.8*auditorio+5.22*fiesta-2.55*salida
    y=lerp(1.82,2.94,boda)+1.14*auditorio-1.42*fiesta+3.3*salida
    z=lerp(11.81,8.9,boda)+1.48*auditorio-1.84*fiesta+2*salida
    ox=0
    oy=lerp(6,1.78,boda)+.34*auditorio-.46*fiesta
    oz=-2.75
    camara.fov=vertical?78:clamp(96/ratio,44,72)
    centro=vertical?.5:.635-.27*auditorio+.27*fiesta
  }else{
    const charla=avance(t,11,12)
    x=lerp(.64,-.68,charla)
    y=lerp(2.33,1.85,charla)
    z=lerp(5.35,4.93,charla)
    ox=0
    oy=lerp(.92,1.38,charla)
    oz=-2.3
    camara.fov=vertical?69:clamp(75/ratio,38,61)
    centro=vertical?.5:.366+.27*charla
  }
  const angulo=giro*(nombre==='fachada'?.35:.51)
  camara.position.set(x,y,z)
  camara.setViewOffset(w,h,(.5-centro)*w,(.5-altura)*h,w,h)
  camara.lookAt(ox+Math.tan(angulo)*(z-oz),oy,oz)
  camara.updateMatrixWorld()
}

// La escena exterior, el patio y la sala se preparan en tramos distintos del viaje.
// No se descarga Three.js hasta que el visitante inicia el recorrido.
export function iniciarVisor(canvas,repintar){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  if(!gl)return null
  const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true})
  renderer.localClippingEnabled=true
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const camara=new THREE.PerspectiveCamera(55,1,.065,125)
  const loader=new THREE.GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const roca=new THREE.TextureLoader().load('assets/tezontle.webp',repintar)
  roca.wrapS=roca.wrapT=THREE.MirroredRepeatWrapping
  const escenaPorNombre=new Map()
  let ancho,alto,giro=0,inicio,origen,ultimo=-1,anterior
  const pedir=async nombre=>{
    if(escenaPorNombre.has(nombre))return
    escenaPorNombre.set(nombre,null)
    try {
      const pieza=nombre==='fachada'?import('./fachada.js?v=2'):
        nombre==='claustro'?import('./montajes.js?v=2'):import('./sala.js?v=2')
      const [{scene:modelo},modulo]=await Promise.all([loader.loadAsync('assets/'+nombre+'.glb?v=2'),pieza])
      const escena=new THREE.Scene()
      escena.background=new THREE.Color(nombre==='fachada'?0xf0d6ac:0xc5c6ca)
      escena.add(modelo)
      const luz=iluminar(escena,modelo,nombre,roca)
      let cambios=[]
      if(nombre==='fachada')await modulo.vestirFachada(modelo,repintar)
      if(nombre==='claustro'){
        const {boda,conferencia,coctel}=modulo.crearMontajes()
        for(const grupo of [boda,conferencia,coctel]){
          grupo.traverse(m=>{
            if(m.isMesh&&m.material.isMeshStandardMaterial){
              m.receiveShadow=true
              m.castShadow=!m.userData.omitirSombra
            }
          })
          modelo.add(grupo)
        }
        cambios=[prepararMontaje(boda,4,5.5,12),prepararMontaje(conferencia,5.5,6.5,12),prepararMontaje(coctel,6.5,8.3,12)]
      }
      if(nombre==='sala'){
        const taller=modelo.getObjectByName('Taller_MIDE')
        const editorial=modelo.getObjectByName('Editorial_MIDE')
        editorial.add(modulo.proyector(repintar))
        modelo.scale.set(.75,1,1.2)
        cambios=[prepararMontaje(taller,10,11.5,6.22),prepararMontaje(editorial,11.5,13.4,6.22)]
      }
      await renderer.compileAsync(escena,camara)
      escenaPorNombre.set(nombre,{escena,luz,cambios})
      repintar()
    } catch(error) {
      console.warn('Se mantienen las fotografías de '+nombre,error)
    }
  }

  canvas.addEventListener('pointerdown',e=>{
    inicio=e.clientX
    origen=giro
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(inicio===undefined)return
    giro=clamp(origen+(inicio-e.clientX)/ancho*2.2,-1,1)
    repintar()
  })
  canvas.addEventListener('lostpointercapture',()=>{inicio=undefined})

  return (t,dibujar)=>{
    if(t<=0)return false
    const nombre=t<2.8?'fachada':t<8.5?'claustro':'sala'
    pedir(nombre)
    if(t>1.7&&t<2.8)pedir('claustro')
    if(!dibujar)return false
    const datos=escenaPorNombre.get(nombre)
    if(!datos)return false
    const {escena,luz,cambios}=datos
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return false
    if(w!==ancho||h!==alto){
      ancho=w
      alto=h
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(1920000/(w*h))))
      renderer.setSize(w,h,false)
      renderer.shadowMap.needsUpdate=true
    }
    if(anterior!==nombre)renderer.shadowMap.needsUpdate=true
    giro*=Math.exp(-Math.abs(t-ultimo)*2.8)
    colocarCamara(camara,nombre,w,h,t,giro)
    if(nombre==='claustro'){
      const fiesta=avance(t,6.06,6.94)
      const dia=avance(t,5,6)
      const noche=.9*(1-dia)+fiesta
      luz(noche,fiesta)
      escena.background.setRGB(.036+.6*(1-noche),.022+.67*(1-noche),.065+.73*(1-noche))
    }
    for(const cambio of cambios){
      if(cambio(t)&&nombre==='claustro')renderer.shadowMap.needsUpdate=true
    }
    renderer.render(escena,camara)
    ultimo=t
    anterior=nombre
    return true
  }
}
