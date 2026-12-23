import * as THREE from 'three'
import {MeshoptDecoder} from './lib/meshopt.js'
import {optica} from './optica.js?v=8'
import {iluminar} from './luz.js?v=13'
import {arquitectura,cargarPlanos,encuadre,papel,acotar} from './planos.js?v=16'
import {calle,edificio,enlace,umbral} from './camara.js?v=16'
const {smoothstep:s,clamp}=THREE.MathUtils

function vestirSala(modelo,modulo,repintar,portal){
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
  return modulo.acomodar(modelo,pantalla,portal.ocupacion)
}

export function iniciarVisor(canvas,presentar,fallo=console.warn){
  // La copia de la proyección requiere un búfer RGBA, incluso con cielo opaco.
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'})
  if(!gl)return null
  const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:false,antialias:false})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const camara=new THREE.PerspectiveCamera(55,1,.06,650)
  camara.layers.enable(1) // El cielo no se proyecta sobre las vistas ortográficas del vidrio.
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
  let cursor=0,ultimoPuntero=0,giroObjetivo=0,marcaGiro
  const pixels=matchMedia('(pointer: coarse)').matches?1000000:1750000
  const quieto=matchMedia('(prefers-reduced-motion: reduce)')
  let reparto
  const movil=matchMedia('(pointer: coarse)').matches||innerWidth<760
  const preparar=async nombre=>{
    if(escenas.has(nombre))return
    escenas.set(nombre,null)
    const callejon=nombre==='fachada'
    try {
      const pieza=callejon?import('./fachada.js?v=16'):
        nombre==='claustro'?import('./montajes.js?v=16'):import('./sala.js?v=16')
      if(!callejon)planos??=cargarPlanos(repintar)
      const [{scene:modelo},modulo,fachada]=await Promise.all([
        loader.loadAsync('assets/'+nombre+'.glb?v='+(callejon?12:7)),pieza,
        callejon?pieza.then(m=>m.acabados(new THREE.TextureLoader())):null
      ])
      // La ciudad es una mejora progresiva. La portada y la visita funcionan
      // incluso si falla una descarga del reparto.
      const vida=callejon?import('./ciudad.js?v=15').then(m=>m.prepararCiudad(loader,movil))
        .catch(error=>console.warn('Ciudad sin animación',error)):null
      const escena=new THREE.Scene()
      escena.background=new THREE.Color(callejon?0xf6d9aa:papel)
      escena.add(modelo)
      let animar,trazar
      if(nombre==='sala')animar=vestirSala(modelo,modulo,repintar,portal)
      if(callejon)animar=await modulo.vestirFachada(modelo,portal.patio,detalle,fachada.sol)
      const luz=iluminar(escena,modelo,nombre,roca,detalle,lente.superficie,
        nombre==='sala'?{ocupacion:portal.ocupacion,sombras:{value:new THREE.TextureLoader().load('assets/sala-sombras.webp?v=7',repintar)}}:{},fachada)
      if(!callejon)trazar=arquitectura(escena,nombre,planos,repintar)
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
        const {crearVelaria}=await import('./velaria.js?v=7')
        const velaria=crearVelaria(escena)
        animar=(t,noche)=>{
          velaria(t,noche)
          return montajes.animar(t)
        }
      }
      await lente.compilar(escena)
      if(callejon){
        modulo.reflejarCalle(renderer,escena,modelo,fachada.variables)
        vida.then(crear=>{
          if(!crear||cerrado)return
          reparto=crear(escena)
          if(ultimo<umbral)repintar()
        }).catch(error=>console.warn('Ciudad sin animación',error))
      }
      escenas.set(nombre,{escena,modelo,luz,animar,trazar})
      repintar()
    }catch(error){
      console.warn('Se mantienen las fotografías de '+nombre,error)
    }
  }

  // Recoger el último gesto sin pintar en cada evento del ratón o del dedo.
  canvas.addEventListener('pointerdown',e=>{
    inicio=e.clientX
    origen=giroObjetivo
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(!ancho)return
    if(inicio===undefined){
      if(e.pointerType!=='mouse'||quieto.matches)return
      ultimoPuntero=e.clientX/ancho-.5
    }else giroObjetivo=clamp(origen+(inicio-e.clientX)/ancho*2.2,-1,1)
    repintar()
  })
  canvas.addEventListener('lostpointercapture',()=>{inicio=undefined})

  // El tiempo de respuesta es el mismo en pantallas de 60 y 120 Hz.
  function seguir(ahora){
    const dt=marcaGiro===undefined?1/60:clamp((ahora-marcaGiro)*.001,0,.064)
    marcaGiro=ahora
    cursor+=(ultimoPuntero-cursor)*(1-Math.exp(-13*dt))
    giro+=(giroObjetivo-giro)*(quieto.matches?1:1-Math.exp(-35*dt))
    if(Math.abs(ultimoPuntero-cursor)<.001)cursor=ultimoPuntero
    if(Math.abs(giroObjetivo-giro)<.0002)giro=giroObjetivo
    return giro!==giroObjetivo||cursor!==ultimoPuntero
  }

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
    if(patio.animar(3,0))renderer.shadowMap.needsUpdate=true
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
    if(patio.animar(5,1))renderer.shadowMap.needsUpdate=true
    edificio(camara,w,h,t,desvio,false,marcos[0])
    lente.mostrar(patio.escena,'claustro',1,1)
    portal.ventana.value=copiar()
  }
  // Un solo dibujo por cuadro para scroll, reproducción, gestos y cargas.
  // Si la cámara está quieta, sólo la calle sigue activa a 30 Hz.
  let segundos=0,marca,cuadro=0,activo=false,cerrado=false,ultimaToma
  let pendiente=false,instante
  const periodo=1000/30
  function repintar(){
    pendiente=true
    programar()
  }
  function programar(){
    if(!cuadro&&!cerrado&&!document.hidden&&(pendiente||activo&&!quieto.matches)){
      cuadro=requestAnimationFrame(pulso)
    }
  }
  function pausar(){
    cancelAnimationFrame(cuadro)
    cuadro=0
    marca=marcaGiro=undefined
  }
  function pulso(ahora){
    cuadro=0
    if(cerrado||document.hidden)return
    instante=ahora
    try{
      if(pendiente){
        pendiente=seguir(ahora)
        presentar()
      }else if(document.querySelector('dialog[open]'))marca=undefined
      else if(activo&&!quieto.matches&&(marca===undefined||ahora-marca>=periodo-1)){
        dibujar(ultimo,true)
      }
    }catch(e){detener();fallo(e)}
    instante=undefined
    programar()
  }
  function reiniciar(){
    pausar()
    if(quieto.matches)cursor=ultimoPuntero=0
    programar()
  }
  function detener(){
    cerrado=true
    pausar()
    document.removeEventListener('visibilitychange',reiniciar)
    cambiosPlano.disconnect()
    quieto.removeEventListener('change',reiniciar)
  }
  // El área del plano puede cambiar al terminar de cargar la tipografía,
  // aunque el ancho y el alto del visor sigan siendo los mismos.
  const cambiosPlano=new ResizeObserver(()=>{marcos=null;repintar()})
  for(const plano of document.querySelectorAll('.plano-dibujo,.relieve .copia'))cambiosPlano.observe(plano)
  document.addEventListener('visibilitychange',reiniciar)
  quieto.addEventListener('change',reiniciar)
  function dibujar(t,ambiente=false){
    activo=t<2.235
    if(!activo)marca=undefined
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
      marcos=null
      renderer.shadowMap.needsUpdate=true
    }
    marcos??=[encuadre(false,w,h),encuadre(true,w,h)]
    if(anterior!==nombre){
      renderer.shadowMap.needsUpdate=true
      if(fondo&&nombre!=='fachada'){
        fondo.dispose()
        fondo=portal.patio.value=null
      }
    }
    const amortiguacion=Math.exp(-Math.abs(t-ultimo)*3.2)
    giro*=amortiguacion
    giroObjetivo*=amortiguacion
    const desvio=giro+cursor*(nombre==='fachada'?.135:.17)
    const fuente=t>2.633&&t<2.734
    const transicion=salon&&t>12.15
    if(transicion)proyectar(t,w,h,desvio)
    else {
      portal.abrir.value=0
      portal.ventana.value=null
      if(proyeccion&&!fuente){
        proyeccion.dispose()
        proyeccion=null
      }
    }
    let color=1,noche=0
    if(nombre==='fachada'){
      calle(camara,w,h,t,desvio)
      const ahora=instante??performance.now()
      if(activo&&!quieto.matches&&!document.hidden){
        if(marca!==undefined)segundos+=clamp((ahora-marca)*.001,0,.1)
        marca=ahora
        programar()
      }
      luz(0,0,100,1,100,t,segundos)
      // La textura del patio permanece idéntica si la cámara está quieta.
      if(!ambiente||!fondo||ultimaToma!==t)zaguan(t)
      ultimaToma=t
      if(animar(t,segundos))renderer.shadowMap.needsUpdate=true
      if(reparto){
        try{reparto(t,segundos,camara)}
        catch(e){reparto=null;console.warn('Ciudad sin animación',e)}
      }
    }else{
      const construccion=salon?s(t,9.01,10.04):
        1-s(t,2.581,2.778)+s(t,3.023,4.017)-s(t,8.288,8.526)+s(t,12.3,12.72)
      color=salon?s(t,9.833,10.656):
        1-s(t,2.452,2.715)+s(t,3.85,4.665)-s(t,8.084,8.37)+s(t,12.3,12.72)
      const nivel=trazar(t,construccion,color)
      modelo.visible=construccion>.0001
      const fiesta=s(t,6.08,6.94)-s(t,7.26,7.88)
      noche=.94*(s(t,4.18,5)-s(t,5.06,5.98))+fiesta+s(t,12.3,12.72)
      edificio(camara,w,h,t,desvio,salon,marcos[+salon])
      // La trayectoria varía con la pantalla. Las vigas se descubren por encima
      // de la cámara una vez que ésta ya bajó del intradós de madera.
      const corte=salon&&t<11?3.59+.5*(1-s(camara.position.y,2.34,3.45)):100
      luz(noche,fiesta,nivel+(salon?4*s(t,10.6,10.8):0),color,corte,t)
      const adentro=salon?s(t,10.4,10.94):t<3||t>12?1:s(t,4.335,4.823)-s(t,8.125,8.27)
      cielo.setRGB(.036+.6*(1-noche),.022+.67*(1-noche),.065+.73*(1-noche))
      escena.background.setHex(papel).lerp(cielo,s(color,.34,1)*adentro)
      if(salon)animar(t)
      else{
        if(animar(t>12.76?5:t,noche))renderer.shadowMap.needsUpdate=true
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
    lente.mostrar(escena,nombre,color,noche,proyeccion,
      transicion&&portal.ventana.value?s(t,12.61,12.754):fuente?1-s(t,2.633,2.734):0)
    if(!ambiente)medir(camara,t,w,h)
    ultimo=t
    anterior=nombre
    return true
  }
  dibujar.solicitar=repintar
  dibujar.detener=detener
  return dibujar
}
