import * as THREE from 'three'
import {texturas,superficie,reflejos,tipo} from './texturas.js?v=8'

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

export function iluminar(escena,modelo,nombre,roca,detalle,superficieOptica,muebles,fachada) {
  const exterior=nombre==='fachada', interior=nombre==='sala'
  const sol=new THREE.DirectionalLight(exterior?0xffedd1:0xffe5bd,exterior?5.34:interior?1.08:2.07)
  const cielo=new THREE.HemisphereLight(exterior?0xcde3ff:0xf2f7ff,exterior?0xd7bfa6:0xe7ceb1,exterior?1.83:interior?1.58:1.45)
  const relleno=new THREE.DirectionalLight(0xb3c5ff,exterior?.36:.56)
  if(exterior)sol.position.copy(fachada.sol)
  else sol.position.set(-9,23,12)
  relleno.position.set(8,12,-14)
  escena.add(sol,cielo,relleno)
  if (!interior) {
    sol.castShadow=true
    const sombra=sol.shadow
    const tamano=window.innerWidth<760?(exterior?1536:1024):(exterior?2048:1536)
    sombra.mapSize.set(tamano,tamano)
    sombra.normalBias=.015
    sombra.bias=-.0002
    Object.assign(sombra.camera,{left:-21,right:21,bottom:-20,top:22,near:.5,far:62})
    if(exterior){
      Object.assign(sombra.camera,{left:-45,right:21,bottom:-16,top:33,near:.1,far:96})
      sombra.normalBias=.014
      sombra.bias=-.00011
    }
    sombra.camera.updateProjectionMatrix()
  }
  const variables={pulso:{value:0},...muebles,...fachada?.variables,...superficieOptica,detalle:{value:detalle},roca:{value:roca},tarde:{value:0},fiesta:{value:0},
    limite:{value:100},acabado:{value:1},corte:{value:100},viento:{value:0}}
  const acabado=exterior?fachada.acabado:interior?salon:patio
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
    if(!m.isMesh||m.material.isShaderMaterial)return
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
      shader.fragmentShader=(interior?'uniform sampler2D sombras; uniform vec2 ocupacion;\n':'')+texturas+(fachada?.cabecera||'')+shader.fragmentShader
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n'+(fachada?.superficie||superficie))
        .replace('#include <opaque_fragment>',(exterior?acabado:reflejos+acabado+maqueta)+'\n#include <opaque_fragment>')
    }
    mat.customProgramCacheKey=()=>nombre
  })
  const dia=new THREE.Color(0xfff8e6), oro=new THREE.Color(0xffd69d), rosa=new THREE.Color(0xc792ff)
  const blanco=new THREE.Color(0xf8faff), tarde=new THREE.Color(0xffcb92), noche=new THREE.Color(0xa397ed)
  return (atardecer,coctel,nivel=100,color=1,corte=100,viento=0,segundos=0)=>{
    const maximo=interior?3.61:13.1
    variables.pulso.value=nivel<maximo?Math.sin(Math.PI*nivel/maximo):0
    variables.limite.value=nivel
    variables.acabado.value=color
    variables.corte.value=corte
    variables.viento.value=viento
    if(exterior){
      // El sol pierde un poco de fuerza cuando pasan nubes tenues. El cielo
      // compensa parte de esa caída sin mover ni recalcular las sombras.
      const velo=.029*Math.sin(.43*segundos)+.016*Math.sin(.181*segundos)
      sol.intensity=5.34*(1-velo)
      cielo.intensity=1.83*(1+.31*velo)
      variables.segundos.value=segundos
      return
    }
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
