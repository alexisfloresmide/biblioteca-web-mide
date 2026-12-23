import * as THREE from 'three'

const {sin,cos,PI}=Math
const {smoothstep:s,clamp}=THREE.MathUtils
const v=()=>new THREE.Vector3()
const quat=()=>new THREE.Quaternion()
const x=v().set(1,0,0)
const a=v(),b=v(),c=v(),d=v(),e=v(),destino=v(),polo=v()
const padre=quat(),giro=quat(),actual=quat()

// Las copias comparten malla y textura. Cada visitante necesita huesos
// independientes para ver la fachada o mover un brazo sin afectar a los demás.
function duplicar(original){
  const cuerpo=original.clone(true)
  let piel
  cuerpo.traverse(m=>{
    if(m.isSkinnedMesh)piel=m
  })
  const base=piel.skeleton
  const huesos=base.bones.map(o=>cuerpo.getObjectByName(o.name))
  piel.bind(new THREE.Skeleton(huesos,base.boneInverses),piel.bindMatrix)
  piel.frustumCulled=false // se comprueba el cuerpo entero antes de animarlo
  piel.receiveShadow=true
  return {cuerpo,piel,h:Object.fromEntries(huesos.map(o=>[o.name,o]))}
}

// En Blender se separaron en los tres canales de color las telas de la
// prenda superior, los pantalones y la piel. Se mantiene el sombreado del atlas.
function vestir(piel,tono,jeans,bronce){
  const tela=piel.material.clone()
  tela.side=THREE.DoubleSide
  tela.roughness=.9
  tela.metalness=0
  tela.onBeforeCompile=shader=>{
    shader.uniforms.tinte={value:new THREE.Color(tono)}
    shader.uniforms.pantalon={value:new THREE.Color(jeans)}
    shader.uniforms.tez={value:new THREE.Color(1-.55*bronce,1-.75*bronce,1-.81*bronce)}
    shader.vertexShader='varying vec3 patron;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      patron=position*.00011;
    `)
    shader.fragmentShader='varying vec3 patron;uniform vec3 tinte,pantalon,tez;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      // Disolver sólo en los extremos lejanos, sin ordenar materiales
      // transparentes ni perder la profundidad del visitante más próximo.
      if(opacity<1. && opacity<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
      vec3 base=diffuseColor.rgb;
      float fibra=clamp(.35+1.94*sqrt(dot(base,vec3(.27,.65,.08))),.44,1.65);
      float u=patron.y+patron.z*.16+.017*sin(patron.x*31.);
      float sombra=sin(85.*u+1.45*sin(42.*u))+.31*cos(171.*u);
      float atenuar=1.-smoothstep(.002,.012,fwidth(u));
      float pliegues=.15*exp(-pow(abs(patron.y-1.0)*7.,2.))+.038;
      fibra*=1.+atenuar*pliegues*sombra;
      diffuseColor.rgb=mix(base,tinte*fibra,vColor.r*.97);
      diffuseColor.rgb=mix(diffuseColor.rgb,pantalon*fibra,vColor.g*.96);
      diffuseColor.rgb*=mix(vec3(1.),tez,vColor.b);
    `)
  }
  piel.material=tela
}

// Resuelve la cadena en el espacio local del personaje. El polo indica el
// lado del pliegue de la rodilla o del codo. Los segmentos conservan su largo.
function orientar(hueso,hijo,objetivo){
  padre.setFromRotationMatrix(hueso.parent.matrixWorld).invert()
  a.copy(hijo.position).applyQuaternion(hueso.quaternion).normalize()
  b.setFromMatrixPosition(hueso.matrixWorld)
  b.subVectors(objetivo,b).applyQuaternion(padre).normalize()
  hueso.quaternion.premultiply(giro.setFromUnitVectors(a,b))
  hueso.updateMatrixWorld(true)
}
function alcanzar(raiz,medio,punta){
  const l=medio.position.length(),r=punta.position.length()
  c.setFromMatrixPosition(raiz.matrixWorld)
  d.subVectors(destino,c)
  const distancia=clamp(d.length(),Math.abs(l-r)+.001,l+r-.001)
  d.normalize()
  const trabajo=(distancia*distancia+l*l-r*r)/(2*distancia)
  polo.addScaledVector(d,-polo.dot(d)).normalize()
  e.copy(c).addScaledVector(d,trabajo).addScaledVector(polo,Math.sqrt(Math.max(0,l*l-trabajo*trabajo)))
  orientar(raiz,medio,e)
  orientar(medio,punta,destino)
}

function brazo(h,lado,y,z,separacion,codo){
  const sufijo=lado>0?'_L':'_R'
  destino.set(separacion*lado,y,z)
  polo.set(lado*codo,-1,-.38)
  alcanzar(h['upperarm'+sufijo],h['forearm'+sufijo],h['hand'+sufijo])
}

function pedaleo(h,angulo){
  h.hips.position.set(.012*sin(angulo),1.012+.005*cos(2*angulo),-.187)
  h.hips.quaternion.setFromAxisAngle(x,.31)
  h.spine.rotation.x=.22
  h.spine1.rotation.x=.11
  h.chest.rotation.x=.028
  h.neck.rotation.x=-.24
  h.head.rotation.x=-.32
  h.hips.updateMatrixWorld(true)
  for(const lado of [-1,1]){
    const sufijo=lado>0?'_L':'_R'
    const pie=h['foot'+sufijo]
    const flexion=.05+.115*lado*sin(angulo)
    destino.set(lado*.139,.305+lado*.17*cos(angulo)+.096+.093*flexion,
      lado*.17*sin(angulo)-.092)
    polo.set(lado*.12,0,1)
    alcanzar(h['thigh'+sufijo],h['calf'+sufijo],pie)
    padre.setFromRotationMatrix(pie.parent.matrixWorld).invert()
    actual.set(-.071,lado*.532,.836*lado,-.112).normalize()
    pie.quaternion.copy(padre).multiply(giro.setFromAxisAngle(x,flexion)).multiply(actual)
    brazo(h,lado,1.094,.364,.279,.54)
    const mano=h['hand'+sufijo]
    destino.set(lado*.285,1.058,.462)
    orientar(mano,h['middle_01'+sufijo],destino)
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
function manos(h,accesorio,t,foto){
  const fase=t+(foto?1.2:.5)+.33*sin(.45*t)
  const gesto=.5+.5*sin(fase*(foto?.55:.68))
  const alzar=s(gesto,.22,.81)
  const y=h.hips.position.y+(foto?.22:.15)+alzar*(foto?.51:.23)
  const z=foto?.294-.112*alzar:.341+.08*alzar
  accesorio.position.set(foto?-.018:-.132,y,z)
  accesorio.rotation.x=foto?.38-.61*alzar:-.77+.34*alzar
  h.head.rotation.x+=(foto?.32-.58*alzar:.51-.21*alzar)
  h.hips.updateMatrixWorld(true)
  if(foto)brazo(h,1,y-.05,z+.03,.09,.68)
  brazo(h,-1,y-.063,z-.022,foto?.136:.171,.47)
  for(const lado of foto?['_R','_L']:['_R']){
    destino.copy(accesorio.position)
    destino.x+=lado==='_L'?.035:-.018
    orientar(h['hand'+lado],h['middle_01'+lado],destino)
  }
}

export function persona(modelo,ropa,tipo,escala,semilla){
  const {cuerpo,piel,h}=duplicar(modelo.scene)
  if(tipo==='bici')piel.material.vertexColors=false
  else vestir(piel,...ropa)
  const contenedor=new THREE.Group()
  contenedor.name='Visitante · '+tipo
  contenedor.scale.setScalar(escala)
  contenedor.add(cuerpo)
  const mixer=new THREE.AnimationMixer(cuerpo)
  const accion=nombre=>mixer.clipAction(THREE.AnimationClip.findByName(modelo.animations,nombre)).play()
  const quieto=accion('idle'),andar=tipo==='bici'?null:accion('walk')
  const accesorio=['foto','movil'].includes(tipo)?equipo(tipo,cuerpo):null
  const io=h.hips.parent
  const nino=tipo==='familia'
  if(nino)h.head.scale.multiplyScalar(1.16)
  if(tipo==='ejecutivo')contenedor.scale.x*=.952
  if(tipo==='turista')contenedor.scale.x*=1.055
  const base=Object.values(h).map(o=>[o,o.quaternion.clone()])
  const raiz=h.hips.position.clone()
  const pies=[h.foot_L,h.foot_R]
  function posar(t,distancia,paso,mirada,pendiente){
    // El mezclador omite canales que conservan el valor anterior. Deshacer
    // antes las correcciones locales para que nunca se acumulen en reposo.
    for(const [o,q] of base)o.quaternion.copy(q)
    h.hips.position.copy(raiz)
    const u=t+semilla*23
    quieto.time=(t*(.87+.18*sin(semilla))+semilla*1.32)%5
    quieto.weight=1-paso
    if(andar){
      // La suela en apoyo recorre 1.30 m por ciclo de dos pasos.
      andar.time=THREE.MathUtils.euclideanModulo(distancia/(1.30*escala)+semilla,1)
      andar.weight=paso
    }
    mixer.update(0)
    for(const [o,q] of base)q.copy(o.quaternion)
    raiz.copy(h.hips.position)
    // Actualizar las ramas localmente antes de resolver los accesorios.
    io.matrixWorld.identity()
    if(tipo==='bici'){
      pedaleo(h,distancia)
      return
    }
    h.hips.position.y+=.007+.004*sin(2.57*u)*(1-paso)
    h.head.rotateY(mirada+.098*sin(u*1.19)+.041*cos(.73*u))
    h.head.rotateX(-.04+.035*cos(1.53*u)-.25*Math.abs(mirada))
    h.chest.rotateY(.27*mirada+.021*sin(.89*u))
    h.spine.rotateX(.038*paso+.012*sin(1.78*u)+pendiente*.82)
    h.hips.rotateX(-pendiente)
    // Balanceo asimétrico y cambio de peso entre apoyos.
    const vaiven=sin(2*PI*(andar.time+.04))
    h.upperarm_L.rotateX(.061*paso*vaiven+.035*sin(u*1.76))
    h.upperarm_R.rotateX(-.048*paso*vaiven+.026*cos(u*1.21))
    if(accesorio)manos(h,accesorio,u,tipo==='foto')
    else h.hips.updateMatrixWorld(true)
  }
  return {contenedor,posar,pies,tela:piel.material}
}
