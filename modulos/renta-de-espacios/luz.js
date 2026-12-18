import * as THREE from 'three'

// Proyección en coordenadas del edificio. La piedra conserva la misma escala en
// todos los sillares. El recorte fotográfico procede de la fachada de Bolívar.
const texturas = `
  varying vec3 lugar;
  varying vec3 lado;
  uniform sampler2D roca;
  uniform float materialMide;
  uniform float fiesta;
  uniform float tarde;
  uniform float limite;
  uniform float acabado;
  uniform float corte;
  uniform float viento;
  float azar(vec2 v) {
    vec3 h = fract(vec3(v.xyx)*.1031);
    h += dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
`

const superficie = `
  vec3 p = lugar;
  if(p.y>limite || p.y>corte) discard;
  vec3 n = abs(lado);
  vec2 st = n.y>.7 ? p.xz : vec2(n.z>n.x?p.x:p.z,p.y);
  float irregular = texture2D(roca,st*.61).r;
  float polvo = texture2D(roca,st*3.61).g;
  float grano = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  float relieve = clamp(.10 + 1.72*irregular + 1.24*polvo,.51,1.43);
  if (materialMide==1.) {
    vec3 veta=texture2D(roca,st*vec2(.82,.6)).rgb;
    outgoingLight*=max(vec3(.28),veta*vec3(3.2,3.72,4.18))*relieve;
  } else if (materialMide==2.) {
    outgoingLight*=relieve*(.91+.22*smoothstep(.0,1.,p.y));
  } else if (materialMide==3.) {
    float tablas=texture2D(roca,st*vec2(4.6,.36)).r;
    outgoingLight*=.46+1.79*tablas+.35*irregular;
  } else if (materialMide==4.) {
    vec2 losa=st/vec2(1.12,.89);
    vec2 canto=abs(fract(losa)-.5);
    float junta=smoothstep(.493-fwidth(losa.y)*.65,.499,max(canto.x,canto.y));
    outgoingLight*=mix(.65,1.14,azar(floor(losa))) * (.51+.93*irregular+.68*polvo) * (1.-junta*.68);
  } else if (materialMide==5.) {
    outgoingLight+=vec3(.80,.50,.20)*(.42+.53*tarde);
  } else if (materialMide==6.) {
    float ref=texture2D(roca,vec2(st.x*.35,st.y*.73)).r;
    outgoingLight=mix(outgoingLight,vec3(.18,.24,.3),smoothstep(.04,.46,ref)*.8);
  } else if(materialMide==7.){
    float diam=length(fract(st*7.8)-.5);
    outgoingLight=mix(vec3(.035,.055,.084),vec3(.29,.31,.29),smoothstep(.27,.29,diam));
  }
  outgoingLight*=.965+.07*grano;
`
const patio = `
  vec2 q=abs(p.xz);
  float radio=max(q.x,q.y);
  float suelo=1.-smoothstep(.01,.07,p.y);
  vec2 modulos=mod(q+3.,6.)-3.;
  float columna=min(length(vec2(modulos.x,q.y-12.)),length(vec2(q.x-12.,modulos.y)));
  float soportal=smoothstep(10.6,14.,radio);
  float base=1.-smoothstep(.3,1.45,columna);
  float fuente=1.-smoothstep(1.95,2.64,length(q));
  float esquina=smoothstep(10.,13.,min(q.x,q.y));
  float sombra=1.-.39*soportal-.19*esquina-suelo*(.43*base+.64*fuente);
  float y=max(p.y,0.);
  float luz=exp(-columna*columna/(.15+y*.22))*exp(-y*.19);
  float alto=smoothstep(8.,9.,y);
  vec3 lampara=mix(vec3(1.5,.53,.085),vec3(.82,.115,1.46),fiesta);
  vec3 reflejo=mix(vec3(.37,.16,.035),vec3(.32,.055,.52),fiesta);
  float halo=exp(-pow(abs(y-4.2)*.51,2.))*(.5+.5*cos(1.047*(p.x+p.z+3.)));
  outgoingLight*=sombra*(.78+.22*smoothstep(0.,.88,p.y)+suelo*.16);
  outgoingLight+=tarde*(lampara*(1.6*luz+.15*alto+.16*soportal*halo)*(1.-.94*suelo)
    +reflejo*suelo*(.15+.16*irregular)*smoothstep(3.2,11.,radio));
  if(materialMide==5. && p.y<7.)outgoingLight+=vec3(.9,.65,.25);
`
const maqueta = `
  if(acabado<.999){
    vec3 papel=vec3(.934,.88,.752);
    float orientacion=.72+.21*lado.y+.08*lado.x+.04*lado.z;
    vec3 yeso=papel*orientacion;
    float interior=1.-smoothstep(.025,.44,p.y);
    yeso*=1.-.09*interior;
    float frente=smoothstep(limite-.09,limite,p.y);
    yeso=mix(yeso,vec3(.4,.74,.075),frente*.8);
    float barniz=smoothstep(-.17,.22,acabado*1.64-.44-.43*p.y/10.-.014*p.x);
    outgoingLight=mix(yeso,outgoingLight,barniz);
  }
`
const calle = `
  float portal=1.-smoothstep(1.15,2.3,abs(p.x));
  float profundidad=smoothstep(-.35,2.,-p.z);
  float altura=smoothstep(0.,3.1,p.y);
  float contacto=smoothstep(-.3,1.2,p.z);
  float hoja=texture2D(roca,(st+vec2(1.4,.65))*.162).g;
  float sombra=1.-.42*(1.-altura)*(1.-contacto)-.23*smoothstep(.21,.4,hoja)*smoothstep(3.,8.,abs(p.x));
  outgoingLight*=sombra*(1.-.7*profundidad*portal);
  outgoingLight+=vec3(.23,.093,.029)*portal*profundidad*exp(-abs(p.y-3.5)*.91);
  outgoingLight+=vec3(.048,.023,.012)*altura*smoothstep(1.,8.,p.y);
  vec2 arboleda=vec2(p.x+.38*p.y,p.y-.24*p.x);
  float luzArbol=texture2D(roca,(arboleda+vec2(.35*viento,0.))*.085).r;
  outgoingLight*=mix(.72,1.13,smoothstep(.15,.31,luzArbol));
  outgoingLight+=vec3(.44,.26,.125)*smoothstep(5.,11.,p.y)*smoothstep(-1.5,6.,p.x);
  if(materialMide==8.)outgoingLight*=1.04+.095*cos(14.*p.x+.6*p.y+viento*3.);
`
const salon=`
  float borde=max(abs(p.x)/3.,abs(p.z)/6.);
  float luz=pow(.5+.5*cos((p.z+.1)*2.88),3.);
  float pared=smoothstep(.74,.99,borde);
  float techo=smoothstep(2.0,3.82,p.y);
  float sombra=1.-pared*(.53*(1.-smoothstep(.02,1.1,p.y))+.36*techo);
  outgoingLight*=sombra*(.84+.19*luz+.12*irregular);
  outgoingLight+=vec3(.32,.215,.114)*luz*techo*pared;
  if(materialMide==5.) outgoingLight=vec3(1.0,.963,.81);
`

function tipo(nombre) {
  if(/Pendón/.test(nombre))return 8
  if(/Tezontle/.test(nombre))return 1
  if(/Cantera|Basalto|Cal |Cal$|Acera|Calle/.test(nombre))return 2
  if(/Duela|Roble|Madera/.test(nombre))return 3
  if(/Loseta/.test(nombre))return 4
  if(/Cristal ámbar|_Luz/.test(nombre))return 5
  if(/Vidrio/.test(nombre))return 6
  if(/Talavera/.test(nombre))return 7
  return 0
}

export function iluminar(escena,modelo,nombre,roca) {
  const exterior=nombre==='fachada', interior=nombre==='sala'
  const sol=new THREE.DirectionalLight(0xffedd0,exterior?2.48:1.9)
  const cielo=new THREE.HemisphereLight(0xfff5e9,0xe6c2a8,interior?1.74:1.09)
  const relleno=new THREE.DirectionalLight(0xb3c5ff,.56)
  sol.position.set(exterior?-16:-9,exterior?15:23,exterior?18:12)
  relleno.position.set(8,12,-14)
  escena.add(sol,cielo,relleno)
  if (!interior) {
    sol.castShadow=true
    const sombra=sol.shadow
    const tamano=window.innerWidth<760?1024:1536
    sombra.mapSize.set(tamano,tamano)
    sombra.normalBias=.015
    sombra.bias=-.0002
    Object.assign(sombra.camera,{left:-21,right:21,bottom:-20,top:22,near:.5,far:62})
    sombra.camera.updateProjectionMatrix()
  }
  const variables={roca:{value:roca},tarde:{value:0},fiesta:{value:0},
    limite:{value:100},acabado:{value:1},corte:{value:100},viento:{value:0}}
  const acabado=exterior?calle:interior?salon:patio
  const listos=new Set()
  modelo.traverse(m=>{
    if(!m.isMesh)return
    m.receiveShadow=m.castShadow=!interior
    const mat=m.material
    if(listos.has(mat)||mat.isMeshBasicMaterial)return
    listos.add(mat)
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,variables,{materialMide:{value:tipo(mat.name)}})
      shader.vertexShader='varying vec3 lugar; varying vec3 lado; uniform float viento; uniform float materialMide;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',
        `lugar = (modelMatrix * vec4(transformed,1.)).xyz;
        lado = normalize(mat3(modelMatrix)*objectNormal);
        if(materialMide==8.){
          float suelto=clamp((8.04-lugar.y)/3.42,0.,1.);
          transformed.z+=suelto*(.095*sin(lugar.y*4.+viento*7.+lugar.x*3.1)+.06*cos(viento*11.+lugar.x*5.))/max(.00001,length(modelMatrix[2].xyz));
        }
        #include <project_vertex>`)
      shader.fragmentShader=texturas+shader.fragmentShader.replace('#include <opaque_fragment>',
        superficie+acabado+(exterior?'':maqueta)+'\n#include <opaque_fragment>')
    }
    mat.customProgramCacheKey=()=>nombre
  })
  const dia=new THREE.Color(0xfff8e6), oro=new THREE.Color(0xffba72), rosa=new THREE.Color(0xb99ae3)
  const blanco=new THREE.Color(0xf8faff), tarde=new THREE.Color(0xffcb92), noche=new THREE.Color(0x9787ed)
  return (atardecer,coctel,nivel=100,color=1,corte=100,viento=0)=>{
    variables.limite.value=nivel
    variables.acabado.value=color
    variables.corte.value=corte
    variables.viento.value=viento
    if(nombre!=='claustro')return
    variables.tarde.value=atardecer
    variables.fiesta.value=coctel
    sol.color.copy(dia).lerp(oro,atardecer).lerp(rosa,coctel)
    cielo.color.copy(blanco).lerp(tarde,atardecer).lerp(noche,coctel)
    cielo.intensity=1.32-.69*atardecer
    sol.intensity=2.07-1.38*atardecer
    relleno.intensity=.49-.28*atardecer
  }
}
