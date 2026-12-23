import * as THREE from 'three'
import {expresion} from './rostros.js?v=15'

const {sin,cos,abs,PI}=Math
const {smoothstep:s,clamp,euclideanModulo:mod}=THREE.MathUtils
const v=()=>new THREE.Vector3(),q=()=>new THREE.Quaternion()
const x=v().set(1,0,0),y=v().set(0,1,0)
const a=v(),b=v(),c=v(),d=v(),e=v(),destino=v(),polo=v(),origen=v()
const padre=q(),giro=q(),actual=q(),rot=new THREE.Matrix4()
const lados=[1,-1]
const punto=(vector,hueso)=>vector.setFromMatrixPosition(hueso.matrixWorld)
const rotacion=(cuat,hueso)=>cuat.setFromRotationMatrix(rot.extractRotation(hueso.matrixWorld))

// Tres listas de triángulos comparten todos los atributos de vértice,
// pesos de la piel y mapas. En cada distancia se dibuja una sola.
export async function prepararPersona(glb){
  const {scene,parser}=glb
  let malla
  scene.traverse(o=>{if(o.isSkinnedMesh)malla=o})
  const fuente=malla.geometry
  const otras=await Promise.all(scene.userData.lod.map(async i=>{
    const g=new THREE.BufferGeometry()
    g.attributes={...fuente.attributes}
    g.setIndex(await parser.getDependency('accessor',i))
    return g
  }))
  return {scene,animaciones:glb.animations,niveles:[fuente,...otras],avance:scene.userData.avance}
}

// La cabeza y el pelo conservan sus mapas. En la ropa sólo cambia el
// matiz de la tela, conservando costuras, estampados y pliegues de origen.
function vestir(piel,tono){
  const mat=piel.material.clone()
  mat.shadowSide=THREE.FrontSide
  mat.forceSinglePass=true
  mat.onBeforeCompile=shader=>{
    shader.uniforms.variante={value:new THREE.Color(tono||0xffffff)}
    shader.fragmentShader='uniform vec3 variante;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(opacity<1. && opacity<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
      diffuseColor.a/=max(.0001,opacity);
      vec3 base=diffuseColor.rgb;
      float tela=1.-step(.66666,vMapUv.x);
      float piel=smoothstep(.01,.14,base.r-base.b)*smoothstep(.025,.19,base.r)*step(base.g,base.r)*step(base.b,base.g);
      diffuseColor.rgb*=mix(vec3(1.),variante,tela*(1.-piel));
    `)
  }
  piel.material=mat
  return mat
}

// Las rotaciones suplementarias se aplican en metros, en el espacio
// del visitante. El esqueleto de origen viene girado y en centímetros.
function girar(hueso,eje,radianes){
  rotacion(padre,hueso.parent).invert()
  a.copy(eje).applyQuaternion(padre)
  hueso.quaternion.premultiply(giro.setFromAxisAngle(a,radianes))
  hueso.updateMatrixWorld(true)
}

function orientar(hueso,hijo,objetivo){
  rotacion(padre,hueso.parent).invert()
  a.copy(hijo.position).applyQuaternion(hueso.quaternion).normalize()
  punto(b,hueso)
  b.subVectors(objetivo,b).applyQuaternion(padre).normalize()
  hueso.quaternion.premultiply(giro.setFromUnitVectors(a,b))
  hueso.updateMatrixWorld(true)
}

function alcanzar(raiz,medio,punta){
  punto(c,raiz)
  const l=punto(a,medio).distanceTo(c),r=punto(b,punta).distanceTo(a)
  d.subVectors(destino,c)
  const distancia=clamp(d.length(),abs(l-r)+.001,l+r-.001)
  d.normalize()
  const trabajo=(distancia*distancia+l*l-r*r)/(2*distancia)
  polo.addScaledVector(d,-polo.dot(d)).normalize()
  e.copy(c).addScaledVector(d,trabajo).addScaledVector(polo,Math.sqrt(Math.max(0,l*l-trabajo*trabajo)))
  orientar(raiz,medio,e)
  orientar(medio,punta,destino)
}

function brazo(h,lado,u,v,w,codo){
  destino.set(u,v,w)
  polo.set(lado*codo,-1,-.38)
  alcanzar(h.brazo,h.codo,h.mano)
}

// El +X de la muñeca va hacia los nudillos y +Y sale de la palma.
// Definir el agarre en el marco del objeto evita girar la muñeca de
// manera arbitraria cuando el codo sube o la persona cambia de postura.
function apoyo(dx,dy,dz,px,py,pz){
  a.set(dx,dy,dz).normalize()
  c.crossVectors(a,b.set(px,py,pz)).normalize()
  return q().setFromRotationMatrix(rot.makeBasis(a,b.crossVectors(c,a),c))
}
const manubrio=apoyo(0,-.32,1,0,-1,-.32)
const disparador=apoyo(0,1.45,1,1,0,0)
const objetivo=apoyo(-.4,.81,1,-.95,.5,0)
const pantalla=apoyo(.08,.025,1,1,0,0)
const esferaReloj=apoyo(-1,.12,.35,0,-1,.48)
const brazoBase=q(),codoBase=q(),manoBase=q(),z=v().set(0,0,1)

function palma(h,orientacion,objeto){
  rotacion(padre,h.codo).invert()
  if(objeto)padre.multiply(objeto.quaternion)
  h.mano.quaternion.copy(padre).multiply(orientacion)
}

function sujetar(h,lado,objeto,orientacion,u,v,w){
  destino.set(u,v,w).applyQuaternion(objeto.quaternion).add(objeto.position)
  polo.set(lado*.38,-1,-.25)
  alcanzar(h.brazo,h.codo,h.mano)
  palma(h,orientacion,objeto)
}

// Flexión de las falanges en radianes según el agarre y el dedo.
const cierre={
  bici:[[.83,.52,.53],[.91,1.2,.77]],
  disparador:[[1.77,.19,.18],[1.15,.65,.39]],
  lente:[[1.68,.21,.18],[.67,1.13,.55]],
  movil:[[1.205,.37,.32],[1.21,.46,.22]],
  libre:[[.46,.31,.24],[.23,.35,.19],[.29,.41,.23],[.35,.48,.28],[.41,.55,.32]]
}

function prepararManos(huesos,tipo){
  const libres=[],fijos=new Set(),angulos=new THREE.Euler()
  let acento,neutro
  for(const lado of lados){
    const pref=(lado===1?'L_':'R_')+'Finger'
    const perfil=tipo==='foto'?(lado===1?'lente':'disparador'):
      tipo==='bici'?'bici':tipo==='movil'&&lado===-1?'movil':'libre'
    const pose=cierre[perfil]
    for(let i=0;i<5;i++){
      const flexion=pose[i]||pose[1]
      const rx=lado*(i===0?1.95:-.05*(i-1))
      const ry=lado*(i===0?(perfil==='disparador'?.57:perfil==='lente'?-.23:.34):(2-i)*.018)
      for(let j=0;j<3;j++){
        const hueso=huesos[pref+i+(j||'')]
        const meta=q().setFromEuler(angulos.set(j?0:rx,j?0:ry,flexion[j],'ZYX'))
        if(perfil==='libre'){
          libres.push({hueso,meta,base:q(),lado,i})
        }else{
          // Quitar las pistas de agarre de la mezcla. La pose rígida
          // se guarda una sola vez, incluso en los modelos más lejanos.
          hueso.quaternion.copy(meta)
          fijos.add(hueso.name+'.quaternion')
          if((perfil==='movil'&&i===0&&j===0)||(perfil==='disparador'&&i===1&&j===1)){
            acento=hueso
            neutro=meta
          }
        }
      }
    }
  }

  let activo=false
  return {
    adaptar(clip){
      if(!fijos.size)return clip
      return new THREE.AnimationClip(clip.name,clip.duration,clip.tracks.filter(t=>!fijos.has(t.name)))
    },
    restaurar(){
      if(!activo)return
      for(const fp of libres)fp.hueso.quaternion.copy(fp.base)
      if(acento)acento.quaternion.copy(neutro)
      activo=false
    },
    animar(r,metros2,t,paso,fase){
      if(metros2>=169)return
      activo=true
      const detalle=1-s(metros2,64,169)
      const pulso=sin(2.47*t)+.45*sin(1.11*t)
      for(const fp of libres){
        fp.base.copy(fp.hueso.quaternion)
        fp.hueso.quaternion.slerp(fp.meta,detalle*(.72+.083*sin(2*t+fp.lado-.29*fp.i)))
      }
      if(acento){
        const presion=tipo==='movil'?.042*pulso:.23*s(sin(1.14*(t+.39*sin(.69*t))-1.62),.72,.96)
        acento.quaternion.multiply(giro.setFromAxisAngle(z,detalle*presion))
      }
      // La muñeca libre acompaña con un ligero retraso el paso real.
      if(libres.length){
        const balanceo=.087*paso*sin(fase*2*PI-.4)
        for(const lado of lados){
          if(tipo==='movil'&&lado===-1)continue
          r[lado].mano.quaternion.multiply(giro.setFromAxisAngle(z,detalle*(.035*pulso+lado*balanceo)))
        }
      }
    }
  }
}

function equipo(tipo,cuerpo){
  const objeto=new THREE.Group()
  cuerpo.add(objeto)
  const base=new THREE.MeshStandardMaterial({color:0x211e22,roughness:.51})
  const acento=new THREE.MeshStandardMaterial({color:tipo==='foto'?0x494343:0x446d85,roughness:.36})
  function pieza(l,alto,fondo,material,y,z){
    const caja=new THREE.Mesh(new THREE.BoxGeometry(l,alto,fondo),material)
    caja.position.set(0,y,z)
    objeto.add(caja)
  }
  if(tipo==='foto'){
    pieza(.157,.088,.065,base,0,0)
    pieza(.074,.022,.051,acento,.054,0)
    const lente=new THREE.Mesh(new THREE.CylinderGeometry(.041,.043,.096,14),acento)
    lente.rotation.x=PI/2
    lente.position.z=.072
    objeto.add(lente)
    const cristal=new THREE.Mesh(new THREE.CircleGeometry(.035,14),base)
    cristal.position.z=.121
    objeto.add(cristal)
  }else{
    pieza(.074,.151,.012,base,0,0)
    pieza(.066,.137,.002,acento,0,-.0065)
  }
  return objeto
}

function casco(cuerpo){
  // Nervaduras con huecos longitudinales sobre la capa de espuma.
  const radio=new THREE.Vector3(.116,.106,.15)
  const interior=new THREE.MeshStandardMaterial({color:0x20232d,roughness:.76})
  const geo=new THREE.SphereGeometry(1,32,14,0,PI*2,0,PI/2)
  geo.scale(radio.x,radio.y,radio.z)
  const h=new THREE.Mesh(geo,interior)
  const cubierta=[],indices=[]
  for(let i=-3;i<=3;i++){
    const base=cubierta.length/3
    for(let j=0;j<=16;j++){
      const u=PI*j/16
      const ancho=PI/14*(1-.37*s(sin(u),.52,1))
      for(const lado of lados){
        const v=i*PI/7+lado*ancho
        cubierta.push(.122*sin(u)*sin(v),.111*sin(u)*cos(v),.157*cos(u))
      }
      const a=base+j*2
      if(j>0)indices.push(a-2,a,a-1,a,a+1,a-1)
    }
  }
  const capa=new THREE.BufferGeometry()
  capa.setAttribute('position',new THREE.Float32BufferAttribute(cubierta,3))
  capa.setIndex(indices)
  capa.computeVertexNormals()
  h.add(new THREE.Mesh(capa,new THREE.MeshStandardMaterial({color:0xecece3,roughness:.47})))
  const banda=new THREE.Mesh(new THREE.TorusGeometry(.115,.008,5,28),interior)
  banda.rotation.x=PI/2
  banda.scale.y=1.32
  h.add(banda)
  cuerpo.add(h)
  return h
}

function pedaleo(r,angulo,protector){
  const pelvis=r.pelvis
  destino.set(.011*sin(angulo),.99+.005*cos(2*angulo),-.19)
  pelvis.position.copy(destino.applyMatrix4(rot.copy(pelvis.parent.matrixWorld).invert()))
  girar(pelvis,x,.38)
  girar(r.espalda,x,.23)
  girar(r.pecho,x,.15)
  girar(r.cuello,x,-.3)
  girar(r.cabeza,x,-.36)
  punto(protector.position,r.cabeza)
  protector.position.y+=.119
  protector.position.z+=.006
  protector.rotation.x=.075
  for(const lado of lados){
    const h=r[lado],flexion=.05+.095*lado*sin(angulo)
    rotacion(actual,h.pie)
    destino.set(lado*.137,.305+lado*.17*cos(angulo)+.097+.092*flexion,lado*.17*sin(angulo)-.085)
    polo.set(lado*.13,0,1)
    alcanzar(h.muslo,h.rodilla,h.pie)
    rotacion(padre,h.pie.parent).invert()
    h.pie.quaternion.copy(padre).multiply(giro.setFromAxisAngle(x,flexion-.38)).multiply(actual)
    h.pie.updateMatrixWorld(true)
    brazo(h,lado,.274*lado,1.122,.375,.55)
    palma(h,manubrio)
  }
}

function manos(r,accesorio,t,foto){
  const fase=t+.39*sin(.69*t)
  const alzar=s(.5+.5*sin(fase*(foto?.57:.68)),.22,.81)
  const cara=punto(origen,r.cabeza)
  const v=cara.y+(foto?-.285+alzar*.345:-.299+alzar*.102)
  const w=cara.z+(foto?.321-.125*alzar:.329+.036*alzar)
  accesorio.position.set(cara.x+(foto?-.027:-.121),v,w)
  accesorio.rotation.x=foto?.51-.57*alzar:-.72+.24*alzar
  girar(r.cabeza,x,foto?.39-.51*alzar:.62-.25*alzar)
  if(foto){
    sujetar(r[-1],-1,accesorio,disparador,-.106,-.074,.001)
    sujetar(r[1],1,accesorio,objetivo,.124,-.081,-.01)
  }else{
    sujetar(r[-1],-1,accesorio,pantalla,-.057,-.029,-.078)
  }
}

function consultarHora(r,reloj,t){
  const alzar=s(sin(.58*t+1.2),.67,.905)
  const h=r[1]
  if(alzar){
    girar(r.cabeza,x,.64*alzar)
    girar(r.cabeza,y,.19*alzar)
    codoBase.copy(h.codo.quaternion)
    manoBase.copy(h.mano.quaternion)
    brazoBase.copy(h.brazo.quaternion)
    brazo(h,1,.073,1.267,.304,1.3)
    palma(h,esferaReloj)
    h.brazo.quaternion.slerp(brazoBase,1-alzar)
    h.codo.quaternion.slerp(codoBase,1-alzar)
    h.mano.quaternion.slerp(manoBase,1-alzar)
    h.brazo.updateMatrixWorld(true)
  }
  punto(reloj.position,h.mano).lerp(punto(a,h.codo),-.068)
  a.sub(reloj.position).normalize()
  rotacion(actual,h.mano)
  c.crossVectors(b.set(0,-1,0).applyQuaternion(actual),a).normalize()
  reloj.quaternion.setFromRotationMatrix(rot.makeBasis(b.crossVectors(a,c),a,c))
  return alzar
}

function articulaciones(h){
  const r={pelvis:h.Pelvis,espalda:h.Spine,pecho:h.Spine2,cuello:h.Neck,cabeza:h.Head}
  for(const lado of lados){
    const pref=lado===1?'L_':'R_'
    r[lado]={muslo:h[pref+'Thigh'],rodilla:h[pref+'Calf'],pie:h[pref+'Foot'],
      brazo:h[pref+'UpperArm'],codo:h[pref+'Forearm'],mano:h[pref+'Hand']}
  }
  return r
}

// Three recorre también los hijos ocultos en updateMatrixWorld. La pose se
// reconstruye a partir del reloj antes de que el actor vuelva a entrar en cámara.
class Visitante extends THREE.Group{
  updateMatrixWorld(force){
    if(this.visible)super.updateMatrixWorld(force)
  }
}

export function persona(modelo,tono,tipo,escala,semilla){
  const cuerpo=modelo.scene.clone(true)
  let piel
  cuerpo.traverse(m=>{if(m.isSkinnedMesh)piel=m})
  const base=piel.skeleton
  const huesos=base.bones.map(o=>cuerpo.getObjectByName(o.name))
  piel.bind(new THREE.Skeleton(huesos,base.boneInverses),piel.bindMatrix)
  // El recorte se hace con la esfera del visitante en ciudad.js. Para ordenar
  // por profundidad basta el centro en reposo calculado durante la carga.
  piel.boundingSphere=piel.geometry.boundingSphere
  piel.frustumCulled=false
  piel.receiveShadow=true
  const mapa=Object.fromEntries(huesos.map(o=>[o.name.replace(/^Bip0[12]_/,''),o]))
  const r=articulaciones(mapa)
  const manosCerca=prepararManos(mapa,tipo)
  const gesto=expresion(mapa,tipo,semilla)
  const pareja=tipo==='anfitriona'||tipo==='invitado'
  const tela=vestir(piel,tono)
  const contenedor=new Visitante()
  contenedor.name='Visitante · '+tipo
  contenedor.scale.setScalar(escala)
  contenedor.add(cuerpo)
  const mixer=new THREE.AnimationMixer(cuerpo)
  const accion=nombre=>mixer.clipAction(manosCerca.adaptar(THREE.AnimationClip.findByName(modelo.animaciones,nombre))).play()
  const quieto=accion('idle'),andar=accion('walk')
  const accesorio=['foto','movil'].includes(tipo)?equipo(tipo,cuerpo):null
  const cascoBici=tipo==='bici'?casco(cuerpo):null
  let reloj
  if(tipo==='ejecutivo'){
    reloj=new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,.021,16),new THREE.MeshStandardMaterial({color:0x36251b}))
    const esfera=new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,.008,16),new THREE.MeshStandardMaterial({color:0xb99456,metalness:.26,roughness:.43}))
    esfera.rotation.z=-PI/2
    esfera.position.x=.033
    const caratula=new THREE.Mesh(new THREE.CircleGeometry(.016,16),reloj.material)
    caratula.position.y=.0045
    caratula.rotation.x=-PI/2
    esfera.add(caratula)
    reloj.add(esfera)
    cuerpo.add(reloj)
  }
  const corregidos=[r.pelvis,r.espalda,r.pecho,r.cuello,r.cabeza,...lados.flatMap(i=>Object.values(r[i]))]
  const posturas=corregidos.map(h=>h.quaternion.clone())
  const raiz=r.pelvis.position.clone()
  const pies=[r[1].pie,r[-1].pie]
  let nivel=0
  function posar(t,distancia,paso,mirada,pendiente,metros2){
    // Histéresis para evitar oscilaciones entre dos niveles en una pausa.
    if(metros2<(nivel===0?121:81))nivel=0
    else if(metros2>(nivel===2?484:625))nivel=2
    else nivel=1
    piel.geometry=modelo.niveles[nivel]
    for(let i=0;i<corregidos.length;i++)corregidos[i].quaternion.copy(posturas[i])
    r.pelvis.position.copy(raiz)
    manosCerca.restaurar()
    const u=t+semilla*23
    quieto.time=mod(t*(.91+.12*sin(semilla))+semilla*1.32,quieto.getClip().duration)
    quieto.weight=1-paso
    const fase=mod(distancia/(modelo.avance*escala)+semilla,1)
    andar.time=fase*andar.getClip().duration
    andar.weight=paso
    mixer.update(0)
    for(let i=0;i<corregidos.length;i++)posturas[i].copy(corregidos[i].quaternion)
    raiz.copy(r.pelvis.position)
    contenedor.matrixWorld.identity()
    cuerpo.updateMatrixWorld(true)
    manosCerca.animar(r,metros2,u,paso,fase)
    if(cascoBici){
      pedaleo(r,distancia,cascoBici)
      gesto(u,metros2,mirada,paso)
      return
    }
    if(abs(pendiente)>.0001){
      // Ajustar cada apoyo al desnivel sin inclinar el torso ni adelantar la pelvis.
      const inclinacion=-Math.atan(pendiente)
      for(const lado of lados){
        const h=r[lado]
        rotacion(actual,h.pie)
        punto(destino,h.pie)
        destino.y+=pendiente*destino.z
        polo.set(lado*.09,0,1)
        alcanzar(h.muslo,h.rodilla,h.pie)
        rotacion(padre,h.pie.parent).invert()
        h.pie.quaternion.copy(padre).multiply(giro.setFromAxisAngle(x,inclinacion)).multiply(actual)
        h.pie.updateMatrixWorld(true)
      }
    }
    girar(r.pecho,y,.22*mirada+.013*sin(u*.82))
    girar(r.cabeza,y,mirada+.061*sin(u*1.19)+.032*cos(.73*u))
    // Una inclinación breve al encontrarse, con un ritmo distinto para
    // quien escucha. Se disuelve en cuanto vuelven a caminar.
    const escucha=pareja?(1-paso)*(1-s(metros2,64,169)):0
    const asentir=escucha*s(cos(u*1.16+.27*sin(u)),.69,1)
    const altura=tipo==='invitado'?.073:-.069
    girar(r.cabeza,x,.052+.028*cos(1.43*u)-.18*abs(mirada)+escucha*altura+.10*asentir)
    if(escucha)girar(r.cabeza,z,.054*escucha*sin(.89*u))
    if(accesorio)manos(r,accesorio,u,tipo==='foto')
    const interes=reloj?consultarHora(r,reloj,u):1
    gesto(u,metros2,mirada,paso,accesorio||reloj,interes)
  }
  return {contenedor,posar,pies,tela}
}
