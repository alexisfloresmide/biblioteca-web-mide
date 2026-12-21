import * as THREE from 'three'

// Interpretación de la membrana y la cercha curva visibles en las fotos del
// Claustro. Las guías descansan en las cornisas, por dentro de los remates.
const {smoothstep:s,lerp,clamp}=THREE.MathUtils
const mitad=11.49, inicio=-11.54, recorrido=23.08, tramos=12
const paso=recorrido/tramos
const flecha=2.39, radio=(mitad**2+flecha**2)/(2*flecha)
const arco=x=>12.95+flecha-radio+Math.sqrt(radio*radio-x*x)

// Un fondo alto por detrás de las guías. Las nubes se desplazan sólo
// al avanzar y la propia tela las oculta conforme se cierra la cubierta.
function cieloPatio(noche){
  const tonos=new Uint8Array(64*64)
  let estado=71
  for(let i=0;i<tonos.length;i++){
    estado=(Math.imul(1664525,estado)+1013904223)>>>0
    tonos[i]=estado>>>24
  }
  const campo=new THREE.DataTexture(tonos,64,64,THREE.RedFormat)
  campo.magFilter=campo.minFilter=THREE.LinearFilter
  campo.wrapS=campo.wrapT=THREE.RepeatWrapping
  campo.needsUpdate=true
  const cielo=new THREE.Mesh(new THREE.PlaneGeometry(96,96),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{noche,campo:{value:campo},t:{value:0},visibilidad:{value:0}},
    vertexShader:`
      varying vec3 rumbo;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        rumbo=p.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*p;
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`
      varying vec3 rumbo;
      uniform float noche,t,visibilidad;
      uniform sampler2D campo;
      float nubes(vec2 p){
        float n=0.,peso=.46;
        for(int i=0;i<5;i++){
          vec2 q=floor(p)+smoothstep(vec2(0.),vec2(1.),fract(p));
          n+=peso*texture2D(campo,(q+.5)/64.).r;
          p=mat2(1.68,1.35,-1.35,1.68)*p;
          peso*=.56;
        }
        return n;
      }
      void main(){
        vec3 d=normalize(rumbo);
        float luz=pow(max(0.,dot(d,normalize(vec3(-.69,.79,-.49)))),6.);
        vec2 p=d.xz/(.1+d.y)*vec2(2.7,4.1)+vec2(.42,-.09)*t;
        float nube=nubes(p);
        float densa=smoothstep(.43,.71,nube);
        vec3 azul=mix(vec3(.13,.276,.51),vec3(.68,.755,.844),1.-d.y);
        vec3 dia=mix(azul,vec3(.84,.848,.871),densa)+vec3(.49,.33,.21)*luz;
        vec3 tarde=mix(vec3(.016,.016,.053),vec3(.127,.089,.138),1.-d.y)
                  +(.026*densa+.048*luz)*vec3(.8,.62,1.);
        vec3 color=mix(dia,tarde,noche)+4.*noche*(1.-noche)*vec3(.6,.23,.11)*luz;
        gl_FragColor=vec4(color,visibilidad);
        #include <colorspace_fragment>
      }`
  }))
  cielo.rotation.x=Math.PI/2
  cielo.position.y=24
  cielo.renderOrder=-5
  return cielo
}

function panos(noche,alfa){
  // Cada vano mantiene un desarrollo de tela casi constante. Si los carros
  // se aproximan, la holgura cuelga de los dos arcos formando un pliegue.
  const geometria=new THREE.PlaneGeometry(mitad*2,1,64,16)
  const puntos=geometria.attributes.position
  for(let i=0;i<puntos.count;i++)puntos.setXYZ(i,puntos.getX(i),arco(puntos.getX(i)),.5-puntos.getY(i))
  const tela=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,transparent:true,forceSinglePass:true,
    uniforms:{noche,alfa,paso:{value:paso}},
    vertexShader:`
      uniform float paso;
      varying vec3 sitio;
      varying vec2 panel;
      varying float tension;
      void main(){
        vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
        float v=position.z;
        float u=uv.x;
        float largo=instanceMatrix[2].z;
        tension=largo/paso;
        float seno=sin(3.14159265*v);
        float holgura=sqrt(max(.0,1.-tension*tension));
        float pliegue=sin(6.2831853*v);
        // En posición recogida la tela cae casi vertical desde cada arco.
        p.z-=holgura*largo*.129*pliegue;
        p.y-=.046+length(vec2(.066,.923*holgura))*seno;
        float extremos=pow(abs(2.*u-1.),8.);
        p.y+=seno*(.008+.035*extremos)*sin(p.x*8.+p.z*2.4)
              +.008*pliegue*sin(3.2*p.x);
        panel=vec2(p.x,v);
        sitio=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float noche,alfa;
      varying vec3 sitio;
      varying vec2 panel;
      varying float tension;
      void main(){
        vec3 p=sitio;
        float v=panel.y, x=panel.x;
        float borde=min(v,1.-v);
        float esquina=pow(abs(x)*.087,4.);
        float costura=abs(fract(x*.385+.5)-.5)*2.6;
        float cinta=1.-smoothstep(.013,.023+fwidth(costura),costura);
        float franja=1.-smoothstep(.018,.033+fwidth(v),borde);
        float seno=sin(3.14159265*v);
        // Luz transmitida por el textil, con menos paso donde se superpone.
        float claro=.29+.71*tension;
        float cavidad=mix(.23+.77*seno,.75+.25*seno,tension);
        float luz=(.89+.11*sin(.34*x+.21*p.z))*(1.-.27*esquina);
        float brillo=pow(max(0.,1.-length((p.xz-vec2(-5.,-2.))*.063)),2.);
        vec3 dia=mix(vec3(.47,.475,.486),vec3(1.12,.942,.723),luz)+brillo*.56;
        float haz=.5+.5*cos(1.0472*(x+p.z));
        vec3 evento=mix(vec3(.095,.095,.17),vec3(.57,.227,.418),
            smoothstep(3.,12.,max(abs(x),abs(p.z)))*(.38+.56*haz));
        vec3 color=mix(dia,evento,noche)*claro*cavidad;
        float fibra=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        float arruga=sin(x*12.+p.z*2.3)*sin(9.*x-6.*v);
        color*=1.-.13*cinta-.19*franja-.021*fibra+.088*esquina*arruga;
        gl_FragColor=vec4(color,alfa);
        #include <colorspace_fragment>
      }`
  })
  const cubiertas=new THREE.InstancedMesh(geometria,tela,tramos)
  cubiertas.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  cubiertas.frustumCulled=false
  return cubiertas
}

// El frente motorizado tiene dos cordones unidos por diagonales. Los arcos
// intermedios y sus carritos se repiten como instancias de una misma pieza.
function perfil(frente){
  const pos=[],normales=[],indices=[]
  function tubo(puntos,r){
    const inicio=pos.length/3
    const eje=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),n=new THREE.Vector3()
    const lados=6
    for(let i=0;i<puntos.length;i++){
      eje.subVectors(puntos[Math.min(i+1,puntos.length-1)],puntos[Math.max(i-1,0)]).normalize()
      u.set(0,0,1).cross(eje).normalize()
      v.crossVectors(eje,u)
      for(let j=0;j<lados;j++){
        const a=j*Math.PI*2/lados
        n.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))
        normales.push(n.x,n.y,n.z)
        n.multiplyScalar(r).add(puntos[i])
        pos.push(n.x,n.y,n.z)
        if(!i)continue
        const a0=inicio+(i-1)*lados+j, a1=inicio+(i-1)*lados+(j+1)%lados
        indices.push(a0,a1,a0+lados,a1,a1+lados,a0+lados)
      }
    }
  }
  const recorrer=(alto,z,total)=>Array.from({length:total+1},(_,i)=>{
    const x=mitad*(i*2/total-1)
    return new THREE.Vector3(x,arco(x)+alto,z)
  })
  if(frente){
    const base=recorrer(-.06,.034,64),tope=recorrer(.375,.034,64)
    tubo(base,.068)
    tubo(tope,.076)
    for(let i=0;i<32;i++){
      const j=2*i
      tubo(i%2?[base[j],tope[j+2]]:[tope[j],base[j+2]],.023)
      if(i%4===0)tubo([base[j],tope[j]],.024)
    }
    tubo([base[64],tope[64]],.024)
  }else tubo(recorrer(-.046,0,64),.039)
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normales,3))
  g.setIndex(indices)
  return g
}

// Paño fijo sobre la cornisa del extremo de recogida.
function testero(){
  const geo=new THREE.PlaneGeometry(2*mitad,1,64,4)
  const {position:p,uv}=geo.attributes
  const colores=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),v=uv.getY(i)
    p.setY(i,lerp(12.49,arco(x),v))
    const luz=.73+.27*Math.sin(v*Math.PI)
    colores.push(luz,luz,luz)
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colores,3))
  const fijo=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true}))
  fijo.position.z=inicio-.07
  return fijo
}

function guias(grupo,metal){
  const partes=[]
  for(const lado of [-1,1]){
    const x=lado*mitad
    // Riel inferior, patín superior y ménsulas ancladas sobre la cornisa.
    partes.push([x,12.69,0,.164,.156,23.47],[x,12.805,0,.088,.074,23.47])
    for(let i=-4;i<=4;i++){
      const z=i*2.882
      partes.push([lado*11.79,12.557,z,.8,.108,.175],
        [lado*12.04,12.455,z,.215,.15,.175])
    }
  }
  partes.push([0,12.486,inicio-.07,2*mitad,.077,.072])
  const riel=new THREE.InstancedMesh(new THREE.BoxGeometry(),metal,partes.length)
  const matriz=new THREE.Matrix4()
  partes.forEach(([x,y,z,w,h,d],i)=>riel.setMatrixAt(i,matriz.makeScale(w,h,d).setPosition(x,y,z)))
  grupo.add(riel)
}

export function crearVelaria(escena){
  const grupo=new THREE.Group()
  grupo.name='Velaria retráctil'
  escena.add(grupo)
  const noche={value:0},alfa={value:1}
  const aluminio=new THREE.MeshStandardMaterial({
    color:0xcac9c3,metalness:.34,roughness:.43,transparent:true
  })
  const acero=new THREE.MeshStandardMaterial({
    color:0x625f59,metalness:.31,roughness:.51,transparent:true
  })
  guias(grupo,acero)
  const fondo=cieloPatio(noche),fijo=testero()
  const lona=panos(noche,alfa)
  const frente=new THREE.Mesh(perfil(true),aluminio)
  const arcos=new THREE.InstancedMesh(perfil(false),aluminio,tramos)
  const carros=new THREE.InstancedMesh(new THREE.BoxGeometry(.217,.17,.146),acero,(tramos+1)*2)
  for(const lote of [arcos,carros]){
    lote.frustumCulled=false
    lote.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  }
  grupo.add(fondo,fijo,lona,frente,arcos,carros)
  const matriz=new THREE.Matrix4()
  let anterior
  return (t,oscuridad=0)=>{
    noche.value=oscuridad
    // Retirar la cubierta cuando ya queda fuera del campo visual y
    // antes de que la cámara atraviese la altura del carril al subir.
    const mostrar=s(t,4.51,4.84)-s(t,8.087,8.182)
    grupo.visible=mostrar>0
    if(!grupo.visible)return
    fondo.visible=t>4.65
    fondo.material.uniforms.t.value=t
    fondo.material.uniforms.visibilidad.value=mostrar*s(t,4.65,4.95)
    // Rebote de luz sobre el aluminio por debajo de la lona translúcida.
    aluminio.emissive.setRGB(.166-.127*oscuridad,.142-.121*oscuridad,.125-.068*oscuridad)
    fijo.material.color.setRGB(.61-.55*oscuridad,.56-.53*oscuridad,.48-.39*oscuridad)
    fijo.material.opacity=aluminio.opacity=acero.opacity=alfa.value=mostrar
    const avance=clamp((t-7.16)/.74,0,1)
    if(avance===anterior)return
    anterior=avance
    let z=inicio
    for(let i=0;i<=tramos;i++){
      carros.setMatrixAt(i*2,matriz.makeTranslation(-mitad,12.914,z))
      carros.setMatrixAt(i*2+1,matriz.makeTranslation(mitad,12.914,z))
      if(i===tramos)break
      arcos.setMatrixAt(i,matriz.makeTranslation(0,0,z))
      // El arrastre comienza junto al frente. Al alcanzar su separación
      // máxima cada pareja de carros transmite la tensión a la siguiente.
      const a=avance*(1+.56)-.56*(1-i/(tramos-1))
      const largo=lerp(.174,paso,s(a,0,1))
      lona.setMatrixAt(i,matriz.makeScale(1,1,largo).setPosition(0,0,z))
      z+=largo
    }
    frente.position.z=z
    for(const lote of [lona,arcos,carros])lote.instanceMatrix.needsUpdate=true
  }
}
