import * as THREE from 'three'

// Sobre el grano del museo se trazan las juntas de cantera, las manchas
// de escurrimiento bajo las molduras y el tejido de los toldos. La proyección
// está fija en el mundo para que el relieve no resbale al cambiar de calle.
const acabados=`
  uniform sampler2D granoVecinos;
  varying vec3 calleP, frente;
  varying vec2 vano;
  varying float acabado;
  float semilla(vec2 p){
    vec3 r=fract(vec3(p.xyx)*.1073);
    r+=dot(r,r.yzx+33.33);
    return fract((r.x+r.y)*r.z);
  }
  float liston(float p,float mitad){
    float aa=max(.0001,fwidth(p));
    return 1.-smoothstep(mitad-.52*aa,mitad+.52*aa,abs(p));
  }
`
const materialCalle=`
  float clase=floor(acabado+.0001);
  vec3 eje=abs(frente);
  vec2 st=eje.y>.72?calleP.xz:vec2(eje.x>eje.z?calleP.z:calleP.x,calleP.y);
  vec3 fino=texture2D(granoVecinos,st*.63).rgb;
  vec3 lento=texture2D(granoVecinos,st*vec2(.23,.12)).rgb;
  float mancha=texture2D(granoVecinos,st*.085).b;
  vec3 vista=normalize(cameraPosition-calleP);
  float bordeVano=0.;
  vec3 reflejoCalle=vec3(0.);
  if(clase==1.){
    // Cristales. A cada hueco se le asigna el color de la carpintería,
    // una cortina de longitud distinta y un plano interior con paralaje.
    float id=fract(acabado);
    vec2 dv=abs(vano-.5);
    float marco=max(liston(.5-dv.x,.031),liston(.5-dv.y,.028));
    float cruz=max(liston(vano.x-.5,.014),liston(vano.y-.724,.013));
    bordeVano=max(marco,cruz);
    vec2 fondo=vano+vec2(dot(vista,vec3(frente.z,0.,-frente.x)),vista.y)*vec2(.17,.12);
    float persiana=smoothstep(.38+.55*id,.415+.55*id,fondo.y)*step(.16,id);
    float tela=.9+.1*sin(fondo.x*82.);
    float ras=pow(1.-abs(dot(frente,vista)),3.);
    vec3 r=reflect(-vista,frente);
    float j=dot(r,vec3(frente.z,0.,-frente.x));
    vec2 uvR=vec2(st.x+j*14.,calleP.y+r.y*14.)+vec2(fino.b)*.12;
    float copa=texture2D(granoVecinos,uvR*.105).b;
    float horizonte=smoothstep(11.,15.,uvR.y+2.*sin(uvR.x*.34));
    float hueco=liston(fract(uvR.x*.292)-.5,.21)*liston(fract(uvR.y*.272)-.5,.34);
    vec3 reflejo=mix(vec3(.22,.187,.17)*(1.-.69*hueco),vec3(.456,.59,.77),horizonte);
    reflejo=mix(reflejo,vec3(.044,.064,.035),.7*smoothstep(.51,.65,copa));
    float encendida=smoothstep(.74,.96,id);
    vec3 local=vec3(.012,.016,.019)+vec3(.29,.173,.05)*encendida*(1.-fondo.y*.61);
    local+=persiana*tela*vec3(.107,.081,.052);
    if(calleP.y<3.75){
      // Tras la vitrina, el estante y el fondo del local se desplazan
      // a distinta velocidad. La parte superior queda bajo el toldo.
      float escaparate=step(.24,id);
      vec2 reticula=(fondo+.10*vec2(j,vista.y))*vec2(5.,4.);
      float tono=semilla(floor(reticula)+id*13.);
      vec2 centro=abs(fract(reticula)-.5);
      float pieza=(1.-smoothstep(.27,.38,centro.x))*(1.-smoothstep(.27,.41,centro.y));
      float brillo=tono*pieza*(1.-smoothstep(.59,.76,fondo.y));
      float estante=liston(centro.y-.5,.042)*(1.-smoothstep(.57,.76,fondo.y));
      float punto=length((fondo-vec2(.34+.28*id,.715))*vec2(.85,1.));
      float foco=1./(1.+900.*punto*punto);
      vec3 anuncio=vec3(.54,.31,.124)*(foco+.28*brillo+encendida*.21);
      anuncio+=vec3(.26,.26,.24)*estante*.46;
      local=vec3(.011,.008,.006)+anuncio*escaparate;
      local+=vec3(.047,.051,.05)*(1.-escaparate)*(.8+.27*liston(fract(vano.y*29.)-.5,.053));
    }
    float sombra=smoothstep(.015,.12,.5-dv.x)*smoothstep(.01,.23,1.-vano.y);
    reflejoCalle=(local+reflejo*(.155+.47*ras))*(.21+.79*sombra)*(.72+.52*fino.g);
    diffuseColor.rgb*=.7+.3*sombra;
    roughnessFactor=.48;
  }else if(clase==2.){
    // Lona con costuras y leve pérdida de color hacia el borde expuesto.
    float costura=liston(fract(vano.x*4.)-.5,.012);
    diffuseColor.rgb*=(.72+.45*fino.g+.22*mancha)*(1.-.27*costura);
  }else if(clase==3.){
    diffuseColor.rgb*=.71+.52*fino.g+.13*lento.b;
  }else{
    vec2 celda=st*vec2(1.32,2.64);
    if(clase==4.)celda*=1.76;
    celda.x+=.5*mod(floor(celda.y),2.);
    vec2 surco=abs(fract(celda)-.5);
    vec2 filtro=max(fwidth(celda),vec2(.0001));
    vec2 linea=smoothstep(.489-.4*filtro,.501+.4*filtro,surco)*min(vec2(1.),.032/filtro);
    float llaga=clase<.5||clase==4.?max(linea.x,linea.y):0.;
    float cambio=clase==5.?0.:.175*(semilla(floor(celda))-.5);
    float desgaste=.86*(fino.g-.5)+.51*(fino.b-.5)+.71*(mancha-.5)
      +.44*(lento.b-.5)+.38*(lento.r-.5);
    float veteado=clamp(.93+desgaste+cambio-.54*llaga,.36,1.48);
    diffuseColor.rgb*=vec3(veteado,.96*veteado+.034,.9*veteado+.076);
    float zocalo=smoothstep(0.,1.57+.85*mancha,calleP.y);
    diffuseColor.rgb*=.59+.41*zocalo;
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 a=cross(dy,normal),b=cross(normal,dx);
    float det=dot(dx,a),relieve=.005*desgaste-.006*llaga;
    normal=normalize(abs(det)*normal-sign(det)*(dFdx(relieve)*a+dFdy(relieve)*b));
  }
`

// Cada fachada usa su propio eje local +X y el relieve avanza hacia +Z.
// Todos los paños comparten geometría y material en una sola llamada.
export function vecinos(escena,detalle){
  const posiciones=[],colores=[],indices=[],acabado=[],uv=[]
  const piedra=0xb8b1a8,clara=0xd6cbbc,gris=0x82796f,hierro=0x29292a
  const tono=new THREE.Color()
  let semilla=521
  const azar=()=>((semilla=Math.imul(semilla,1664525)+1013904223|0)>>>0)/4294967296
  let origenX=0,origenZ=-.4,dx=1,dz=0
  function orientar(x,z,u=1,v=0){
    origenX=x;origenZ=z;dx=u;dz=v
  }
  function cara(vertices,color,luz=1,pie=1,tipo=0){
    const i=posiciones.length/3
    tono.set(color).multiplyScalar(luz)
    for(const [k,[x,y,z]] of vertices.entries()){
      posiciones.push(origenX+dx*x-dz*z,y,origenZ+dz*x+dx*z)
      const f=k<2?pie:1
      colores.push(tono.r*f,tono.g*f,tono.b*f)
      uv.push(k===1||k===2?1:0,k>=2?1:0)
      acabado.push(tipo)
    }
    indices.push(i,i+1,i+2)
    if(vertices.length===4)indices.push(i,i+2,i+3)
  }

  function panel(x,y,w,h,z,c,pie=1,tipo=0){
    const a=x-w/2,b=x+w/2
    cara([[a,y,z],[b,y,z],[b,y+h,z],[a,y+h,z]],c,1,pie,tipo)
  }

  // Relieves abiertos por la cara empotrada en la fachada.
  function moldura(x,y,w,h,z,c,fondo=0,tipo=0,pie=.87){
    const a=x-w/2,b=x+w/2,t=y+h
    panel(x,y,w,h,z,c,pie,tipo)
    cara([[a,y,fondo],[a,y,z],[a,t,z],[a,t,fondo]],c,.75,.85,tipo)
    cara([[b,y,z],[b,y,fondo],[b,t,fondo],[b,t,z]],c,.61,.81,tipo)
    cara([[a,t,z],[b,t,z],[b,t,fondo],[a,t,fondo]],c,.84,1,tipo)
    cara([[a,y,fondo],[b,y,fondo],[b,y,z],[a,y,z]],c,.38,1,tipo)
  }
  function cornisa(x,y,w,vuelo=.34){
    panel(x,y-.23,w,.24,.014,0x605149,2.44,5)
    moldura(x,y,w,.16,vuelo*.53,gris)
    moldura(x,y+.16,w,.12,vuelo*.78,piedra)
    moldura(x,y+.28,w,.095,vuelo,clara)
  }
  function vidrio(x,y,w,h,tono,z=.039){
    panel(x,y,w,h,z,tono,.45,1.015+.91*azar())
  }
  function vano(x,y,w,h,cristal){
    panel(x,y,w+.09,h+.07,.025,0x211f1e)
    vidrio(x,y+.043,w,h-.071,cristal)
    for(const k of [-1,1]){
      moldura(x+k*(w/2+.07),y-.065,.14,h+.14,.145,piedra)
      moldura(x+k*(w/2+.163),y-.065,.048,h+.14,.194,clara)
    }
    panel(x,y+h*.71,w,.065,.077,hierro,1,3)
    moldura(x,y+h,w+.48,.094,.18,gris)
    moldura(x,y+h+.094,w+.58,.13,.25,clara)
    moldura(x,y-.13,w+.45,.14,.24,gris)
  }
  function arco(x,y,r,h,grosor){
    const t=y+h
    vidrio(x,y,2*r,h,0x342f2a)
    for(const k of [-1,1]){
      const eje=x+k*(r+grosor/2)
      moldura(eje,y,grosor,h,.22,piedra)
      moldura(eje-k*grosor*.44,y,.05,h,.25,clara)
      moldura(eje,t-.17,grosor+.2,.17,.32,clara)
      moldura(eje,t-.25,grosor+.1,.08,.256,gris)
      moldura(eje,y,grosor+.14,.3,.27,gris)
    }
    for(let j=0;j<13;j++){
      const a=j*Math.PI/13,b=(j+1)*Math.PI/13
      const v=(ang,radio,z)=>[x+radio*Math.cos(ang),t+radio*Math.sin(ang),z]
      const clave=j===6,radio=r+grosor*(clave?1.55:1),z=clave?.32:.22
      cara([[x,t,.025],v(a,r,.025),v(b,r,.025)],0x393432,.62,.67,3)
      if(j%2===0)cara([[x,t,.047],v(a,r,.047),v(a+.026,r,.047)],hierro,1,1,3)
      cara([v(a,r,z),v(a,radio,z),v(b,radio,z),v(b,r,z)],clave?clara:piedra,j%2?.88:1)
      cara([v(a,r,.025),v(a,r,z),v(b,r,z),v(b,r,.025)],gris)
      cara([v(a,radio,z),v(a,radio,0),v(b,radio,0),v(b,radio,z)],piedra)
      cara([v(a,r,.238),v(a,r+.044,.238),v(b,r+.044,.238),v(b,r,.238)],clara)
    }
  }
  function balcon(x,y,w,balaustres=false){
    moldura(x,y-.21,w+.12,.21,.68,piedra)
    for(const k of [-1,1]){
      const eje=x+k*w*.33
      moldura(eje,y-.356,.156,.144,.483,gris)
      moldura(eje,y-.497,.145,.141,.318,piedra)
    }
    moldura(x,y+.81,w,balaustres?.13:.062,.66,balaustres?clara:hierro,.54)
    if(balaustres)moldura(x,y,w,.11,.66,piedra,.54)
    const n=Math.round(w/(balaustres?.26:.15))
    for(let j=0;j<n;j++){
      const eje=x-w/2+w*(j+.5)/n
      if(balaustres){
        // Perfil torneado de los balaustres, con luz lateral y collar.
        const perfil=[[.1,.082],[.17,.082],[.23,.056],[.33,.088],[.49,.063],[.63,.035],[.7,.056],[.77,.081],[.81,.081]]
        for(let a=1;a<perfil.length;a++){
          const [h0,r0]=perfil[a-1],[h1,r1]=perfil[a]
          const punto=(h,r,k)=>[eje+r*Math.cos(k),y+h,.599+r*Math.sin(k)]
          for(let k=0;k<3;k++){
            const b=k*Math.PI/3,c=b+Math.PI/3
            cara([punto(h0,r0,b),punto(h1,r1,b),punto(h1,r1,c),punto(h0,r0,c)],piedra,.91,.84)
          }
        }
      }else panel(eje,y,.034,.81,.59,hierro,1,3)
    }
    for(const k of [-1,1]){
      moldura(x+k*w/2,y,.075,.85,.65,balaustres?piedra:hierro,.56)
      moldura(x+k*w/2,y+.8,.065,.07,.61,balaustres?piedra:hierro)
    }
  }

  function toldo(x,y,w,c){
    const a=x-w/2,b=x+w/2
    const cantos=Math.round(w/.46)
    for(let i=0;i<cantos;i++){
      const a=x-w*.5+w*i/cantos,b=a+w/cantos
      const mat=i%2?c:c===0x343230?0x2e2b2a:0x1d4036
      cara([[a,y,1],[b,y,1],[b,y+.56,0],[a,y+.56,0]],mat,1,.78,2)
      panel((a+b)*.5,y-.21,b-a,.21,1,mat,.66,2)
      panel((a+b)*.5,y-.21,b-a,.027,1.008,0xd5c6a1,.93,2)
    }
    for(const j of [a,b])cara([[j,y-.23,.02],[j,y-.23,1],[j,y+.56,.02]],c,.65,.73,2)
  }

  // Cantera con rejería en planta baja y balcones sobre la arcada.
  // Los predios ponientes se encadenan desde el lindero del MIDE.
  const lindero=14.4,ancho=11.9,centro=ancho/2
  orientar(lindero,-.4)
  moldura(centro,-.36,ancho,13.94,0,0xaaa399,-18,0,.58)
  for(const y of [4.35,8.38,13.2])cornisa(centro,y,ancho)
  for(let i=0;i<42;i++)moldura(.125+.284*i,13.073,.124,.13,.229,piedra)
  for(let i=0;i<4;i++){
    const x=(i+.5)*ancho/4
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
    const x=.17+j*(ancho-.34)/4
    for(const y of [4.73,8.76]){
      moldura(x,y,.29,3.65,.16,piedra)
      for(const k of [-1,1])moldura(x+k*.105,y,.043,3.4,.181,clara)
      moldura(x,y+3.4,.44,.25,.27,clara)
    }
  }

  // Local crema con toldo oscuro.
  orientar(lindero+ancho,-.4)
  moldura(4,-.36,8,12.75,0,0xdbc196,-17,5,.69)
  for(const y of [3.97,11.98])cornisa(4,y,8)
  for(let j=0;j<3;j++){
    const x=1.42+j*2.58
    vano(x,.075,1.99,3.31,0x55463b)
    for(const y of [4.92,8.57])vano(x,y,1.42,2.52,0x343635)
  }
  toldo(4,3.15,7.84,0x343230)

  // Portal de cantera sobre tezontle y perfil de la cúpula.
  const templo=lindero+ancho+8
  orientar(templo,-.4)
  moldura(10,-.36,20,12.8,0,0x864f45,-23,4,.8)
  cornisa(10,12.06,20)
  arco(7,.07,2.14,4.16,.48)
  for(const k of [-1,1]){
    panel(7+k*1.066,.07,2.112,4.16,.12,0x4a3724,.42,3)
    for(let j=0;j<4;j++)panel(7+k*(.263+j*.544),.182,.42,3.85,.143,0x6c4633,.46,3)
  }
  for(const x of [1.95,12.26,15.32,18.37]){
    vano(x,6.31,1.19,2.46,0x655543)
    arco(x,.35,.88,2.85,.23)
  }
  for(const k of [-1,1]){
    moldura(7+k*2.97,0,.64,7.35,.46,piedra)
    moldura(7+k*2.97,6.85,.91,.5,.64,clara)
    moldura(7+k*2.97,0,.92,1.15,.57,gris)
  }
  cornisa(7,7.35,7.2,.7)
  arco(7,8.27,.85,1.27,.32)
  const perfil=[[4,12],[4,14.35],[4.22,14.48],[4.22,14.65],[4,14.78],
    [3.88,15.52],[3.43,16.8],[2.65,17.76],[1.66,18.44],[.72,18.74],
    [.68,19.85],[.81,19.95],[.55,20.31],[.09,20.62]]
  for(let i=0;i<24;i++){
    const v=(k,j)=>[8+Math.cos(k*Math.PI/12)*perfil[j][0],perfil[j][1],-7+Math.sin(k*Math.PI/12)*perfil[j][0]]
    for(let j=1;j<perfil.length;j++){
      const color=j<=4||j===10||j===11?piedra:i%3===0?0x94503a:0xbc694a
      cara([v(i+1,j-1),v(i,j-1),v(i,j),v(i+1,j)],color,.77+.23*Math.sin(i*Math.PI/12))
    }
  }

  // Frente sobre Bolívar y vuelta de la esquina hacia Tacuba.
  orientar(-44,0,0,-1)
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
  orientar(-56,0)
  locales(4)


  // A escala de calle, la profundidad de los portales y las cornisas es
  // más visible que los barrotes. Estos se dibujan sólo en primera fila.
  function manzana(x,z,u,v,ritmos,paso=3.19){
    orientar(x,z,u,v)
    const paleta=[0xb0a08a,0x9c6e58,0xb7aa9a,0xb09679,0xd1c1aa,0x8e8273,0xad8265]
    let borde=0
    for(const [n,pisos,estilo] of ritmos){
      const ancho=n*paso,centro=borde+ancho/2,alto=pisos*3.54+.96
      const c=paleta[estilo],volado=.29+azar()*.28
      const lejano=Math.hypot(x+centro*u,z+centro*v)>44
      moldura(centro,-.3,ancho,alto+.3,0,c,-1.69,estilo%2?5:0,.48)
      panel(centro,.04,ancho,1.14,.021,gris,.47,5)
      panel(centro,alto-.27,ancho,.12,.14,gris)
      moldura(centro,alto-.16,ancho,.19,.32,clara)
      if(estilo%2)moldura(centro,alto+.02,ancho*.71,.61,-.5,c,-1.41)
      for(let piso=0;piso<pisos;piso++){
        const b=piso*3.54,y=b+(piso?.42:.1),h=piso?2.56:3.14
        panel(centro,b+3.295,ancho,.19,.022,0x57483f,2.31,5)
        moldura(centro,b+3.463,ancho,.124,volado*.62,piedra)
        for(let i=0;i<n;i++){
          const cx=borde+(i+.5)*paso,w=piso?(estilo%2?1.52:1.29):2.35
          const marcos=piso?0x594236:hierro
          panel(cx,y-.067,w+.31,h+.184,.047,piedra,.71)
          vidrio(cx,y,w,h,marcos,.071)
          panel(cx,y-.15,w+.45,.137,volado*.56,gris,.61)
          if(lejano)panel(cx,y+h,w+.53,.159,volado*.39,clara,.73)
          else moldura(cx,y+h,w+.53,.159,volado*(piso?.76:.46),clara)
          if(!piso&&v!==0){
            const lona=(i+estilo)%3===0?0x234c43:0x63342c
            cara([[cx-1.4,2.65,1.04],[cx+1.4,2.65,1.04],[cx+1.4,3.17,0],[cx-1.4,3.17,0]],lona,1,.82,2)
            panel(cx,2.44,2.8,.21,1.04,lona,.72,2)
          }
          if(!lejano&&piso===1&&estilo%3!==1){
            moldura(cx,y-.15,2.02,.115,.46,gris,.19)
            panel(cx,y+.78,1.96,.058,.436,hierro,1,3)
            for(let j=-4;j<=4;j++)panel(cx+.222*j,y-.035,.042,.84,.419,hierro,1,3)
            if(azar()>.68){
              const x=cx+(azar()-.5)*.8
              panel(x,y,.87,.255,.38,0x88462b,.7,3)
              panel(x,y+.25,1.03,.226,.37,0x394426,.45,3)
            }
          }
        }
      }
      borde+=ancho
    }
  }

  // Los corredores se prolongan hacia el punto de fuga de cada calle.
  // Al norte se respetan los vanos de los toldos instalados en calle.js.
  manzana(-29.57,-144,0,1,[[6,3,0],[6,4,1],[5,3,2],[4,4,3],[4,3,4]],(144-65.86)/25)
  manzana(-44.05,-27,0,-1,[[4,3,2],[5,4,4],[4,3,5],[6,4,0],[5,3,6]])
  manzana(templo+20,-.41,1,0,[[4,3,3],[5,4,6],[6,3,2]])
  manzana(-81.4,-.03,1,0,[[5,4,2],[3,3,5]],3.175)
  manzana(106.86,15.3,-1,0,[[4,3,5],[5,4,2],[6,3,1],[6,3,4],[5,4,1],[3,3,5],[4,4,2],[5,3,0]],3.32)
  manzana(-19.3,15.3,0,1,[[4,4,2],[4,3,0]],3.32)
  manzana(-44,15.3,-1,0,[[4,3,4],[4,4,3]],3.32)
  manzana(-44,41.86,0,-1,[[4,4,3],[4,3,4]],3.32)
  // Siluetas a contraluz. Continúan los costados, sin una pared transversal
  // al final de la escena, hasta perderse por completo en la bruma.
  function horizonte(x,z,u,v){
    orientar(x,z,u,v)
    for(let k=0;k<6;k++){
      const centro=(k+.5)*14,h=10+azar()*8
      const c=k%2?piedra:gris
      moldura(centro,-.27,13.99,h,-.55,c,-4.7,5,.52)
      panel(centro,h-.33,13.95,.32,-.31,clara)
      for(let j=0;j<4;j++)for(let m=0;m<3;m++)panel(k*14+j*3.5+1.75,h-3.2-3.24*m,1.5,2.15,-.37,hierro,.64,3)
    }
  }
  horizonte(-29.57,-228,0,1)
  horizonte(-44.05,-103.56,0,-1)
  horizonte(templo+20+15*3.19,-.41,1,0)
  horizonte(190.86,15.3,-1,0)
  // Última cuadra. Entre azoteas queda una franja estrecha a contraluz.
  // Asoman detrás del punto de fuga las siluetas de los inmuebles lejanos.
  function lejania(x,z,u,v){
    orientar(x,z,u,v)
    for(const [x,z,w,h] of [[-10,-26,9.5,14.8],[-4,-8,5.7,10.1],[2,-50,10,8.5],[10,-21,10,13.3]]){
      panel(x,-.21,w,h,z,piedra)
      panel(x,h-.44,w,.35,z+.04,gris)
      panel(x-w*.19,h-.23,w*.42,h*.083,z-.15,piedra)
      for(let j=0;j<3;j++)for(let k=-1;k<2;k++){
        panel(x+w*k*.29,h-2.61-j*3,1.26,1.83,z+.1,hierro)
      }
    }
    cara([[-20,-.185,0],[20,-.185,0],[20,-.185,-70],[-20,-.185,-70]],gris)
  }
  lejania(-36,-190,1,0)
  lejania(191,7,0,1)
  // Retornos de las medianeras. La calle pasa por delante de estos volúmenes.
  orientar(-29.57,-65.86)
  moldura(15.4,0,30.8,11.57,0,0x9f9083,-3.21)
  orientar(0,0)
  // Extensión de banquetas y calzada tras el límite de los adoquines del museo.
  function suelo(x1,x2,z1,z2,y,color){
    cara([[x1,y,z1],[x1,y,z2],[x2,y,z2],[x2,y,z1]],color,.75,.93,0)
  }
  suelo(-45,-28,-190,-75.97,-.184,0x635f5c)
  suelo(-81.4,-57.98,-1,16,-.184,0x635f5c)
  suelo(57.98,191,-1,16,-.184,0x635f5c)
  suelo(-44.05,-41.22,-186,-74.79,0,gris)
  suelo(-32.395,-29.57,-186,-82.2,0,gris)
  suelo(56.1,185,-.45,2.86,0,gris)
  suelo(46.91,185,10.75,15.42,0,gris)
  panel(120.55,-.18,128.9,.18,2.86,gris)
  panel(115.95,-.18,138.08,.18,10.75,gris)
  orientar(-41.22,-74.79,0,-1)
  panel(55.605,-.18,111.21,.18,0,gris)
  orientar(-32.395,-82.2,0,-1)
  panel(51.9,-.18,103.8,.18,0,gris)
  // Continuidad de los bordes de la calzada.
  orientar(0,0)
  for(const x of [-40.86,-32.8])cara([[x-.035,-.165,-72.5],[x-.035,-.165,-142],[x+.035,-.165,-142],[x+.035,-.165,-72.5]],0xb69755,.73,1,3)
  for(const z of [3.38,10.48])cara([[55.38,-.165,z],[55.38,-.165,z+.067],[148,-.165,z+.067],[148,-.165,z]],0xb69755,.73,1,3)

  // Faroles de fundición al fondo. El recorte de cada brazo se conserva
  // con unas pocas caras cuando el poste ocupa apenas dos píxeles.
  function farola(x,z,k,u,v){
    orientar(x,z,u,v)
    panel(0,0,.125,5.89,0,hierro,1,3)
    panel(0,0,.27,1.07,.02,hierro,1,3)
    panel(0,1.07,.21,.18,.02,hierro,1,3)
    panel(.46*k,5.71,.92,.071,.02,hierro,1,3)
    const eje=.91*k
    cara([[0,5.38,.016],[0,5.44,.016],[eje*.5,5.78,.016],[eje*.5,5.71,.016]],hierro,1,1,3)
    panel(eje,5.5,.075,.25,.033,hierro,1,3)
    // Fanal con coronación y cristal ahusado, como los de primer plano.
    function tramo(y,w,t,b,color,prof){
      cara([[eje-w,y,prof],[eje+w,y,prof],[eje+b,t,prof],[eje-b,t,prof]],color,1,.61,3)
    }
    tramo(5.31,.275,5.51,.052,hierro,.045)
    tramo(4.86,.149,5.32,.248,hierro,.048)
    tramo(4.91,.108,5.29,.194,0x72706c,.071)
    panel(eje,4.88,.034,.43,.084,hierro,1,3)
    panel(eje,4.79,.081,.072,.045,hierro,1,3)
  }
  for(const k of [-1,1]){
    for(let j=0;j<6;j++){
      // La banqueta angosta junto al MIDE queda libre hasta la colindancia.
      const z=-31.8-j*14.95
      if(k<0||z< -65.86)farola(-36.79+4.85*k,z,-k,1,0)
      farola(38.5+j*14.86,6.82+4.61*k,-k,0,1)
    }
  }

  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(colores,3))
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  g.setAttribute('acabadoCalle',new THREE.Float32BufferAttribute(acabado,1))
  g.setIndex(indices)
  g.computeVertexNormals()
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.91,side:THREE.DoubleSide})
  material.onBeforeCompile=shader=>{
    shader.uniforms.granoVecinos={value:detalle}
    shader.vertexShader=`
      attribute float acabadoCalle;
      varying vec3 calleP,frente;
      varying vec2 vano;
      varying float acabado;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      calleP=position; frente=normal; acabado=acabadoCalle; vano=uv;
    `)
    shader.fragmentShader=acabados+shader.fragmentShader
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+materialCalle)
      .replace('#include <fog_fragment>',`
        #ifdef USE_FOG
          float aire=smoothstep(fogNear,fogFar*1.34,vFogDepth);
          float distancia=smoothstep(94.,180.,vFogDepth);
          vec3 bruma=mix(vec3(.297,.322,.354),fogColor,(.18-.12*distancia)*smoothstep(4.,18.,calleP.y)+.865*distancia);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,bruma,aire*(.86+.074*distancia));
          gl_FragColor.rgb+=vec3(.149,.097,.061)*smoothstep(146.,275.,vFogDepth);
          // Igualar la bruma del suelo del GLB en las dos juntas lejanas.
          float costura=min(abs(calleP.z+76.),abs(abs(calleP.x)-58.));
          if(calleP.y<-.17)gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,
            (1.-smoothstep(0.,19.,costura))*smoothstep(fogNear,fogFar,vFogDepth)*.72);
        #endif
      `)
      .replace('#include <opaque_fragment>',`
        if(clase==1.)outgoingLight=mix(reflejoCalle,outgoingLight,bordeVano);
        #include <opaque_fragment>
      `)
  }
  const edificios=new THREE.Mesh(g,material)
  edificios.name='Fachadas de Tacuba y Bolívar'
  edificios.castShadow=true
  edificios.receiveShadow=true
  escena.add(edificios)
}
