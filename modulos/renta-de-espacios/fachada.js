import * as THREE from 'three'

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

export async function vestirFachada(modelo,repintar) {
  const logo=new Image()
  logo.src='assets/mide-blanco.svg'
  await logo.decode()
  modelo.updateMatrixWorld(true)
  const marca=texturaMarca(logo)
  modelo.traverse(m=>{
    if(!m.isMesh||!m.material.name.includes('verde MIDE'))return
    // gltfpack elimina los UV sin textura en el GLB. Se reconstruyen sobre los pliegues.
    const posiciones=m.geometry.attributes.position
    const uv=new Float32Array(posiciones.count*2)
    const v=new THREE.Vector3()
    for(let i=0;i<posiciones.count;i++){
      v.fromBufferAttribute(posiciones,i).applyMatrix4(m.matrixWorld)
      uv[i*2]=(v.x-Math.sign(v.x)*3.82)/1.12+.5
      uv[i*2+1]=(v.y-4.62)/3.42
    }
    m.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2))
    m.material.map=marca
    m.material.color.set(0xffffff)
    m.material.side=THREE.DoubleSide
    m.material.needsUpdate=true
  })
  const placa=new THREE.Mesh(new THREE.PlaneGeometry(1.33,1.09),
    new THREE.MeshBasicMaterial({map:texturaMarca(logo,true)}))
  placa.position.set(3.425,2.88,.192)
  modelo.add(placa)

  const patio=new THREE.TextureLoader().load('assets/arcos.webp',repintar)
  patio.colorSpace=THREE.SRGBColorSpace
  const salida=new THREE.Mesh(new THREE.PlaneGeometry(12.3,7.8),
    new THREE.MeshBasicMaterial({map:patio}))
  salida.position.set(0,2.35,-7.5)
  modelo.add(salida)
}
