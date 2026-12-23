import * as THREE from 'three'
import {vecinos} from './vecinos.js?v=12'
import {arbolado} from './arbolado.js?v=13'
import {vuelo} from './brisa.js?v=13'

export function tacuba(escena,ciudad,detalle,sol){
  let semilla=1517
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223|0)>>>0)/4294967296
  escena.fog=new THREE.Fog(0xb1c5d6,36,121)

  vecinos(ciudad,detalle)
  const moverRamas=arbolado(ciudad,azar,detalle,sol)
  const pasar=vuelo(escena)

  // Un solo canal de ruido repetible. El mismo campo alimenta dos capas
  // a distinta altura y sólo se evalúa en los huecos entre árboles y azoteas.
  semilla=9419
  const datos=new Uint8Array(128*128)
  for(let i=0;i<datos.length;i++)datos[i]=azar()*256
  const ruido=new THREE.DataTexture(datos,128,128,THREE.RedFormat)
  ruido.wrapS=ruido.wrapT=THREE.RepeatWrapping
  ruido.magFilter=ruido.minFilter=THREE.LinearFilter
  ruido.needsUpdate=true
  const avance={value:0}
  const cielo=new THREE.Mesh(new THREE.SphereGeometry(180,32,16),new THREE.ShaderMaterial({
    uniforms:{ruido:{value:ruido},avance,sol:{value:sol}},
    side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec3 rumbo;
      void main(){
        rumbo=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`
      varying vec3 rumbo;
      uniform sampler2D ruido;
      uniform float avance;
      uniform vec3 sol;
      float valor(vec2 p){
        vec2 f=fract(p);
        return texture2D(ruido,(floor(p)+f*f*(3.-2.*f)+.5)/128.).r;
      }
      float nubes(vec2 p){
        mat2 giro=mat2(1.64,1.23,-1.23,1.64);
        float a=.403*valor(p);
        p=giro*p; a+=.245*valor(p);
        p=giro*p; a+=.152*valor(p);
        p=giro*p; a+=.104*valor(p);
        p=giro*p; a+=.06*valor(p);
        return a+.036*valor(giro*p);
      }
      void main(){
        vec3 d=normalize(rumbo);
        float altura=max(d.y,0.);
        float halo=pow(max(0.,dot(d,normalize(sol))),8.);
        vec3 aire=mix(vec3(.97,.915,.82),vec3(.095,.283,.576),smoothstep(-.06,.49,altura));
        aire+=vec3(.37,.245,.12)*halo;
        vec2 plano=d.xz/(.12+altura);
        vec2 viento=vec2(.23,-.06)*avance;
        float velo=nubes(plano*vec2(1.5,5.5)+viento*.56+17.);
        aire+=vec3(.185,.17,.154)*smoothstep(.46,.78,velo);

        vec2 p=plano*2.65+viento;
        float masa=nubes(p);
        float sombra=nubes(p+vec2(.06,-.11));
        float luz=clamp(.55+2.8*(masa-sombra)-.96*(masa-.51),0.,1.);
        vec3 nube=mix(vec3(.41,.52,.67),vec3(1.76,1.34,.985),luz);
        nube+=vec3(.32,.19,.08)*halo;
        float densidad=smoothstep(.504,.62,masa)*smoothstep(.06,.3,altura);
        gl_FragColor=vec4(mix(aire,nube,densidad),1.);
      }`
  }))
  cielo.layers.set(1)
  cielo.renderOrder=100
  escena.add(cielo)
  return (t,segundos)=>{
    avance.value=t+.021*segundos
    moverRamas(segundos)
    pasar(segundos)
  }
}
