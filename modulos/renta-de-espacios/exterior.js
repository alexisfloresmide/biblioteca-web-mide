import * as THREE from 'three'

// Una máscara de las hojas en el plano de la calle, vista desde el sol.
// Se captura una sola vez y sólo se desplaza la penumbra en el shader.
// Cornisas, barandales y troncos conservan el mapa de sombras estático.
const proyectar=`
  uniform vec3 direccionSol;
  vec2 proyeccion(vec3 punto){
    vec2 suelo=punto.xz-punto.y*direccionSol.xz/direccionSol.y;
    return (suelo+vec2(44.,19.))/vec2(64.,32.);
  }`

function sombraHojas(renderer,escena,camara,direccionSol){
  const copa=escena.getObjectByName('Ficus · follaje')
  const material=copa.material,recorte=copa.frustumCulled
  const target=new THREE.WebGLRenderTarget(1024,512,{
    format:THREE.RedFormat,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false
  })
  const silueta=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,depthWrite:false,depthTest:false,
    uniforms:{hojas:{value:material.map},direccionSol},
    vertexShader:proyectar+`
      varying vec2 rama;
      void main(){
        rama=uv;
        vec3 sitio=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        gl_Position=vec4(proyeccion(sitio)*2.-1.,0.,1.);
      }`,
    fragmentShader:`
      varying vec2 rama;
      uniform sampler2D hojas;
      void main(){
        if(texture2D(hojas,rama).a<.37)discard;
        gl_FragColor=vec4(1.);
      }`
  })
  try{
    copa.material=silueta
    copa.frustumCulled=false
    renderer.setRenderTarget(target)
    renderer.clear()
    renderer.render(copa,camara)
  }finally{
    copa.material=material
    copa.frustumCulled=recorte
    silueta.dispose()
  }
  return target.texture
}

// Las dos vistas ortográficas de la calle se capturan una sola vez. Al avanzar
// sólo cambia el punto de intersección del rayo con la acera de enfrente.
export function reflejarCalle(renderer,escena,modelo,variables){
  const ancho=1280,alto=320
  const atlas=new THREE.WebGLRenderTarget(ancho,alto*2,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter})
  const cam=new THREE.OrthographicCamera(-48,48,12,-12,1.1,37)
  const origen=renderer.getRenderTarget()
  const auto=renderer.autoClear
  const fondo=escena.background,opacidad=renderer.getClearAlpha()
  modelo.visible=false
  renderer.setClearAlpha(0)
  escena.background=null
  try {
    renderer.autoClear=false
    renderer.setRenderTarget(atlas)
    renderer.clear()
    for(let i=0;i<2;i++){
      cam.position.set(i?-29.6:0,10,i?-30:0)
      cam.lookAt(i?-45:0,10,i?-30:14)
      atlas.viewport.set(0,i*alto,ancho,alto)
      renderer.setRenderTarget(atlas)
      renderer.render(escena,cam)
    }
    variables.frenteCalle.value=atlas.texture
    variables.hojas.value=sombraHojas(renderer,escena,cam,variables.direccionSol)
  } finally {
    renderer.setClearAlpha(opacidad)
    escena.background=fondo
    renderer.autoClear=auto
    renderer.setRenderTarget(origen)
    modelo.visible=true
  }
}

export function acabados(loader){
  // Una descarga fallida sólo elimina esa capa de detalle de la fachada.
  function capa(archivo,neutro){
    return loader.loadAsync('assets/'+archivo+'.webp'+(archivo==='fachada-ambiente'?'?v=12':'')).catch(()=>{
      const pixel=new THREE.DataTexture(new Uint8Array([neutro]),1,1,THREE.RedFormat)
      pixel.needsUpdate=true
      return pixel
    })
  }
  const ambiente=capa('fachada-ambiente',255)
  const piedra=capa('piedra',125)
  return Promise.all([ambiente,piedra]).then(([mapa,poro])=>{
    mapa.anisotropy=poro.anisotropy=4
    const sol=new THREE.Vector3(-7.1,12.25,18)
    return {cabecera,superficie,acabado,sol,variables:{
      segundos:{value:0},hojas:{value:null},direccionSol:{value:sol.clone().normalize()},
      ambiente:{value:mapa},piedra:{value:poro},frenteCalle:{value:null}
    }}
  })
}

const cabecera=proyectar+`
  uniform sampler2D frenteCalle,ambiente,piedra,hojas;
  uniform float segundos;

  // Dos alzados a 48 texeles por metro. El plano de la puerta móvil y
  // el interior del zaguán reciben sus sombras de la luz en tiempo real.
  float oclusionMuro(vec3 p,vec3 cara){
    bool lateral=p.x< -29.12 && cara.x>.65;
    vec2 uv=lateral?vec2(p.z+66.,p.y+.25):vec2(p.x+30.,p.y+.25);
    float nv=lateral?-p.x-29.57:p.z;
    float registro=smoothstep(-.45,-.20,nv)*(1.-smoothstep(.52,.94,nv));
    registro*=smoothstep(.1,.55,lateral?cara.x:cara.z);
    vec2 pixel=vec2(16.,lateral?8.:696.)+48.*uv;
    return mix(1.,texture2D(ambiente,pixel/vec2(3264.,1376.)).r,registro);
  }

  // Poros del tezontle y la cantera medidos en dos franjas de la misma foto.
  float mineral(vec2 uv,float ancho,float origen){
    vec2 t=1.-abs(mod(uv,2.)-1.);
    vec2 escala=vec2(ancho,.992);
    return textureGrad(piedra,t*escala+vec2(origen,.004),dFdx(uv)*escala,dFdy(uv)*escala).r;
  }

  // Los surcos estrechos se integran sobre el área del píxel para que
  // las juntas no parpadeen durante el retroceso de la cámara.
  float junta(vec2 uv,float ancho){
    vec2 d=.5-abs(fract(uv)-.5);
    vec2 w=max(fwidth(uv),vec2(.001));
    vec2 v=1.-smoothstep(vec2(ancho)-w*.54,vec2(ancho)+w*.54,d);
    v*=min(vec2(1.),ancho*2./w);
    return max(v.x,v.y);
  }

  float sombraBase(vec2 punto,vec2 centro){
    vec2 a=punto-centro;
    return 1.-smoothstep(.05,.51,length(a));
  }
  float contactoPiso(vec2 p){
    float borde=1.-smoothstep(-.04,.69,p.y);
    if(p.y<0.)borde=1.-smoothstep(29.5,30.41,-p.x);
    float poste=sombraBase(p,vec2(-16.35,2.51))+sombraBase(p,vec2(8.15,2.51));
    float bolardos=sombraBase(p,vec2(-30.48,2.35))+sombraBase(p,vec2(-31.65,2.35))
      +sombraBase(p,vec2(-31.65,1.17));
    float murete=p.y<0.?abs(p.x+31.85):abs(p.y-1.94);
    float atril=sombraBase(p,vec2(2.16,.9));
    return 1.-min(.76,.53*borde+.66*poste+.63*bolardos+.46*atril+.27*(1.-smoothstep(.0,.29,murete)));
  }

  // Cada vidrio toma su reflejo del lado de calle que le corresponde.
  vec3 escaparate(vec3 sitio,vec3 reflejo,float ondulacion){
    bool este=reflejo.x<0. && sitio.x< -29.22 && sitio.z<-.32;
    float distancia=este?(-42.1-sitio.x)/min(-.06,reflejo.x):(13.63-sitio.z)/max(.06,reflejo.z);
    vec3 hit=sitio+reflejo*distancia;
    vec2 calle=vec2(este?hit.z+30.:hit.x,hit.y-10.);
    vec2 q=vec2(.5,.5)+calle*vec2(-1./96.,1./24.)+ondulacion*vec2(.008,.02);
    float lejos=smoothstep(.42,.5,max(abs(q.x-.5),abs(q.y-.5)));
    q=clamp(q,.017,.983);
    q.y=(q.y+float(este))*.5;
    vec4 vista=textureLod(frenteCalle,q,.27+min(1.5,distancia*.019));
    vec3 cielo=mix(vec3(.062,.055,.046),vec3(.34,.49,.72),smoothstep(-.21,.22,reflejo.y));
    return mix(vista.rgb+cielo*(1.-vista.a),cielo,lejos);
  }
`

const superficie=`
  vec3 p=lugar;
  vec3 n=abs(lado);
  vec3 ojo=normalize(cameraPosition-p);
  float fresnel=pow(1.-clamp(dot(lado,ojo),0.,1.),4.);
  vec2 st=n.y>.7?p.xz:vec2(n.z>n.x?p.x:p.z,p.y);
  #ifdef CARPINTERIA
    st=coordenada.xy;
  #endif
  vec3 grano=texture2D(detalle,st*.76).rgb;
  float poro=texture2D(detalle,st*2.41).g;
  float irregular=texture2D(detalle,st*.29).b;
  float relieve=0.;
  float oclusion=1.;
  if(materialMide==1.||materialMide==2.){
    oclusion=oclusionMuro(p,n);
    vec2 arrastre=st*vec2(.56,.091)+.021*vec2(grano.b,irregular);
    vec3 lavado=texture2D(detalle,arrastre).rgb;
    float vetas=smoothstep(.38,.72,.56*lavado.r+.44*lavado.b);
    float a=abs(p.y-4.45),b=abs(p.y-8.185),c=abs(p.y-12.13);
    float saliente=exp(-min(a,min(b,c))*2.95);
    float deposito=.19*smoothstep(.29,.72,lavado.b)+saliente*(.16+.57*vetas);
    float humedad=(1.-smoothstep(.18,1.52,p.y))*(.43+vetas*.28);
    if(materialMide==1.){
      float tezontle=mineral(st*vec2(.608,.311)+.053*(irregular-.5),.806,.006);
      vec3 piedraRoja=texture2D(roca,st*vec2(.36,.31)).rgb;
      float volcanico=clamp(1.+(tezontle-.49)*1.81+(grano.g-.5)*.36,.22,2.1);
      vec3 pigmento=piedraRoja*vec3(2.89,3.43,3.96);
      float parche=texture2D(detalle,st*.105+.16*irregular).b;
      float edad=smoothstep(.28,.64,parche+.13*(grano.b-.5));
      diffuseColor.rgb*=mix(vec3(.71,.81,.92),pigmento,.51)*volcanico*(1.09-.43*edad);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.084,.077,.069),.26*edad);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.31,.25),.41*smoothstep(.86,1.,tezontle));
      relieve=.0082*tezontle+.002*grano.g+.0028*irregular;
      roughnessFactor=.77+.19*(1.-tezontle);
    }else{
      float arenisca=mineral(st*vec2(3.54,.411)+.08*irregular,.164,.827);
      float vena=clamp(.99+.98*(irregular-.5)+.53*(grano.b-.5)+.85*(arenisca-.49)+.32*(poro-.5),.4,1.71);
      diffuseColor.rgb*=vec3(1.,1.017,1.08)*vena;
      relieve=.0032*arenisca+.0012*grano.g+.0015*grano.b+.00075*poro;
      roughnessFactor=.79+.16*grano.b;
    }
    float gotera=smoothstep(.38,.69,lavado.r)*(1.-smoothstep(.06,.53,min(a,min(b,c))));
    diffuseColor.rgb*=max(.28,1.-.94*deposito-.7*humedad-.32*gotera);
  }else if(materialMide==16.){
    // Pavimento modular de Tacuba y retorno de Bolívar.
    vec2 q=p.z>2.85?p.xz:p.zx;
    vec2 fila=(q-vec2(21.45,11.58))/vec2(.1525,.46/3.);
    vec2 id=floor(fila);
    float desplazamiento=.5*mod(id.y,2.);
    fila.x+=desplazamiento;
    float semilla=azar(floor(fila));
    vec2 local=fila+.084*(grano.gb-.5);
    float ranura=junta(local,.03);
    float borde=junta(local,.106);
    float lomo=smoothstep(.04,.28,min(.5-abs(fract(local.x)-.5),.5-abs(fract(local.y)-.5)));
    float distancia=length(p-cameraPosition);
    float detallePiso=1.-smoothstep(16.,40.,distancia);
    float mancha=texture2D(detalle,st*vec2(.32,.092)).b;
    float patina=clamp(.96+.95*(mancha-.52)+.63*(grano.g-.5),.5,1.45);
    diffuseColor.rgb*=vec3(.77,.84,.98)*patina*mix(.61,1.21,semilla)*(1.-.73*ranura-.146*borde);
    relieve=(.0037*lomo-.0037*ranura+.0024*grano.g+.0026*semilla)*detallePiso;
    roughnessFactor=.47+.23*semilla+.17*ranura;
  }else if(materialMide==17.){
    float losa=azar(floor((p.xz-vec2(.22,.01))/vec2(.76,.55)));
    float piedraGris=mineral(st*vec2(.611,.47),.806,.006);
    diffuseColor.rgb*=vec3(.89,.93,1.01)*(.89+.23*losa+.53*(piedraGris-.5)+.42*(irregular-.5));
    relieve=.002*grano.g+.0022*piedraGris;
    oclusion=contactoPiso(p.xz);
    roughnessFactor=.64+.17*grano.b;
  }else if(materialMide==3.){
    vec2 madera=st*vec2(1.58,.43)+vec2(.066*grano.b,.01);
    float veta=texture2D(detalle,madera).r;
    diffuseColor.rgb*=vec3(.85,.83,.8)*(.32+1.19*veta+.53*(irregular-.5));
    relieve=.0013*veta;
    roughnessFactor=.38+.26*veta;
  }else if(materialMide==6.){
    oclusion=oclusionMuro(p,n);
    roughnessFactor=.23;
  }else if(materialMide==13.){
    diffuseColor.rgb*=.54+.77*grano.b;
    roughnessFactor=.45+.17*grano.g;
    relieve=.00038*poro;
  }else if(materialMide==8.){
    float hilo=texture2D(detalle,st*3.9).g;
    float trama=texture2D(detalle,st*vec2(1.93,.38)).r;
    diffuseColor.rgb*=.77+.19*hilo+.1*trama;
    #ifdef USE_MAP
      vec2 costura=abs(vMapUv-.5);
      diffuseColor.rgb*=1.-.16*smoothstep(.46,.5,max(costura.x,costura.y));
    #endif
    relieve=.00024*hilo;
  }else if(materialMide==9.){
    diffuseColor.rgb*=.89+.28*grano.b+.15*(poro-.5);
    relieve=.0007*(poro+grano.b);
  }
  normal=relieveMide(normal,-vViewPosition,relieve);
`
const acabado=`
  if(materialMide==6.){
    vec3 r=reflect(-ojo,normalize(lado));
    vec3 imagen=escaparate(p,r,.41*(irregular-.5)+.13*(grano.b-.5));
    #ifdef USE_MAP
      outgoingLight=outgoingLight*.72+imagen*(.099+.31*fresnel);
    #else
      float interior=.56+.36*azar(floor(st*vec2(.5,.28)));
      outgoingLight=outgoingLight*.33+vec3(.053,.037,.026)*interior+imagen*vec3(.312,.362,.425)*(.78+1.19*fresnel);
    #endif
  }
  // La diferencia de coberturas deja que el sol asome entre las hojas
  // sin oscurecer dos veces la piedra ni mover la sombra de la arquitectura.
  vec2 q=proyeccion(p);
  float caraSol=max(0.,dot(lado,direccionSol));
  if(caraSol>.05 && p.y<7. && q.x>0. && q.x<1. && q.y>0. && q.y<1.){
    vec2 copa=p.xz+(10.4-p.y)*direccionSol.xz/direccionSol.y;
    float fase=dot(copa,vec2(.43,.17));
    float rafaga=sin(1.68*segundos-fase)*(.74+.26*sin(.71*segundos-.5*fase));
    vec2 hoja=vec2(.087,.036)*rafaga+.025*sin(copa*2.71+segundos*4.41);
    vec2 desvio=smoothstep(0.,1.,segundos)*hoja/vec2(64.,32.);
    float cambio=textureLod(hojas,q,.68).r-textureLod(hojas,q-desvio,.68).r;
    outgoingLight*=1.+.31*cambio*caraSol*(1.-smoothstep(5.,7.,p.y));
  }
  outgoingLight*=mix(vec3(.068,.083,.105),vec3(1.),oclusion);
  float portal=1.-smoothstep(1.1,2.3,abs(p.x));
  float profundidad=smoothstep(-.26,1.9,-p.z);
  outgoingLight*=1.-.72*profundidad*portal;
  outgoingLight+=vec3(.052,.029,.017)*profundidad*portal*exp(-abs(p.y-3.42)*1.6);
  if(materialMide==8.)outgoingLight=outgoingLight*.54+diffuseColor.rgb*.136;
  if(profundidad>.01&&portal>0.){
    float tramo=min(abs(p.z+2.7),abs(p.z+4.75));
    float distancia=length(vec3(p.x,p.y-3.71,tramo));
    outgoingLight+=vec3(1.,.59,.24)*(.07*diffuseColor.rgb/(.035+distancia*distancia)
      +max(0.,.89-1.25*distancia)*.158);
    if(distancia<.125&&p.y<3.78)outgoingLight+=vec3(1.95,1.05,.35);
  }
`
