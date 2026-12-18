import {gsap} from './lib/movimiento.js'

// Cada título ocupa una unidad de la trayectoria. Las letras se mueven por
// posición, por lo que invertir o detener el scroll también detiene los títulos.
function separar(titulo){
  const original=titulo.textContent
  titulo.setAttribute('aria-label',original)
  titulo.replaceChildren()
  for(const [i,palabra] of original.split(' ').entries()){
    if(i)titulo.append(' ')
    const caja=document.createElement('span')
    caja.className='palabra'
    caja.setAttribute('aria-hidden','true')
    for(const caracter of palabra){
      const letra=document.createElement('span')
      letra.textContent=caracter
      caja.append(letra)
    }
    titulo.append(caja)
  }
  return titulo.querySelectorAll('.palabra span')
}

function componer(capa,i){
  const linea=gsap.timeline({paused:true})
  const bloque=capa.querySelector('.copia')
  if(!bloque){
    linea.to('.firma',{yPercent:-27,opacity:0,scale:1.08,transformOrigin:'left center',duration:.32,ease:'power2.in'},.61)
      .to('.presentacion,.previsualizar,.instruccion',{y:34,autoAlpha:0,stagger:.018,duration:.26,ease:'power2.in'},.57)
    return linea
  }
  const letras=separar(bloque.querySelector('h2'))
  const fragmentos=capa.querySelectorAll('.aforo,.detalle,.acciones,.escala')
  const direccion=capa.classList.contains('derecha')?1:-1
  const tipo=bloque.querySelector('.tipo')
  const lateral=i===6||i===7||i===11
  linea.fromTo(tipo,{x:direccion*32,opacity:0},{x:0,opacity:1,duration:.18,ease:'power2.out'},.045)
    .fromTo(letras,{yPercent:119,rotation:direccion*6,opacity:0},
      {yPercent:0,rotation:0,opacity:1,stagger:{amount:.092},duration:.194,ease:'power3.out'},.052)
    .fromTo(fragmentos,{y:26,autoAlpha:0},
      {y:0,autoAlpha:1,duration:.16,stagger:.021,ease:'power2.out'},.148)
    .to(fragmentos,{autoAlpha:0,y:-15,duration:.163,stagger:.013,ease:'power2.in'},.647)
    .to(tipo,{opacity:0,x:direccion*-24,duration:.155,ease:'power2.in'},.708)
    .to(letras,{yPercent:-118,rotation:-direccion*4,xPercent:lateral?direccion*28:0,
      opacity:0,duration:.175,stagger:{amount:.09,from:'end'},ease:'power2.in'},.716)
  return linea
}

export function dirigirTextos(capas){
  const lineas=[]
  function entrada(){
    gsap.from('.firma img',{scale:1.025,transformOrigin:'left',duration:.9,ease:'power2.out'})
    gsap.from('.firma h1,.invitacion',{y:15,duration:.94,ease:'power3.out',stagger:.09})
  }
  let previo,anterior,finalizar
  function posicion(t,n){
    if(t===anterior)return
    anterior=t
    finalizar?.kill()
    if(previo!==n){
      if(previo!==undefined)lineas[previo]?.pause()
      lineas[n]??=componer(capas[n],n)
      previo=n
    }
    const fase=t-n
    const salida=(n===4||n===10||n===2)&&fase>0
    const entrada=(n===8||n===13)&&fase<0
    const local=gsap.utils.clamp(0,1,.5+fase*(salida||entrada?1.58:1))
    const linea=lineas[n]
    linea.time(local,true)
    // Al soltar el control en medio de una letra se completa solo el texto.
    // La arquitectura permanece en la posición exacta que eligió el visitante.
    if(Math.abs(local-.5)>.14&&Math.abs(local-.5)<.49){
      const destino=local<.185?0:local>.815?1:.5
      finalizar=gsap.to(linea,{time:destino,duration:.19,delay:.18,ease:'power1.out'})
    }
  }
  return {entrada,posicion}
}
