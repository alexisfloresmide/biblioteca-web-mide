import * as THREE from 'three'

// Medidas en metros, eje local +Z en el sentido de marcha. Las partes
// solidarias forman un solo lote y comparten pintura por vértice.
const {sin,cos,PI}=Math
const goma=0x1c1e23, cromo=0xb3b8bc, acero=0x727881, negro=0x11151a
function taller(material,acabados){
  const puntos=[],colores=[],caras=[],tinte=new THREE.Color()
  const a=new THREE.Vector3(),b=new THREE.Vector3(),eje=new THREE.Vector3()
  function punto(x,y,z,color){
    acabados?.get(color)?.push(puntos.length/3)
    tinte.setHex(color)
    colores.push(tinte.r,tinte.g,tinte.b)
    puntos.push(x,y,z)
  }
  function unir(i,j,n){
    for(let k=0;k<n;k++){
      const l=(k+1)%n
      caras.push(i+k,i+l,j+k, i+l,j+l,j+k)
    }
  }
  function tapa(i,n,inv){
    for(let k=1;k<n-1;k++)caras.push(i,i+k+(inv?1:0),i+k+(inv?0:1))
  }
  function cuadro(color,p,q,r,s){
    const i=puntos.length/3
    for(const v of [p,q,r,s])punto(...v,color)
    caras.push(i,i+1,i+2,i,i+2,i+3)
  }
  function caja(color,x,y,z,w,h,l){
    const i=x-w/2,j=x+w/2,d=y-h/2,u=y+h/2,f=z+l/2,t=z-l/2
    const A=[i,d,f],B=[j,d,f],C=[j,u,f],D=[i,u,f]
    const E=[i,d,t],F=[j,d,t],G=[j,u,t],H=[i,u,t]
    cuadro(color,A,B,C,D)
    cuadro(color,F,E,H,G)
    cuadro(color,B,F,G,C)
    cuadro(color,E,A,D,H)
    cuadro(color,D,C,G,H)
    cuadro(color,E,F,B,A)
  }
  function tubo(color,p,q,r,n=6){
    eje.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()
    if(Math.abs(eje.x)<.86)a.set(1,0,0)
    else a.set(0,1,0)
    b.crossVectors(eje,a).normalize()
    a.crossVectors(b,eje)
    const idx=puntos.length/3
    for(const [x,y,z] of [p,q]){
      for(let i=0;i<n;i++){
        const c=r*cos(i*2*PI/n),s=r*sin(i*2*PI/n)
        punto(x+c*a.x+s*b.x,y+c*a.y+s*b.y,z+c*a.z+s*b.z,color)
      }
    }
    unir(idx,idx+n,n)
    tapa(idx,n,true)
    tapa(idx+n,n,false)
  }
  // Superficie de revolución alrededor del eje del cubo de la rueda.
  function aro(perfil,n){
    let previo
    for(const [x,r,color] of perfil){
      const idx=puntos.length/3
      for(let k=0;k<n;k++)punto(x,r*cos(2*PI*k/n),r*sin(2*PI*k/n),color)
      if(previo!==undefined)unir(previo,idx,n)
      previo=idx
    }
  }
  function secciones(lista){
    const n=lista[0].length-1
    let previo
    for(const [z,...perfil] of lista){
      const idx=puntos.length/3
      for(const [x,y,color] of perfil)punto(x,y,z,color)
      if(previo!==undefined)unir(previo,idx,n)
      else tapa(idx,n,true)
      previo=idx
    }
    tapa(previo,n,false)
  }
  function montar(padre,nombre,x=0,y=0,z=0){
    const g=new THREE.BufferGeometry()
    g.setIndex(caras)
    g.setAttribute('position',new THREE.Float32BufferAttribute(puntos,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(colores,3))
    g.computeVertexNormals()
    const m=new THREE.Mesh(g,material)
    m.name=nombre
    m.receiveShadow=true
    m.position.set(x,y,z)
    padre.add(m)
    return m
  }
  return {cuadro,caja,tubo,aro,secciones,montar}
}

// Oclusión bajo el chasis, cuatro puntos de apoyo o dos huellas y
// sombra alargada en la dirección del sol, sin regenerar el shadow map.
function sombra(grupo,auto){
  const w=auto?5.4:5.6,h=auto?8.6:3.9
  const lienzo=document.createElement('canvas')
  lienzo.width=128
  lienzo.height=256
  const c=lienzo.getContext('2d')
  c.translate(64,128)
  c.scale(128/w,256/h)
  function mancha(x,z,a,b,op){
    c.save()
    c.translate(x,z)
    c.scale(a,b)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'rgba(15,13,25,'+op+')')
    g.addColorStop(.62,'rgba(15,13,25,'+op*.65+')')
    g.addColorStop(1,'rgba(15,13,25,0)')
    c.fillStyle=g
    c.fillRect(-1,-1,2,2)
    c.restore()
  }
  if(auto){
    mancha(0,0,1.26,2.57,.89)
    for(const k of [-1,1]){
      mancha(0,k*1.25,1.13,1.09,.75)
      for(const s of [-1,1])mancha(.72*s,k*1.25,.29,.46,.95)
    }
    mancha(-.47,1.25,1.29,2.51,.76)
    mancha(-.69,2.26,1.07,1.87,.48)
  }else{
    for(const z of [-.446,.63])mancha(0,z,.105,.29,.81)
    mancha(0,.085,.38,1.26,.39)
    c.rotate(.376)
    mancha(.56,0,.74,.22,.46)
    mancha(1.71,.02,.92,.35,.53)
    mancha(2.4,.12,.31,.21,.44)
  }
  const mapa=new THREE.CanvasTexture(lienzo)
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({
    map:mapa,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
  }))
  m.rotation.x=-PI/2
  m.position.y=.03
  grupo.add(m)
}

function montarBici(bici,pintura,movil){
  const t=taller(pintura)
  const {tubo,caja}=t
  const cuadro=0xc7702d,asiento=0x522e1f,llanta=.345
  const A=[0,.305,0],B=[0,.81,-.16],C=[0,.75,.459],D=[0,.59,.51]
  tubo(cuadro,A,B,.02)
  tubo(cuadro,A,D,.024)
  tubo(cuadro,B,C,.018)
  tubo(cuadro,[0,.79,.447],D,.022)
  tubo(acero,B,[0,.886,-.184],.014)
  // El sillín mide 25 cm. Perfil delgado en la nariz y apoyos anchos atrás.
  t.secciones([[-.293,.06,.017],[-.239,.078,.026],[-.174,.067,.023],[-.115,.03,.015],[-.046,.021,.012]].map(
    ([z,w,h])=>[z,[w,.884-h,negro],[w,.88+h,asiento],[0,.884+h,asiento],[-w,.88+h,asiento],[-w,.884-h,negro]]))
  for(const k of [-1,1]){
    const R=[.066*k,llanta,-.446],F=[.055*k,llanta,.63]
    tubo(cuadro,R,B,.012)
    tubo(cuadro,R,A,.014)
    tubo(cuadro,F,[k*.04,.561,.513],.014)
    tubo(cuadro,[k*.04,.561,.513],D,.015)
    tubo(goma,[k*.219,1.065,.445],[k*.339,1.065,.445],.016,8)
    tubo(acero,[k*.222,1.065,.445],[k*.131,1.022,.482],.012)
    tubo(acero,[k*.217,1.065,.445],[k*.304,1.031,.488],.007)
    tubo(goma,[k*.217,1.047,.47],[k*.135,.956,.533],.004)
    tubo(goma,[k*.135,.956,.533],[k*.05,.887,.542],.004)
    tubo(goma,[k*.05,.887,.542],D,.004)
  }
  tubo(acero,[0,.78,.455],[0,1.022,.378],.015)
  tubo(negro,[0,1.022,.378],[0,1.022,.482],.018)
  tubo(acero,[-.132,1.022,.482],[.132,1.022,.482],.012)
  tubo(cromo,[0,.79,.481],[0,.79,.519],.034)
  caja(0xd13826,0,.788,-.188,.044,.031,.025)
  // Cadena sobre dos coronas, sin hacer girar el cuadro.
  for(const k of [-1,1])tubo(acero,[.079,.305+k*.091,0],[.079,.345+k*.043,-.446],.004)
  tubo(acero,[.061,.345,-.446],[.079,.345,-.446],.044,12)
  t.montar(bici,'Bicicleta · cuadro y transmisión')
  const rueda=taller(pintura),n=movil?18:26
  rueda.aro([[-.01,.299,acero],[-.013,.314,cromo],[-.016,.321,negro],[-.017,.337,goma],
    [0,.345,goma],[.017,.337,goma],[.016,.321,negro],[.013,.314,cromo],[.01,.299,acero],[-.01,.299,acero]],n)
  rueda.tubo(acero,[-.07,0,0],[.07,0,0],.022)
  for(let i=0;i<n;i++){
    const a=i*2*PI/n
    rueda.tubo(acero,[i%2?.024:-.024,0,0],[0,.306*cos(a),.306*sin(a)],.002,3)
  }
  rueda.caja(0xe8aa55,0,.245,0,.014,.031,.06)
  const trasera=rueda.montar(bici,'Bicicleta · rueda trasera',0,llanta,-.446)
  const delantera=trasera.clone()
  delantera.name='Bicicleta · rueda delantera'
  delantera.position.z=.63
  bici.add(delantera)
  const bielas=taller(pintura)
  bielas.tubo(acero,[-.095,0,0],[.095,0,0],.023)
  for(let i=0;i<5;i++){
    const a=i*2*PI/5
    bielas.tubo(acero,[.078,0,0],[.078,.077*cos(a),.077*sin(a)],.009,4)
  }
  bielas.aro([[.072,.07,negro],[.072,.091,acero],[.083,.091,acero],[.083,.07,negro],[.072,.07,negro]],16)
  for(const k of [-1,1]){
    bielas.tubo(negro,[k*.095,0,0],[k*.095,.17*k,0],.014)
    bielas.tubo(goma,[k*.095,.17*k,0],[k*.205,.17*k,0],.017,8)
  }
  const biela=bielas.montar(bici,'Bicicleta · eje de pedalier',0,.305,0)
  sombra(bici,false)
  return distancia=>{
    trasera.rotation.x=delantera.rotation.x=distancia/llanta
    biela.rotation.x=distancia/(llanta*2.14)
    return biela.rotation.x
  }
}

// Berlina compacta, longitud 4.04 m y batalla de 2.5 m. La silueta se
// construye por cuadernas con el hueco de cada paso de rueda en el perfil.
function montarAuto(auto,pintura,movil){
  const laca=0x516372,borde=0x788a98,zocalo=0x2b3641,vidrio=0x1f2b32
  const acabados=new Map([[laca,[]],[borde,[]],[zocalo,[]]])
  const t=taller(pintura,acabados),{caja,tubo,cuadro}=t
  const media=[[-2,.64,.86],[-1.96,.756,.92],[-1.81,.821,.961],[-1.64,.839,.956],
    ...[-1.25,1.25].flatMap(z=>[-.36,-.332,-.255,-.132,0,.132,.255,.332,.36].map(d=>
      [z+d,.862,.906-.042*(z+d)])),
    [-.5,.846,.925],[.55,.846,.883],[1.785,.823,.789],[1.923,.74,.744],[1.995,.614,.718]]
  media.sort((a,b)=>a[0]-b[0])
  t.secciones(media.map(([z,w,h])=>{
    const d=Math.abs(Math.abs(z)-1.25)
    const base=d<.359?.312+Math.sqrt(.36*.36-d*d):.165+.062*Math.max(0,(Math.abs(z)-1.6)/.4)
    const perfil=[[w-.117,base,negro],[w-.024,base+.003,zocalo],[w,base+.056,laca],
      [w-.009,h-.102,laca],[w-.026,h-.042,borde],[w-.068,h-.004,laca],[w*.72,h+.008,laca]]
    return [z,...perfil,[0,h+.025,laca],...perfil.reverse().map(([x,y,c])=>[-x,y,c])]
  }))
  const cristales=[[-1.829,.916,.755,.992,.741,laca],
    [-1.757,.929,.776,1.07,.721,vidrio],[-1.446,.934,.782,1.394,.625,0x132228],
    [-1.406,.923,.789,1.429,.614,0x23313c],[-1.352,.929,.79,1.437,.614,laca],[-1.224,.931,.79,1.451,.607,laca],
    [-.959,.925,.79,1.46,.608,laca],[-.335,.897,.79,1.457,.611,laca],
    [.265,.874,.79,1.408,.627,laca],[.35,.872,.79,1.381,.631,0x455d6a],
    [.969,.841,.79,.947,.742,vidrio],[1.011,.84,.79,.877,.774,laca]]
  t.secciones(cristales.map(([z,y,w,h,d,c],i)=>{
    const lateral=i<5?laca:vidrio
    const lado=[[w,y,laca],[w-.003,y+.044,lateral],[d+.024,h-.033,lateral],
      [d,h-.004,laca],[d-.037,h+.015,c],[d-.137,h+.024,c]]
    return [z,...lado,[0,h+.044,c],...lado.reverse().map(([x,y,k])=>[-x,y,k])]
  }))
  // Dos trazos de luz en la arista superior de las ventanillas.
  for(const k of [-1,1]){
    function cinta(color,x,p,q,radio){
      tubo(color,[k*x,...p],[k*x,...q],radio)
    }
    for(const s of [-1,1]){
      const z=s*1.25
      let ant=[k*.851,.196,z-.365]
      for(let j=0;j<=12;j++){
        const a=PI*j/12
        const sig=[k*.855,.312+.353*sin(a),z-.353*cos(a)]
        tubo(zocalo,ant,sig,.022,5)
        ant=sig
      }
      tubo(zocalo,ant,[k*.851,.196,z+.365],.022)
    }
    cinta(negro,.843,[.259,-.27],[.792,-.27],.005)
    cinta(zocalo,.852,[.246,-.802],[.246,.815],.014)
    for(const z of [-1.113,-.103]){
      caja(zocalo,k*.849,.775-.04*z,z,.037,.043,.178)
      caja(borde,k*.869,.79-.04*z,z,.015,.027,.15)
    }
    tubo(negro,[k*.792,.928,-.322],[k*.637,1.43,-.424],.049)
    tubo(laca,[k*.785,.97,-1.363],[k*.611,1.43,-1.254],.071)
    tubo(laca,[k*.79,.89,.923],[k*.621,1.391,.276],.03)
    tubo(laca,[k*.626,1.405,.28],[k*.609,1.445,-.34],.023)
    tubo(laca,[k*.609,1.445,-.34],[k*.608,1.441,-1.25],.025)
    cinta(acero,.79,[.964,-1.33],[.878,.912],.011)
    // Soporte, reverso y cristal del espejo.
    tubo(negro,[k*.77,.915,.745],[k*.892,.975,.679],.027)
    tubo(laca,[k*.915,.979,.622],[k*.915,.979,.694],.065,8)
    tubo(acero,[k*.915,.979,.615],[k*.915,.979,.622],.055,8)
    // Calaveras y faros envuelven las esquinas.
    cuadro(0xaa241f,[k*.437,.701,-2.011],[k*.637,.675,-2.011],
      [k*.637,.873,-2.011],[k*.473,.863,-2.011])
    cuadro(0xb02c27,[k*.637,.675,-2.011],[k*.792,.724,-1.959],
      [k*.78,.876,-1.959],[k*.637,.873,-2.011])
    cuadro(0xa12220,[k*.792,.724,-1.959],[k*.818,.77,-1.792],
      [k*.801,.868,-1.792],[k*.78,.876,-1.959])
    caja(0xff7b6c,k*.529,.774,-2.015,.154,.022,.009)
    cuadro(cromo,[k*.389,.578,2.002],[k*.623,.578,2.002],
      [k*.623,.711,2.002],[k*.39,.686,2.002])
    cuadro(0xc7daed,[k*.623,.578,2.002],[k*.769,.638,1.917],
      [k*.769,.72,1.917],[k*.623,.711,2.002])
    tubo(0xeaf1f5,[k*.447,.624,2.006],[k*.616,.638,2.006],.016)
    caja(negro,k*.581,.342,1.989,.112,.091,.03)
  }
  caja(goma,0,.421,1.995,.924,.209,.026)
  for(let i=0;i<3;i++)caja(zocalo,0,.38+i*.039,2.012,.83,.012,.018)
  caja(negro,0,.634,1.999,.781,.147,.028)
  caja(cromo,0,.698,2.016,.783,.013,.013)
  caja(0xd5d5c8,0,.462,2.025,.345,.151,.018)
  caja(zocalo,0,.575,-2.011,.53,.207,.029)
  caja(0xc7cbcb,0,.566,-2.035,.347,.148,.023)
  caja(goma,0,.277,-2.001,1.206,.102,.036)
  for(let k=-3;k<=3;k++)caja(0x686a68,k*.04,.564,-2.048,.018,.065,.006)
  caja(negro,0,.706,-2.008,.227,.036,.027)
  caja(zocalo,0,.451,-2.007,1.054,.012,.023)
  caja(negro,0,.307,-2.015,1.098,.025,.036)
  caja(zocalo,0,1.447,-1.397,1.153,.055,.124)
  tubo(negro,[.13,1.107,-1.775],[-.367,1.243,-1.65],.016)
  caja(0xc6342c,0,1.438,-1.46,.389,.028,.017)
  const carroceria=t.montar(auto,'Automóvil · carrocería')
  const rueda=taller(pintura),n=movil?14:22
  rueda.aro([[-.105,.004,negro],[-.105,.283,goma],[-.083,.317,goma],[.079,.317,goma],
    [.102,.298,goma],[.107,.26,goma],[.106,.221,goma],[.109,.217,cromo],
    [.109,.202,acero],[.09,.198,goma],[.087,.006,goma]],n)
  rueda.tubo(acero,[.082,0,0],[.116,0,0],.062,10)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    rueda.tubo(cromo,[.106,.044*cos(a),.044*sin(a)],[.103,.21*cos(a+.16),.21*sin(a+.16)],.019,5)
  }
  const ruedas=[]
  for(const k of [1,-1])for(const z of [1.25,-1.25]){
    const m=ruedas.length?ruedas[0].clone():rueda.montar(auto,'Automóvil · rueda')
    m.position.set(.741*k,.317,z)
    m.rotation.y=k<0?PI:0
    if(ruedas.length)auto.add(m)
    ruedas.push(m)
  }
  sombra(auto,true)
  const tonos=[[laca,borde,zocalo],[0xb9b7b0,0xd2cfc4,0x5e5b59],
    [0x38383e,0x52545a,0x25282c],[0x863b37,0xa45244,0x3c2223]]
  let pinturaActual=0
  const matiz=new THREE.Color()
  return (distancia,color)=>{
    // El cambio de carrocería ocurre fuera de campo. Sólo varían los
    // vértices de pintura, respetando cristales, caucho, luces y matrícula.
    if(pinturaActual!==color){
      pinturaActual=color
      const atributo=carroceria.geometry.attributes.color
      let i=0
      for(const sitios of acabados.values()){
        matiz.setHex(tonos[color][i++])
        for(const punto of sitios)atributo.setXYZ(punto,matiz.r,matiz.g,matiz.b)
      }
      atributo.needsUpdate=true
    }
    for(const r of ruedas)r.rotation.x=distancia/.317
  }
}

// Un paso de bicicleta cada 54 s aproximadamente. El auto cruza con otro desfase.
// Distancia integrada con aceleración continua: los neumáticos giran a la
// misma velocidad que el suelo y las bielas siguen el desarrollo real.
export function crearTrafico(escena,movil){
  const bici=new THREE.Group(),auto=new THREE.Group()
  bici.name='Tacuba · ciclista'
  auto.name='Bolívar · automóvil'
  const pintura=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.15,side:THREE.DoubleSide})
  const pedalear=montarBici(bici,pintura,movil)
  const rodar=montarAuto(auto,pintura,movil)
  escena.add(bici,auto)
  const suelo=.505
  const vista=new THREE.Frustum(),combinada=new THREE.Matrix4(),esfera=new THREE.Sphere()
  function aCuadro(objeto,r){
    esfera.center.copy(objeto.position).y+=.79
    esfera.radius=r
    return vista.intersectsSphere(esfera)
  }
  function actualizar(segundos,camara){
    if(camara)vista.setFromProjectionMatrix(combinada.multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse))
    const vuelta=Math.floor((segundos+10)/54)
    const fase=vuelta*2.39996
    const t=segundos-54*vuelta-2.22-1.09*sin(fase)
    const v=4.12+.26*sin(fase*4.7)
    const d=t*v+.28*(cos(fase)-cos(1.15*t+fase))
    const rumbo=.079*sin(.293*t+fase)+.07*sin(.68*t+fase)
    const x=-36.75+d
    bici.position.set(x,suelo,4.35+rumbo)
    bici.visible=x> -78&&x<133&&(!camara||aCuadro(bici,3.2))
    bici.rotation.y=PI/2-Math.atan((.023*cos(.293*t+fase)+.0476*cos(.68*t+fase))/v)
    bici.rotation.z=.008*sin(2*d/(.345*2.14))
    const angulo=pedalear(d)
    const a=t-4.82-2.07*sin(fase*1.4)
    const viaje=a*(5.52+.61*sin(fase))-.75*sin(a*.63)
    const z=4.35-viaje
    auto.position.set(-36.75+.22*sin(fase),suelo,z)
    auto.visible=z<47&&z> -127&&(!camara||aCuadro(auto,4.6))
    if(auto.visible){
      auto.rotation.y=PI
      rodar(viaje,Math.floor(vuelta*1.414)%4)
    }
    return angulo
  }
  return {bici,actualizar}
}
