import {gsap, ScrollTrigger} from './lib/movimiento.js'
import {etapas, fotos, espacios} from './espacios.js?v=6'
import {dirigirTextos} from './titulos.js?v=6'

const buscar = selector=>document.querySelector(selector)
const icono = (nombre,clase='')=>`<svg aria-hidden="true" class="${clase}"><use href="#${nombre}"/></svg>`
const viaje = buscar('#viaje')
const escenario = buscar('.escena')
const velo=buscar('.velo')
const lienzo = buscar('#museo')
const fondos = buscar('.respaldo')
const menu = buscar('#menu')
const galeria = buscar('#galeria')
const solicitud = buscar('#solicitud')
const ficha = buscar('#ficha')
const portada=buscar('#portadaFoto')
const formulario = buscar('#datos')
const elegir = formulario.elements.evento
const siguiente = buscar('#siguiente')
const anterior = buscar('#anterior')
const tiempo=buscar('#tiempo')
const reproducir=buscar('#reproducir')
let reproduccion=null
const reducido = matchMedia('(prefers-reduced-motion: reduce)')
const ultimo = etapas.length-1
const limitar = gsap.utils.clamp(0,ultimo)
const dos = i=>String(i).padStart(2,'0')
let indice=0, valor=0, foto=0, render, distancia, tramo, navegacion
let intento=false, album=0
const piezas=[buscar('.portada')]

function crearPaginas(){
  for (const [i,vista] of etapas.entries()){
    const {titulo,estilo,tipo,espacio,mapa,avanzar,aforo}=vista
    if(i>0){
      const capa=document.createElement('section')
      capa.className='capitulo '+estilo+(titulo.length>10?' largo':'')
      const ubicacion=espacio&&!mapa?'MIDE  /  '+espacio:tipo
      const cta = avanzar ? `<button class="principal" data-ir="${i+1}">${avanzar} ${icono('flecha')}</button>`
        : `<button class="principal cotizar">Cotizar evento ${icono('flecha','salir')}</button>`
      const datos = espacio ? `
        <button class="aforo" aria-haspopup="dialog" aria-label="Superficie estimada de ${espacios[espacio].m2} metros cuadrados. ${aforo}. Ver ficha de ${espacio}">
          <b>≈ ${espacios[espacio].m2} m²</b> <span>${aforo}</span> ${icono('info')}
        </button>` : ''
      capa.innerHTML=`
        ${mapa?`<button class="planta" data-ir="${i+1}" aria-label="Entrar a ${titulo}">
          <span class="plano-dibujo"><img alt="" width="1452" height="924">
          <span class="zona"></span><i></i></span>
          <span class="escala">${espacios[espacio].lados} aprox. · Superficie estimada</span>
        </button>`:''}
        ${i===2?'<button class="porton" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V3h18v18M2 21h20M12 3v18M9 12v1m6-1v1"/></svg><span>Cerrar portón</span></button>':''}
        ${estilo.includes('relieve')?'<span class="orbitar" aria-hidden="true"><svg viewBox="0 0 32 22"><path d="M10 4C-6 7 3 18 17 18c17 0 17-11 7-13m-3 0 4-3m-4 3 3 4"/><circle cx="16" cy="10" r="2"/></svg>Arrastra para girar</span>':''}
        <div class="copia">
          <p class="tipo">${ubicacion}</p>
          <h2>${titulo}</h2>
          ${datos}
          <p class="detalle">${vista.texto}</p>
          <div class="acciones">
            ${cta}
            <button class="fotos">${icono('foto')}Ver fotos</button>
          </div>
        </div>`
      buscar('#capitulos').append(capa)
      piezas.push(capa)
    }
    if (vista.grupo) {
      const grupo=document.createElement('small')
      grupo.textContent=vista.grupo
      buscar('#opciones').append(grupo)
    }
    const boton=document.createElement('button')
    boton.dataset.ir=i
    boton.innerHTML=(i===ultimo?'Consultar fecha':titulo)+icono('flecha','derecha')
    buscar('#opciones').append(boton)
    if (mapa||vista.montaje) elegir.add(new Option(mapa?titulo:espacio+' · '+titulo,i))
  }
}
crearPaginas()
const porton=buscar('.porton')
const hojas={abierto:1}
let cerrada=false
function puerta(cerrar){
  cerrada=cerrar
  porton.querySelector('span').textContent=cerrar?'Abrir portón':'Cerrar portón'
  gsap.killTweensOf(hojas)
  if(reducido.matches){
    hojas.abierto=+!cerrar
    pintar(valor)
  }else gsap.to(hojas,{abierto:+!cerrar,duration:1.26,ease:'power2.inOut',onUpdate:()=>pintar(valor)})
}
const titulos=dirigirTextos(piezas)
if(!reducido.matches)titulos.entrada()

// Una foto visible mientras se carga la siguiente. Solo la portada se descarga al abrir.
const fotosListas=new Map()
function prepararFoto(i){
  if(i<1||i>ultimo)return
  const {fondo,mapa}=etapas[i]
  if(mapa){
    const plano=piezas[i].querySelector('img')
    if(!plano.hasAttribute('src')) plano.src='assets/'+mapa+'.svg'
  }
  if(!fotosListas.has(fondo)){
    const img=new Image()
    img.alt=''
    img.decoding='async'
    img.src='assets/'+fondo+'.webp'
    img.onload=()=>{ if(etapas[indice].fondo===fondo) fondoActivo(img) }
    fondos.append(img)
    fotosListas.set(fondo,img)
  }
  return fotosListas.get(fondo)
}
let visible
function fondoActivo(img){
  if(visible===img)return
  visible?.classList.remove('presente')
  img?.classList.add('presente')
  visible=img
}
function estadoActual(n) {
  indice=n
  const etapa=etapas[n]
  piezas.forEach((capa,i)=>{
    capa.inert=i!==n
    capa.classList.toggle('actual',i===n)
  })
  escenario.dataset.alinear=etapa.estilo?.split(' ')[0]||'inicio'
  buscar('#numero').innerHTML=dos(n+1)+' <small>/ '+dos(etapas.length)+'</small>'
  anterior.disabled=n===0
  siguiente.setAttribute('aria-label',n===ultimo?'Volver al inicio':'Vista siguiente')
  siguiente.querySelector('use').setAttribute('href',n===ultimo?'#inicio':'#flecha')
  buscar('#estado').textContent=etapa.titulo
  for(const boton of menu.querySelectorAll('[data-ir]')){
    if(Number(boton.dataset.ir)===n)boton.setAttribute('aria-current','step')
    else boton.removeAttribute('aria-current')
  }
}
const barra=buscar('.progreso')
let en3D=false
const rampa=(t,a,b)=>gsap.utils.clamp(0,1,(t-a)/(b-a))
function pintar(posicion){
  const t=limitar(reducido.matches?Math.round(posicion):posicion)
  valor=t
  const n=Math.round(t)
  if(n!==indice)estadoActual(n)
  if(t>0&&!intento)cargar()
  if(!tiempo.matches(':active'))tiempo.value=t
  tiempo.setAttribute('aria-valuetext',dos(n+1)+' de '+etapas.length+' · '+etapas[n].titulo)
  barra.style.transform='scaleX('+t/ultimo+')'
  const cobertura=titulos.posicion(t,n,!!(reproduccion||navegacion))
  if((cerrada||hojas.abierto!==1)&&(t<1.585||t>2.165)){
    gsap.killTweensOf(hojas)
    hojas.abierto=1
    cerrada=false
    porton.querySelector('span').textContent='Cerrar portón'
  }
  const instruccion=piezas[n].querySelector('.orbitar')
  if(instruccion)instruccion.style.opacity=1-rampa(Math.abs(t-n),.075,.215)
  if(etapas[n].mapa){
    const cerca=1-rampa(Math.abs(t-n),.05,.18)
    piezas[n].querySelector('.planta i').style.opacity=cerca
  }
  let listo=false
  if(render){
    try { listo=render(t,hojas.abierto) } catch(error){respaldo(error)}
  }
  if(etapas[n].mapa||n===1||n===2){
    const planta=piezas[n].querySelector('.planta')
    if(planta)planta.inert=listo&&Math.abs(t-n)>.31
    const accion=piezas[n].querySelector('.principal').firstChild
    const texto=(listo?etapas[n].avanzar:n===1?'Ver la entrada':n===2?'Ver el plano':'Ver el espacio')+' '
    if(accion.data!==texto)accion.data=texto
  }
  const mostrar=+listo*(1-rampa(Math.abs(t-2),.057,.104))
  porton.inert=mostrar<.36
  porton.style.visibility=mostrar>0?'visible':'hidden'
  porton.style.opacity=mostrar
  if(listo!==en3D){
    en3D=listo
    escenario.classList.toggle('volumen',listo)
    lienzo.style.opacity=listo?1:0
    lienzo.style.pointerEvents=listo?'auto':'none'
  }
  if(!listo){
    const img=prepararFoto(n)
    if(!img||img.naturalWidth)fondoActivo(img)
    if(t<=1)portada.style.transform='scale('+(1+.04*t)+')'
    if(visible)visible.style.transform='scale('+(1.075+.125*(t-n))+')'
  }
  const claro=listo ? rampa(t,2.54,2.7)-rampa(t,4.22,4.52)
    +rampa(t,7.55,7.865)-rampa(t,10.22,10.54) : Number(!!etapas[n].mapa)
  escenario.classList.toggle('papel',claro>.48)
  const atenuar=Math.max(0,1-claro)
  velo.style.opacity=atenuar*(.21+.79*cobertura)
}

function detener(){
  navegacion?.kill()
  navegacion=null
  if(!reproduccion)return
  reproduccion.kill()
  reproduccion=null
  actualizarBoton()
}
function actualizarBoton(){
  const etiqueta=reproduccion?'Pausar':'Reproducir'
  reproducir.querySelector('span').textContent=etiqueta
  reproducir.querySelector('use').setAttribute('href',reproduccion?'#pause':'#play')
  reproducir.title=etiqueta+' recorrido'
  reproducir.setAttribute('aria-label',reproducir.title)
}
// El desplazamiento físico se redondea a píxeles. Al reproducir o usar flechas
// dibujamos desde el tiempo fraccional de GSAP para evitar pequeños escalones.
function fotograma(cursor){
  window.scrollTo(0,cursor.t*distancia)
  pintar(cursor.t)
}
function ir(n,directo=false){
  detener()
  n=limitar(n)
  const destino=n*distancia
  if(n>0&&!intento)cargar()
  if(reducido.matches||directo||Math.abs(n-valor)>2){
    window.scrollTo(0,destino)
    ScrollTrigger.update(true)
    tramo.scrollTrigger.getTween()?.progress?.(1)
    tramo.progress(n/ultimo,true)
    pintar(n)
    return
  }
  const cursor={t:valor}
  const paso=Math.floor(Math.min(n,valor)+.04)
  const duracion=[2.15,2.58,4.9,2.75,3.26,2.46,2.46,3.07,3.14,2.94,3.09,2.38,3.25][paso]||2.2
  navegacion=gsap.to(cursor,{t:n,duration:duracion*Math.max(.26,Math.abs(n-valor)),ease:'sine.inOut',
    onUpdate:()=>fotograma(cursor),onComplete:()=>{navegacion=null}})
}

// La visita automática deja tiempo para leer en cada parada. El tramo de la
// fuente tiene un compás más largo que los cambios de montaje del mismo patio.
function pelicula(){
  const pausa=!!reproduccion
  detener()
  if(pausa)return
  if(valor>=ultimo-.02)ir(0,true)
  if(!intento)cargar()
  const cursor={t:valor}
  const tiempos=[4.8,5.35,8.4,5.7,6.4,5.55,5.15,5.9,6.7,5.9,6.1,5.5,6.65]
  reproduccion=gsap.timeline({onComplete:()=>{reproduccion=null;actualizarBoton()}})
  for(let i=Math.floor(valor);i<ultimo;i++){
    const restante=Math.min(1,i+1-valor)
    reproduccion.to(cursor,{t:i+1,duration:tiempos[i]*restante,
      ease:'sine.inOut',onUpdate:()=>fotograma(cursor)},i>valor?'+=1.07':0)
  }
  actualizarBoton()
}
reproducir.addEventListener('click',pelicula)
tiempo.addEventListener('input',()=>ir(+tiempo.value,true))
tiempo.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  ir(indice+(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1))
}
function preparar() {
  detener()
  const anterior=distancia?window.scrollY/distancia:0
  distancia=Math.max(500,Math.round(window.innerHeight*1.14))
  viaje.style.setProperty('--ruta',distancia*ultimo+'px')
  if (tramo) {
    tramo.scrollTrigger?.kill(false)
    tramo.kill()
    window.scrollTo(0,limitar(anterior)*distancia)
  }
  tramo = gsap.fromTo({v:0},{v:0},{
    v:ultimo,ease:'none',immediateRender:false,
    onUpdate(){
      if(!reproduccion&&!navegacion)pintar(this.progress()*ultimo)
    },
    scrollTrigger:{trigger:viaje,start:'top top',end:()=>'+='+distancia*ultimo,
      scrub:reducido.matches?true:.56}
  })
  pintar(limitar(window.scrollY/distancia))
}
function mostrarFoto(incremento=0) {
  const lista=etapas[album].fotos
  foto=(foto+incremento+lista.length)%lista.length
  const id=lista[foto]
  buscar('#imagen').src='assets/'+id+'.webp'
  buscar('#imagen').alt=fotos[id]
  buscar('#leyenda').textContent=`${fotos[id]} · ${foto+1} / ${lista.length}`
}
function mostrarFicha() {
  const nombre=etapas[indice].espacio
  const {m2,lados,nota,aforos,servicios}=espacios[nombre]
  buscar('#tituloFicha').textContent=nombre
  buscar('#ficha tbody').innerHTML=aforos.map(([montaje,personas])=>
    `<tr><td>${montaje}</td><td>${personas}</td></tr>`).join('')
  buscar('#servicios').innerHTML=servicios.map(s=>`<p>${s}</p>`).join('')
  buscar('#medidas').textContent=`Superficie estimada de ${m2} m² (${lados}). ${nota} El montaje es ilustrativo.`
  ficha.showModal()
}

function cotizar() {
  if(ficha.open) ficha.close()
  const vista=etapas[indice]
  if (vista.espacio) {
    const espacio=etapas.findIndex(paso=>paso.mapa&&paso.espacio===vista.espacio)
    elegir.value=String(vista.montaje?indice:espacio)
  }
  solicitud.showModal()
}

document.addEventListener('click',event=>{
  const boton=event.target.closest('button')
  if(!boton) return
  if(boton===siguiente||boton===anterior||boton===reproducir)return
  detener()
  if(boton===porton)puerta(!cerrada)
  if(boton.dataset.ir!==undefined) {
    const n=Number(boton.dataset.ir)
    const directo=menu.open
    menu.close()
    ir(n,directo)
  }
  if(boton.matches('.cerrar')) boton.closest('dialog').close()
  if(boton.matches('.aforo')) mostrarFicha()
  if(boton.matches('.cotizar')) cotizar()
  if(boton.matches('.fotos')) {
    album=indice
    foto=0
    mostrarFoto()
    galeria.showModal()
  }
})
buscar('#indice').onclick=()=>menu.showModal()
buscar('#prevFoto').onclick=()=>mostrarFoto(-1)
buscar('#sigFoto').onclick=()=>mostrarFoto(1)
siguiente.onclick=()=>ir(indice===ultimo?0:indice+1)
anterior.onclick=()=>ir(indice-1)
for (const dialogo of document.querySelectorAll('dialog')) {
  dialogo.addEventListener('click',ev=>{
    if(ev.target!==dialogo) return
    const r=dialogo.getBoundingClientRect()
    if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom) dialogo.close()
  })
}
document.addEventListener('keydown',ev=>{
  if(ev.target===tiempo)return
  if(ev.altKey || ev.metaKey || ev.ctrlKey) return
  if(galeria.open && ['ArrowLeft','ArrowRight'].includes(ev.key)) mostrarFoto(ev.key==='ArrowLeft'?-1:1)
  if(document.querySelector('dialog[open]')) return
  if(ev.key===' '&&ev.target===document.body){
    ev.preventDefault()
    pelicula()
    return
  }
  if(['End','Home','Escape'].includes(ev.key))detener()
  const pasos = {ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}
  if(ev.key in pasos) {
    ev.preventDefault()
    ir(indice+pasos[ev.key])
  }
})

const hoy=new Date()
formulario.elements.fecha.min = [hoy.getFullYear(),dos(hoy.getMonth()+1),dos(hoy.getDate())].join('-')
formulario.onsubmit=event=>{
  event.preventDefault()
  const {fecha,personas,comentarios}=formulario.elements
  const montaje=elegir.selectedOptions[0].text
  const cuerpo = ['Hola, equipo de Eventos del MIDE.','',
    'Me gustaría solicitar una cotización para '+montaje+'.',
    fecha.value?'Fecha tentativa: '+fecha.value.split('-').reverse().join('/'):'',
    personas.value?'Asistentes: '+personas.value:'',
    comentarios.value,
    '¿Me podrían confirmar los m² útiles, el aforo y los servicios disponibles?',
    'Gracias.'].join('\n')
  location.href='mailto:mievento@mide.org.mx?subject='+encodeURIComponent('Cotización · '+montaje)+'&body='+encodeURIComponent(cuerpo)
}

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ignoreMobileResize:true})
ScrollTrigger.addEventListener('refresh',()=>{
  requestAnimationFrame(()=>{
    if(!tramo||navegacion?.isActive()||reproduccion)return
    const posicion=limitar(window.scrollY/distancia)
    tramo.progress(posicion/ultimo,true)
    pintar(posicion)
  })
})
estadoActual(0)
preparar()
window.addEventListener('wheel',detener,{passive:true})
window.addEventListener('touchstart',e=>{
  if(!e.target.closest('#reproducir'))detener()
},{passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)detener()})
// El primer fotograma ya representa la misma cámara. Se prepara el motor
// con la primera intención de explorar, sin bloquear el documento inicial.
for(const evento of ['pointermove','pointerdown','keydown']){
  window.addEventListener(evento,()=>{if(!intento)cargar()},{passive:true,once:true})
}
let ancho=window.innerWidth
let alto=window.innerHeight
window.addEventListener('resize',()=>{
  if(ancho!==window.innerWidth||Math.abs(window.innerHeight-alto)>130) {
    ancho=window.innerWidth
    alto=window.innerHeight
    preparar()
  } else pintar(valor)
})
reducido.addEventListener('change',preparar)


function respaldo(error){
  render=null
  en3D=false
  escenario.classList.remove('volumen')
  lienzo.style.opacity=0
  lienzo.style.pointerEvents='none'
  console.warn('Recorrido en fotografías',error)
  pintar(valor)
}
lienzo.addEventListener('webglcontextlost',respaldo)
async function cargar(){
  intento=true
  if(navigator.connection?.saveData || !window.WebGL2RenderingContext)return
  try {
    const {iniciarVisor}=await import('./visor.js?v=6')
    render=await iniciarVisor(lienzo,()=>pintar(valor))
    pintar(valor)
  } catch(error){respaldo(error)}
}
