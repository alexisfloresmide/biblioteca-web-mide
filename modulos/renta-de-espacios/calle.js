import * as THREE from 'three'

// Mapa de contacto de las aceras de enfrente. Las ubicaciones se toman de
// cada pieza al colocarla. No hay una pasada extra ni luces por objeto.
function oclusion(accesorios){
  const w=1024,h=512,datos=new Uint8Array(w*h).fill(255)
  for(const [x,z,r,peso] of accesorios){
    const u=(x+51)*10,v=(z+82)*5,d=r*10
    for(let j=Math.max(0,Math.floor(v-d/2));j<=Math.min(h-1,v+d/2);j++){
      for(let i=Math.max(0,Math.floor(u-d));i<=Math.min(w-1,u+d);i++){
        const a=(i+.5-u)/d,b=(j+.5-v)*2/d
        const t=Math.max(0,1-Math.sqrt(a*a+b*b))
        datos[j*w+i]*=Math.max(0,1-peso*t*t)
      }
    }
  }
  const mapa=new THREE.DataTexture(datos,w,h,THREE.RedFormat)
  mapa.magFilter=mapa.minFilter=THREE.LinearFilter
  mapa.needsUpdate=true
  return mapa
}

// El ruido se queda en coordenadas de la calle. El acabado comparte la
// textura de grano de la cantera y no requiere otra descarga.
function acabado(detalle,codigo,propiedades={},contacto=null){
  const mat=new THREE.MeshStandardMaterial(propiedades)
  mat.customProgramCacheKey=()=>codigo===pintura?'pintura-vial':contacto?'cantera-acera':'metal-urbano'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.granoCalle={value:detalle}
    if(contacto)shader.uniforms.contactoCalle={value:contacto}
    shader.vertexShader='varying vec3 sitio; varying vec2 localCalle; varying vec3 ejeCalle;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      sitio=(instanceMatrix*vec4(position,1.)).xyz;
      localCalle=uv;
      ejeCalle=abs(normal);`)
    shader.fragmentShader=`
      varying vec3 sitio;
      varying vec2 localCalle;
      varying vec3 ejeCalle;
      uniform sampler2D granoCalle;
      uniform sampler2D contactoCalle;
    `+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      ${codigo}`)
  }
  return mat
}

const cantera=`
  vec2 plano=sitio.xz;
  bool canto=ejeCalle.y<.5;
  vec2 st=canto?vec2(ejeCalle.x>.5?sitio.z:sitio.x,sitio.y+.28):plano;
  vec2 p=st*vec2(1.43,1.95);
  vec3 grano=texture2D(granoCalle,p*.35).rgb;
  float contacto=texture2D(contactoCalle,(plano+vec2(51.,82.))*(10./1024.)).r;
  // En el canto, la veta de las piezas de la guarnición continúa hasta el pavimento.
  vec2 uv=canto?vec2(ejeCalle.x>.5?plano.y*1.95:plano.x*1.43,.5):p;
  vec2 derivada=clamp(fwidth(uv),vec2(.004),vec2(.35));
  vec2 distancia=abs(fract(uv+.5)-.5);
  vec2 junta=1.-smoothstep(vec2(.002),.015+derivada,distancia);
  junta*=min(vec2(1.),.026/derivada);
  float linea=max(junta.x,junta.y);
  vec3 parche=texture2D(granoCalle,st*.12).rgb;
  float losa=textureLod(granoCalle,(floor(uv)+.5)*.21,0.).b;
  float mancha=.87+.45*(losa-.5)+.58*(parche.b-.5)+.83*(grano.g-.5)+.55*(grano.b-.5);
  float desgaste=smoothstep(.032,.25,min(distancia.x,distancia.y));
  diffuseColor.rgb*=max(.42,mancha+.045*desgaste)*(1.-.77*linea)*contacto;
  diffuseColor.rgb*=.27+.73*smoothstep(-.18,.045,sitio.y);
  if(canto)diffuseColor.rgb*=.82+.17*smoothstep(.97,1.,localCalle.y);
  roughnessFactor=.65+.27*grano.g;
`

const pintura=`
  // Juntas de los adoquines, desgaste granular y huellas de rodadura.
  vec2 p=sitio.xz;
  vec2 s=sitio.z>2.85?p:p.yx;
  vec2 adoquin=(s-vec2(21.45,11.58))/vec2(.1525,.46/3.);
  vec2 filtro=min(fwidth(adoquin),.65);
  adoquin.x+=.5*mod(floor(adoquin.y),2.);
  vec2 d=abs(fract(adoquin+.5)-.5);
  vec2 junta=(1.-smoothstep(vec2(.002),.044+filtro,d))*min(vec2(1.),.103/max(filtro,vec2(.001)));
  vec3 poro=texture2D(granoCalle,p*1.27).rgb;
  vec3 capa=texture2D(granoCalle,p*.26).rgb;
  vec2 borde=min(localCalle,1.-localCalle);
  float desgaste=1.-smoothstep(.003,.045,min(borde.x,borde.y));
  float rueda=abs(fract((s.y-.2)/1.68)-.5);
  float polvo=1.-smoothstep(.035,.16,rueda);
  float erosion=2.4*(poro.g-.5)+1.52*(capa.b-.5)+1.5*(poro.b-.5)-.32*desgaste-.12*polvo;
  diffuseColor.a*=clamp((diffuseColor.b<.1?.915:.71)+erosion,.035,.98)*(1.-.85*max(junta.x,junta.y));
  diffuseColor.rgb*=.69+.45*poro.g+.22*(capa.b-.5);
`

const fundicion=`
  vec2 p=vec2(sitio.x+.53*sitio.z,sitio.y+.37*sitio.z);
  vec3 poro=texture2D(granoCalle,p*1.82).rgb;
  float grano=texture2D(granoCalle,p*.29).b;
  float apoyo=smoothstep(.002,.35,sitio.y);
  diffuseColor.rgb*=(.78+.35*poro.g+.35*(grano-.5))*(.57+.43*apoyo);
  // La pintura pierde brillo al pie de los fustes.
  float hierro=1.-smoothstep(.056,.14,max(diffuseColor.g,diffuseColor.r));
  roughnessFactor=mix(.67,.48+.21*(poro.b-.5)+.18*(1.-apoyo),hierro);
  metalnessFactor=.37*hierro;
  diffuseColor.rgb+=hierro*(.002+.011*smoothstep(.42,.8,poro.b))*vec3(.89,.96,1.1);
`
// Eje del portón en (0,0). Bolívar sale hacia -Z y Tacuba a +X.
export function equiparCalle(escena,logo,detalle){
  const hierro=0x222426,laton=0x907546,acero=0x343739
  const caja=new THREE.BoxGeometry(),poste=new THREE.CylinderGeometry(1,1,1,12)
  const firme=new THREE.BoxGeometry(),franja=new THREE.PlaneGeometry()
  const campana=new THREE.CylinderGeometry(1,.59,1,12)
  const lotes=new Map([[poste,[]]]),pieza=new THREE.Object3D(),sombras=[]
  function repetir(geo,color,x,y,z,w,h,d,giro=0,inclina=0){
    pieza.position.set(x,y,z)
    pieza.rotation.set(inclina,0,giro)
    pieza.scale.set(w,h,d)
    pieza.updateMatrix()
    if(!lotes.has(geo))lotes.set(geo,[])
    lotes.get(geo).push([pieza.matrix.clone(),new THREE.Color(color)])
  }
  const bloque=(...datos)=>repetir(caja,...datos)
  function fuste(x,z,y,r,h,color=hierro,forma=poste){
    repetir(forma,color,x,y,z,r,h,r)
  }
  function brazo(x,y,z,x1,y1,r,z1=z){
    const sentido=new THREE.Vector3(x1-x,y1-y,z1-z)
    pieza.position.set((x+x1)/2,(y+y1)/2,(z+z1)/2)
    pieza.scale.set(r,sentido.length()+r*.35,r)
    pieza.quaternion.setFromUnitVectors(vertical,sentido.normalize())
    pieza.updateMatrix()
    lotes.get(poste).push([pieza.matrix.clone(),new THREE.Color(hierro)])
  }
  const vertical=new THREE.Vector3(0,1,0)
  function torno(perfil,caras){
    return new THREE.LatheGeometry(perfil.map(([r,y])=>new THREE.Vector2(r,y)),caras)
  }
  // Molduras de fundición en una pieza. El perfil incluye pedestal,
  // collarines y remate del poste. La luz de día se refleja en la campana.
  const pie=torno([
    [.18,-.012],[.18,.045],[.157,.06],[.157,.087],[.17,.098],[.17,.13],
    [.137,.158],[.121,.19],[.113,.688],[.139,.711],[.139,.757],[.11,.788],
    [.091,.822],[.083,1.345],[.112,1.365],[.112,1.40],[.074,1.437],
    [.046,4.53],[.086,4.56],[.086,4.603],[.055,4.627],[.049,5.46],
    [.085,5.475],[.085,5.519],[.054,5.538],[.047,5.71],[.075,5.726],
    [.075,5.776],[.044,5.79],[.065,5.856],[.046,5.911],[.001,5.975]
  ],14)
  const tapa=torno([
    [.001,4.39],[.048,4.43],[.084,4.515],[.129,4.535],[.124,4.58],
    [.019,4.588],[.019,4.887],[.229,4.895],[.233,4.94],[.176,4.971],
    [.071,5.04],[.034,5.128],[0,5.142]
  ],12)
  const metal=torno([
    [.105,-.012],[.105,.041],[.092,.059],[.092,.54],[.099,.566],
    [.099,.629],[.086,.653],[.053,.665],[.001,.67]
  ],10)
  function farol(x,z,lado=1){
    fuste(x,z,0,1,1,hierro,pie)
    sombras.push([x,z,.83,.95])
    fuste(x,z,.733,.146,.012,laton)
    fuste(x,z,1.375,.117,.012,laton)
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      fuste(x+.116*Math.cos(a),z+.116*Math.sin(a),.44,.009,.496,acero)
    }
    let px=x,py=5.47
    for(let i=1;i<=12;i++){
      const a=Math.PI*i/12,xx=x+lado*(.46-.46*Math.cos(a)),yy=5.47+.37*Math.sin(a)-.34*i/12
      brazo(px,py,z,xx,yy,.031)
      px=xx;py=yy
    }
    for(const k of [1,-1]){
      let ax=x,ay=4.62
      for(let i=1;i<=14;i++){
        const a=i*.42,r=.37*(1-.055*i)
        const bx=x+lado*(.37-r*Math.cos(a))*(k===1?1:.67)
        const by=5.17-r*Math.sin(a)*k
        brazo(ax,ay,z,bx,by,.017)
        ax=bx;ay=by
      }
    }
    fuste(px,z,0,1,1,hierro,tapa)
    fuste(px,z,4.734,.197,.336,0x5e6a6e,campana)
    fuste(px,z,4.55,.136,.013,laton)
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a)
      brazo(px+.119*c,4.563,z+.119*s,px+.207*c,4.897,.01,z+.207*s)
    }
  }
  function bolardo(x,z){
    fuste(x,z,0,1,1,acero,metal)
    fuste(x,z,.58,.105,.021,0xb39858)
    sombras.push([x,z,.57,1.02])
  }

  // Guarniciones de piedra separadas del pavimento y juntas por losa.
  function banqueta(x0,x1,z0,z1){
    repetir(firme,0x8c8780,(x1+x0)/2,-.09,(z1+z0)/2,x1-x0,.18,z1-z0)
  }
  function guarnicion(x0,x1,z0,z1){
    repetir(firme,0x999184,(x1+x0)/2,-.085,(z1+z0)/2,x1-x0,.188,z1-z0)
  }
  // Las dos rampas del GLB desembocan a nivel de banqueta en los linderos.
  banqueta(14.4,56.1,-.48,2.68)
  guarnicion(14.4,56.1,2.68,2.86)
  banqueta(-81.4,-41.4,-.03,2.68)
  guarnicion(-81.4,-41.4,2.68,2.86)
  banqueta(-44.05,-41.4,-74.79,-.03)
  guarnicion(-41.4,-41.22,-74.79,2.86)
  banqueta(-32.215,-29.57,-82.2,-65.86)
  guarnicion(-32.395,-32.215,-82.2,-65.86)
  banqueta(-24.57,46.91,10.93,15.37)
  guarnicion(-24.75,46.91,10.75,10.93)
  guarnicion(-24.75,-24.57,10.93,15.37)
  banqueta(-70.72,-41.66,10.93,15.37)
  guarnicion(-70.72,-41.48,10.75,10.93)
  guarnicion(-41.66,-41.48,10.93,15.37)
  const pintar=(x,z,w,l,color=0xc7c3b8)=>repetir(franja,color,x,-.153,z,w,l,1,0,-Math.PI/2)
  for(const [x,z,w,l] of [[11.54,3.38,87.66,.068],[-55.9,3.38,28.9,.068],[-32.8,-36.67,.07,71.66],[-40.86,-36.67,.07,71.66],[15.24,10.48,80.28,.068]]){
    pintar(x,z,w,l,0xd2a438)
  }
  for(let i=0;i<9;i++){
    pintar(-33.13-i*.916,1.45,.52,2.32)
    pintar(-30.49,3.84+.77*i,2.56,.405)
    pintar(-42.83,3.84+.77*i,2.22,.405)
  }

  // Coladeras entre la acera y la línea de pintura, por debajo del nivel
  // del peatón. Tapas de registro y tierra en los alcorques.
  for(const x of [-26.8,-18.1,-11.8,-3.1,3.46,16.3,25.55]){
    bloque(0x161618,x,-.16,3.129,.59,.025,.32)
    for(let i=0;i<10;i++)bloque(0x4c4945,x-.248+i*.055,-.141,3.129,.023,.016,.27)
    for(const k of [-1,1])bloque(acero,x,-.14,3.129+k*.148,.582,.018,.024)
  }
  for(const [x,z] of [[-23.5,11.93],[3.4,11.92],[-42.28,.53]]){
    bloque(acero,x,.006,z,.63,.016,.483)
    bloque(0x635f56,x,.018,z,.58,.01,.438)
    for(let i=0;i<5;i++)bloque(acero,x-.206+.103*i,.025,z,.066,.006,.012)
    sombras.push([x,z,.69,.34])
  }
  for(const [x,z] of [[-5.15,11.93],[4.7,11.99],[14.67,12.16],[-43.7,12],[18.92,1.87],[27.8,2.1],
    [-42.55,2],[-42.52,-12.5],[-42.18,-31.1],[-42.6,-42],[-42.49,-56.8],[-30.9,-71.3]]){
    sombras.push([x,z,2.82,.78])
    bloque(0x352b23,x,.002,z,1.31,.014,1.31)
    for(const k of [-1,1]){
      bloque(hierro,x+k*.64,.014,z,.07,.026,1.35)
      bloque(hierro,x,.014,z+k*.64,1.21,.026,.07)
      for(let i=0;i<5;i++){
        const d=k*(.448+i*.038)
        bloque(acero,x+d,.013,z,.017,.018,1.21)
        bloque(acero,x,.013,z+d,.85,.018,.017)
      }
    }
  }
  for(let i=0;i<13;i++){
    bolardo(-41.62,1.39-i*2.1)
    if(i!==4)bolardo(15.64+1.62*i,2.42)
    if(i!==7)bolardo(-24.32+i*1.58,11.12)
  }
  for(const [x,z,signo] of [[-16.35,2.51,-1],[17.41,2.03,1],[31.5,2.09,-1],
    [-41.79,-2.1,1],[-41.85,-17.13,1],[-3.65,11.42,1],[1.72,11.37,-1],[-42.1,11.34,1]])farol(x,z,signo)
  // El semáforo queda en la esquina opuesta, fuera de la rampa del museo.
  {
    const x=-41.63,z=2.34
    sombras.push([x,z,.76,.85])
    fuste(x,z,2.1,.084,4.2)
    fuste(x,z,.57,.126,1.16)
    bloque(hierro,x,3.64,z+.14,.43,1.1,.26)
    for(let i=0;i<3;i++){
      repetir(poste,i===2?0x599f7a:0x312d2a,x,3.96-.32*i,z+.278,.12,.045,.12,0,Math.PI/2)
      bloque(hierro,x,4.104-.32*i,z+.34,.29,.035,.2)
    }
  }
  for(let i=0;i<7;i++)for(const este of [true,false]){
    const x=este?-45.56-i*3.32:-17.66+i*3.32,tono=este?0x2b5443:0x783631
    bloque(tono,x,3.14,14.44,3.2,.07,1.56,0,-.41)
    bloque(tono,x,2.75,13.72,3.2,.225,.055)
  }
  // Las piezas del museo comparten el desnivel con respecto a la calle.
  const nivel=-.68
  bloque(0x252846,-28.94,nivel+2.84,.078,.712,.269,.18)
  bloque(0x252846,-29.683,nivel+2.84,-.765,.226,.269,.712)
  // Caballete a la derecha del portón, con la flecha hacia la entrada.
  const x=2.16
  for(const lado of [-1,1]){
    const pie=x+lado*.238
    bloque(hierro,pie,nivel+.69,.888,.031,1.408,.034,0,-.11)
    bloque(hierro,pie,nivel+.69,.641,.031,1.408,.034,0,.24)
    repetir(poste,laton,pie,nivel+1.339,.81,.026,.06,.026,Math.PI/2)
  }
  bloque(0x638e22,x,nivel+.736,.895,.47,1.317,.06,0,-.11)
  bloque(hierro,x,nivel+.113,.497,.45,.026,.031)

  // El perfil de cada pináculo continúa la base ya tallada en el GLB.
  // Los caños salen desde el pretil, con una pequeña caída hacia la calle.
  const remate=torno([
    [.188,0],[.19,.04],[.153,.066],[.136,.18],[.165,.215],[.244,.246],
    [.246,.284],[.189,.325],[.068,.392],[.059,.509],[.094,.536],[0,.626]
  ],4)
  function pretil(x,z,lateral){
    fuste(x,z,nivel+12.88,1,1,0x806e58,remate)
    const arcilla=0xae9980
    if(lateral){
      bloque(arcilla,x-.515,nivel+12.22,z,1.07,.119,.174,.113)
      bloque(0x695948,x-1.052,nivel+12.16,z,.031,.14,.191,.113)
    }else{
      bloque(arcilla,x,nivel+12.22,z+.515,.174,.119,1.07,0,.113)
      bloque(0x695948,x,nivel+12.16,z+1.052,.191,.14,.031,0,.113)
    }
  }
  for(let i=0;i<10;i++)pretil(13.48-i*4.27,.012,false)
  pretil(-28.61,.012,false)
  for(let i=0;i<16;i++)pretil(-29.57,-1.37-i*4.27,true)

  // Herrajes anclados a la fachada de Bolívar.
  bloque(hierro,-29.625,nivel+6.45,-11.23,.042,2.23,.113)
  bloque(hierro,-29.629,nivel+7.1,-11.23,.043,.112,1.48)
  for(const y of [5.5,6.9,7.45])bloque(acero,-29.61,nivel+y,-11.23,.21,.065,.185)
  brazo(-29.39,nivel+12.54,-2.64,-29.86,nivel+13.36,.035)
  brazo(-29.87,nivel+13.31,-2.85,-29.87,nivel+13.31,.026,-2.43)
  for(const i of [-1,1]){
    // Cableado suspendido entre ambos lados de la calle.
    const tramo=t=>[-29.87-14.33*t,13.31+.67*t+(nivel-3.08*t)*(1-t),-2.64-.78*t+i*.16]
    for(let j=0;j<14;j++){
      const [x,y,z]=tramo((j+1)/14)
      brazo(...tramo(j/14),x,y,.0105,z)
    }
  }
  const estructura=acabado(detalle,fundicion)
  const acera=acabado(detalle,cantera,{},oclusion(sombras))
  const pinturaVial=acabado(detalle,pintura,{transparent:true,depthWrite:false,roughness:.87})
  for(const [geo,grupo] of lotes){
    const mat=geo===firme?acera:geo===franja?pinturaVial:estructura
    const m=new THREE.InstancedMesh(geo,mat,grupo.length)
    grupo.forEach(([matriz,color],i)=>{m.setMatrixAt(i,matriz);m.setColorAt(i,color)})
    m.castShadow=mat===estructura
    m.receiveShadow=true
    escena.add(m)
  }

  // Un solo atlas para el rótulo y las dos placas.
  const rotulos=document.createElement('canvas')
  rotulos.width=rotulos.height=512
  const ctx=rotulos.getContext('2d')
  ctx.textAlign='center'
  for(const [i,titulo] of ['TACUBA','BOLÍVAR'].entries()){
    ctx.fillStyle='#13235b'
    ctx.fillRect(0,i*128,331,124)
    ctx.strokeStyle='#eae0cc'
    ctx.lineWidth=3
    ctx.strokeRect(6,6+i*128,319,112)
    ctx.fillStyle='#fff9e8'
    ctx.font='400 20px sans-serif'
    ctx.fillText('CENTRO HISTÓRICO',165,36+128*i)
    ctx.font='400 64px serif'
    ctx.fillText(titulo,165,99+128*i)
  }
  ctx.fillStyle='#80bb26'
  ctx.fillRect(337,0,175,505)
  ctx.save()
  ctx.translate(424,349)
  ctx.rotate(-Math.PI/2)
  ctx.drawImage(logo,-134,-42,268,84)
  ctx.restore()
  ctx.font='400 35px sans-serif'
  ctx.fillStyle=ctx.strokeStyle='#fff'
  ctx.fillText('Entrada',424,170)
  ctx.beginPath()
  ctx.moveTo(475,85);ctx.lineTo(363,85);ctx.lineTo(404,44)
  ctx.moveTo(363,85);ctx.lineTo(404,126)
  ctx.lineWidth=12
  ctx.stroke()
  const mapa=new THREE.CanvasTexture(rotulos)
  mapa.colorSpace=THREE.SRGBColorSpace
  mapa.anisotropy=4
  const letrero=new THREE.MeshStandardMaterial({map:mapa,roughness:.64})
  function placa(x,y,z,w,h,angulo,u,v,a,b){
    const plano=new THREE.PlaneGeometry(w,h)
    const uv=plano.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(u+a*uv.getX(i))/512,1-(v+b*(1-uv.getY(i)))/512)
    const objeto=new THREE.Mesh(plano,letrero)
    objeto.position.set(x,y,z)
    objeto.rotation.y=angulo
    objeto.receiveShadow=true
    escena.add(objeto)
    return objeto
  }
  placa(-28.94,nivel+2.84,.172,.702,.259,0,1,1,329,122)
  placa(-29.801,nivel+2.84,-.765,.702,.259,-Math.PI/2,1,129,329,122)
  placa(x,nivel+.74,.928,.448,1.3,0,339,2,171,501).rotation.x=-.11
}
