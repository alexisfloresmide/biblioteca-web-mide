import * as THREE from 'three'

// Palomas vistas a la altura de las cornisas. Un solo lote para la bandada.
// Escala en metros, eje longitudinal X y envergadura de unos 70 cm.
export function vuelo(escena){
  const {sin,cos,PI}=Math
  const geo=new THREE.BufferGeometry()
  const colores=[],caras=[]
  const ala=[0,2,3,0,3,1,2,4,5,2,5,3,4,6,5]
  for(let i=0;i<3;i++){
    const pieza=(triangulos,tonos)=>{
      const k=colores.length/3
      for(const j of triangulos)caras.push(k+j)
      for(const luz of tonos)colores.push(luz*.84,luz*.91,luz)
    }
    // Pecho, cabeza y cola en abanico.
    pieza([0,1,2,0,2,3,0,3,4,0,4,1,5,1,2,5,2,3,5,3,4,5,4,1,6,7,2,2,7,4],
      [.023,.057,.039,.031,.046,.03,.018,.018])
    for(let j=0;j<2;j++)pieza(ala,[.05,.075,.11,.084,.03,.017,.042])
  }
  const puntos=new THREE.Float32BufferAttribute(new Float32Array(colores.length),3)
  puntos.setUsage(THREE.DynamicDrawUsage)
  geo.setIndex(caras)
  geo.setAttribute('position',puntos)
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colores,3))
  const aves=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true}))
  aves.name='Palomas · sobre las cornisas'
  aves.frustumCulled=false
  aves.visible=false
  aves.layers.set(1)
  escena.add(aves)

  return segundos=>{
    // Cada paso cambia de sentido, tamaño, rumbo y tiempo de llegada.
    // Al renovar la trayectoria las aves ya están detrás de las azoteas.
    const k=Math.floor((segundos+8)/26)
    const t=segundos-26*k-4.55-2.2*sin(17.52*k)
    aves.visible=Math.abs(t)<9.9
    if(!aves.visible)return
    const rumbo=k%2?-1:1
    const n=1+((k+2)%3)
    geo.setDrawRange(0,n*caras.length/3)
    let indice=0
    for(let i=0;i<n;i++){
      const u=t-i*.22,semilla=i*2.4+k*12.54
      const batida=2*PI*(4.72+.29*i)*u+sin(u*3.14+semilla)
      const amplitud=THREE.MathUtils.smoothstep(sin(u*2.9+semilla),-.72,.19)
      const x=-25+rumbo*(11.9+1.2*sin(k))*u
      const y=16.8+.36*i+.21*sin(2.5*u+semilla)+1.21*sin(k*2.33)+.031*amplitud*sin(batida-1.2)
      const z=-6+1.48*u+2*sin(.7*u+semilla)+3.3*sin(k*8.2)
      const viraje=.13*sin(.88*u+semilla)
      const deriva=.125+.11*cos(.7*u+semilla)
      const punto=(a,b,c)=>{
        puntos.setXYZ(indice++,x+rumbo*(a-c*deriva),y+b+c*viraje,z+c+a*deriva)
      }
      punto(.19,.031,0)
      punto(.022,.048,0)
      punto(.011,0,.048)
      punto(.032,-.049,0)
      punto(.011,0,-.048)
      punto(-.095,0,0)
      punto(-.184,.007,.048)
      punto(-.184,.007,-.048)
      // La muñeca se flexiona antes que las plumas primarias. Entre
      // ráfagas, la misma articulación recupera la postura de planeo.
      const brazo=.14+amplitud*.78*sin(batida)
      const mano=.035+amplitud*1.03*sin(batida-.8)
      const alto=.151*sin(brazo),ancho=.151*cos(brazo)
      const altura=.201*sin(mano),punta=.201*cos(mano)
      for(let lado=-1;lado<=1;lado+=2){
        punto(.053,0,0)
        punto(-.076,0,0)
        punto(.087,alto,lado*ancho)
        punto(-.057,alto-.015,lado*ancho)
        punto(.01,alto+.69*altura,lado*(ancho+.69*punta))
        punto(-.081,alto+.54*altura,lado*(ancho+.54*punta))
        punto(-.066,alto+altura,lado*(ancho+punta))
      }
    }
    puntos.needsUpdate=true
  }
}
