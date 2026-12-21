import * as THREE from 'three'

import {equiparCalle} from './calle.js?v=8'
import {tacuba} from './tacuba.js?v=8'

export {reflejarCalle,acabados} from './exterior.js?v=8'

function vitrinas(modelo,logo){
  const materiales=[['#d1ef57','#23332d'],['#163850','#a9cc24'],['#eeca87','#226880'],['#323327','#e4e4cd']].map(([acento,fondo],i)=>{
    const c=document.createElement('canvas')
    c.width=256
    c.height=512
    const ctx=c.getContext('2d')
    if(i===3){
      ctx.drawImage(logo,20,225,216,62)
      ctx.globalCompositeOperation='source-in'
      ctx.fillStyle=acento
      ctx.fillRect(0,0,256,512)
      ctx.globalCompositeOperation='source-atop'
      ctx.fillStyle='#75ab22'
      ctx.fillRect(168,210,88,90)
      ctx.globalCompositeOperation='destination-over'
      ctx.fillStyle=fondo
      ctx.fillRect(0,0,256,512)
    }else{
      ctx.fillStyle=fondo
      ctx.fillRect(0,0,256,512)
      ctx.strokeStyle=acento
      ctx.lineWidth=3.5
      for(let j=0;j<22;j++){
        ctx.beginPath()
        ctx.ellipse(66+i*68,293,j*6+7,j*4+3,-.8+j*.023,0,Math.PI*2)
        ctx.stroke()
      }
      if(i!==1)ctx.drawImage(logo,28,38,127,39)
      else{
        ctx.fillStyle=acento
        ctx.textAlign='center'
        ctx.font='400 44px Sharp, sans-serif'
        ctx.fillText('Economía',128,88,224)
        ctx.fillText('para todos',128,133,224)
        ctx.drawImage(logo,75,441,106,33)
      }
    }
    const map=new THREE.CanvasTexture(c)
    map.colorSpace=THREE.SRGBColorSpace
    map.anisotropy=4
    return new THREE.MeshStandardMaterial({name:"Vidrio · vitrina",map,roughness:.24,metalness:.17,color:0xf1f1ee})
  })
  const frontal=[[-17.9,.81,.28,3.55],[-14,.70,.94,3.42],[-10.1,.82,.22,3.56],[-5.28,.81,1.01,3.47],
    [5.35,.81,1.01,3.47],[9.77,.72,.88,3.47],[12.64,.75,.26,3.52]]
  const lateral=[[2.01,.84,.16,3.60],[5.81,.77,.51,3.51],[9.19,.71,.66,3.47],[12.82,.77,.49,3.51],
    [16.45,.75,.49,3.51],[20.08,.77,.49,3.51],[23.71,.74,.49,3.51]]
  for(const [i,[x,b,y,h]] of [...frontal,...lateral].entries()){
    if(i===1||i===3||i===9||i===12)continue
    const cuadro=new THREE.Mesh(new THREE.PlaneGeometry(b*1.69,h-y-.3),materiales[i===6||i===7?3:(i+1)%3])
    if(i<frontal.length)cuadro.position.set(-x,(h+y)/2,-.155)
    else{
      cuadro.position.set(-14.418,(h+y)/2,-x-.23)
      cuadro.rotation.y=-Math.PI/2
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
    ctx.font='400 25px Sharp, sans-serif'
    ctx.letterSpacing='1px'
    ctx.textAlign='center'
    ctx.fillText('Museo Interactivo de Economía',320,345,445)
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

export async function vestirFachada(modelo,patio,detalle,sol) {
  const logo=new Image()
  logo.src='assets/mide-blanco.svg'
  await logo.decode()
  modelo.updateMatrixWorld(true)
  const cielo=tacuba(modelo.parent,detalle,sol)
  equiparCalle(modelo.parent,logo,detalle)
  vitrinas(modelo,logo)
  const marca=texturaMarca(logo)
  modelo.traverse(m=>{
    if(!m.isMesh||!m.material.name.includes('verde MIDE'))return
    // gltfpack elimina los UV sin textura en el GLB. Se reconstruyen entre las barras de cada pendón.
    const posiciones=m.geometry.attributes.position
    const uv=new Float32Array(posiciones.count*2)
    const v=new THREE.Vector3()
    for(let i=0;i<posiciones.count;i++){
      v.fromBufferAttribute(posiciones,i).applyMatrix4(m.matrixWorld)
      const distancia=v.x< -14.6?v.z+4.14:v.x< -9?v.x+11.205:v.x-Math.sign(v.x)*3.82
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

  // El patio entra en el hueco del zaguán con el mismo punto de fuga que la calle.
  const salida=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShaderMaterial({
    uniforms:{patio},
    vertexShader:`
      varying vec4 clip;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        clip=gl_Position;
      }`,
    fragmentShader:`
      uniform sampler2D patio;
      varying vec4 clip;
      void main(){
        vec2 uv=clip.xy/clip.w*.5+.5;
        gl_FragColor=vec4(texture2D(patio,uv).rgb,1.);
        #include <colorspace_fragment>
      }`
  }))
  salida.position.set(0,1.81,-7.25)
  modelo.add(salida)

  const izquierda=modelo.getObjectByName('HojaIzquierda_MIDE')
  const derecha=modelo.getObjectByName('HojaDerecha_MIDE')
  const {smootherstep:suave}=THREE.MathUtils
  const angulo=THREE.MathUtils.degToRad(86)
  let previo
  return t=>{
    cielo(t)
    // El segundo batiente se retrasa por el encuentro de las dos hojas.
    // Una vez que el visitante deja atrás el barrido, se cierran a su espalda.
    const cerrar=suave(t,2.215,2.375)
    const a=suave(t,1.61,1.98)*(1-suave(cerrar,.09,1))
    const b=suave(t,1.68,2.01)*(1-suave(cerrar,0,.91))
    izquierda.rotation.y=angulo*a
    derecha.rotation.y=-angulo*b
    const cambio=previo!==a+b
    previo=a+b
    return cambio
  }
}
