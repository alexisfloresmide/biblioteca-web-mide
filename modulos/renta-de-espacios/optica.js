import * as THREE from 'three'

// Oclusión a partir de la profundidad de la toma. Las distancias se miden en
// metros en la cámara, incluso cuando se encuadra con un objetivo descentrado.
const vertice=`
  varying vec2 uvPantalla;
  void main(){
    uvPantalla=position.xy*.5+.5;
    gl_Position=vec4(position.xy,0.,1.);
  }`

const oclusion=`
  varying vec2 uvPantalla;
  uniform sampler2D profundidad;
  uniform sampler2D color;
  uniform mat4 inversa;
  uniform vec2 pixel;
  uniform float escala;
  uniform float radio;
  vec3 posicion(vec2 uv){
    float d=texture2D(profundidad,uv).r;
    vec4 punto=inversa*vec4(uv*2.-1.,d*2.-1.,1.);
    return punto.xyz/punto.w;
  }
  vec3 lado(vec2 uv,vec2 paso, vec3 centro){
    vec3 a=posicion(uv+paso)-centro;
    vec3 b=centro-posicion(uv-paso);
    return abs(a.z)<abs(b.z)?a:b;
  }
  void main(){
    vec2 uv=(floor(uvPantalla/pixel)+.5)*pixel;
    vec3 p=posicion(uv);
    vec3 luz=texture2D(color,uvPantalla).rgb;
    float pico=max(luz.r,max(luz.g,luz.b));
    vec3 altas=luz*smoothstep(.68,1.65,pico);
    float suma=0.;
    if(p.z> -64. && radio>0.){
      vec3 n=normalize(cross(lado(uv,vec2(pixel.x,0.),p),lado(uv,vec2(0.,pixel.y),p)));
      float angulo=6.28318*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      vec2 dir=vec2(cos(angulo),sin(angulo));
      float tam=clamp(-escala*radio/p.z,5.,118.);
      for(int i=0;i<16;i++){
        float k=(float(i)+.5)/16.;
        vec2 paso=floor(dir*(2.+k*k*tam)+.5)*pixel;
        vec3 delta=posicion(uv+paso)-p;
        float d=length(delta);
        float coseno=dot(n,delta)/max(.0001,d);
        suma+=max(0.,coseno-.078)*(1.-smoothstep(.01,radio,d));
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
    }
    gl_FragColor=vec4(min(altas,vec3(4.))*.25,max(.13,1.-suma*.172));
  }`

const revelar=`
  varying vec2 uvPantalla;
  uniform sampler2D color;
  uniform sampler2D profundidad;
  uniform sampler2D contacto;
  uniform vec2 pixel;
  uniform float fuerza;
  uniform float noche;
  uniform float carta;
  uniform sampler2D toma;
  uniform float barrido,empalme;
  uniform vec2 foco;
  void main(){
    vec2 uv=uvPantalla;
    vec3 rgb=texture2D(color,uv).rgb;
    if(fuerza>0.){
      float z=1.-texture2D(profundidad,uv).r;
      float suma=0.,peso=.0001;
      vec3 brillo=vec3(0.);
      for(int i=0;i<9;i++){
        vec2 delta=vec2(float(i%3)-1.,float(i/3)-1.);
        vec2 p=uv+pixel*delta*2.3;
        float d=1.-texture2D(profundidad,p).r;
        float w=.05+.95/(1.+75.*abs(z-d)/max(z,.0001));
        vec4 vecino=texture2D(contacto,p);
        suma+=vecino.a*w;
        peso+=w;
        brillo+=vecino.rgb+texture2D(contacto,uv+pixel*delta*6.2).rgb*.52;
      }
      vec3 conSombra=rgb*mix(1.,suma/peso,.94);
      // Una curva suave conserva los blancos de la cantera y la intensidad de las bombillas.
      vec3 x=max(vec3(0.),conSombra+brillo*.105);
      vec3 altas=max(vec3(0.),x-.64);
      x=min(vec3(.64),x)+altas/(1.+altas*2.66);
      float b=dot(x,vec3(.2126,.7152,.0722));
      x=mix(vec3(b),x,1.035);
      x=pow(max(x,vec3(0.)),vec3(1.042+noche*.026));
      x*=1.-(.17+.06*noche)*dot(uv-.5,uv-.5);
      x+=vec3(.0016,.0019,.0025)*noche;
      rgb=mix(rgb,x,fuerza);
    }else if(carta>0.){
      rgb*=mix(1.,texture2D(contacto,uv).a,carta*.25);
    }
    if(barrido>0.||empalme>0.){
      vec3 anterior=sRGBTransferEOTF(texture2D(toma,uv)).rgb;
      // El proyector cambia el montaje con una onda de luz desde el escenario.
      // Las dos tomas usan exactamente la misma óptica, posición y escala.
      if(barrido>0.){
        vec2 d=uv-foco;
        float r=length(d*vec2(.72,1.))-.09*d.y;
        float frente=barrido*1.58-.21-r;
        float mezcla=smoothstep(-.17,.17,frente);
        rgb=mix(anterior,rgb,mezcla);
        rgb+=vec3(.085,.055,.022)*(1.-smoothstep(.0,.14,abs(frente)));
      }else rgb=mix(rgb,anterior,empalme);
    }
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
  }`

function pasada(fragmentShader,uniforms){
  const plano=new THREE.BufferGeometry()
  plano.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const malla=new THREE.Mesh(plano,new THREE.ShaderMaterial({
    uniforms,vertexShader:vertice,fragmentShader,depthTest:false,depthWrite:false
  }))
  malla.frustumCulled=false
  return malla
}

export function optica(renderer,camara){
  const gl=renderer.getContext()
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const tipo=hdr?THREE.HalfFloatType:THREE.UnsignedByteType
  const muestras=gl.getInternalformatParameter(gl.RENDERBUFFER,hdr?gl.RGBA16F:gl.RGBA8,gl.SAMPLES)
  const escena=new THREE.WebGLRenderTarget(1,1,{
    type:tipo,depthTexture:new THREE.DepthTexture(1,1),samples:muestras.includes(4)?4:0
  })
  const sombra=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false})
  const reflejo=new THREE.WebGLRenderTarget(1,1,{type:tipo,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter})
  const pantalla=new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  const reflejada=camara.clone()
  reflejada.matrixAutoUpdate=false
  const alto=new THREE.Matrix4(),invertir=new THREE.Matrix4().makeScale(1,-1,1)
  const tamano=new THREE.Vector2()
  const superficie={espejo:{value:null},resolucionMide:{value:tamano},planoReflejo:{value:-100.}}
  const u={
    color:{value:escena.texture},profundidad:{value:escena.depthTexture},
    contacto:{value:sombra.texture},inversa:{value:camara.projectionMatrixInverse},
    pixel:{value:new THREE.Vector2()},radio:{value:0},escala:{value:0},
    toma:{value:null},barrido:{value:0},empalme:{value:0},foco:{value:new THREE.Vector2()},
    fuerza:{value:0},noche:{value:0},carta:{value:0}
  }
  const contacto=pasada(oclusion,u),acabado=pasada(revelar,u)
  function encuadrar(){
    const {x:w,y:h}=renderer.getDrawingBufferSize(tamano)
    escena.setSize(w,h)
    sombra.setSize(Math.ceil(w/2),Math.ceil(h/2))
    const f=Math.min(.55,820/w,820/h)
    reflejo.setSize(Math.ceil(w*f),Math.ceil(h*f))
    u.pixel.value.set(1/w,1/h)
  }
  const punto=new THREE.Vector3()
  function mostrar(mundo,nombre,color,noche,copia=null,barrido=0,empalme=0){
    u.toma.value=copia
    u.barrido.value=barrido
    u.empalme.value=empalme
    if(barrido){
      punto.set(0,2.174,-4.824*1.2).project(camara)
      u.foco.value.set(.5+.5*punto.x,.5+.5*punto.y)
    }
    const sala=nombre==='sala', exterior=nombre==='fachada'
    const brillo=THREE.MathUtils.smoothstep(color,.18,.92)
    // La cámara virtual bajo el espejo conserva el punto de fuga de la real.
    // El material descarta la geometría bajo la duela o bajo la lámina de agua.
    superficie.espejo.value=null
    if(!exterior&&brillo>.01){
      const y=sala?.012:.531
      alto.copy(invertir).setPosition(0,2*y,0)
      reflejada.matrix.multiplyMatrices(alto,camara.matrixWorld).multiply(invertir)
      reflejada.matrixWorldNeedsUpdate=true
      reflejada.projectionMatrix.copy(camara.projectionMatrix)
      reflejada.projectionMatrix.elements[9]*=-1
      reflejada.projectionMatrixInverse.copy(reflejada.projectionMatrix).invert()
      superficie.planoReflejo.value=y+.006
      renderer.setRenderTarget(reflejo)
      renderer.render(mundo,reflejada)
      superficie.planoReflejo.value=-100
      superficie.espejo.value=reflejo.texture
    }
    renderer.setRenderTarget(escena)
    renderer.render(mundo,camara)
    u.radio.value=sala?.44:exterior?.54:1.04
    u.escala.value=.5*tamano.y*camara.projectionMatrix.elements[5]
    u.fuerza.value=brillo
    u.noche.value=noche
    u.carta.value=1-brillo
    renderer.setRenderTarget(sombra)
    renderer.render(contacto,pantalla)
    renderer.setRenderTarget(null)
    renderer.render(acabado,pantalla)
  }
  // Compilar las mismas variantes que usará el dibujo en el búfer lineal.
  function compilar(mundo){
    renderer.setRenderTarget(escena)
    try{return renderer.compileAsync(mundo,camara)}
    finally{renderer.setRenderTarget(null)}
  }
  return {mostrar,encuadrar,compilar,superficie}
}
