import * as THREE from 'three'
import {vitrinasMide} from './vitrinas.js?v=12'

import {equiparCalle} from './calle.js?v=12'
import {tacuba} from './tacuba.js?v=13'

export {reflejarCalle,acabados} from './exterior.js?v=13'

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
        ctx.font='400 44px "MIDE Sharp 20", Arial, sans-serif'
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
  // Una malla por diseño. La posición queda registrada al exportar cada
  // hueco de Blender, sin duplicar las medidas ni pintar sobre las puertas.
  materiales.forEach((material,indice)=>{
    const puntos=[],uv=[],caras=[]
    vitrinasMide.forEach(([x,y,z,ancho,alto,lateral],i)=>{
      const esquina=lateral?z>-4:x< -26
      if((esquina?3:(i*7+1)%3)!==indice)return
      const k=puntos.length/3
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const d=(u-.5)*ancho
        puntos.push(x+(lateral?0:d),y+(v-.5)*alto,z+(lateral?d:0))
        uv.push(u,v)
      }
      caras.push(k,k+1,k+2,k+2,k+3,k)
    })
    const geometria=new THREE.BufferGeometry()
    geometria.setAttribute('position',new THREE.Float32BufferAttribute(puntos,3))
    geometria.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geometria.setIndex(caras)
    geometria.computeVertexNormals()
    modelo.add(new THREE.Mesh(geometria,material))
  })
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
    ctx.font='400 25px "MIDE Sharp 20", Arial, sans-serif'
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
  // El zaguán y el patio conservan su cota. La calle y las banquetas
  // vecinas se apoyan en los descansos superiores de las rampas.
  const ciudad=new THREE.Group()
  ciudad.position.y=.68
  modelo.parent.add(ciudad)
  const cielo=tacuba(modelo.parent,ciudad,detalle,sol)
  equiparCalle(ciudad,logo,detalle)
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
      // Paños perpendiculares en los extremos y frontales en el portal.
      const distancia=v.x< -29.57?v.x+30.39:
        Math.abs(v.x)>10?.82-v.z:v.x+(v.x<0?2.62:-3.82)
      uv[i*2]=distancia/1.12+.5
      uv[i*2+1]=(v.y-4.62)/3.42
    }
    m.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2))
    m.material.map=marca
    m.material.color.set(0xffffff)
    m.material.side=THREE.DoubleSide
    // La lona tiene una impresión por cara. Al rodear la esquina el
    // logotipo conserva la orientación de lectura en los dos sentidos.
    m.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 impresion=vMapUv;
        if(!gl_FrontFacing)impresion.x=1.-impresion.x;
        diffuseColor*=texture2D(map,impresion);
      `)
    }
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
  let previoA=-1,previoB=-1
  return (t,segundos=0)=>{
    cielo(t,segundos)
    // El segundo batiente se retrasa por el encuentro de las dos hojas.
    // Una vez que el visitante deja atrás el barrido, se cierran a su espalda.
    const cerrar=suave(t,2.215,2.375)
    const a=suave(t,1.61,1.98)*(1-suave(cerrar,.09,1))
    const b=suave(t,1.68,2.01)*(1-suave(cerrar,0,.91))
    izquierda.rotation.y=angulo*a
    derecha.rotation.y=-angulo*b
    // El movimiento de las hojas sigue siendo continuo. Conservar el mapa de
    // sombras mientras el borde se mueve menos de un texel y fijar los extremos.
    const extremo=(a===0||a===1)&&a!==previoA||(b===0||b===1)&&b!==previoB
    if(!extremo&&Math.max(Math.abs(a-previoA),Math.abs(b-previoB))<.014)return false
    previoA=a
    previoB=b
    return true
  }
}
