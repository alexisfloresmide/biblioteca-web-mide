import * as THREE from 'three'

// Eje del portón en (0,0). La calle de Bolívar sale hacia -Z y Tacuba a +X.
// Las repeticiones de faroles, banquetas y bolardos se agrupan por geometría.
export function equiparCalle(escena,logo,detalle){
  const hierro=0x282827,laton=0x927950,cantera=0x9c948a,marfil=0xe0daca
  const caja=new THREE.BoxGeometry(),poste=new THREE.CylinderGeometry(1,1,1,9)
  const bellota=new THREE.SphereGeometry(1,10,7)
  const cono=new THREE.CylinderGeometry(.52,1,1,10)
  const lotes=new Map(),pieza=new THREE.Object3D()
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
  function brazo(x,y,z,x1,y1,r){
    repetir(poste,hierro,(x+x1)/2,(y+y1)/2,z,r,Math.hypot(x-x1,y-y1),r,Math.atan2(x-x1,y1-y))
  }
  function farol(x,z,lado=1){
    fuste(x,z,2.88,.055,5.85)
    fuste(x,z,.45,.119,.94,hierro,cono)
    fuste(x,z,5.88,.065,.125,laton,bellota)
    for(const [y,r,h] of [[.08,.177,.16],[.19,.151,.07],[.78,.125,.09],[.9,.101,.14],[1.26,.086,.046],[4.61,.091,.075],[5.46,.1,.094],[5.73,.079,.054]])fuste(x,z,y,r,h)
    // Dos volutas de fundición bajo el cuello curvo.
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
    fuste(px,z,5.1,.048,.19)
    fuste(px,z,4.97,.23,.17,hierro,cono)
    fuste(px,z,4.88,.23,.043)
    fuste(px,z,4.7,.17,.225,0xb6b3a8,bellota)
    fuste(px,z,4.5,.111,.075)
    fuste(px,z,4.438,.038,.062,laton,bellota)
  }
  function bolardo(x,z){
    fuste(x,z,.32,.089,.65)
    fuste(x,z,.076,.109,.13)
    fuste(x,z,.619,.102,.052)
    fuste(x,z,.575,.091,.026,0xbcac84)
  }
  // Los adoquines inmediatos y la barandilla del museo ya están en el GLB.
  bloque(cantera,38.8,-.093,1.19,34.6,.18,3.34)
  bloque(cantera,-40.85,-.094,1.38,29.1,.187,2.96)
  bloque(cantera,-27.6,-.094,-17.41,2.76,.187,34.76)
  bloque(cantera,-15.88,-.094,-34.03,2.97,.187,16.35)
  bloque(0x89827a,19.01,-.09,13.06,55.8,.178,4.62)
  bloque(cantera,-41.1,-.09,13.06,29.24,.178,4.62)
  for(const [x,z,w,l] of [[19.04,3.38,72.66,.068],[-40.9,3.38,28.9,.068],[-17.8,-16.67,.07,31.67],[-25.86,-16.67,.07,31.67],[18.1,10.48,56,.068]]){
    bloque(0xc9a644,x,-.147,z,w,.009,l)
  }
  // Alcorques y tapas de hierro de las banquetas.
  for(const [x,z] of [[-5.15,11.93],[4.7,11.99],[14.67,12.16],[-28.7,12],[18.92,1.87],[27.8,2.1]]){
    bloque(0x574f41,x,.008,z,1.34,.016,1.33)
    for(const k of [-1,1]){
      bloque(hierro,x+k*.67,.016,z,.077,.026,1.41)
      bloque(hierro,x,.016,z+k*.67,1.29,.026,.077)
    }
  }
  for(let i=0;i<9;i++){
    bloque(0xc4bfb2,-18.13-i*.916,-.148,1.45,.52,.009,2.32)
    bloque(0xc4bfb2,-15.49,-.148,3.84+.77*i,2.56,.009,.405)
    bloque(0xc4bfb2,-27.83,-.148,3.84+.77*i,2.22,.009,.405)
  }
  for(let i=0;i<13;i++){
    bolardo(-26.62,2.04-i*2.1)
    bolardo(21.34+1.62*i,2.42)
    bolardo(-9.32+i*1.58,11.12)
  }
  for(const [x,z,signo] of [[7.62,1.92,-1],[17.41,2.03,1],[31.5,2.09,-1],[-16.1,-7.93,-1],[-16.12,-20.37,-1],[-26.79,-2.1,1],[-26.85,-17.38,1],[-7.36,11.43,1],[1.72,11.37,-1],[-27.1,11.34,1]])farol(x,z,signo)
  // Señal en la esquina, orientada hacia el flujo de la calle.
  for(const [x,z] of [[-26.63,2.34],[-16.68,-1.97]]){
    fuste(x,z,2.1,.084,4.2)
    fuste(x,z,.57,.126,1.16)
    bloque(hierro,x,3.64,z+.14,.43,1.1,.26)
    for(let i=0;i<3;i++){
      repetir(poste,i===2?0x599f7a:0x312d2a,x,3.96-.32*i,z+.278,.12,.045,.12,0,Math.PI/2)
      bloque(hierro,x,4.104-.32*i,z+.34,.29,.035,.2)
    }
  }
  // Toldos y escaparates sobre la acera norte.
  for(let i=0;i<7;i++)for(const este of [true,false]){
    const x=este?-30.56-i*3.32:-2.66+i*3.32,tono=este?0x2b5443:0x783631
    bloque(tono,x,3.14,14.44,3.2,.07,1.56,0,-.41)
    bloque(tono,x,2.75,13.72,3.2,.225,.055)
  }
  // El atril de acceso queda fuera del paso de los batientes.
  for(const lado of [-1,1]){
    bloque(hierro,-2.16+lado*.324,.68,.88,.038,1.36,.038,0,-.11)
    bloque(hierro,-2.16+lado*.324,.68,.655,.038,1.36,.038,0,.20)
  }
  bloque(0x75a831,-2.16,.75,.916,.65,1.275,.085,0,-.11)
  const material=new THREE.MeshStandardMaterial({roughness:.78})
  // Aprovechar el grano del edificio para las juntas de la acera opuesta.
  material.onBeforeCompile=shader=>{
    shader.uniforms.granoCalle={value:detalle}
    shader.vertexShader='varying vec3 calle;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      calle=(instanceMatrix*vec4(position,1.)).xyz;`)
    shader.fragmentShader='uniform sampler2D granoCalle; varying vec3 calle;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        if(calle.y<0. && calle.y>-.01){
          vec2 p=calle.xz*vec2(1.43,1.95);
          vec2 junta=abs(fract(p+.5)-.5);
          vec2 baldosa=smoothstep(vec2(.008),.016+min(fwidth(p),vec2(.3)),junta);
          vec3 grano=texture2D(granoCalle,p*.23).rgb;
          diffuseColor.rgb*=(.37+.64*grano.g+.49*grano.b)*(.58+.42*baldosa.x*baldosa.y);
        }
      `)
  }
  for(const [geo,grupo] of lotes){
    const m=new THREE.InstancedMesh(geo,material,grupo.length)
    grupo.forEach(([matriz,color],i)=>{m.setMatrixAt(i,matriz);m.setColorAt(i,color)})
    m.castShadow=m.receiveShadow=true
    escena.add(m)
  }
  // Placas esmaltadas y señal del MIDE. Un solo atlas de rótulos.
  const rotulos=document.createElement('canvas')
  rotulos.width=rotulos.height=512
  const ctx=rotulos.getContext('2d')
  ctx.textAlign='center'
  for(const [i,titulo] of ['TACUBA','BOLÍVAR'].entries()){
    ctx.fillStyle='#222458'
    ctx.fillRect(0,i*128,331,124)
    ctx.strokeStyle='#eae0cc'
    ctx.lineWidth=3
    ctx.strokeRect(6,6+i*128,319,112)
    ctx.fillStyle='#fff9e8'
    ctx.font='400 20px sans-serif'
    ctx.fillText('CENTRO HISTÓRICO',165,38+128*i)
    ctx.font='400 61px serif'
    ctx.fillText(titulo,165,99+128*i)
  }
  ctx.fillStyle='#8ec624'
  ctx.fillRect(337,0,175,368)
  ctx.drawImage(logo,354,244,142,44)
  ctx.font='400 33px sans-serif'
  ctx.fillStyle='#fff'
  ctx.fillText('Entrada',423,168)
  ctx.beginPath()
  ctx.moveTo(373,87);ctx.lineTo(473,87);ctx.lineTo(438,51)
  ctx.moveTo(473,87);ctx.lineTo(438,123)
  ctx.lineWidth=10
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
  placa(-13.98,2.84,.255,.65,.24,0,1,1,329,122)
  placa(-14.875,2.84,-.59,.65,.24,-Math.PI/2,1,129,329,122)
  placa(-2.16,.75,.963,.625,1.24,0,339,2,171,362).rotation.x=-.11
}
