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

// Reservamos encuadres sin texto para el zaguán, el vuelo sobre la fuente,
// las dos plantas y el momento en que la pantalla ocupa todo el campo visual.
const entradas=[0,.46,.309,.106,.44,.32,.41,.41,.23,.116,.42,.29,.36,.215]
const salidas=[.44,.365,.197,.335,.246,.39,.36,.267,.232,.32,.248,.365,.223,.5]
function componer(capa,i){
  const linea=gsap.timeline({paused:true})
  const bloque=capa.querySelector('.copia')
  if(!bloque){
    linea.to('.firma',{yPercent:-22,opacity:0,scale:1.13,transformOrigin:'left center',duration:.38,ease:'power2.in'},.61)
      .to('.presentacion,.previsualizar,.instruccion',{y:36,autoAlpha:0,stagger:.02,duration:.29,ease:'power2.in'},.57)
    return linea
  }
  const letras=separar(bloque.querySelector('h2'))
  const datos=capa.querySelectorAll('.aforo,.detalle,.acciones,.escala')
  const lado=capa.classList.contains('derecha')?1:-1
  const tipo=bloque.querySelector('.tipo')
  const plano=capa.classList.contains('plano')
  const orbital=[5,6,7,11,12].includes(i)
  const desde=orbital?lado*38:0
  linea.fromTo(tipo,{x:lado*25,autoAlpha:0},{x:0,autoAlpha:1,duration:.21,ease:'power2.out'},0)
    .fromTo(letras,{yPercent:109,xPercent:desde,rotation:lado*4,opacity:0},
      {yPercent:0,xPercent:0,rotation:0,opacity:1,stagger:{amount:plano?.08:.126},duration:.22,ease:'power3.out'},.015)
    .fromTo(datos,{y:22,x:desde*.45,autoAlpha:0},
      {y:0,x:0,autoAlpha:1,duration:.18,stagger:.026,ease:'power2.out'},.113)
    .to(datos,{autoAlpha:0,y:-19,x:-desde*.55,duration:.196,stagger:.014,ease:'power2.in'},.612)
    .to(tipo,{autoAlpha:0,x:-lado*18,duration:.20,ease:'power2.in'},.673)
    .to(letras,{yPercent:-121,rotation:-lado*4,xPercent:-desde,opacity:0,
      duration:.233,stagger:{amount:.117,from:'end'},ease:'power2.in'},.65)
  return linea
}

export function dirigirTextos(capas){
  const lineas=[]
  let anterior,remate
  function entrada(){
    gsap.from('.firma img',{scale:1.025,transformOrigin:'left',duration:.9,ease:'power2.out'})
    gsap.from('.firma h1,.invitacion',{y:15,duration:.94,ease:'power3.out',stagger:.09})
  }
  function posicion(t,n,automatico){
    const fase=t-n
    const margen=fase<0?entradas[n]:salidas[n]
    const local=gsap.utils.clamp(0,1,.5+fase*.5/margen)
    if(t!==anterior){
      remate?.kill()
      const linea=lineas[n]??=componer(capas[n],n)
      linea.time(local,true)
      anterior=t
      // Si el lector suelta el scroll en una letra, se resuelve la frase.
      // El modelo y la cámara conservan exactamente la posición seleccionada.
      if(!automatico&&local>0&&local<1&&Math.abs(local-.5)>.12){
        const destino=local<.156?0:local>.846?1:.5
        remate=gsap.to(linea,{time:destino,duration:.285,delay:.19,ease:'power2.out'})
      }
    }
    // El velo acompaña la tinta, sin saltar de lado entre dos encuadres.
    return gsap.utils.clamp(0,1,Math.min(local,1-local)*3.9)
  }
  return {entrada,posicion}
}
