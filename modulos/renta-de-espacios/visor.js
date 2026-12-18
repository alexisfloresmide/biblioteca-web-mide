import * as THREE from 'three'
import {MeshoptDecoder} from './lib/meshopt.js'
import {optica} from './optica.js?v=4'
import {iluminar} from './luz.js?v=4'
import {arquitectura,cargarPlanos,encuadre,papel} from './planos.js?v=4'
import {calle,edificio} from './camara.js?v=4'
const {smoothstep:s,clamp}=THREE.MathUtils

function vestirSala(modelo,modulo,repintar,portal){
  const taller=modelo.getObjectByName('Taller_MIDE')
  const editorial=modelo.getObjectByName('Editorial_MIDE')
  const pantalla=modulo.proyector(repintar)
  // La proyección se abre sobre el patio real. Su textura toma el mismo
  // encuadre del fotograma siguiente cuando la cámara cruza la pantalla.
  pantalla.material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,portal)
    shader.fragmentShader=`
      uniform sampler2D ventana;
      uniform float abrir;
      uniform vec2 resolucion;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(abrir>0.){
        vec2 punto=gl_FragCoord.xy/resolucion;
        float radio=length(vMapUv-.5);
        float paso=1.-smoothstep(abrir-.06,abrir,radio);
        outgoingLight=mix(outgoingLight,sRGBTransferEOTF(texture2D(ventana,punto)).rgb,paso);
      }
      #include <opaque_fragment>`)
  }
  editorial.add(pantalla)
  modelo.scale.set(.75,1,1.2)
  function mover(grupo,p){
    grupo.visible=p>.001
    grupo.scale.y=Math.max(p,.001)
    grupo.position.y=(1-p)*-.12
  }
  return t=>{
    const a=s(t,10.22,10.95)-s(t,11.1,11.5),b=s(t,11.5,11.93)
    mover(taller,a)
    mover(editorial,b)
    portal.ocupacion.value.set(a,b)
  }
}

export function iniciarVisor(canvas,repintar){
  // La copia de la proyección requiere un búfer RGBA, incluso con cielo opaco.
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'})
  if(!gl)return null
  const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:false,antialias:false})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const camara=new THREE.PerspectiveCamera(55,1,.06,650)
  const loader=new THREE.GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const roca=new THREE.TextureLoader().load('assets/tezontle.webp',repintar)
  roca.wrapS=roca.wrapT=THREE.MirroredRepeatWrapping
  const detalle=new THREE.TextureLoader().load('assets/grano.webp',repintar)
  detalle.wrapS=detalle.wrapT=THREE.RepeatWrapping
  detalle.anisotropy=4
  const lente=optica(renderer,camara)
  const escenas=new Map()
  const portal={ocupacion:{value:new THREE.Vector2()},patio:{value:null},abrir:{value:0},ventana:{value:null},resolucion:{value:new THREE.Vector2()}}
  let proyeccion
  let planos,ancho,alto,giro=0,inicio,origen,ultimo=-1,anterior,marcos
  let cursor=0,brisa=0,peticion=0,ultimoPuntero=0
  const pixels=matchMedia('(pointer: coarse)').matches?1000000:1750000
  const quieto=matchMedia('(prefers-reduced-motion: reduce)')
  const preparar=async nombre=>{
    if(escenas.has(nombre))return
    escenas.set(nombre,null)
    const callejon=nombre==='fachada'
    try {
      const pieza=callejon?import('./fachada.js?v=4'):
        nombre==='claustro'?import('./montajes.js?v=4'):import('./sala.js?v=4')
      if(!callejon)planos??=cargarPlanos(repintar)
      const [{scene:modelo},modulo]=await Promise.all([loader.loadAsync('assets/'+nombre+'.glb?v=4'),pieza])
      const escena=new THREE.Scene()
      escena.background=new THREE.Color(callejon?0xf6d9aa:papel)
      escena.add(modelo)
      const luz=iluminar(escena,modelo,nombre,roca,detalle,lente.superficie,
        nombre==='sala'?{ocupacion:portal.ocupacion,sombras:{value:new THREE.TextureLoader().load('assets/sala-sombras.webp',repintar)}}:{})
      let animar,trazar
      if(callejon)await modulo.vestirFachada(modelo,repintar,portal.patio)
      else trazar=arquitectura(escena,nombre,planos,repintar)
      if(nombre==='claustro'){
        const montajes=modulo.crearMontajes(repintar)
        for(const grupo of [montajes.boda,montajes.conferencia,montajes.coctel]){
          grupo.traverse(m=>{
            if(m.isMesh&&m.material.isMeshStandardMaterial){
              m.receiveShadow=true
              m.castShadow=!m.userData.omitirSombra
            }
          })
          escena.add(grupo)
        }
        animar=montajes.animar
      }
      if(nombre==='sala')animar=vestirSala(modelo,modulo,repintar,portal)
      await lente.compilar(escena)
      escenas.set(nombre,{escena,modelo,luz,animar,trazar})
      repintar()
    }catch(error){
      console.warn('Se mantienen las fotografías de '+nombre,error)
    }
  }

  // Desplazamiento del punto de vista con inercia corta. Sin bucle de dibujo en reposo.
  function seguir(){
    peticion=0
    if(quieto.matches||document.hidden)return
    const diferencia=ultimoPuntero-cursor
    cursor+=diferencia*.19
    brisa+=Math.abs(diferencia)*.09
    if(Math.abs(diferencia)>.0015){
      repintar()
      peticion=requestAnimationFrame(seguir)
    }
  }
  canvas.addEventListener('pointerdown',e=>{
    inicio=e.clientX
    origen=giro
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(inicio===undefined){
      if(e.pointerType!=='mouse')return
      ultimoPuntero=e.clientX/ancho-.5
      if(!peticion)peticion=requestAnimationFrame(seguir)
      return
    }
    giro=clamp(origen+(inicio-e.clientX)/ancho*2.2,-1,1)
    repintar()
  })
  canvas.addEventListener('lostpointercapture',()=>{inicio=undefined})

  const cielo=new THREE.Color()
  // La vista al fondo del zaguán es una ventana al mismo claustro de la visita.
  // El frustum parte del ojo del visitante y pasa por las esquinas del vano.
  const acceso=new THREE.PerspectiveCamera()
  let fondo
  function zaguan(t){
    const patio=escenas.get('claustro')
    if(t<.72||t>2.32||!patio){
      fondo?.dispose()
      fondo=portal.patio.value=null
      return
    }
    fondo??=new THREE.WebGLRenderTarget(448,448)
    const {x,y,z}=camara.position
    acceso.position.set(3+x,y,11.58+z+7.25)
    acceso.projectionMatrix.makePerspective(-4.5-x,4.5-x,6.31-y,-2.69-y,z+7.25,88)
    acceso.projectionMatrixInverse.copy(acceso.projectionMatrix).invert()
    patio.trazar(5,1,1)
    patio.modelo.visible=true
    patio.animar(3)
    patio.luz(0,0)
    patio.escena.background.setRGB(.75,.81,.88)
    renderer.setRenderTarget(fondo)
    renderer.render(patio.escena,acceso)
    renderer.setRenderTarget(null)
    portal.patio.value=fondo.texture
  }
  function proyectar(t,w,h,desvio){
    const patio=escenas.get('claustro')
    if(!patio)return
    // La copia conserva el antialias y reutiliza los programas ya compilados
    // para la pantalla. El patio y la sala se dibujan en el mismo fotograma.
    const res=renderer.getDrawingBufferSize(portal.resolucion.value)
    if(!proyeccion||proyeccion.image.width!==res.x||proyeccion.image.height!==res.y){
      proyeccion?.dispose()
      proyeccion=new THREE.FramebufferTexture(res.x,res.y)
      portal.ventana.value=proyeccion
    }
    portal.abrir.value=.85*s(t,12.15,12.64)
    patio.modelo.visible=true
    patio.trazar(5,1,1)
    patio.luz(1,0,100,1,100,t)
    patio.escena.background.setRGB(.036,.022,.065)
    if(patio.animar(5))renderer.shadowMap.needsUpdate=true
    edificio(camara,w,h,t,desvio,false,marcos[0])
    lente.mostrar(patio.escena,'claustro',1,1)
    renderer.copyFramebufferToTexture(proyeccion)
  }
  return t=>{
    const nombre=t<2.52?'fachada':t<8.55||t>12.76?'claustro':'sala'
    const salon=nombre==='sala'
    preparar(nombre)
    if((t>.55&&t<2.52)||t>11.88)preparar('claustro')
    if(t>6.56&&t<8.55)preparar('sala')
    const datos=escenas.get(nombre)
    if(!datos)return false
    const {escena,modelo,luz,animar,trazar}=datos
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return false
    if(w!==ancho||h!==alto){
      ancho=w
      alto=h
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(pixels/(w*h))))
      renderer.setSize(w,h,false)
      lente.encuadrar()
      marcos=[encuadre(false,w,h),encuadre(true,w,h)]
      renderer.shadowMap.needsUpdate=true
    }
    if(anterior!==nombre){
      renderer.shadowMap.needsUpdate=true
      if(fondo&&nombre!=='fachada'){
        fondo.dispose()
        fondo=portal.patio.value=null
      }
    }
    giro*=Math.exp(-Math.abs(t-ultimo)*3.2)
    const desvio=giro+cursor*(nombre==='fachada'?.135:.17)
    if(salon&&t>12.15)proyectar(t,w,h,desvio)
    else {
      portal.abrir.value=0
      if(proyeccion){
        proyeccion.dispose()
        portal.ventana.value=proyeccion=null
      }
    }
    let color=1,noche=0
    if(nombre==='fachada'){
      calle(camara,w,h,t,desvio)
      luz(0,0,100,1,100,t+brisa)
      zaguan(t)
    }else{
      const construccion=salon?s(t,9.06,10.07):
        s(t,3.06,4.03)-s(t,7.94,8.47)+s(t,12.3,12.72)
      color=salon?s(t,9.77,10.67):
        s(t,3.8,4.63)-s(t,7.55,8.17)+s(t,12.3,12.72)
      const nivel=trazar(t,construccion,color)
      modelo.visible=construccion>.0001
      const fiesta=s(t,6.08,6.94)-s(t,7.26,7.88)
      noche=.94*(s(t,4.18,5)-s(t,5.06,5.98))+fiesta+s(t,12.3,12.72)
      // El techo de madera se cierra después de que la cámara entre en la sala.
      const corte=salon?3.6+.35*s(t,10.82,10.98):100
      luz(noche,fiesta,nivel+(salon?4*s(t,10.6,10.8):0),color,corte,t)
      cielo.setRGB(.036+.6*(1-noche),.022+.67*(1-noche),.065+.73*(1-noche))
      escena.background.setHex(papel).lerp(cielo,s(color,.34,1))
      edificio(camara,w,h,t,desvio,salon,marcos[+salon])
      const cambio=animar(t>12.76?5:t)
      if(cambio)renderer.shadowMap.needsUpdate=true
    }
    lente.mostrar(escena,nombre,color,noche)
    ultimo=t
    anterior=nombre
    return true
  }
}
