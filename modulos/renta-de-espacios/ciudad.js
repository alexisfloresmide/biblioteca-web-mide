import * as THREE from 'three'
import {persona,prepararPersona} from './personas.js?v=15'
import {crearTrafico} from './trafico.js?v=13'
const {sin,cos,PI,atan2,abs}=Math
const {smoothstep:s,clamp,euclideanModulo:mod}=THREE.MathUtils
const eje=new THREE.Vector3(),frustum=new THREE.Frustum(),clip=new THREE.Matrix4()
const volumen=new THREE.Sphere(eje,1.4)

// La cota reproduce los cuatro tramos de la malla de Blender, en metros.
function altura(x,z){
  const r=z<0?Math.max((z+7.55)/7.11,(-z-57.83)/7.02):Math.max((x-6.73)/6.89,(-x-21.67)/7.26)
  return .68*clamp(r,0,1)
}

// Una sola pasada de sombras de apoyo en todo el andador. Comparten la
// inclinación de la loseta, sin volver a calcular sombras de edificios.
function contactos(escena,total){
  const objeto=new THREE.Object3D(),normal=new THREE.Quaternion()
  const opacidad=new THREE.InstancedBufferAttribute(new Float32Array(total*7),1)
  opacidad.setUsage(THREE.DynamicDrawUsage)
  const mat=new THREE.ShaderMaterial({
    vertexShader:`attribute float fuerza;
      varying float alfa;
      varying vec2 p;
      void main(){
        alfa=fuerza;
        p=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 p;varying float alfa;
      void main(){
        float caida=1.-smoothstep(.05,1.,dot(p,p));
        gl_FragColor=vec4(.021,.014,.023,alfa*caida);
      }`,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  })
  const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),mat,total*7)
  m.geometry.setAttribute('fuerza',opacidad)
  m.name='Sombras de los visitantes'
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  m.frustumCulled=false
  escena.add(m)
  let presencia=1
  function mancha(x,y,z,ancho,largo,giro,alfa){
    objeto.position.set(x,y+.012,z)
    objeto.quaternion.copy(normal)
    objeto.rotateY(giro)
    objeto.scale.set(ancho,1,largo)
    objeto.updateMatrix()
    opacidad.setX(m.count,alfa*presencia)
    m.setMatrixAt(m.count++,objeto.matrix)
  }
  return {
    iniciar(){m.count=0},
    apoyar(p,dx,dz){
      const {x,y,z,escala:k,rumbo}=p
      presencia=p.tela.opacity
      normal.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,eje.set(-dx,1,-dz).normalize())
      mancha(x,y,z,.74*k,.94*k,rumbo,.24)
      // La suela acompaña el paso. Proyectar la silueta en la dirección
      // de la luz de Tacuba sin generar un mapa de sombras por fotograma.
      const luz=s(Math.max(z,-x-30),.26,1.1)
      const sx=.58*k,sz=-1.47*k,sy=sx*dx+sz*dz
      const co=cos(rumbo),si=sin(rumbo)
      for(const pie of p.pies){
        const e=pie.matrixWorld.elements
        const u=(e[12]*co+(e[14]+.042)*si)*k
        const v=((e[14]+.042)*co-e[12]*si)*k
        const h=dx*u+dz*v
        mancha(x+u,y+h,z+v,.24*k,.44*k,rumbo,.65-.42*s(e[13],.105,.20))
        if(luz>0){
          const a=sx*.92-u,b=sz*.92-v
          mancha(x+u+a*.5,y+(h+sy*.92)*.5,z+v+b*.5,.31*k,Math.hypot(a,b)*1.42,atan2(a,b),.36*luz)
        }
      }
      if(luz>0){
        mancha(x+sx*1.19,y+sy*1.19,z+sz*1.19,.77*k,1.66*k,-.376,.42*luz)
        mancha(x+sx*1.62,y+sy*1.62,z+sz*1.62,.42*k,.64*k,-.376,.35*luz)
      }
    },
    listo(){m.instanceMatrix.needsUpdate=opacidad.needsUpdate=true}
  }
}

// Orden de importancia en pantallas pequeñas. Los metros con signo
// recorren una misma banqueta doblando la esquina entre Bolívar y Tacuba.
const elenco=[
  // Personaje, acción, estatura relativa, variante de tela, posición y sentido
  ['anfitriona','anfitriona',1],
  ['invitado','invitado',1],
  ['deporte','bici',1,0x539aae],
  ['estudiante','estudiante',1.012,0xffffff,9,1],
  ['ejecutivo','ejecutivo',1.023,0xffffff,6,-1],
  ['urbano','foto',.986],
  ['paseo','paseante',.966,0xe2f2ff,-8.8,1],
  ['movil','movil',.982],
  ['turista','turista',1.01,0xffffff,-9.89,1],
  ['urbano','paseante',1.012,0x8dbeae,21,-1],
  ['museo','turista',.973,0xffffff,-26,-1],
  ['turista','paseante',1.026,0xf5ab8e,41,1],
  ['invitado','paseante',.961,0xb1b273,46,-1],
  ['movil','madre',1.016,0xacb3ff,-5.75,1],
  ['nino','familia',1,0xffffff,-6.64,1],
  ['paseo','visitante',1.018,0x987978,-23,1],
  ['ejecutivo','paseante',.969,0xe9c69f,-45,1],
  ['anfitriona','paseante',1.015,0x94bbac,58,-1],
  ['estudiante','estudiante',.959,0xaf705a,-58,-1],
  ['movil','paseante',.941,0x99b3bb,58,1],
  ['invitado','paseante',1.04,0xfaad9e,-34,1],
  ['salida','turista',.953,0x7485a1,-13,-1],
  ['salida','salida',1]
]

function calle(p,direccion,metros,t){
  // Longitudes distintas evitan sincronizar el regreso de ambas corrientes.
  // Sólo se reinician más allá de los edificios colindantes.
  const ida=direccion>0
  const ancho=ida?151:146
  const pareja=metros===-8.8||metros===-9.89
  const fase=pareja?1:metros*.92
  let avance=(ida?1.22:1.38)*t+.26*sin(.74*t+fase)+.21*sin(.31*t-.4*fase)
  // El primer cruce de Bolívar se coordina con el automóvil. Una vez en
  // Tacuba, la familia se integra sin cambiar de fase al paso de la acera.
  const menor=p.tipo==='familia'
  const cruza=(menor||p.tipo==='madre')&&t<40
  if(cruza){
    const desde=menor?12.11:11.28
    const cruce=1.378*t+.09*sin(.77*t)-desde-metros
    avance=THREE.MathUtils.lerp(cruce,avance,s(t,12,40))
  }
  // Una pausa frente a la última vitrina. Los dos visitantes vuelven a su
  // sitio en el flujo al recuperar la distancia a lo largo de la manzana.
  const vuelta=mod(avance,ancho)
  const mirar=pareja?s(vuelta,1,2)-s(vuelta,4,5):0
  if(pareja){
    const integral=u=>u<0?0:u>1?u-.5:u*u*u*(1-.5*u)
    avance-=integral(vuelta-1)-integral(vuelta-4)-3*s(vuelta,10,60)
  }
  const recorrido=metros+direccion*avance+78
  const d=mod(recorrido,ancho)-78
  // Los últimos metros de ambas rutas se pierden de forma gradual en
  // el fondo de la calle, incluso con una cámara orientada a lo lejos.
  p.presencia=s(Math.min(d+78,ancho-78-d),.5,8)
  const lateral=(ida?.746:1.45)+.016*sin(.72*t+fase)
  if(cruza&&d<1.1){
    p.x=d-30.27
    p.z=THREE.MathUtils.lerp((menor?.55:.755)+.05*sin(t*.62),lateral,s(d,-1.1,1.1))
    p.y=.68-.176*(s(p.x,-41.56,-41.08)-s(p.x,-32.65,-32.18))
    p.rumbo=PI/2
    p.distancia=avance
    p.paso=1
    p.mirada=.25*sin(t*.87+metros)
    return
  }
  const angulo=clamp((d+1.1)/2.2,0,1)*PI/2
  const radio=.4+lateral
  p.x=-29.17-radio*cos(angulo)+Math.max(0,d-1.1)
  p.z=-.40+radio*sin(angulo)+Math.min(0,d+1.1)
  // Atril, visitantes del portón, fotógrafo, móvil y alcorques.
  if(d>1.1){
    const acceso=s(p.x,-6,-4.4)-s(p.x,4.65,6.3)
    p.z+=acceso*(ida?.416:.248)
    p.z-=(ida?.222:.356)*(s(p.x,-16,-14.5)-s(p.x,-13,-11.3))
    p.z-=.34*(s(p.x,15.5,18)-s(p.x,28.4,30.4))
  }else if(d< -1.1){
    p.x-=(ida?.271:.19)*(s(p.z,-14.9,-13)-s(p.z,-11.4,-9))
  }
  p.y=altura(p.x,p.z)
  p.rumbo=angulo+(ida?0:PI)+mirar*.77
  // El arco de la banqueta exterior es más largo. Acumular la diferencia
  // sin reiniciar la fase del pie al llegar a la recta o completar una vuelta.
  const arco=(ida?1.146:1.85)*PI/2
  const vueltas=Math.floor(recorrido/ancho)-(menor||p.tipo==='madre'?1:0)
  p.distancia=avance+direccion*(arco-2.2)*(vueltas+angulo/(PI/2))
  p.paso=1-mirar
  p.mirada=.31*direccion*(.5+.5*sin(.7*t+fase))**3+.53*mirar
}

function ruta(p,t,sitio){
  const {tipo,inicio,direccion}=p
  if(direccion)return calle(p,direccion,inicio,t)
  if(tipo==='foto'||tipo==='movil'){
    const foto=tipo==='foto'
    p.x=foto?-13.73:-30.022
    p.z=foto?1.641:-12.2
    p.rumbo=foto?PI+.27:-1.25
    p.mirada=0
    p.y=altura(p.x,p.z)
    return
  }
  acceso(p,t,sitio)
}

// Rutas en metros con tangentes continuas. El visitante que sale deja la
// hoja derecha libre mientras la pareja se acerca por la izquierda.
const umbral={
  salida:[[-.14,-1.88],[-.105,-1.14],[.082,-.458],[.43,.096],[.801,.545],[1.37,.608]],
  anfitriona:[[-2.74,.563],[-1.47,.611],[-.34,.624],[.266,.51],[.44,-.25],[.5,-1.7],[.72,-5.52]],
  invitado:[[-3.83,.571],[-2.2,.619],[-1.06,.63],[-.61,.57],[-.54,-.52],[-.52,-2.1],[-.71,-4.38]]
}
for(const [rol,puntos] of Object.entries(umbral)){
  umbral[rol]=new THREE.CatmullRomCurve3(puntos.map(([x,z])=>new THREE.Vector3(x,0,z)))
}
const tangente=new THREE.Vector3(),posicion=new THREE.Vector3()
function acceso(p,t,sitio){
  const curva=umbral[p.tipo],largo=curva.getLength()
  const sale=p.tipo==='salida',primera=p.tipo==='anfitriona'
  const inicio=sale?1.739:primera?1.52:1.62
  const espera=sale?0:primera?2.31:2.54
  // Al parar el scroll, completar el paso hasta la siguiente zona segura.
  // Al retroceder, despejar siempre el barrido de las dos hojas.
  const abre=s(sitio,1.916,2.008)
  const limite=sale?largo*s(sitio,1.798,1.945):espera*s(sitio,inicio,inicio+.14)+(largo-espera)*abre
  const minimo=sale?largo*s(sitio,1.812,1.954):
    espera*s(sitio,inicio,1.92)+(largo-espera)*s(sitio,primera?1.953:1.961,2.241)
  const dt=Math.min(.1,t-(p.anterior??t))
  p.anterior=t
  const restante=limite-p.distancia
  const ritmo=(sale?1.43:primera?1.24:1.29)*(.28+.72*s(restante,0,.38))
  const proxima=clamp(p.distancia+ritmo*dt,minimo,Math.max(minimo,limite))
  if(abs(proxima-p.distancia)>.0001)p.ultimoPaso=t
  p.distancia=proxima
  const u=p.distancia/largo
  curva.getPointAt(u,posicion)
  curva.getTangentAt(u,tangente)
  p.x=posicion.x
  p.z=posicion.z
  p.y=.118*(1-s(p.z,.24,.77))
  p.rumbo=atan2(tangente.x,tangente.z)+(sale?0:primera?-2.28:-.47)*(1-s(u,0,.105))
  p.mirada=(primera?-.56:.38)*(1-s(u,0,.24))+.11*sin(.67*t)
  p.paso=s(p.distancia,0,.22)*(1-s(p.distancia,largo-.27,largo))
  p.paso*=1-s(t-(p.ultimoPaso??t),.05,.35)
  if(!sale)p.paso*=1-(1-s(abs(p.distancia-espera),0,.26))*(1-abre)
}

export async function prepararCiudad(loader,movil){
  const papeles=movil?elenco.filter(p=>![-23,-26,41,58,-34,-13].includes(p[4])):elenco
  const modelos=new Map()
  await Promise.all([...new Set(papeles.map(p=>p[0]))].map(async nombre=>{
    try{
      const glb=await loader.loadAsync('assets/gente/'+nombre+(movil?'-m':'')+'.glb?v=14')
      modelos.set(nombre,await prepararPersona(glb))
    }catch(error){console.warn('Visitante no disponible',nombre,error)}
  }))
  return escena=>{
    const trafico=modelos.has('deporte')?crearTrafico(escena,movil):null
    const sombras=contactos(escena,papeles.length)
    const actores=[]
    for(const [modelo,tipo,escala,tono,inicio,direccion] of papeles){
      if(!modelos.has(modelo))continue
      const p=persona(modelos.get(modelo),tono,tipo,escala,.365+actores.length*.712)
      Object.assign(p,{tipo,escala,inicio,direccion,paso:0,distancia:0})
      actores.push(p)
      const padre=tipo==='bici'?trafico.bici:escena
      padre.add(p.contenedor)
    }
    return (sitio,t,camara)=>{
      const pedal=trafico?.actualizar(t,camara)
      frustum.setFromProjectionMatrix(clip.multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse))
      sombras.iniciar()
      for(const p of actores){
        const grupo=p.contenedor
        if(p.tipo==='bici'){
          if(trafico.bici.visible)p.posar(t,pedal,0,0,0,trafico.bici.position.distanceToSquared(camara.position))
          continue
        }
        ruta(p,t,sitio)
        eje.set(p.x,p.y+.89,p.z)
        const distancia=eje.distanceToSquared(camara.position)
        p.tela.opacity=(p.presencia??1)*(movil?1-s(distancia,39*39,46*46):1)
        grupo.visible=p.tela.opacity>0&&frustum.intersectsSphere(volumen)
        if(!grupo.visible)continue
        grupo.position.set(p.x,p.y+.003,p.z)
        grupo.rotation.y=p.rumbo
        const dx=p.direccion?(altura(p.x+.12,p.z)-altura(p.x-.12,p.z))/.24:0
        const dz=p.direccion?(altura(p.x,p.z+.12)-altura(p.x,p.z-.12))/.24:0
        p.posar(t,p.distancia,p.paso,p.mirada,dx*sin(p.rumbo)+dz*cos(p.rumbo),distancia)
        sombras.apoyar(p,dx,dz)
      }
      sombras.listo()
    }
  }
}
