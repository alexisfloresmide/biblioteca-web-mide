import {gsap, ScrollTrigger} from './lib/movimiento.js'
import {etapas, fotos, espacios} from './espacios.js?v=13'
import {dirigirTextos} from './titulos.js?v=16'

const buscar = selector=>document.querySelector(selector)
const icono = (nombre,clase='')=>`<svg aria-hidden="true" class="${clase}"><use href="#${nombre}"/></svg>`
const viaje = buscar('#viaje')
const beneficios = buscar('#beneficios')
const preguntas = buscar('#preguntas-frecuentes')
function destinoDeLectura(){
  const destino=document.getElementById(location.hash.slice(1))
  if(destino===beneficios||destino===preguntas||destino?.matches('#preguntas-frecuentes details'))return destino
}
function mostrarDestino(destino){
  if(destino.matches('details'))destino.open=true
  destino.scrollIntoView({block:'start',behavior:'instant'})
}
const tituloBeneficios = buscar('#tituloBeneficios')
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
const trasRecorrido=()=>window.scrollY>distancia*ultimo+1

function crearPaginas(){
  for (const [i,vista] of etapas.entries()){
    const {titulo,estilo,tipo,espacio,mapa,avanzar,aforo}=vista
    if(i>0){
      const capa=document.createElement('section')
      capa.className='capitulo '+estilo+(titulo.length>10?' largo':'')
      const ubicacion=espacio&&!mapa?'MIDE  /  '+espacio:tipo
      const cta = avanzar ? `<button class="principal mide-btn mide-btn--sweep" data-ir="${i+1}">${avanzar} ${icono('flecha')}</button>`
        : `<button class="principal cotizar mide-btn mide-btn--sweep" aria-haspopup="dialog">Cotizar evento ${icono('salir')}</button>`
      const datos = espacio ? `
        <p class="aforo mide-cuerpo">
          <b>≈ ${espacios[espacio].m2} m²</b> <span>${aforo}</span>
          <button type="button" class="info-aforo mide-btn mide-btn--icon mide-btn--sm mide-btn--quiet mide-btn--sweep" aria-label="Ver ficha de ${espacio}" aria-controls="ficha" aria-haspopup="dialog">${icono('info')}</button>
        </p>` : ''
      capa.innerHTML=`
        ${mapa?`<button class="planta mide-foco" data-ir="${i+1}" aria-label="Entrar a ${titulo}" aria-describedby="plano-${mapa}">
          <span class="plano-dibujo"><img id="plano-${mapa}" alt="${vista.alt}" width="1452" height="924">
          <span class="zona"></span><i></i></span>
          <span class="escala mide-nota">${espacios[espacio].lados} aprox. · Superficie estimada</span>
        </button>`:''}
        ${estilo.includes('relieve')?`<span class="orbitar mide-nota" aria-hidden="true">${icono('giro')}Arrastra para girar</span>`:''}
        <div class="copia">
          <p class="tipo mide-accion">${ubicacion}</p>
          <h2 class="mide-h2">${titulo}</h2>
          ${datos}
          <p class="detalle mide-cuerpo">${vista.texto}</p>
          <div class="acciones mide-btn-group">
            ${cta}
            <button class="fotos mide-link" aria-label="Ver fotos" aria-haspopup="dialog">${icono('foto')}Ver fotos</button>
            ${i===ultimo?`<button type="button" class="ver-beneficios mide-link" data-beneficios>Ver beneficios ${icono('flecha')}</button>`:''}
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
// El barrido del sistema revela texto e icono sobre su propio fondo.
// La copia es decorativa y solo se crea una vez por botón.
for(const boton of document.querySelectorAll('.mide-btn--sweep')){
  const capa=document.createElement('span')
  capa.className='mide-btn__layer'
  capa.setAttribute('aria-hidden','true')
  for(const nodo of boton.childNodes)capa.append(nodo.cloneNode(true))
  boton.append(capa)
}
const titulos=dirigirTextos(piezas)
if(!reducido.matches&&!destinoDeLectura())titulos.entrada()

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
    img.alt=fotos[fondo].alt
    img.setAttribute('aria-hidden','true')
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
  if(visible){
    visible.setAttribute('aria-hidden','true')
    visible.classList.remove('presente')
  }
  if(img){
    img.removeAttribute('aria-hidden')
    img.classList.add('presente')
  }
  visible=img
}
// La portada, los planos y la vista en 3D sustituyen a la foto de fondo.
// Solo una descripción queda disponible al cambiar de encuadre.
function describirEscena(){
  const vista=etapas[indice]
  portada.setAttribute('aria-hidden',String(indice!==0))
  const mostrar=indice!==0&&!vista.mapa
  fondos.setAttribute('aria-hidden',String(!mostrar||en3D))
  if(mostrar&&en3D)lienzo.setAttribute('aria-label',vista.alt)
  lienzo.setAttribute('aria-hidden',String(!mostrar||!en3D))
}
function estadoActual(n) {
  indice=n
  describirEscena()
  const etapa=etapas[n]
  piezas.forEach((capa,i)=>{
    capa.inert=i!==n
    capa.classList.toggle('actual',i===n)
  })
  escenario.classList.toggle('cubierta',n===8)
  escenario.dataset.alinear=etapa.estilo?.split(' ')[0]||'inicio'
  buscar('#numero').innerHTML=dos(n+1)+' <small>/ '+dos(etapas.length)+'</small>'
  anterior.disabled=n===0
  siguiente.setAttribute('aria-label',n===ultimo?'Ver beneficios':'Vista siguiente')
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
  valor=limitar(reducido.matches?Math.round(posicion):posicion)
  if(render)render.solicitar()
  else presentar()
}

function presentar(){
  const t=valor
  const n=Math.round(t)
  if(n!==indice)estadoActual(n)
  if(t>0&&!intento&&!trasRecorrido())cargar()
  if(!tiempo.matches(':active'))tiempo.value=t
  tiempo.setAttribute('aria-valuetext',dos(n+1)+' de '+etapas.length+' · '+etapas[n].titulo)
  barra.style.transform='scaleX('+t/ultimo+')'
  const cobertura=titulos.posicion(t,n,!!(reproduccion||navegacion))
  const instruccion=piezas[n].querySelector('.orbitar')
  if(instruccion)instruccion.style.opacity=1-rampa(Math.abs(t-n),.075,.215)
  if(etapas[n].mapa){
    const cerca=1-rampa(Math.abs(t-n),.05,.18)
    piezas[n].querySelector('.planta i').style.opacity=cerca
  }
  let listo=false
  if(render){
    try { listo=render(t) } catch(error){respaldo(error)}
  }
  if(etapas[n].mapa||n===1||n===2){
    const planta=piezas[n].querySelector('.planta')
    if(planta)planta.inert=listo&&Math.abs(t-n)>.31
    const accion=piezas[n].querySelector('.principal')
    const texto=(listo?etapas[n].avanzar:n===1?'Ver la entrada':n===2?'Ver el plano':'Ver el espacio')+' '
    if(accion.firstChild.data!==texto){
      accion.firstChild.data=texto
      accion.querySelector('.mide-btn__layer').firstChild.data=texto
    }
  }
  if(listo!==en3D){
    en3D=listo
    describirEscena()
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
    +rampa(t,8.19,8.41)-rampa(t,10.22,10.54) : Number(!!etapas[n].mapa)
  escenario.classList.toggle('papel',claro>.48)
  const atenuar=Math.max(0,1-claro)
  velo.style.opacity=atenuar*(.21+.79*cobertura)
}

function detener(){
  if(navegacion||reproduccion)alinear(valor)
  navegacion?.kill()
  navegacion=null
  if(!reproduccion)return
  reproduccion.kill()
  reproduccion=null
  actualizarBoton()
}
function actualizarBoton(){
  const etiqueta=reproduccion?'Pausar':'Reproducir'
  for(const rotulo of reproducir.querySelectorAll('.modo'))rotulo.textContent=etiqueta
  for(const svg of reproducir.querySelectorAll('use'))svg.setAttribute('href',reproduccion?'#pause':'#play')
  reproducir.title=etiqueta+' recorrido'
  reproducir.setAttribute('aria-label',reproducir.title)
}
// El desplazamiento físico se redondea a píxeles. Al reproducir o usar flechas
// dibujamos desde el tiempo fraccional de GSAP para evitar pequeños escalones.
function fotograma(cursor){
  window.scrollTo(0,cursor.t*distancia)
  pintar(cursor.t)
}
// En un salto directo, resolver el retardo de ScrollTrigger sin recorrer
// las fotos y modelos intermedios.
let ajustando=false
function alinear(n){
  // Al pausar o arrastrar, descartar el tramo pendiente del scroll suave.
  // La posición de GSAP conserva más precisión que el píxel de la página.
  ajustando=true
  try{
    ScrollTrigger.update(true)
    // Con movimiento reducido, ScrollTrigger no crea un tween de suavizado.
    tramo.scrollTrigger.getTween()?.progress?.(1,true)
    tramo.progress(n/ultimo,true)
  }finally{ajustando=false}
}
function sincronizar(n){
  alinear(n)
  pintar(n)
}
function verBeneficios(){
  detener()
  if(menu.open)menu.close()
  const directo=reducido.matches||window.scrollY<distancia*ultimo-1
  tituloBeneficios.focus({preventScroll:true})
  beneficios.scrollIntoView({block:'start',behavior:directo?'instant':'smooth'})
  if(directo)sincronizar(ultimo)
}
function ir(n,directo=false){
  detener()
  n=limitar(n)
  const destino=n*distancia
  if(n>0&&!intento)cargar()
  if(reducido.matches||directo||Math.abs(n-valor)>2){
    window.scrollTo(0,destino)
    sincronizar(n)
    return
  }
  const cursor={t:valor}
  const paso=Math.floor(Math.min(n,valor)+.04)
  const duracion=[2.15,3.35,4.9,2.75,3.26,2.46,2.46,3.84,4.86,2.94,3.09,2.38,3.25][paso]||2.2
  navegacion=gsap.to(cursor,{t:n,duration:duracion*Math.max(.26,Math.abs(n-valor)),ease:'sine.inOut',
    onUpdate:()=>fotograma(cursor),onComplete:()=>{alinear(n);navegacion=null}})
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
  const tiempos=[4.8,6.6,8.4,5.7,6.4,5.55,5.15,6.6,8.95,5.9,6.1,5.5,6.65]
  reproduccion=gsap.timeline({onComplete:()=>{alinear(ultimo);reproduccion=null;actualizarBoton()}})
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
  // Pasado el último encuadre el desplazamiento es nativo. Conserva esa
  // distancia al rotar el móvil o al mostrar el teclado de cotización.
  const extra=distancia?Math.max(0,window.scrollY-distancia*ultimo):0
  distancia=Math.max(500,Math.round(window.innerHeight*1.14))
  viaje.style.setProperty('--ruta',distancia*ultimo+'px')
  if (tramo) {
    tramo.scrollTrigger?.kill(false)
    tramo.kill()
    window.scrollTo(0,limitar(anterior)*distancia+extra)
  }else{
    const destino=destinoDeLectura()
    if(destino)mostrarDestino(destino)
  }
  tramo = gsap.fromTo({v:0},{v:0},{
    v:ultimo,ease:'none',immediateRender:false,
    onUpdate(){
      if(!ajustando&&!reproduccion&&!navegacion)pintar(this.progress()*ultimo)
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
  const {alt,pie}=fotos[id]
  buscar('#imagen').alt=alt
  buscar('#imagen').src='assets/'+id+'.webp'
  buscar('#leyenda').textContent=`${pie} · ${foto+1} / ${lista.length}`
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
  const boton=event.target.closest('button,[data-beneficios]')
  if(!boton) return
  if(boton===siguiente||boton===anterior||boton===reproducir)return
  if(boton.matches('[data-beneficios]')){
    event.preventDefault()
    verBeneficios()
    return
  }
  detener()
  if(boton.dataset.ir!==undefined) {
    const n=Number(boton.dataset.ir)
    const volver=beneficios.contains(boton)
    const directo=menu.open||volver
    menu.close()
    ir(n,directo)
    if(volver){
      const titulo=piezas[n].querySelector('h1,h2')
      titulo.tabIndex=-1
      titulo.focus({preventScroll:true})
    }
  }
  if(boton.matches('.cerrar')) boton.closest('dialog').close()
  if(boton.matches('.info-aforo')) mostrarFicha()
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
siguiente.onclick=()=>indice===ultimo?verBeneficios():ir(indice+1)
anterior.onclick=()=>ir(indice-1)
beneficios.addEventListener('focusin',detener)
preguntas.addEventListener('focusin',detener)
buscar('#menu a[href="#preguntas-frecuentes"]').addEventListener('click',()=>{
  detener()
  menu.close()
})
window.addEventListener('hashchange',()=>{
  const destino=destinoDeLectura()
  if(!destino)return
  detener()
  if(menu.open)menu.close()
  mostrarDestino(destino)
  if(destino===beneficios)tituloBeneficios.focus({preventScroll:true})
  if(destino.matches('details'))destino.querySelector('summary').focus({preventScroll:true})
  sincronizar(ultimo)
})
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
  if(['End','Home','Escape'].includes(ev.key))detener()
  if(trasRecorrido()||beneficios.contains(ev.target)||preguntas.contains(ev.target))return
  if(ev.key===' '&&ev.target===document.body){
    ev.preventDefault()
    pelicula()
    return
  }
  const pasos = {ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}
  if(ev.key in pasos) {
    ev.preventDefault()
    if(indice===ultimo&&pasos[ev.key]>0)verBeneficios()
    else ir(indice+pasos[ev.key])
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
  window.addEventListener(evento,e=>{
    if(intento||trasRecorrido()||!viaje.contains(e.target))return
    if(!e.target.closest('#indice,[data-beneficios],.cotizar,.fotos'))cargar()
  },{passive:true,once:true})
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
  render?.detener()
  render=null
  en3D=false
  describirEscena()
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
    const {iniciarVisor}=await import('./visor.js?v=16')
    render=await iniciarVisor(lienzo,presentar,respaldo)
    pintar(valor)
  } catch(error){respaldo(error)}
}

// El reproductor y los collages quedan fuera de la carga de la portada.
const cercaBeneficios=new IntersectionObserver(([entrada])=>{
  if(!entrada.isIntersecting)return
  cercaBeneficios.disconnect()
  import('./beneficios.js?v=16').catch(error=>console.warn('Se conservan las portadas de los beneficios',error))
},{rootMargin:'550px 0px'})
cercaBeneficios.observe(beneficios)
