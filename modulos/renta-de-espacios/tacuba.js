import * as THREE from 'three'
import {vecinos} from './vecinos.js?v=7'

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
      const pisos=3+Math.floor(azar()*3),ejes=Math.min(3+Math.floor(azar()*5),Math.floor((fin-inicioX+.001)/3.32))
      if(!ejes)break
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
  // Fondo de Bolívar y de la calle de Tacuba. La esquina de Allende
  // y su retorno sobre la acera norte enmarcan el retroceso de la cámara.
  calle(-14.12,-25.8,0,1,-66.4,0)
  calle(-14.06,-25.82,1,0,0,42)
  calle(-29.1,-27,0,-1,0,66.4)
  calle(-36,-68,1,0,0,36)
  calle(72,-2,0,1,0,27)
  calle(56,-.4,1,0,0,24)
  calle(-70,-.3,1,0,0,27)
  calle(-4.3,15.3,-1,0,-56.44,0)
  calle(-4.31,15.3,0,1,0,35)
  calle(-29,15.3,-1,0,0,32)
  calle(-29,15.3,0,-1,-31,0)
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))
  g.setIndex(indices)
  escena.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})))
}

// Cada racimo recorta un pequeño grupo de hojas. Los troncos y las ramas
// tienen volumen, con posiciones deterministas al volver a abrir la página.
function arbolado(escena,azar,detalle){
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
        const b=1.82+azar()*1.95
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
  for(const [x,z,alto,grande] of [
    [-27.55,2,4.2],[-27.52,-12.5,3.55],[-26.8,-31.1,4.1],[-16.14,-22.8,3.6],
    [18.92,1.87,4.1,true],[27.8,2.1,4.1],[-5.15,11.93,3.96,true],[4.7,11.99,4.1,true],
    [14.67,12.16,4.5,true],[-28.7,12,4.2,true]
  ]){
    rama(new THREE.Vector3(x,-.20,z),new THREE.Vector3(.11,alto,-.34),grande?.36:.244,grande?4:3)
  }
  const troncos=new THREE.InstancedMesh(new THREE.CylinderGeometry(.63,1,1,6),new THREE.MeshStandardMaterial({color:0x574740}),ramas.length)
  troncos.material.color.set(0x4a4035)
  troncos.castShadow=troncos.receiveShadow=true
  troncos.material.onBeforeCompile=shader=>{
    shader.uniforms.detalle={value:detalle}
    shader.vertexShader='varying vec2 corteza;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      corteza=uv*vec2(5.*length(instanceMatrix[0].xyz),.43*length(instanceMatrix[1].xyz));`)
    shader.fragmentShader='uniform sampler2D detalle; varying vec2 corteza;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 grano=texture2D(detalle,corteza).rgb;
        diffuseColor.rgb*=clamp(2.8*grano.r+grano.g+grano.b-1.19,.21,2.);
      `)
  }
  const copa=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({map:mapa,alphaTest:.42,side:THREE.DoubleSide}),hojas.length)
  ramas.forEach((m,i)=>troncos.setMatrixAt(i,m))
  hojas.forEach((m,i)=>{
    copa.setMatrixAt(i,m)
    const luz=.063+azar()*.12+Math.max(0,m.elements[13]-5)*.052
    copa.setColorAt(i,new THREE.Color(luz*.89,luz*.95,luz*.84))
  })
  escena.add(copa,troncos)
}

export function tacuba(escena,detalle){
  let semilla=1517
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223|0)>>>0)/4294967296
  escena.fog=new THREE.Fog(0xefd8bb,36,112)

  contexto(escena,azar)
  vecinos(escena)
  arbolado(escena,azar,detalle)

  // Un solo canal de ruido repetible. El mismo campo alimenta dos capas
  // a distinta altura y sólo se evalúa en los huecos entre árboles y azoteas.
  const datos=new Uint8Array(128*128)
  for(let i=0;i<datos.length;i++)datos[i]=azar()*256
  const ruido=new THREE.DataTexture(datos,128,128,THREE.RedFormat)
  ruido.wrapS=ruido.wrapT=THREE.RepeatWrapping
  ruido.magFilter=ruido.minFilter=THREE.LinearFilter
  ruido.needsUpdate=true
  const avance={value:0}
  const cielo=new THREE.Mesh(new THREE.SphereGeometry(180,32,16),new THREE.ShaderMaterial({
    uniforms:{ruido:{value:ruido},avance},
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
        float halo=pow(max(0.,dot(d,normalize(vec3(-.24,.45,-.86)))),8.);
        vec3 aire=mix(vec3(1.45,1.08,.79),vec3(.105,.332,.626),smoothstep(.005,.51,altura));
        aire+=vec3(.37,.245,.12)*halo;
        vec2 plano=d.xz/(.12+altura);
        vec2 viento=vec2(.23,-.06)*avance;
        float velo=nubes(plano*vec2(1.5,5.5)+viento*.56+17.);
        aire+=vec3(.21,.18,.16)*smoothstep(.46,.78,velo);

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
  cielo.renderOrder=100
  escena.add(cielo)
  return t=>{avance.value=t}
}
