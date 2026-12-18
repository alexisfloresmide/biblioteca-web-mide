import * as THREE from 'three'
import {espacios} from './espacios.js?v=6'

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
  uniform float trazo,piso,intensidad,foco,volumen,anillos;
  const vec2 escala=vec2(1.,.63636);
  const vec3 tinta=vec3(.024,.054,.035);
  const vec3 hoja=vec3(.9131,.8632,.7379);
  const vec3 lima=vec3(.26,.53,.035);
  float borde(float d){
    return 1.-smoothstep(.00047,.00052+fwidth(d),abs(d));
  }
  float plano(sampler2D textura,vec2 uv){
    float dentro=step(0.,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    return texture2D(textura,vec2(uv.x,1.-uv.y)).a*dentro;
  }
  // En el paso al tercer piso se ven las dos plantas superpuestas en perspectiva.
  // A ambos extremos la proyección recupera las coordenadas del plano original.
  vec2 lamina(vec2 uv,float nivel,float giro){
    vec2 p=(uv-.5)*escala;
    p.y-=(piso-nivel)*giro*.37;
    p.x+=.24*p.y*giro;
    p/=1.-giro*vec2(.133,.53);
    p.y-=p.x*.136*giro;
    return p/escala+.5;
  }
  void main(){
    vec2 uv=papelUV;
    vec2 d=abs(uv-zona.xy)/zona.zw;
    float caja=max(d.x,d.y);
    vec2 relativo=(uv-zona.xy)*escala;
    float radio=length(relativo);
    vec2 cuadros=uv*vec2(34.,21.63636);
    vec2 f=abs(fract(cuadros-.5)-.5)/max(fwidth(cuadros),vec2(.0001));
    float cuadricula=1.-min(min(f.x,f.y),1.);
    vec3 fondo=hoja;
    float muestra=1.-smoothstep(trazo,trazo+.089,radio);
    float destacada=1.-smoothstep(.495,.505,caja);
    float giro=sin(piso*3.141593);
    vec2 inferior=lamina(uv,0.,giro),superior=lamina(uv,1.,giro);
    float p0=plano(baja,inferior)*(1.-smoothstep(.42,1.,piso));
    float p1=plano(alta,superior)*smoothstep(0.,.58,piso);
    float linea=max(p0,p1);
    vec3 color=mix(fondo,tinta,cuadricula*.074*(1.-smoothstep(.35,.86,length(uv-.5))));
    float sombra=length(max(d-vec2(.54,.59),0.));
    color*=1.-.21*volumen*exp(-5.5*sombra);
    color=mix(color,lima,.59*destacada*foco);
    color=mix(color,tinta,linea);
    // El levantamiento se lee en las esquinas y después en los alzados.
    float canto=min(abs(d.x-.517),abs(d.y-.517));
    float marcas=borde(canto*.16)*smoothstep(.34,.46,min(d.x,d.y))*(1.-step(.577,caja));
    color=mix(color,vec3(.09,.25,.012),marcas*foco);
    float onda=(borde(radio-trazo)*.69+borde(radio-trazo+.004)*.28)*(1.-smoothstep(.7,1.2,trazo));
    color=mix(color,lima,onda);
    if(giro>.0001){
      vec2 q=abs(superior-.5);
      float marco=max(q.x,q.y);
      float tapa=(1.-smoothstep(.51,.525,marco))*giro*smoothstep(.0,.46,piso);
      color=mix(color,mix(hoja,tinta,p1),tapa*.92);
      color=mix(color,lima,giro*borde((marco-.513)*.4)*.68);
      vec2 centro=mix(vec2(.677,.489),vec2(.902,.915),piso);
      float marca=length((mix(inferior,superior,piso)-centro)*escala);
      color=mix(color,lima,giro*(1.-smoothstep(.006,.009,marca)));
    }
    color=mix(fondo,color,muestra*intensidad);
    if(anillos>0.){
      float r=radio*93.02;
      float anillo=max(max(borde((r-1.7)*.019),borde((r-1.46)*.019)),borde((r-.49)*.017));
      color=mix(color,tinta,anillo*anillos);
      color=mix(color,lima,anillos*(1.-smoothstep(.055,.09,r)));
    }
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
    piso:{value:0},trazo:{value:0},intensidad:{value:1},foco:{value:0},volumen:{value:0},anillos:{value:0}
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

  const nivel={value:0}, tinta={value:1}, pulso={value:0}
  const trazos=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{nivel,tinta,pulso},
    vertexShader:`
      varying float altura;
      uniform float pulso;
      void main(){
        vec3 p=position/1500.;
        altura=p.y-(p.x*.103+p.z*.091)*pulso;
        vec4 vista=modelViewMatrix*vec4(p,1.);
        // Separar la tinta 12 mm de su muro, independientemente del zoom.
        vista.xyz*=1.-.012/max(.06,-vista.z);
        gl_Position=projectionMatrix*vista;
      }`,
    fragmentShader:`
      varying float altura;
      uniform float tinta,nivel;
      void main(){
        float delta=altura-nivel;
        float avance=1.-smoothstep(.12,1.1,delta);
        if(avance<.003)discard;
        vec3 borde=mix(vec3(.016,.052,.028),vec3(.19,.46,.012),smoothstep(-.38,.18,delta));
        gl_FragColor=vec4(borde,tinta*avance);
        #include <colorspace_fragment>
      }`
  }))
  trazos.frustumCulled=false
  trazos.renderOrder=2
  fetch('assets/'+nombre+'.bin?v=6').then(r=>{
    if(!r.ok)throw Error(r.status)
    return r.arrayBuffer()
  }).then(datos=>{
    trazos.geometry.setAttribute('position',new THREE.BufferAttribute(new Int16Array(datos),3))
    escena.add(trazos)
    redibujar()
  }).catch(()=>{/* El relieve puede dibujarse aun sin los trazos finos. */})

  return (t,construccion,color)=>{
    const regreso=t<3
    controles.piso.value=s(t,8.35,8.84)
    controles.trazo.value=.024+1.3*s(t,2.692,3.006)
    controles.anillos.value=s(t,2.625,2.708)-s(t,2.76,2.968)
    controles.foco.value=(salon?s(t,8.74,8.98):s(t,2.79,3.005)-s(t,8.16,8.35))*(1-s(construccion,.16,.84))
    controles.volumen.value=construccion
    controles.intensidad.value=regreso?1-s(construccion,.1,.65):1-.83*s(construccion,.18,.96)-.17*s(color,0,.41)
    pagina.visible=controles.intensidad.value>.001
    nivel.value=construccion*(salon?3.61:13.1)
    pulso.value=Math.sin(construccion*Math.PI)
    tinta.value=(1-s(color,0,.76))*s(construccion,0,.066)
    trazos.visible=tinta.value>.001
    return nivel.value
  }
}

export function sobrePlano(salon,t,w,h,marco){
  const zona=salon?sala:patio
  const ancho=(salon?12:24)/zona[2]
  const interpolar=salon?1-s(t,8.64,8.966):s(t,8.035,8.449)
  const tamano=mix(marco[2],Math.min(w<=h?.86:.72,1.07*h/w),interpolar)
  const recorrido=s(t,2.697,2.964)
  const centro=mix(.5,mix(marco[0],.5,interpolar)+(zona[0]-.5)*tamano,recorrido)
  const altura=mix(.5,mix(marco[1],.5,interpolar)+(zona[1]-.5)*tamano*alto*w/h,recorrido)
  return {centro,altura,ancho:ancho/tamano}
}

// Las cotas se trazan en píxeles entre dos puntos de la maqueta. Así el tipo
// mantiene su tamaño mientras gira el modelo, incluso al invertir el recorrido.
export function acotar(canvas){
  const ns='http://www.w3.org/2000/svg'
  const capa=document.createElementNS(ns,'svg')
  capa.classList.add('cotas')
  capa.setAttribute('aria-hidden','true')
  const reglas=[0,1].map(()=>{
    const g=document.createElementNS(ns,'g')
    const trazo=document.createElementNS(ns,'path')
    const texto=document.createElementNS(ns,'text')
    g.append(trazo,texto)
    capa.append(g)
    return {g,trazo,texto}
  })
  canvas.after(capa)
  const medidas=Object.values(espacios).map(({lados})=>lados.split(' × ').map(parseFloat))
  return (camara,t,w,h)=>{
    const sala=t>9
    const abrir=s(t,3.48,3.87)-s(t,4.073,4.248)+s(t,7.832,7.98)-s(t,8.025,8.211)
      +s(t,9.54,9.89)-s(t,10.058,10.236)
    capa.style.opacity=abrir
    if(!abrir)return
    const [largo,corto]=medidas[+sala]
    const x=Math.sign(camara.position.x),z=Math.sign(camara.position.z)
    function proyectar(a,b){
      const p=new THREE.Vector3(a,sala?-.09:-.52,b).project(camara)
      return new THREE.Vector2((.5+.5*p.x)*w,(.5-.5*p.y)*h)
    }
    const centro=proyectar(0,0)
    function regla(i,a,b,metros){
      const {g,trazo,texto}=reglas[i]
      const d=b.clone().sub(a)
      const longitud=d.length()
      const medio=a.clone().lerp(b,.5)
      const normal=new THREE.Vector2(-d.y,d.x).normalize()
      if(normal.dot(medio.clone().sub(centro))<0)normal.negate()
      medio.addScaledVector(normal,w<=h?13:19)
      let angulo=Math.atan2(d.y,d.x)*180/Math.PI
      if(angulo>90)angulo-=180
      if(angulo< -90)angulo+=180
      const visible=s(longitud,69,89)*s(medio.y,12,29)*(1-s(medio.y,h*.72,h*.82))
      const mitad=longitud*.5*abrir
      const margen=metros<10?21:metros<20?24:30
      const r=Math.min(mitad,margen)
      g.setAttribute('transform','translate('+medio.x+' '+medio.y+') rotate('+angulo+')')
      g.style.opacity=visible
      trazo.setAttribute('d','M-'+mitad+' -4v8m0 -4H-'+r+' M'+mitad+' -4v8m0 -4H'+r)
      texto.style.opacity=s(abrir,.6,1)
      const dato='≈ '+metros+' m'
      if(texto.textContent!==dato)texto.textContent=dato
    }
    const borde=sala?6.16:16
    regla(0,proyectar(-corto/2,z*borde),proyectar(corto/2,z*borde),corto)
    if(sala)regla(1,proyectar(x*3.15,-largo/2),proyectar(x*3.15,largo/2),largo)
    else reglas[1].g.style.opacity=0
  }
}
