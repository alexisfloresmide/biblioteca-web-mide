import * as THREE from 'three'

// Volúmenes de referencia de Tacuba y Bolívar. Cada frente se dibuja
// en metros locales con el relieve hacia +Z. Una sola malla sin texturas.
export function vecinos(escena){
  const posiciones=[],colores=[],indices=[]
  const piedra=0xc6beb1,clara=0xe3d9c9,gris=0x968b7f,hierro=0x24282a
  const tono=new THREE.Color()
  let origenX=0,origenZ=-.4,lateral=false
  function cara(vertices,color,luz=1,pie=1){
    const i=posiciones.length/3
    tono.set(color).multiplyScalar(luz)
    for(const [k,[x,y,z]] of vertices.entries()){
      if(lateral)posiciones.push(origenX+z,y,origenZ-x)
      else posiciones.push(origenX+x,y,origenZ+z)
      const f=k<2?pie:1
      colores.push(tono.r*f,tono.g*f,tono.b*f)
    }
    indices.push(i,i+1,i+2)
    if(vertices.length===4)indices.push(i,i+2,i+3)
  }

  function panel(x,y,w,h,z,c,pie=1){
    const a=x-w/2,b=x+w/2
    cara([[a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z]],c,1,pie)
  }

  // Relieves abiertos por la cara empotrada en la fachada.
  function moldura(x,y,w,h,z,c,fondo=0){
    const a=x-w/2,b=x+w/2,t=y+h
    panel(x,y,w,h,z,c)
    cara([[a,y,fondo],[a,y,z],[a,t,z],[a,t,fondo]],c,.78)
    cara([[b,y,z],[b,y,fondo],[b,t,fondo],[b,t,z]],c,.64)
    cara([[a,t,z],[b,t,z],[b,t,fondo],[a,t,fondo]],c,1.14)
    cara([[a,y,fondo],[b,y,fondo],[b,y,z],[a,y,z]],c,.56)
  }

  function cornisa(x,y,w,vuelo=.34){
    moldura(x,y,w,.16,vuelo*.53,gris)
    moldura(x,y+.16,w,.12,vuelo*.78,piedra)
    moldura(x,y+.28,w,.095,vuelo,clara)
  }

  function vano(x,y,w,h,cristal){
    panel(x,y,w,h,.025,0x211f1e)
    for(const k of [-1,1]){
      panel(x+k*w*.238,y+.076,w*.438,h-.15,.039,cristal,.34)
      moldura(x+k*(w/2+.07),y-.065,.14,h+.14,.145,piedra)
    }
    panel(x,y+h*.71,w,.065,.055,hierro)
    moldura(x,y+h,w+.53,.14,.22,clara)
    moldura(x,y-.13,w+.45,.14,.24,gris)
  }

  function arco(x,y,r,h,grosor){
    const t=y+h
    panel(x,y,2*r,h,.025,0x393432,.24)
    for(const k of [-1,1]){
      const eje=x+k*(r+grosor/2)
      moldura(eje,y,grosor,h,.22,piedra)
      moldura(eje,t-.17,grosor+.2,.17,.32,clara)
      moldura(eje,y,grosor+.14,.3,.27,gris)
    }
    for(let j=0;j<13;j++){
      const a=j*Math.PI/13,b=(j+1)*Math.PI/13
      const v=(ang,radio,z)=>[x+radio*Math.cos(ang),t+radio*Math.sin(ang),z]
      const clave=j===6,radio=r+grosor*(clave?1.5:1),z=clave?.32:.22
      cara([[x,t,.025],v(a,r,.025),v(b,r,.025)],0x393432)
      cara([v(a,r,z),v(a,radio,z),v(b,radio,z),v(b,r,z)],clave?clara:piedra,j%2?.92:1)
      cara([v(a,r,.025),v(a,r,z),v(b,r,z),v(b,r,.025)],gris)
      cara([v(a,radio,z),v(a,radio,0),v(b,radio,0),v(b,radio,z)],piedra)
    }
  }

  function balcon(x,y,w,balaustres=false){
    moldura(x,y-.22,w+.12,.22,.68,piedra)
    moldura(x,y+.81,w,balaustres?.13:.062,.66,balaustres?clara:hierro,.54)
    if(balaustres)moldura(x,y,w,.11,.66,piedra,.54)
    const n=Math.round(w/(balaustres?.26:.15))
    for(let j=0;j<n;j++){
      const eje=x-w/2+w*(j+.5)/n
      if(balaustres){
        moldura(eje,y+.1,.099,.71,.632,gris,.54)
        moldura(eje,y+.16,.165,.26,.66,piedra,.51)
        moldura(eje,y+.7,.155,.09,.66,piedra,.51)
      }else panel(eje,y,.032,.81,.59,hierro)
    }
    for(const k of [-1,1]){
      moldura(x+k*w/2,y,.075,.85,.65,balaustres?piedra:hierro,.56)
      moldura(x+k*w/2,y+.8,.065,.07,.61,balaustres?piedra:hierro)
    }
  }

  function toldo(x,y,w,c){
    const a=x-w/2,b=x+w/2
    cara([[a,y,1],[b,y,1],[b,y+.56,0],[a,y+.56,0]],c)
    panel(x,y-.23,w,.23,1,c,.6)
    panel(x,y-.23,w,.036,1.01,0xb1a57e)
    for(const j of [a,b])cara([[j,y-.23,.02],[j,y-.23,1],[j,y+.56,.02]],c,.65)
  }

  // Cantera con rejería en planta baja y balcones sobre la arcada.
  const centro=26.05,ancho=11.9
  moldura(centro,-.36,ancho,13.94,0,0xb6b1a8,-18)
  for(const y of [4.35,8.38,13.2])cornisa(centro,y,ancho)
  for(let i=0;i<4;i++){
    const x=20.1+(i+.5)*ancho/4
    arco(x,.08,1,2.86,.25)
    for(let j=-6;j<=6;j++){
      const dx=j*.15
      panel(x+dx,.08,.037,2.86+Math.sqrt(1-dx*dx),.1,hierro)
    }
    for(const y of [.45,1,2.79])panel(x,y,2,.065,.11,hierro)
    arco(x,4.77,.86,2.23,.205)
    panel(x,4.77,.062,3.09,.08,hierro)
    panel(x,6.99,1.72,.08,.08,hierro)
    balcon(x,4.8,2.36,true)
    vano(x,9.13,1.38,2.87,0x605e5b)
    balcon(x,9.11,2.08)
  }
  for(let j=0;j<=4;j++){
    const x=20.27+j*(ancho-.34)/4
    for(const y of [4.73,8.76]){
      moldura(x,y,.29,3.65,.16,piedra)
      moldura(x,y+3.4,.44,.25,.27,clara)
    }
  }

  // Local crema con toldo oscuro.
  moldura(36,-.36,8,12.75,0,0xe2cca6,-17)
  for(const y of [3.97,11.98])cornisa(36,y,8)
  for(let j=0;j<3;j++){
    const x=33.42+j*2.58
    vano(x,.075,1.99,3.31,0x55463b)
    for(const y of [4.92,8.57])vano(x,y,1.42,2.52,0x343635)
  }
  toldo(36,3.15,7.84,0x343230)

  // Portal de cantera sobre tezontle y perfil de la cúpula.
  moldura(50,-.36,20,12.8,0,0x804f44,-23)
  cornisa(50,12.06,20)
  arco(47,.07,2.14,4.16,.48)
  for(const k of [-1,1]){
    moldura(47+k*2.97,0,.64,7.35,.46,piedra)
    moldura(47+k*2.97,6.85,.91,.5,.64,clara)
    moldura(47+k*2.97,0,.92,1.15,.57,gris)
  }
  cornisa(47,7.35,7.2,.7)
  arco(47,8.27,.85,1.27,.32)
  const perfil=[[4,12],[4,14.35],[4.22,14.48],[4.22,14.65],[4,14.78],
    [3.88,15.52],[3.43,16.8],[2.65,17.76],[1.66,18.44],[.72,18.74],
    [.68,19.85],[.81,19.95],[.55,20.31],[.09,20.62]]
  for(let i=0;i<24;i++){
    const v=(k,j)=>[48+Math.cos(k*Math.PI/12)*perfil[j][0],perfil[j][1],-7+Math.sin(k*Math.PI/12)*perfil[j][0]]
    for(let j=1;j<perfil.length;j++){
      const color=j<=4||j===10||j===11?piedra:i%3===0?0x94503a:0xbc694a
      cara([v(i+1,j-1),v(i,j-1),v(i,j),v(i+1,j)],color,.77+.23*Math.sin(i*Math.PI/12))
    }
  }

  // Frente sobre Bolívar y vuelta de la esquina hacia Tacuba.
  origenX=-29
  origenZ=0
  lateral=true
  moldura(13.5,-.36,27,15.41,0,0xd2c9b7,-12)
  function locales(n){
    const w=n*3
    for(const y of [3.71,7.34,10.96,14.66])cornisa(w/2,y,w)
    for(let i=0;i<n;i++){
      const x=i*3+1.5
      vano(x,.055,2.34,3.4,0x655848)
      toldo(x,2.99,2.81,0x255746)
      for(const y of [4.31,7.93,11.55]){
        vano(x,y,1.48,2.7,0x565a58)
        if(y<11)balcon(x,y,2.18)
      }
    }
  }
  locales(9)
  lateral=false
  origenX=-41
  locales(4)

  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(colores,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const edificios=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,side:THREE.DoubleSide}))
  edificios.name='Fachadas de Tacuba y Bolívar'
  escena.add(edificios)
}
