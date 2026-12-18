import * as THREE from 'three'

const {smoothstep:s,lerp:mix}=THREE.MathUtils
export const papel=0xf5efdf
const alto=924/1452
// Fracciones medidas en las plantas del folleto. El origen del modelo 3D
// coincide con el centro del recinto destacado al inclinar la cámara.
const patio=[.677,.489,.258,.40], sala=[.902,.915,.155,.132]

export function encuadre(salon,w,h){
  const dibujo=document.querySelector(salon?'.inverso .plano-dibujo':'.plano:not(.inverso) .plano-dibujo')
  const r=dibujo.getBoundingClientRect()
  return [(r.x+r.width*.5)/w,(r.y+r.height*.5)/h,r.width/w]
}

const dibujoPiso=`
  varying vec2 papelUV;
  uniform sampler2D baja,alta;
  uniform vec4 zona;
  uniform float trazo,piso,intensidad,foco;
  void main(){
    vec2 uv=papelUV;
    vec2 d=abs(uv-zona.xy)/zona.zw;
    float borde=max(d.x,d.y);
    float radio=length((uv-zona.xy)*vec2(1.,.63636));
    vec3 fondo=vec3(.9131,.8632,.7379);
    float dentro=step(0.,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    vec2 coord=vec2(uv.x,1.-uv.y);
    float linea=mix(texture2D(baja,coord).a,texture2D(alta,coord).a,piso)*dentro;
    vec2 cuadros=uv*vec2(17.,10.8182);
    vec2 f=abs(fract(cuadros-.5)-.5)/max(fwidth(cuadros),vec2(.0001));
    float cuadricula=1.-min(min(f.x,f.y),1.);
    vec3 tinta=vec3(.026,.061,.037);
    float muestra=1.-smoothstep(trazo,trazo+.049,radio);
    float destacada=1.-smoothstep(.495,.505,borde);
    float pulso=1.-smoothstep(.0,.0025,abs(radio-.047-.49*foco));
    vec3 color=mix(fondo,tinta,cuadricula*.108*(1.-smoothstep(.35,.86,length(uv-.5))));
    color=mix(color, vec3(.41,.68,.14),(.74*destacada+.42*pulso)*foco);
    color=mix(color,tinta,linea);
    color=mix(fondo,color,muestra*intensidad);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`

export function cargarPlanos(redibujar){
  const textura=new THREE.TextureLoader()
  return ['planta-baja','tercer-piso'].map(id=>{
    const m=textura.load('assets/'+id+'.svg',redibujar)
    m.anisotropy=4
    return m
  })
}

export function arquitectura(escena,nombre,mapas,redibujar){
  const salon=nombre==='sala'
  const zona=salon?sala:patio
  const ancho=(salon?12:24)/zona[2]
  const controles={
    baja:{value:mapas[0]},alta:{value:mapas[1]},zona:{value:new THREE.Vector4(...zona)},
    piso:{value:0},trazo:{value:0},intensidad:{value:1},foco:{value:0}
  }
  const pagina=new THREE.Mesh(new THREE.PlaneGeometry(ancho*5,ancho*5),new THREE.ShaderMaterial({
    uniforms:controles,depthWrite:false,
    vertexShader:`
      varying vec2 papelUV;
      void main(){
        papelUV=vec2(.5)+vec2(5.,-5./.63636364)*(uv-.5);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:dibujoPiso
  }))
  // El eje largo de la sala es horizontal en el folleto.
  const grupo=new THREE.Group()
  grupo.rotation.y=salon?Math.PI*.5:0
  pagina.rotation.x=-Math.PI*.5
  pagina.position.set((.5-zona[0])*ancho,-.012,(.5-zona[1])*ancho*alto)
  pagina.renderOrder=-10
  grupo.add(pagina)
  escena.add(grupo)

  const nivel={value:0}, tinta={value:1}
  const trazos=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{nivel,tinta},
    vertexShader:`
      varying float altura;
      void main(){
        vec3 p=position/1500.;
        altura=p.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_Position.z-=.000015*gl_Position.w;
      }`,
    fragmentShader:`
      varying float altura;
      uniform float tinta,nivel;
      void main(){
        if(altura>nivel+.085)discard;
        gl_FragColor=vec4(mix(vec3(.016,.052,.028),vec3(.24,.59,.016),smoothstep(nivel-.24,nivel+.05,altura)),tinta);
        #include <colorspace_fragment>
      }`
  }))
  trazos.frustumCulled=false
  trazos.renderOrder=2
  fetch('assets/'+nombre+'.bin?v=4').then(r=>{
    if(!r.ok)throw Error(r.status)
    return r.arrayBuffer()
  }).then(datos=>{
    trazos.geometry.setAttribute('position',new THREE.BufferAttribute(new Int16Array(datos),3))
    escena.add(trazos)
    redibujar()
  }).catch(()=>{/* El relieve puede dibujarse aun sin los trazos finos. */})

  return (t,construccion,color)=>{
    controles.piso.value=s(t,8.37,8.77)
    controles.trazo.value=.018+s(t,2.52,2.98)*1.28
    controles.foco.value=salon?s(t,8.65,8.98):1-s(t,8.26,8.55)
    controles.intensidad.value=1-s(construccion,.06,.62)
    pagina.visible=controles.intensidad.value>0
    nivel.value=construccion*(salon?3.61:13.1)
    tinta.value=(1-s(color,0,.85))*s(construccion,0,.12)
    trazos.visible=tinta.value>.001
    return nivel.value
  }
}

export function sobrePlano(salon,t,w,h,marco){
  const zona=salon?sala:patio
  const ancho=(salon?12:24)/zona[2]
  const interpolar=salon?1-s(t,8.55,9):s(t,8.12,8.55)
  const tamano=mix(marco[2],Math.min(.86,1.16*h/w),interpolar)*(1+.72*(1-s(t,2.52,3)))
  const centro=mix(.5,mix(marco[0],.5,interpolar)+(zona[0]-.5)*tamano,s(t,2.52,3))
  const altura=mix(.5,mix(marco[1],.5,interpolar)+(zona[1]-.5)*tamano*alto*w/h,s(t,2.52,3))
  return {centro,altura,ancho:ancho/tamano}
}
