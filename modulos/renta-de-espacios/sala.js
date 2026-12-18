import * as THREE from 'three'

export function proyector(repintar) {
  const lienzo = document.createElement('canvas')
  lienzo.width = 1280
  lienzo.height = 512
  const c = lienzo.getContext('2d')
  const gradiente=c.createLinearGradient(0,0,1280,0)
  gradiente.addColorStop(0,'#112d4c')
  gradiente.addColorStop(1,'#325a92')
  c.fillStyle=gradiente
  c.fillRect(0,0,1280,512)

  // Abanico de páginas del libro sobre la pantalla de proyección.
  c.save()
  c.translate(958,427)
  for (const lado of [-1,1]) {
    c.save()
    c.scale(lado,1)
    for (let hoja=0; hoja<=10; hoja++) {
      c.beginPath()
      c.moveTo(0,0)
      c.quadraticCurveTo(78,-97,246,-64)
      c.lineTo(246,-340+hoja*17)
      c.quadraticCurveTo(98,-365+hoja*13,0,-212)
      c.closePath()
      c.fillStyle='rgba(33,63,101,.56)'
      c.fill()
      c.strokeStyle=hoja===10?'#ade457':'#99c6d7'
      c.lineWidth=3
      c.stroke()
      c.scale(.935,1)
    }
    c.restore()
  }
  c.restore()
  c.fillStyle='#fcfaf5'
  c.font='700 76px Sharp, sans-serif'
  c.fillText('Presentación',81,286,560)
  c.fillText('editorial',81,369)
  const map=new THREE.CanvasTexture(lienzo)
  map.colorSpace=THREE.SRGBColorSpace
  const marca = new Image()
  marca.onload=()=>{
    c.drawImage(marca,86,85,184,57)
    map.needsUpdate=true
    repintar()
  }
  marca.src='assets/mide-blanco.svg'
  const pantalla=new THREE.Mesh(new THREE.PlaneGeometry(5.54,2.23),
    new THREE.MeshBasicMaterial({map}))
  pantalla.position.set(0,2.174,-4.824)
  return pantalla
}
