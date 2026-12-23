import * as THREE from 'three'

const {sin,cos,PI}=Math
const {Vector3:V,Color}=THREE
const tau=2*PI
const eje=new V(0,1,0)
const radial=(a,r,y)=>new V(r*cos(a),y,r*sin(a))

// La textura representa una rama, desde el pecíolo hasta el ápice. Los
// bordes abiertos dejan pasar luz real entre hojas incluso al girar la toma.
function fronda(azar){
  const c=document.createElement('canvas')
  c.width=c.height=512
  const ctx=c.getContext('2d')
  const tintas=['#779347','#465431','#496235','#697c4b','#75933e','#a3ab62','#9ba152','#d7dc98']
  function trazo(x,y,x1,y1,w){
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(x1,y1)
    ctx.strokeStyle='#6d6239'
    ctx.lineWidth=w
    ctx.stroke()
  }
  function hoja(x,y,a,l,n){
    const w=l*(.13+.23*azar())
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.bezierCurveTo(.12*l,w,.73*l,1.28*w,l,-w*.16)
    ctx.bezierCurveTo(.58*l,-.62*w,.26*l,-1.14*w,0,0)
    ctx.fillStyle=tintas[Math.floor(2.2*n+5.74*azar())]
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.bezierCurveTo(.12*l,w,.73*l,1.28*w,l,-w*.16)
    ctx.fillStyle='rgba(9,33,17,.34)'
    ctx.fill()
    ctx.restore()
  }
  trazo(256,512,267,230,5)
  trazo(267,230,242,48,3)
  for(let k=0;k<19;k++){
    const f=k/19,s=k%2?1:-1
    let x=256+Math.sin(f*PI)*9,y=464-365*f
    const dx=s*(123+82*azar())*(1-.76*f**3)
    const dy=-(80+60*azar())*(1-.54*f*f)
    for(let j=0;j<13;j++){
      const t=j/13
      const nx=x+dx/13,ny=y+dy/13+4*t
      trazo(x,y,nx,ny,3.2-2*t)
      for(const signo of [-1,1]){
        const a=Math.atan2(ny-y,nx-x)+signo*(.6+.92*azar())
        hoja(nx,ny,a,23+25*azar(),t)
      }
      x=nx;y=ny
    }
  }
  const textura=new THREE.CanvasTexture(c)
  textura.colorSpace=THREE.SRGBColorSpace
  textura.anisotropy=2
  return textura
}

function corteza(detalle){
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.detalle={value:detalle}
    shader.vertexShader='varying vec2 veta;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      veta=uv;`)
    shader.fragmentShader='uniform sampler2D detalle; varying vec2 veta;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 base=texture2D(detalle,veta*vec2(.39,1.35)).rgb;
        vec3 poro=texture2D(detalle,veta+base.bb*.09).rgb;
        float grieta=smoothstep(.2,.49,poro.r);
        float liquen=smoothstep(.65,.79,.61*base.b+.39*poro.g);
        float tono=clamp(1.6*poro.r+1.3*base.b+poro.g+.44*grieta-1.28,.25,1.92);
        diffuseColor.rgb*=tono;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.165,.115),liquen*.74);`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 surco=cross(dFdx(vViewPosition),normal)*dFdy(tono)+cross(normal,dFdy(vViewPosition))*dFdx(tono);
        float grano=dot(dFdx(vViewPosition),cross(dFdy(vViewPosition),normal));
        normal=normalize(normal+.005*surco/max(abs(grano),.0001));`)
  }
  return mat
}

// Cada horquilla nace dentro de la rama madre. Los anillos siguen su
// tangente para que el diámetro cambie sin saltos al doblarse el fuste.
function madera(azar){
  const posiciones=[],normales=[],uv=[],colores=[],indices=[]
  const n=new V(),u=new V(),v=new V(),d=new V()
  function tubo(puntos,r,fin,lados,base=false){
    let largo=0
    const fase=tau*azar(),escala=Math.max(.1,r*tau),tono=.86+.28*azar()
    for(let j=0;j<puntos.length;j++){
      const centro=puntos[j],progreso=j/(puntos.length-1)
      const radio=r+(fin-r)*progreso**.86
      d.subVectors(puntos[Math.min(puntos.length-1,j+1)],puntos[Math.max(0,j-1)]).normalize()
      if(!j)u.set(Math.abs(d.x)<.8?1:0,0,Math.abs(d.x)<.8?0:1)
      else largo+=centro.distanceTo(puntos[j-1])
      v.crossVectors(d,u).normalize()
      u.crossVectors(v,d).normalize()
      const pie=base?Math.exp(-2*Math.max(centro.y,0)):0
      const sombra=tono*(.73+.23*sin(PI*progreso)-.39*pie)
      for(let i=0;i<=lados;i++){
        const a=tau*i/lados
        const relieve=sin(5*a+fase+.73*largo)+.51*sin(9*a-fase+.33*largo)
        n.copy(u).multiplyScalar(cos(a)).addScaledVector(v,sin(a))
        const ancho=radio*(1+.084*relieve+pie*(.375+.105*relieve))
        const luz=sombra*(1+.16*relieve)
        const k=posiciones.length/3
        posiciones.push(centro.x+n.x*ancho,centro.y+n.y*ancho,centro.z+n.z*ancho)
        normales.push(n.x,n.y,n.z)
        colores.push(.088*luz,.078*luz,.064*luz)
        uv.push(fase+i/lados*escala,.36*largo)
        if(i&&j)indices.push(k-lados-2,k-lados-1,k,k,k-1,k-lados-2)
      }
    }
  }
  function montar(detalle){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3))
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normales,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(colores,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    const objeto=new THREE.Mesh(g,corteza(detalle))
    objeto.castShadow=objeto.receiveShadow=true
    objeto.name='Ficus · fustes y ramas'
    return objeto
  }
  return {tubo,montar}
}

export function arbolado(escena,aleatorio,detalle,direccion){
  // La poda se mantiene fija, aunque cambie el resto de la calle.
  let semilla=1035172349
  const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223|0)>>>0)/4294967296
  const {tubo,montar}=madera(azar)
  const grupos=[]
  const sol=direccion.clone().normalize()
  const pieza=new THREE.Object3D()
  // La luz de la copa se calcula una vez. El follaje interior queda en sombra
  // y las puntas orientadas al sol se aclaran en los extremos de cada lámina.
  function brote(origen,destino,tronco,escala){
    const d=destino.clone().sub(origen).normalize()
    const n=destino.clone().sub(tronco)
    const altura=n.y
    n.y-=9.85*escala
    const distancia=n.length(),incidencia=n.normalize().dot(sol)
    const luz=THREE.MathUtils.smoothstep(incidencia+.08*(altura/escala-9.46)+.32*(distancia/escala-3),-.68,1.54)
    for(let i=0;i<4;i++){
      const a=2.4*i+azar()*.82
      const lado=radial(a,.49+azar()*.6,azar()*1.96-1.41).addScaledVector(d,.48).normalize()
      pieza.position.copy(destino).lerp(origen,.94*azar())
      pieza.quaternion.setFromUnitVectors(eje,lado)
      pieza.rotateY(PI*azar())
      const tam=escala*(tronco.x===-5.15?1.06:1.24)
      pieza.scale.set(tam*(1.01+.55*azar()),tam*(.87+.51*azar()),escala)
      pieza.updateMatrix()
      const factor=(.51+azar()*.88)*(.185+1.48*luz)
      const color=new Color(factor*.86,factor*.81,factor*.77+.046)
      grupos.push([pieza.matrix.clone(),color])
    }
  }
  // El eje del alcorque está en el centro de la rejilla de la banqueta.
  for(const [x,z,s,angulo,radio] of [
    [-5.15,11.93,1.02,2.36,.283],[4.7,11.99,1.09,4.11,.26],[14.67,12.16,1.05,.4,.31],
    [-43.7,12,.98,1.12,.285],[-42.55,2,.98,1.72,.246],[-42.52,-12.5,1.05,1.18,.23],
    [-42.18,-31.1,.9,1.02,.218],[-42.49,-56.8,1.02,5.65,.232],
    [18.92,1.87,.96,1.16,.302],[27.8,2.1,.95,2.29,.27],
    [-42.6,-42,.94,3.8,.24],[-30.9,-71.3,.89,5.66,.248]
  ]){
    const origen=new V(x,0,z)
    const cerca=x===-5.15||x===-43.7||x===4.7
    const lejos=z< -40
    const tronco=[]
    for(let i=0;i<=13;i++){
      const t=i/13
      tronco.push(origen.clone().add(radial(angulo+.94*sin(6*t),t*.79+.095*sin(11*t)+.028*sin(25*t),s*(6.4*t-.09))))
    }
    tubo(tronco,radio,radio*.35,cerca?21:lejos?6:11,true)
    for(let i=0;i<(cerca?7:lejos?0:4);i++){
      const a=i*2.4+azar()*.42
      tubo([tronco[2],...[.16,.31,.47,.61].map((r,j)=>origen.clone().add(radial(a+.12*sin(j*2),r,[.47,.17,.071,-.054][j])))],
        radio*.39,.021,6)
    }
    const ejes=cerca?6:lejos?4:5
    for(let i=0;i<ejes;i++){
      const a=angulo+i*2.4+.36*azar()
      const p=tronco[Math.floor(6+i*7/(ejes-1))]
      const alto=i===ejes-1
      const largo=s*(alto?.87:1.61+.74*azar())
      const subida=s*(3.72+azar()*1.17+(alto?.86:0)+(x===-5.15?.75:0))
      const ruta=[p]
      for(let j=1;j<=6;j++){
        const t=j/6,curva=sin(t*PI)
        ruta.push(p.clone().add(radial(a+.23*curva+.055*azar(),largo*(t+.105*curva),subida*t+.17*sin(t*6))))
      }
      const r=radio*(.35+.19*azar())
      tubo(ruta,r,.038,cerca?9:lejos?4:6)
      const n=cerca?5:lejos?3:4
      for(let j=0;j<n;j++){
        const b=a+2.4*j+azar()*.58
        const o=ruta[Math.round(2+4*j/(n-1))]
        const punta=o.clone().add(radial(b,(.84+azar()*.93)*s,(.32+1.31*azar())*s)).addScaledVector(radial(a,1,0),s*.48)
        const medio=o.clone().lerp(punta,.49).add(radial(b+.94,.223,.34*(azar()-.5)))
        tubo([o,medio,punta],.048,.013,5)
        for(let k=0;k<(lejos?2:3);k++){
          const inicio=k?punta:medio
          const fin=inicio.clone().add(radial(b+(k-1)*1.89+azar(),s*(.45+azar()*.42),s*(azar()-.26)))
          if(x===-5.15)fin.y=Math.max(6.65,fin.y)
          tubo([inicio,fin],.017,.002,3)
          brote(inicio,fin,origen,s)
        }
      }
    }
  }
  // Los brotes cuelgan del extremo de cada ramilla y se arquean bajo su peso.
  const forma=new THREE.PlaneGeometry(1,1,2,2)
  const posicion=forma.getAttribute('position')
  const tintes=[]
  for(let i=0;i<posicion.count;i++){
    const x=posicion.getX(i),y=posicion.getY(i)+.5
    posicion.setXYZ(i,x,y,.16*sin(PI*y)-x*x*.63+.47*x*(y-.43))
    tintes.push(.42+y*1.23,.5+y*.96,.53+y*.89)
  }
  forma.setAttribute('color',new THREE.Float32BufferAttribute(tintes,3))
  const material=new THREE.MeshBasicMaterial({
    vertexColors:true,map:fronda(aleatorio),alphaTest:.37,side:THREE.DoubleSide,alphaToCoverage:true
  })
  // Los brotes flexionan desde su unión con la rama. El frente común llega
  // antes a unos árboles que a otros y cada punta tiene una segunda oscilación.
  const reloj={value:0}
  material.onBeforeCompile=shader=>{
    shader.uniforms.segundos=reloj
    shader.vertexShader='uniform float segundos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 raiz=instanceMatrix[3].xyz;
      float onda=dot(raiz.xz,vec2(.43,.17));
      float fase=dot(raiz,vec3(2.84,1.22,3.14));
      float brisa=sin(segundos*1.68-onda)*(.74+.26*sin(.71*segundos-.5*onda));
      float aleteo=sin(segundos*4.41+fase)*.026+sin(segundos*6.35+onda)*.014;
      float vaiven=smoothstep(0.,1.,segundos)*position.y;
      vec3 aire=vec3(.098*brisa+aleteo,aleteo*.84,.04*brisa-aleteo*.3);
      // Inversa de la rotación y la escala del brote. Así una ráfaga
      // desplaza las puntas unos centímetros, aun en ramas largas.
      mat3 base=mat3(instanceMatrix);
      vec3 escala2=vec3(dot(base[0],base[0]),dot(base[1],base[1]),dot(base[2],base[2]));
      transformed+=vaiven*(aire*base)/escala2;
      vColor.rgb*=1.+vaiven*aleteo*1.9;`)
  }
  const copa=new THREE.InstancedMesh(forma,material,grupos.length)
  grupos.forEach(([m,c],i)=>{copa.setMatrixAt(i,m);copa.setColorAt(i,c)})
  copa.name='Ficus · follaje'
  copa.castShadow=true
  escena.add(montar(detalle),copa)
  return segundos=>{reloj.value=segundos}
}
