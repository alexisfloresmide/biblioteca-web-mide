import * as THREE from 'three'
import {texturas,superficie,reflejos,tipo} from './texturas.js?v=7'

const patio=`
  vec2 q=abs(p.xz);
  float radio=max(q.x,q.y);
  float suelo=1.-smoothstep(.01,.11,p.y);
  vec2 modulos=mod(q+3.,6.)-3.;
  float columna=min(length(vec2(modulos.x,q.y-12.)),length(vec2(q.x-12.,modulos.y)));
  float soportal=smoothstep(10.6,14.2,radio);
  float base=1.-smoothstep(.22,1.48,columna);
  float fuente=1.-smoothstep(1.98,2.88,length(q));
  float esquina=smoothstep(10.,13.,min(q.x,q.y));
  float sombra=(1.-.47*soportal)*(1.-.29*esquina)*(1.-suelo*(.6*base+.77*fuente));
  float y=max(p.y,0.);
  vec3 lampara=mix(vec3(1.,.47,.141),vec3(.68,.095,1.),fiesta);
  // Baño de luz rasante localizado en las caras que miran a la luminaria.
  float haz=exp(-max(.0,columna-.33)*max(.0,columna-.33)/(.12+y*.16))*exp(-y*.16);
  float pared=abs(dot(lado.xz,p.xz))/max(.1,radio);
  float incidencia=max(.05,dot(lado,normalize(vec3(-p.x/12.,-y*.29,-p.z/12.))));
  float arcos=exp(-pow(abs(y-5.1)*.49,2.))*(.5+.5*cos(1.0472*(p.x+p.z+3.)));
  float luz=haz*(6.2*incidencia+1.5*pared)+arcos*soportal+smoothstep(7.,10.,y)*.36;
  vec3 dorado=vec3(1.,.47,.16);
  vec3 acento=lampara*luz*(1.-suelo);
  float caida=exp(-abs(radio-9.)*.51);
  float direccion=pow(max(0.,dot(normalize(p.xz),normalize(-ojo.xz))),4.);
  acento+=lampara*suelo*(.18+.38*caida)*(.5+.7*direccion);
  acento+=dorado*exp(-abs(y-4.9)*1.2)*.48*smoothstep(12.5,14.,radio);
  outgoingLight+=tarde*acento*(diffuseColor.rgb+.019);
  outgoingLight*=sombra*(.7+.3*smoothstep(.0,1.6,p.y)+.26*suelo);
  if(materialMide==4.&&p.y<.02&&lado.y>.9){
    // Un acabado mate dispersa el reflejo de las luces en la piedra.
    vec3 destello=textureLod(espejo,reflejada+(grano.gb-.5)*.034,3.3+espesor).rgb;
    outgoingLight+=destello*(.035+.105*fresnel)*sombra;
  }
`
const maqueta = `
  if(acabado<.999){
    vec3 papel=vec3(.934,.88,.752);
    float orientacion=.72+.21*lado.y+.08*lado.x+.04*lado.z;
    vec3 yeso=papel*orientacion;
    float interior=1.-smoothstep(.025,.44,p.y);
    yeso*=1.-.09*interior;
    float frente=smoothstep(nivel-.12,nivel,p.y)*smoothstep(.09,.35,limite);
    yeso=mix(yeso,vec3(.4,.74,.075),frente*.8);
    float barniz=smoothstep(-.31,.31,acabado*1.66-.34-.42*p.y/10.-.014*p.x-.009*p.z);
    outgoingLight=mix(yeso,outgoingLight,barniz);
  }
`
const calle=`
  float portal=1.-smoothstep(1.1,2.3,abs(p.x));
  float profundidad=smoothstep(-.26,1.9,-p.z);
  float contacto=1.-smoothstep(-.16,1.25,p.z);
  vec2 ramas=n.y>.68?p.xz:vec2(st.x+.63*p.y,p.y-.32*st.x);
  float follaje=texture2D(detalle,ramas*.043).b+.56*texture2D(detalle,ramas*.13).b;
  float proyectado=smoothstep(.55,.72,follaje)*smoothstep(1.,6.,p.y+.6*abs(p.x));
  float sombra=(1.-.41*contacto*(1.-smoothstep(.025,1.41,p.y)))*(1.-.49*proyectado);
  outgoingLight*=sombra*(1.-.72*profundidad*portal);
  outgoingLight+=vec3(.052,.029,.017)*profundidad*portal*exp(-abs(p.y-3.42)*1.6);
  outgoingLight+=vec3(.09,.055,.037)*smoothstep(5.,12.,p.y)*smoothstep(-3.,8.,p.x);
  if(materialMide==8.)outgoingLight=outgoingLight*.85+diffuseColor.rgb*.265;
  if(profundidad>.01&&portal>0.){
    float tramo=min(abs(p.z+2.7),abs(p.z+4.75));
    float distancia=length(vec3(p.x,p.y-3.71,tramo));
    outgoingLight+=vec3(1.,.59,.24)*(.07*diffuseColor.rgb/(.035+distancia*distancia)
      +max(0.,.89-1.25*distancia)*.158);
    if(distancia<.125&&p.y<3.78)outgoingLight+=vec3(1.95,1.05,.35);
  }
`

const salon=`
  float borde=max(abs(p.x)/3.,abs(p.z)/6.);
  float y=p.y;
  float focos=pow(.5+.5*cos((p.z+.1)*2.88),3.);
  float pared=smoothstep(.81,.997,borde);
  float techo=smoothstep(1.6,3.82,y);
  float esquina=smoothstep(1.94,3.,abs(p.x))*smoothstep(4.6,6.,abs(p.z));
  float sombra=1.-pared*(.43*(1.-smoothstep(.0,.84,y))+.44*techo);
  float rebote=.18*(1.-smoothstep(.25,2.3,y));
  outgoingLight*=sombra*(1.-.38*esquina)*(.83+.19*focos+.07*irregular+rebote);
  if(materialMide==9.||materialMide==3.){
    outgoingLight+=vec3(.28,.23,.165)*focos*techo*pared*(1.-.73*esquina);
  }
  if(materialMide==10.){
    vec2 contacto=texture2D(sombras,vec2(.5+p.x/6.,.5+p.z/12.)).rg;
    float peso=dot(contacto,smoothstep(vec2(.12),vec2(1.),ocupacion));
    outgoingLight*=clamp(1.-1.07*peso,.085,1.);
  }
  if(materialMide==5.) outgoingLight=mix(vec3(.63,.61,.58),vec3(2.35,2.14,1.94),smoothstep(10.58,10.92,viento));
`

export function iluminar(escena,modelo,nombre,roca,detalle,superficieOptica,muebles) {
  const exterior=nombre==='fachada', interior=nombre==='sala'
  const sol=new THREE.DirectionalLight(0xffe5bd,exterior?3.85:interior?1.08:2.07)
  const cielo=new THREE.HemisphereLight(0xf2f7ff,0xe7ceb1,interior?1.58:1.45)
  const relleno=new THREE.DirectionalLight(0xb3c5ff,.56)
  sol.position.set(exterior?-18:-9,exterior?12:23,exterior?15:12)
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
  const variables={pulso:{value:0},...muebles,...superficieOptica,detalle:{value:detalle},roca:{value:roca},tarde:{value:0},fiesta:{value:0},
    limite:{value:100},acabado:{value:1},corte:{value:100},viento:{value:0}}
  const acabado=exterior?calle:interior?salon:patio
  // En los batientes la veta pertenece a la hoja y gira con ella.
  if(exterior)for(const id of ['HojaIzquierda_MIDE','HojaDerecha_MIDE']){
    modelo.getObjectByName(id)?.traverse(m=>{
      if(!m.isMesh||tipo(m.material.name)!==3)return
      m.material=m.material.clone()
      m.material.defines={...m.material.defines,CARPINTERIA:1}
    })
  }
  const listos=new Set()
  modelo.traverse(m=>{
    if(!m.isMesh)return
    m.castShadow=!interior
    m.receiveShadow=!interior&&tipo(m.material.name)!==8
    const mat=m.material
    if(listos.has(mat)||mat.isMeshBasicMaterial)return
    listos.add(mat)
    const preparar=mat.onBeforeCompile
    mat.onBeforeCompile=shader=>{
      preparar.call(mat,shader)
      Object.assign(shader.uniforms,variables,{materialMide:{value:tipo(mat.name)}})
      shader.vertexShader='varying vec3 lugar; varying vec3 lado; varying vec3 coordenada;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',
        `#ifdef USE_INSTANCING
          lugar = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
        #else
          lugar = (modelMatrix * vec4(transformed,1.)).xyz;
        #endif
        lado = inverseTransformDirection(transformedNormal,viewMatrix);
        #ifdef CARPINTERIA
          coordenada = transformed*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
        #else
          coordenada = lugar;
        #endif
        #include <project_vertex>`)
      shader.fragmentShader=(interior?'uniform sampler2D sombras; uniform vec2 ocupacion;\n':'')+texturas+shader.fragmentShader
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n'+superficie)
        .replace('#include <opaque_fragment>',reflejos+acabado+(exterior?'':maqueta)+'\n#include <opaque_fragment>')
    }
    mat.customProgramCacheKey=()=>nombre
  })
  const dia=new THREE.Color(0xfff8e6), oro=new THREE.Color(0xffd69d), rosa=new THREE.Color(0xc792ff)
  const blanco=new THREE.Color(0xf8faff), tarde=new THREE.Color(0xffcb92), noche=new THREE.Color(0xa397ed)
  return (atardecer,coctel,nivel=100,color=1,corte=100,viento=0)=>{
    const maximo=interior?3.61:13.1
    variables.pulso.value=nivel<maximo?Math.sin(Math.PI*nivel/maximo):0
    variables.limite.value=nivel
    variables.acabado.value=color
    variables.corte.value=corte
    variables.viento.value=viento
    if(nombre!=='claustro')return
    variables.tarde.value=atardecer
    variables.fiesta.value=coctel
    sol.color.copy(dia).lerp(oro,atardecer).lerp(rosa,coctel)
    cielo.color.copy(blanco).lerp(tarde,atardecer).lerp(noche,coctel)
    cielo.intensity=1.4-.97*atardecer
    sol.intensity=2.07-1.22*atardecer
    relleno.intensity=.49-.28*atardecer
  }
}
