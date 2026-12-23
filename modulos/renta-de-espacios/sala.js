import * as THREE from 'three'
import {asientos} from './asientos.js?v=7'
import {fundirLote,fundirMaterial} from './fundidos.js?v=7'
const {smoothstep:s,lerp}=THREE.MathUtils

export function proyector(repintar) {
  const lienzo = document.createElement('canvas')
  // El ajuste horizontal del modelo también afecta a la lona del proyector.
  const ancho = 5.54, alto = 2.23
  lienzo.width = 1280
  lienzo.height = Math.round(lienzo.width * alto / (ancho * .75))
  const c = lienzo.getContext('2d')
  const fondo = c.createRadialGradient(810,360,46,715,358,800)
  fondo.addColorStop(0,'#32597a')
  fondo.addColorStop(1,'#152c43')
  c.fillStyle = fondo
  c.fillRect(0,0,lienzo.width,lienzo.height)

  // El haz pierde intensidad en las orillas y recibe la luz de las dos lámparas.
  for (const x of [240,1040]) {
    const reflejo = c.createRadialGradient(x,-20,4,x,-20,282)
    reflejo.addColorStop(0,'rgba(255,245,222,.21)')
    reflejo.addColorStop(1,'rgba(255,245,222,0)')
    c.fillStyle = reflejo
    c.fillRect(0,0,lienzo.width,285)
  }

  c.save()
  c.translate(959,546)
  for (const lado of [-1,1]) {
    c.save()
    c.scale(lado,1)
    for (let hoja=0; hoja<9; hoja++) {
      const borde = 247 - 10*hoja
      const nivel = -288 - 19*hoja
      c.beginPath()
      c.moveTo(0,0)
      c.quadraticCurveTo(83,-41-hoja*9,borde,-18-hoja*14)
      c.lineTo(borde,nivel)
      c.quadraticCurveTo(98,nivel-22,0,-226)
      c.closePath()
      const papel = c.createLinearGradient(0,0,borde,0)
      papel.addColorStop(0,'#183447')
      papel.addColorStop(.6,hoja===8?'#82b745':'#365978')
      papel.addColorStop(1,hoja===8?'#b3d780':'#5c869f')
      c.fillStyle = papel
      c.fill()
      c.strokeStyle = hoja===8?'#ddf8ba':'#a0c6d1'
      c.lineWidth = 2
      c.stroke()
    }
    c.restore()
  }
  c.restore()
  c.fillStyle = '#fcfaf5'
  c.letterSpacing = '0.6px'
  c.font = '400 76px "MIDE Sharp 20", Arial, sans-serif'
  c.fillText('Presentación',81,413)
  c.fillText('editorial',81,497)

  const map = new THREE.CanvasTexture(lienzo)
  map.colorSpace = THREE.SRGBColorSpace
  const marca = new Image()
  marca.onload = ()=>{
    c.drawImage(marca,86,118,184,57)
    map.needsUpdate = true
    repintar()
  }
  marca.src = 'assets/mide-blanco.svg'
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(ancho,alto),
    new THREE.MeshBasicMaterial({map}))
  pantalla.position.set(0,2.174,-4.824)
  return pantalla
}

// Se transportan posiciones en metros, conservando la escala y el centro
// de giro de cada mueble. Una instancia por puesto, incluso al retroceder.
function instancias(raiz,forma,material,total){
  const lote=new THREE.InstancedMesh(forma,material,total)
  lote.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  lote.frustumCulled=false
  raiz.add(lote)
  return lote
}

function contactos(raiz){
  const plano=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  const superficie=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{intensidad:{value:1}},
    vertexShader:`
      varying vec2 punto;
      attribute float presencia;
      varying float vPresencia;
      void main(){
        vPresencia=presencia;
        punto=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 punto;
      uniform float intensidad;
      varying float vPresencia;
      void main(){
        float d=dot(punto,punto);
        gl_FragColor=vec4(.031,.014,.007,.46*intensidad*vPresencia*pow(max(0.,1.-d),2.4));
      }`
  })
  return instancias(raiz,plano,superficie,54)
}

// Para cada fila, de los muros hacia el pasillo. Los huecos reciben sillas
// adicionales. Se reutilizan las 22 que estaban alrededor de la mesa de trabajo.
const izquierda=[null,0,1, 12,8,null, 13,9,null, 14,10,null, 11,4,5]
const derecha=[null,3,2, 19,15,null, 20,16,null, 21,17,null, 18,7,6]
function ruta(destino,taller){
  const columna=destino.id%6, fila=Math.floor(destino.id/6)
  const lateral=columna<3?-1:1
  const lugar=columna<3?columna:5-columna
  const id=(lateral<0?izquierda:derecha)[fila*3+lugar]
  const desde=taller[id]
  const inicio=11.128+.047*fila+.011*lugar
  if(!desde)return {destino,inicio:fila?11.434+(3-fila)*.1:11.33,lateral,fila}
  const delta=destino.angulo-desde.angulo
  const giro=Math.atan2(Math.sin(delta),Math.cos(delta))
  const llegada=10.29+.064*fila+.035*lugar
  return {destino,desde,inicio,lateral,giro:Math.abs(giro)>3.14?lateral*Math.PI:giro,llegada}
}

export function acomodar(modelo,pantalla,ocupacion){
  modelo.scale.set(.75,1,1.2)
  const {Taller,Editorial,Panel,piezas}=asientos(modelo)
  const rutas=Editorial.map(destino=>ruta(destino,Taller))
  const raiz=new THREE.Group()
  raiz.scale.set(1/.75,1,1/1.2)
  modelo.add(raiz)
  const sillas=piezas.map(p=>{
    const material=p.material.clone()
    fundirMaterial(material)
    const lote=instancias(raiz,p.geometry,material,Editorial.length+Panel.length)
    return {lote,alfa:fundirLote(lote)}
  })
  const sombras=contactos(raiz)
  const contacto=fundirLote(sombras)
  const matriz=new THREE.Matrix4()
  const piezasTaller=[],piezasForo=[]
  for(const obj of modelo.children){
    const id=/^(Taller|Editorial)_([a-zA-Z]+)(\d*)_MIDE$/.exec(obj.name)
    if(!id)continue
    const caja=new THREE.Box3().setFromObject(obj)
    const centro=caja.getCenter(new THREE.Vector3())
    const tamano=caja.getSize(new THREE.Vector3())
    const grupo=id[1]==='Taller'?piezasTaller:piezasForo
    // El GLB comparte pinturas con la arquitectura. Cada mueble recibe
    // opacidad propia sin afectar marcos, vigas ni las otras mesas.
    const materiales=[]
    if(id[2]!=='Proyeccion')obj.traverse(m=>{
      if(!m.isMesh)return
      m.material=m.material.clone()
      fundirMaterial(m.material,false)
      materiales.push(m.material)
    })
    grupo.push({obj,tipo:id[2],i:+id[3],centro,tamano,materiales})
  }
  // La lona baja del rodillo. La textura se revela sin deformar el logotipo.
  const grafito=new THREE.MeshStandardMaterial({color:0x393530,roughness:.71})
  const rodillo=new THREE.Mesh(new THREE.CylinderGeometry(.066,.066,4.37,16),grafito)
  rodillo.rotation.z=Math.PI/2
  rodillo.position.set(0,3.33,-5.812)
  const contrapeso=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,4.24,12),grafito)
  contrapeso.rotation.z=Math.PI/2
  raiz.add(rodillo,contrapeso)
  modelo.add(pantalla)
  const rollo=pantalla.material.map
  let n,k
  function sombra(x,y,z,w,d,presencia){
    contacto.setX(k,presencia)
    matriz.makeScale(w,1,d).setPosition(x,y,z)
    sombras.setMatrixAt(k++,matriz)
  }
  function sentar(x,y,z,giro,presencia,panel=false){
    if(presencia<=.002)return
    matriz.makeRotationY(giro).setPosition(x,y,z)
    for(const {lote,alfa} of sillas){
      lote.setMatrixAt(n,matriz)
      alfa.setX(n,presencia)
    }
    n++
    const piso=panel?.113:0
    sombra(x,piso+.014,z,1.14,1.14,presencia)
  }
  function mover(pieza,fase,dx,dy,dz){
    const {obj,centro,tamano,materiales}=pieza
    obj.visible=fase>.002
    if(!obj.visible)return
    for(const mat of materiales)mat.opacity=fase
    obj.position.set(dx/.75,dy,dz/1.2)
    if(centro.y-tamano.y/2<.05){
      sombra(centro.x+dx,.014,centro.z+dz,tamano.x+.68,tamano.z+.68,fase)
    }
  }
  // Atriles, servicio y decoración llevan tiempos propios. Cada cuaderno
  // viaja con su mesa antes de quedar apoyado en la cubierta.
  function taller(t){
    for(const pieza of piezasTaller){
      const {tipo,i,centro}=pieza
      if(tipo==='Flores'){
        const p=s(t-.038*i,10.55,10.85)-s(t+.02*i,11.11,11.28)
        mover(pieza,p,-centro.x*.36*(1-p),0,.23*(1-p))
      }else if(tipo==='Rotafolios'){
        const p=s(t-.05*i,10.27,10.63)-s(t-.04*i,11.02,11.26)
        mover(pieza,p,0,0,-.93*(1-p))
      }else{
        const papel=tipo==='Papeleria'
        const mesa=papel?Math.floor(i/2):i
        const turno=[.12,.16,0,.035,.095,.045,.14,.075][mesa]
        const p=s(t-turno,10.12,10.51)-s(t+turno*.52,11.136,11.35)
        const hojas=papel?s(t-.012*i,10.475,10.737)-s(t+.004*i,11.053,11.221):1
        const desfase=.115*(1-hojas)
        const paso=.36*(1-p)
        mover(pieza,p*hojas,mesa>=4?-Math.sign(centro.x)*paso:Math.sign(centro.x)*paso,
          .14*desfase,desfase)
      }
    }
  }
  function butacas(t){
    for(const {destino:b,desde:a,inicio,giro,llegada,lateral,fila} of rutas){
      if(!a){
        // Ocho sillas entran por detrás de la cámara. Dejar libre el
        // centro a medida que se incorporan a sus respectivas filas.
        const p=s(t,inicio,fila?11.864+(3-fila)*.046:11.69)
        if(p>0)sentar(lerp(fila?lateral*.303:b.x,b.x,s(p,.73,1)),0,
          lerp(6.22,b.z,p),b.angulo+lateral*.44*Math.sin(p*2*Math.PI),s(p,.16,.62))
        continue
      }
      const entrada=s(t-llegada,0,.31)
      if(!entrada)continue
      const p=s(t-inicio,0,.424)
      const vuelta=s(t-inicio,.015,.36)
      const arco=4*p*(1-p)
      const lado=Math.abs(a.x)>1.66
      const distancia=(1-entrada)*(lado?.118:.49)
      const x=lerp(a.x,b.x,p)+lateral*(lado?distancia:.09*arco)
      const z=lerp(a.z,b.z,p)+(lado?0:Math.sign(a.z)*distancia)
      sentar(x,0,z,a.angulo+giro*vuelta+.22*lateral*(1-entrada),entrada)
    }
    for(const silla of Panel){
      const p=s(t-.018*(silla.id-30),11.615,11.808)
      if(p>0)sentar(silla.x,silla.y,silla.z-.33*(1-p),silla.angulo+.28*(1-p),p,true)
    }
  }
  function foro(t){
    const panel=s(t,11.605,11.84)
    for(const pieza of piezasForo){
      const {tipo,i,centro}=pieza
      if(tipo==='Proyeccion'){
        const p=s(t,11.295,11.845)
        pieza.obj.visible=p>.001
        pieza.obj.scale.y=Math.max(.001,p)
        pieza.obj.position.y=3.31*(1-p)
        contrapeso.position.set(0,3.31-2.27*p,-5.807)
        pantalla.visible=p>.001
        pantalla.position.y=3.31-1.136*p
        pantalla.scale.y=rollo.repeat.y=p
      }else if(tipo==='Tarima'){
        const p=s(t,11.524,11.632)
        mover(pieza,p,0,0,-.09*(1-p))
      }else if(tipo==='MesaAV'||tipo==='Atril'){
        const p=s(t-(tipo==='Atril'?.07:0),11.602,11.87)
        mover(pieza,p,Math.sign(centro.x)*.27*(1-p),0,0)
      }else{
        const demora=tipo==='Libros'?.02:tipo==='Microfonos'?.041:.017*i
        const accesorio=tipo==='MesaPanel'?1:s(t-demora,11.733,11.906)
        mover(pieza,panel*accesorio,0,.046*(1-accesorio),.58*(1-panel))
      }
    }
  }
  // Evitar actualizaciones de matrices y búferes mientras sólo viaja la cámara.
  let ultimo
  return t=>{
    t=THREE.MathUtils.clamp(t,10.12,12)
    if(t===ultimo)return
    ultimo=t
    n=k=0
    taller(t)
    foro(t)
    butacas(t)
    for(const {lote,alfa} of sillas){
      alfa.needsUpdate=true
      lote.count=n
      lote.instanceMatrix.needsUpdate=true
    }
    contacto.needsUpdate=true
    sombras.count=k
    sombras.instanceMatrix.needsUpdate=true
    const a=s(t,10.802,10.985)-s(t,11.025,11.203)
    const b=s(t,11.81,11.988)
    ocupacion.value.set(a,b)
    sombras.material.uniforms.intensidad.value=1-a-b
    sombras.visible=a+b<1
  }
}
