import * as THREE from './lib/three.js'

// Cada punto del .blend describe una pose en la sala ya escalada. La misma
// conversión sirve para hornear las sombras y para el movimiento en el visor.
export function asientos(modelo){
  modelo.updateMatrixWorld(true)
  const grupos={Taller:[],Editorial:[],Panel:[]}
  modelo.traverse(obj=>{
    const id=/^Puesto_(Taller|Editorial|Panel)(\d+)$/.exec(obj.name)
    if(!id)return
    const {x,y,z}=new THREE.Vector3().setFromMatrixPosition(obj.matrixWorld)
    const angulo=2*Math.atan2(obj.quaternion.y,obj.quaternion.w)
    grupos[id[1]].push({x,y,z,angulo,id:Number(id[2])})
  })
  for(const grupo of Object.values(grupos))grupo.sort((a,b)=>a.id-b.id)
  const {x,y,z,angulo}=grupos.Taller[0]
  const inversa=new THREE.Matrix4().makeRotationY(angulo).setPosition(x,y,z).invert()
  const silla=modelo.getObjectByName('Silla_MIDE')
  const piezas=[]
  silla.traverse(obj=>{
    if(!obj.isMesh)return
    // Meshopt usa enteros cuantizados para las posiciones. En metros los
    // vértices de una silla ocupan fracciones de unidad en los tres ejes.
    const geometria=obj.geometry.clone()
    for(const clave of ['position','normal']){
      const datos=obj.geometry.attributes[clave]
      const flotantes=new THREE.BufferAttribute(new Float32Array(datos.count*3),3)
      for(let i=0;i<datos.count;i++)flotantes.setXYZ(i,datos.getX(i),datos.getY(i),datos.getZ(i))
      geometria.setAttribute(clave,flotantes)
    }
    geometria.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inversa,obj.matrixWorld))
    piezas.push(new THREE.Mesh(geometria,obj.material))
  })
  silla.removeFromParent()
  return {...grupos,piezas}
}
