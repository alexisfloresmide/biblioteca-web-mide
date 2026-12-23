import * as THREE from 'three'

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
    brazo(h,lado,.278*lado,1.114,.371,.55)
    destino.set(lado*.28,1.055,.466)
    orientar(h.mano,h.dedo,destino)
  }
}

function manos(r,accesorio,t,foto){
  const fase=t+.39*sin(.69*t)
  const alzar=s(.5+.5*sin(fase*(foto?.57:.68)),.22,.81)
  const cara=punto(origen,r.cabeza)
  const v=cara.y+(foto?-.39+alzar*.45:-.46+alzar*.22)
  const w=cara.z+(foto?.34-.12*alzar:.325+.034*alzar)
  accesorio.position.set(cara.x+(foto?-.012:-.138),v,w)
  accesorio.rotation.x=foto?.26-.43*alzar:-.69+.29*alzar
  girar(r.cabeza,x,foto?.39-.51*alzar:.62-.25*alzar)
  for(const lado of lados){
    if(!foto&&lado===1)continue
    const h=r[lado]
    const u=accesorio.position.x
    brazo(h,lado,u+(foto?lado*.13:-.042),v-.066,w-.025,.67)
    destino.set(u+lado*.024,v-.015,w+.015)
    orientar(h.mano,h.dedo,destino)
  }
}

function consultarHora(r,reloj,t){
  const alzar=s(sin(.58*t+1.2),.67,.905)
  const h=r[1]
  if(alzar){
    girar(r.cabeza,x,.72*alzar)
    girar(r.cabeza,y,.18*alzar)
    const codo=h.codo.quaternion.clone(),mano=h.mano.quaternion.clone(),brazoBase=h.brazo.quaternion.clone()
    brazo(h,1,.087,1.245,.349,.95)
    destino.set(-.042,1.268,.377)
    orientar(h.mano,h.dedo,destino)
    h.brazo.quaternion.slerp(brazoBase,1-alzar)
    h.codo.quaternion.slerp(codo,1-alzar)
    h.mano.quaternion.slerp(mano,1-alzar)
    h.brazo.updateMatrixWorld(true)
  }
  punto(reloj.position,h.mano).lerp(punto(a,h.codo),.155)
  reloj.quaternion.setFromUnitVectors(y,a.sub(reloj.position).normalize())
}

function articulaciones(h){
  const r={pelvis:h.Pelvis,espalda:h.Spine,pecho:h.Spine2,cuello:h.Neck,cabeza:h.Head}
  for(const lado of lados){
    const pref=lado===1?'L_':'R_'
    r[lado]={muslo:h[pref+'Thigh'],rodilla:h[pref+'Calf'],pie:h[pref+'Foot'],
      brazo:h[pref+'UpperArm'],codo:h[pref+'Forearm'],mano:h[pref+'Hand'],dedo:h[pref+'Finger2']}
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
  const r=articulaciones(Object.fromEntries(huesos.map(o=>[o.name.replace(/^Bip0[12]_/,''),o])))
  const tela=vestir(piel,tono)
  const contenedor=new Visitante()
  contenedor.name='Visitante · '+tipo
  contenedor.scale.setScalar(escala)
  contenedor.add(cuerpo)
  const mixer=new THREE.AnimationMixer(cuerpo)
  const accion=nombre=>mixer.clipAction(THREE.AnimationClip.findByName(modelo.animaciones,nombre)).play()
  const quieto=accion('idle'),andar=accion('walk')
  const accesorio=['foto','movil'].includes(tipo)?equipo(tipo,cuerpo):null
  const cascoBici=tipo==='bici'?casco(cuerpo):null
  let reloj
  if(tipo==='ejecutivo'){
    reloj=new THREE.Mesh(new THREE.CylinderGeometry(.038,.038,.027,12),new THREE.MeshStandardMaterial({color:0x3e2e25}))
    const esfera=new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,.01,14),new THREE.MeshStandardMaterial({color:0xdeb870}))
    esfera.rotation.z=-PI/2
    esfera.position.x=.037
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
    const u=t+semilla*23
    quieto.time=mod(t*(.91+.12*sin(semilla))+semilla*1.32,quieto.getClip().duration)
    quieto.weight=1-paso
    andar.time=mod(distancia/(modelo.avance*escala)+semilla,1)*andar.getClip().duration
    andar.weight=paso
    mixer.update(0)
    for(let i=0;i<corregidos.length;i++)posturas[i].copy(corregidos[i].quaternion)
    raiz.copy(r.pelvis.position)
    contenedor.matrixWorld.identity()
    cuerpo.updateMatrixWorld(true)
    if(cascoBici){
      pedaleo(r,distancia,cascoBici)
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
    girar(r.cabeza,x,.052+.028*cos(1.43*u)-.18*abs(mirada))
    if(accesorio)manos(r,accesorio,u,tipo==='foto')
    if(reloj)consultarHora(r,reloj,u)
  }
  return {contenedor,posar,pies,tela}
}
