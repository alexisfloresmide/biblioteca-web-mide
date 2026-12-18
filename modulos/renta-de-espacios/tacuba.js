import * as THREE from 'three'

// Contexto urbano ilustrativo en segundo plano. Las fachadas distantes
// comparten una sola malla. El inmueble del museo se carga desde Blender.
function contexto(escena,azar){
  const p=[],c=[],indices=[]
  function calle(x0,z0,dx,dz,inicio,fin){
    function lienzo(x,y,w,h,prof,color,gradiente=.98){
      const base=p.length/3
      const col=new THREE.Color(color)
      for(const [u,v] of [[0,0],[w,0],[w,h],[0,h]]){
        p.push(x0+dx*(x+u)-dz*prof,y+v,z0+dz*(x+u)+dx*prof)
        const luz=v?1:gradiente
        c.push(col.r*luz,col.g*luz,col.b*luz)
      }
      indices.push(base,base+1,base+2,base+2,base+3,base)
    }
    for(let inicioX=inicio;inicioX<fin;){
      const pisos=3+Math.floor(azar()*3),ejes=3+Math.floor(azar()*5)
      const ancho=ejes*3.32,alto=pisos*3.58+.82
      const tono=[0xb5a18d,0x927463,0xad9e8d,0x94796c,0x7b645a,0xc1ae93][Math.floor(azar()*6)]
      lienzo(inicioX,-.45,ancho,alto+.45,0,tono,.33)
      lienzo(inicioX,.05,ancho,1.21,.015,0x554539,.5)
      lienzo(inicioX,alto-.4,ancho,.46,.06,0x665546)
      lienzo(inicioX,alto-.22,ancho,.13,.09,0xd7c8b3)
      for(let i=0;i<pisos;i++){
        const y=i*3.58
        lienzo(inicioX,y+3.58,ancho,.18,.051,0x6c5d52)
        lienzo(inicioX,y+3.66,ancho,.10,.07,0xc0b099)
        for(let j=0;j<ejes;j++){
          const x=inicioX+j*3.32+.88
          lienzo(x-.14,y+.42,1.84,2.72,.05,0xbaab94,.53)
          lienzo(x,y+.55,1.55,2.42,.09,0x352f2c)
          for(let k=0;k<=1;k++){
            lienzo(x+.06+k*.743,y+.62,.68,2.28,.14,azar()>.91?0xf8ba80:0x534e49,.21)
          }
          lienzo(x-.19,y+3.08,1.94,.13,.19,0x917d69)
          lienzo(x-.17,y+3.18,1.89,.065,.225,0xcdb99d)
          lienzo(x-.12,y+.42,1.77,.17,.175,0x7e6c5b)
          lienzo(x,y+2.12,1.59,.062,.18,0x373331)
          if(i===1){
            for(let k=0;k<10;k++)lienzo(x-.04+k*.18,y+.65,.034,.96,.42,0x313331)
            lienzo(x-.08,y+1.6,1.73,.07,.45,0x383634)
          }
        }
      }
      inicioX+=ancho
    }
  }
  // Los retornos cierran los dos laterales que se ven en el giro de la esquina.
  calle(-20.11,-.73,-1,0,0,66)
  calle(-20.12,-.75,0,-1,0,36)
  calle(14.1,-25.8,0,-1,0,68)
  calle(14.06,-25.82,-1,0,0,42)
  calle(29,.2,0,1,-94,0)
  calle(4,-53,1,0,0,34)
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))
  g.setIndex(indices)
  escena.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})))
}

// Cada racimo recorta un pequeño grupo de hojas. Los troncos y las ramas
// tienen volumen, con posiciones deterministas al volver a abrir la página.
function arbolado(escena,azar){
  const lienzo=document.createElement('canvas')
  lienzo.width=lienzo.height=256
  const ctx=lienzo.getContext('2d')
  for(let i=0;i<550;i++){
    const angulo=azar()*6.283,r=118*Math.sqrt(azar()),tono=25+Math.floor(azar()*39)
    ctx.fillStyle='hsl('+(58+azar()*37)+',34%,'+tono+'%)'
    ctx.beginPath()
    ctx.ellipse(128+Math.cos(angulo)*r,128+Math.sin(angulo)*r*.82,3+azar()*6,1.5+azar()*2.6,angulo+azar()*2,0,6.284)
    ctx.fill()
  }
  const mapa=new THREE.CanvasTexture(lienzo)
  mapa.colorSpace=THREE.SRGBColorSpace
  const hojas=[],ramas=[]
  const eje=new THREE.Vector3(0,1,0)
  const pieza=new THREE.Object3D()
  function rama(o,d,r,nivel){
    const l=d.length(),p=o.clone().add(d)
    pieza.position.copy(o).addScaledVector(d,.5)
    pieza.scale.set(r,l,r)
    pieza.quaternion.setFromUnitVectors(eje,d.clone().normalize())
    pieza.updateMatrix()
    ramas.push(pieza.matrix.clone())
    if(!nivel){
      for(let k=0;k<6;k++){
        const b=1.62+azar()*1.56
        pieza.scale.set(b,b,1)
        pieza.rotation.set(azar()*2-1,azar()*Math.PI,azar()*3)
        pieza.position.copy(p).add(new THREE.Vector3(azar()-.5,azar()-.5,azar()-.5))
        pieza.updateMatrix()
        hojas.push(pieza.matrix.clone())
      }
    }else for(let i=0;i<3;i++){
      const a=i*2.094+azar()*1.5
      const hijo=new THREE.Vector3(Math.cos(a),.39+azar(),Math.sin(a)).multiplyScalar(.49*l).addScaledVector(d,.33)
      rama(p,hijo,r*.58,nivel-1)
    }
  }
  for(const [x,z,alto] of [[27.95,1.6,4.6],[27.45,-12.5,3.55],[25.18,-31.1,4.1],[17.12,-22.8,4.24],[-19.48,2.2,3.69],[-26,2.1,4.1]]){
    rama(new THREE.Vector3(x,-.20,z),new THREE.Vector3(.11,alto,-.34),.228,4)
  }
  const troncos=new THREE.InstancedMesh(new THREE.CylinderGeometry(.63,1,1,6),new THREE.MeshStandardMaterial({color:0x584335}),ramas.length)
  const copa=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({map:mapa,alphaTest:.42,side:THREE.DoubleSide}),hojas.length)
  ramas.forEach((m,i)=>troncos.setMatrixAt(i,m))
  hojas.forEach((m,i)=>{
    copa.setMatrixAt(i,m)
    const luz=.093+azar()*.17+Math.max(0,m.elements[13]-4)*.059
    copa.setColorAt(i,new THREE.Color(luz*.89,luz*.95,luz*.84))
  })
  escena.add(copa,troncos)
}

export function tacuba(escena){
  let semilla=1517
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223|0)>>>0)/4294967296
  escena.fog=new THREE.Fog(0xf3dfc3,31,85)
  const cielo=new THREE.Mesh(new THREE.SphereGeometry(180,32,16),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec3 rumbo;
      void main(){
        rumbo=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 rumbo;
      void main(){
        vec3 d=normalize(rumbo);
        float y=smoothstep(.0,.72,d.y);
        vec3 c=mix(vec3(1.43,1.23,1.),vec3(.29,.56,.85),y);
        float sol=pow(max(0.,dot(d,normalize(vec3(-.24,.45,-.86)))),17.);
        gl_FragColor=vec4(c+vec3(1.,.68,.35)*sol,1.);
      }`
  }))
  cielo.renderOrder=-6
  escena.add(cielo)
  contexto(escena,azar)
  arbolado(escena,azar)
}
