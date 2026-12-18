import * as THREE from 'three'

export function proyector(repintar) {
  const lienzo = document.createElement('canvas')
  // El ajuste horizontal del modelo también afecta a la lona del proyector.
  const ancho = 5.54, alto = 2.23
  lienzo.width = 1280
  lienzo.height = Math.round(lienzo.width * alto / (ancho * .75))
  const c = lienzo.getContext('2d')
  const fondo = c.createRadialGradient(810,360,46,715,358,800)
  fondo.addColorStop(0,'#32597a')
  fondo.addColorStop(1,'#152c43')
  c.fillStyle = fondo
  c.fillRect(0,0,lienzo.width,lienzo.height)

  // El haz pierde intensidad en las orillas y recibe la luz de las dos lámparas.
  for (const x of [240,1040]) {
    const reflejo = c.createRadialGradient(x,-20,4,x,-20,282)
    reflejo.addColorStop(0,'rgba(255,245,222,.21)')
    reflejo.addColorStop(1,'rgba(255,245,222,0)')
    c.fillStyle = reflejo
    c.fillRect(0,0,lienzo.width,285)
  }

  c.save()
  c.translate(959,546)
  for (const lado of [-1,1]) {
    c.save()
    c.scale(lado,1)
    for (let hoja=0; hoja<9; hoja++) {
      const borde = 247 - 10*hoja
      const nivel = -288 - 19*hoja
      c.beginPath()
      c.moveTo(0,0)
      c.quadraticCurveTo(83,-41-hoja*9,borde,-18-hoja*14)
      c.lineTo(borde,nivel)
      c.quadraticCurveTo(98,nivel-22,0,-226)
      c.closePath()
      const papel = c.createLinearGradient(0,0,borde,0)
      papel.addColorStop(0,'#183447')
      papel.addColorStop(.6,hoja===8?'#82b745':'#365978')
      papel.addColorStop(1,hoja===8?'#b3d780':'#5c869f')
      c.fillStyle = papel
      c.fill()
      c.strokeStyle = hoja===8?'#ddf8ba':'#a0c6d1'
      c.lineWidth = 2
      c.stroke()
    }
    c.restore()
  }
  c.restore()
  c.fillStyle = '#fcfaf5'
  c.font = '700 76px Sharp, sans-serif'
  c.fillText('Presentación',81,413)
  c.fillText('editorial',81,497)

  const map = new THREE.CanvasTexture(lienzo)
  map.colorSpace = THREE.SRGBColorSpace
  const marca = new Image()
  marca.onload = ()=>{
    c.drawImage(marca,86,118,184,57)
    map.needsUpdate = true
    repintar()
  }
  marca.src = 'assets/mide-blanco.svg'
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(ancho,alto),
    new THREE.MeshBasicMaterial({map}))
  pantalla.position.set(0,2.174,-4.824)
  return pantalla
}
