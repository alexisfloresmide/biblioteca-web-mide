import * as THREE from 'three'

import {tacuba} from './tacuba.js?v=4'

function vitrinas(modelo,logo){
  const materiales=[['#d1ef57','#23332d'],['#163850','#a9cc24'],['#9e5a4a','#ffce8e']].map(([acento,fondo],i)=>{
    const c=document.createElement('canvas')
    c.width=256
    c.height=512
    const ctx=c.getContext('2d')
    ctx.fillStyle=fondo
    ctx.fillRect(0,0,256,512)
    ctx.strokeStyle=acento
    ctx.lineWidth=3.5
    for(let j=0;j<22;j++){
      ctx.beginPath()
      ctx.ellipse(66+i*68,293,j*6+7,j*4+3,-.8+j*.023,0,Math.PI*2)
      ctx.stroke()
    }
    ctx.drawImage(logo,28,38,141,44)
    const map=new THREE.CanvasTexture(c)
    map.colorSpace=THREE.SRGBColorSpace
    return new THREE.MeshStandardMaterial({map,roughness:.24,metalness:.17,color:0xf1f1ee})
  })
  const frontal=[[-17.9,.81,.28,3.55],[-14,.70,.94,3.42],[-10.1,.82,.22,3.56],[-5.28,.81,1.01,3.47],
    [5.35,.81,1.01,3.47],[9.77,.72,.88,3.47],[12.64,.75,.26,3.52]]
  const lateral=[[2.01,.84,.16,3.60],[5.81,.77,.51,3.51],[9.19,.71,.66,3.47],[12.82,.77,.49,3.51],
    [16.45,.75,.49,3.51],[20.08,.77,.49,3.51],[23.71,.74,.49,3.51]]
  for(const [i,[x,b,y,h]] of [...frontal,...lateral].entries()){
    if(i%4===1||i===3)continue
    const cuadro=new THREE.Mesh(new THREE.PlaneGeometry(b*1.69,h-y-.3),materiales[(i+1)%3])
    if(i<frontal.length)cuadro.position.set(x,(h+y)/2,-.155)
    else{
      cuadro.position.set(14.418,(h+y)/2,-x-.23)
      cuadro.rotation.y=Math.PI/2
    }
    cuadro.receiveShadow=true
    modelo.add(cuadro)
  }
}

function texturaMarca(logo,placa=false){
  const c=document.createElement('canvas')
  c.width=placa?640:384
  c.height=placa?512:1152
  const ctx=c.getContext('2d')
  if(placa){
    ctx.drawImage(logo,90,120,460,142)
    ctx.globalCompositeOperation='source-in'
    ctx.fillStyle='#22271d'
    ctx.fillRect(0,0,640,512)
    ctx.globalCompositeOperation='destination-over'
    ctx.fillStyle='#dbd6c8'
    ctx.fillRect(0,0,640,512)
    ctx.globalCompositeOperation='source-over'
    ctx.fillStyle='#22271d'
    ctx.font='500 25px Sharp, sans-serif'
    ctx.fillText('Museo Interactivo de Economía',102,345,445)
  }else{
    ctx.fillStyle='#8fc925'
    ctx.fillRect(0,0,384,1152)
    ctx.translate(192,576)
    ctx.rotate(-Math.PI/2)
    ctx.drawImage(logo,-430,-135,860,267)
  }
  const textura=new THREE.CanvasTexture(c)
  textura.colorSpace=THREE.SRGBColorSpace
  textura.anisotropy=4
  return textura
}

export async function vestirFachada(modelo,repintar,patio) {
  const logo=new Image()
  logo.src='assets/mide-blanco.svg'
  await logo.decode()
  modelo.updateMatrixWorld(true)
  tacuba(modelo.parent)
  vitrinas(modelo,logo)
  const marca=texturaMarca(logo)
  modelo.traverse(m=>{
    if(!m.isMesh||!m.material.name.includes('verde MIDE'))return
    // gltfpack elimina los UV sin textura en el GLB. Se reconstruyen sobre los pliegues.
    const posiciones=m.geometry.attributes.position
    const uv=new Float32Array(posiciones.count*2)
    const v=new THREE.Vector3()
    for(let i=0;i<posiciones.count;i++){
      v.fromBufferAttribute(posiciones,i).applyMatrix4(m.matrixWorld)
      const distancia=v.x>14.6?-v.z-4.14:v.x>9?v.x-11.205:v.x-Math.sign(v.x)*3.82
      uv[i*2]=distancia/1.12+.5
      uv[i*2+1]=(v.y-4.62)/3.42
    }
    m.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2))
    m.material.map=marca
    m.material.color.set(0xffffff)
    m.material.side=THREE.DoubleSide
    m.material.needsUpdate=true
  })
  const placa=new THREE.Mesh(new THREE.PlaneGeometry(1.315,1.06),
    new THREE.MeshStandardMaterial({map:texturaMarca(logo,true),roughness:.46,metalness:.12}))
  placa.position.set(3.195,2.88,.162)
  placa.receiveShadow=true
  modelo.add(placa)

  // El umbral se ilumina hasta llenar el encuadre con el papel de la planta baja.
  const salida=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShaderMaterial({
    uniforms:{patio},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D patio;
      varying vec2 p;
      void main(){
        float distancia=length(p);
        float zoom=smoothstep(.2,3.8,7.25+cameraPosition.z);
        float radio=distancia/mix(.15,1.,zoom);
        float r=abs(radio-.45);
        r=min(r,min(abs(radio-.51),min(abs(radio-1.),abs(radio-1.12))));
        float trazo=1.-smoothstep(.005,.005+fwidth(radio),r);
        float guia=sin(24.*atan(p.y,p.x));
        trazo=max(trazo,step(.964,guia)*step(1.,radio)*step(radio,1.1));
        vec3 marfil=vec3(.9131,.8632,.7379);
        vec3 color=mix(marfil,vec3(.045,.086,.032),trazo*zoom);
        color=mix(color,vec3(.23,.49,.047),1.-smoothstep(.058,.072,radio));
        float sol=1.-smoothstep(-2.,2.35,cameraPosition.z);
        vec3 fondo=vec3(.024,.013,.007)+vec3(.046,.015,.004)*cos(p.y*.6);
        vec3 arcos=texture2D(patio,p/9.+.5).rgb;
        fondo+=arcos*1.34*(1.-smoothstep(5.,14.,cameraPosition.z));
        color=mix(fondo,color,sol);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }))
  salida.position.set(0,1.81,-7.25)
  modelo.add(salida)
}
