import * as THREE from 'three'
import {MeshoptDecoder} from './lib/meshopt.js'
import {optica} from './optica.js?v=5'
import {iluminar} from './luz.js?v=5'
import {arquitectura,cargarPlanos,encuadre,papel,acotar} from './planos.js?v=5'
import {calle,edificio,enlace,umbral} from './camara.js?v=5'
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
  // Un montaje por toma. Se disuelven en la óptica sin deformar la geometría.
  return modo=>{
    taller.visible=modo===1
    editorial.visible=modo===2
    portal.ocupacion.value.set(+taller.visible,+editorial.visible)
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
  const medir=acotar(canvas)
  const escenas=new Map()
  const portal={ocupacion:{value:new THREE.Vector2()},patio:{value:null},abrir:{value:0},ventana:{value:null},resolucion:{value:new THREE.Vector2()}}
  let proyeccion
  let planos,ancho,alto,giro=0,inicio,origen,ultimo=-1,anterior,marcos
  let cursor=0,peticion=0,ultimoPuntero=0
  const pixels=matchMedia('(pointer: coarse)').matches?1000000:1750000
  const quieto=matchMedia('(prefers-reduced-motion: reduce)')
  const preparar=async nombre=>{
    if(escenas.has(nombre))return
    escenas.set(nombre,null)
    const callejon=nombre==='fachada'
    try {
      const pieza=callejon?import('./fachada.js?v=5'):
        nombre==='claustro'?import('./montajes.js?v=5'):import('./sala.js?v=5')
      if(!callejon)planos??=cargarPlanos(repintar)
      const [{scene:modelo},modulo]=await Promise.all([loader.loadAsync('assets/'+nombre+'.glb?v=5'),pieza])
      const escena=new THREE.Scene()
      escena.background=new THREE.Color(callejon?0xf6d9aa:papel)
      escena.add(modelo)
      const luz=iluminar(escena,modelo,nombre,roca,detalle,lente.superficie,
        nombre==='sala'?{ocupacion:portal.ocupacion,sombras:{value:new THREE.TextureLoader().load('assets/sala-sombras.webp',repintar)}}:{})
      let animar,trazar
      if(callejon)animar=await modulo.vestirFachada(modelo,repintar,portal.patio)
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
  // Se proyecta el patio al fondo del zaguán. La cámara auxiliar se desplaza
  // en paralelo a la principal, hasta que las dos ocupan el mismo encuadre.
  const acceso=new THREE.PerspectiveCamera()
  let fondo
  function zaguan(t){
    const patio=escenas.get('claustro')
    if(t<1.58||!patio)return
    if(!fondo){
      renderer.shadowMap.needsUpdate=true
      const escala=Math.min(1,1130/Math.max(ancho,alto))
      fondo=new THREE.WebGLRenderTarget(Math.ceil(ancho*escala),Math.ceil(alto*escala))
    }
    acceso.copy(camara)
    acceso.position.x+=enlace.x
    acceso.position.z+=enlace.z
    acceso.near=Math.max(.06,camara.position.z+7.22)
    acceso.updateProjectionMatrix()
    acceso.updateMatrixWorld()
    patio.trazar(5,1,1)
    patio.modelo.visible=true
    if(patio.animar(3))renderer.shadowMap.needsUpdate=true
    patio.luz(0,0)
    patio.escena.background.setRGB(.636,.692,.795)
    renderer.setRenderTarget(fondo)
    renderer.render(patio.escena,acceso)
    renderer.setRenderTarget(null)
    portal.patio.value=fondo.texture
  }
  function copiar(){
    const res=renderer.getDrawingBufferSize(portal.resolucion.value)
    if(!proyeccion||proyeccion.image.width!==res.x||proyeccion.image.height!==res.y){
      proyeccion?.dispose()
      proyeccion=new THREE.FramebufferTexture(res.x,res.y)
    }
    renderer.copyFramebufferToTexture(proyeccion)
    return proyeccion
  }
  function proyectar(t,w,h,desvio){
    const patio=escenas.get('claustro')
    if(!patio)return
    portal.abrir.value=.84*s(t,12.17,12.715)
    patio.modelo.visible=true
    patio.trazar(5,1,1)
    patio.luz(1,0,100,1,100,t)
    patio.escena.background.setRGB(.036,.022,.065)
    if(patio.animar(5))renderer.shadowMap.needsUpdate=true
    edificio(camara,w,h,t,desvio,false,marcos[0])
    lente.mostrar(patio.escena,'claustro',1,1)
    portal.ventana.value=copiar()
  }
  return (t,manual=1)=>{
    const nombre=t<umbral?'fachada':t<8.55||t>12.76?'claustro':'sala'
    const salon=nombre==='sala'
    preparar(nombre)
    if((t>.55&&t<umbral)||t>11.88)preparar('claustro')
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
      fondo?.dispose()
      fondo=portal.patio.value=null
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
    const fuente=t>2.633&&t<2.734
    const transicion=salon&&t>12.15
    const barrido=salon?s(t,10.085,10.89)+s(t,11.075,11.96):0
    const doble=(barrido>0&&barrido<1)||(barrido>1&&barrido<2)
    if(transicion)proyectar(t,w,h,desvio)
    else {
      portal.abrir.value=0
      portal.ventana.value=null
      if(proyeccion&&!doble&&!fuente){
        proyeccion.dispose()
        proyeccion=null
      }
    }
    let color=1,noche=0
    if(nombre==='fachada'){
      calle(camara,w,h,t,desvio)
      luz(0,0,100,1,100,t)
      zaguan(t)
      if(animar(t,manual))renderer.shadowMap.needsUpdate=true
    }else{
      const construccion=salon?s(t,9.01,10.04):
        1-s(t,2.581,2.778)+s(t,3.023,4.017)-s(t,7.972,8.368)+s(t,12.3,12.72)
      color=salon?s(t,9.833,10.656):
        1-s(t,2.452,2.715)+s(t,3.85,4.665)-s(t,7.438,8.119)+s(t,12.3,12.72)
      const nivel=trazar(t,construccion,color)
      modelo.visible=construccion>.0001
      const fiesta=s(t,6.08,6.94)-s(t,7.26,7.88)
      noche=.94*(s(t,4.18,5)-s(t,5.06,5.98))+fiesta+s(t,12.3,12.72)
      // El techo de madera se cierra después de que la cámara entre en la sala.
      const corte=salon?3.6+.49*s(t,10.59,10.86):100
      luz(noche,fiesta,nivel+(salon?4*s(t,10.6,10.8):0),color,corte,t)
      const adentro=salon?s(t,10.4,10.94):t<3||t>12?1:s(t,4.335,4.823)-s(t,7.27,7.652)
      cielo.setRGB(.036+.6*(1-noche),.022+.67*(1-noche),.065+.73*(1-noche))
      escena.background.setHex(papel).lerp(cielo,s(color,.34,1)*adentro)
      edificio(camara,w,h,t,desvio,salon,marcos[+salon])
      if(salon){
        if(doble){
          animar(Math.floor(barrido))
          lente.mostrar(escena,nombre,color,noche)
          copiar()
        }
        animar(Math.ceil(barrido))
      }else{
        if(animar(t>12.76?5:t))renderer.shadowMap.needsUpdate=true
        if(fuente){
          lente.mostrar(escena,nombre,color,noche)
          copiar()
        }
        if(t>2.633&&t<3){
          modelo.visible=false
          trazar(t,0,0)
        }
      }
    }
    lente.mostrar(escena,nombre,color,noche,proyeccion,doble?barrido%1:0,
      transicion&&portal.ventana.value?s(t,12.61,12.754):fuente?1-s(t,2.633,2.734):0)
    medir(camara,t,w,h)
    ultimo=t
    anterior=nombre
    return true
  }
}
