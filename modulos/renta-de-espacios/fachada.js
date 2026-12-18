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

  // El umbral se ilumina hasta llenar el encuadre con el papel de la planta baja.
  const salida=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShaderMaterial({
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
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
        float sol=1.-smoothstep(1.,5.,cameraPosition.z);
        vec3 fondo=vec3(.024,.013,.007)+vec3(.046,.015,.004)*cos(p.y*.6);
        color=mix(fondo,color,sol);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  }))
  salida.position.set(0,1.81,-7.25)
  modelo.add(salida)
}
