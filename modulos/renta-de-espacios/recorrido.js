import {gsap, ScrollTrigger} from './lib/movimiento.js'
import {etapas, fotos, espacios} from './espacios.js?v=2'

const buscar = selector=>document.querySelector(selector)
const icono = (nombre,clase='')=>`<svg aria-hidden="true" class="${clase}"><use href="#${nombre}"/></svg>`
const viaje = buscar('#viaje')
const escenario = buscar('.escena')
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
  const anteriorIndice=indice
  indice=n
  const etapa=etapas[n]
  const img=prepararFoto(n)
  if(!img||img.naturalWidth)fondoActivo(img)
  piezas.forEach((capa,i)=>{
    capa.inert=i!==n
    capa.classList.toggle('actual',i===n)
    if (i!==n || reducido.matches || n===anteriorIndice)return
    const texto=capa.querySelectorAll('.copia > *, .firma, .presentacion, .previsualizar')
    texto.forEach((item,k)=>{
      item.getAnimations().filter(a=>a.id==='entrada').forEach(a=>a.cancel())
      item.animate({opacity:[0,1],translate:['0 '+(Math.sign(n-anteriorIndice)*22)+'px','0 0']},
        {id:'entrada',duration:410,delay:80+32*k,fill:'backwards',easing:'cubic-bezier(.2,.75,.25,1)'})
    })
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
function pintar(posicion){
  const t=limitar(reducido.matches?Math.round(posicion):posicion)
  valor=t
  const n=Math.round(t)
  if(n!==indice)estadoActual(n)
  if(t>0){
    prepararFoto(Math.ceil(t))
    if(!intento)cargar()
  }
  barra.style.transform='scaleX('+t/ultimo+')'
  if(t<=1)portada.style.transform='scale('+(1+t*.18)+')'
  if(visible)visible.style.transform='scale('+(1.05+.083*(t-n))+')'
  if(etapas[n].mapa){
    const p=piezas[n].querySelector('.plano-dibujo')
    p.style.transform='scale('+(1+(t-n)*.23)+')'
  }
  // Completar el fundido incluso si el usuario se detiene entre dos vistas.
  if(render){
    try {
      const modelo= n===1 || n===2 || etapas[n].montaje || (t>=2.5 && t<2.78)
      const listo=render(t,Boolean(modelo))
      lienzo.style.opacity=listo?1:0
      lienzo.style.pointerEvents=listo?'auto':'none'
    }catch(error){ respaldo(error) }
  }
}
function ir(n,directo=false){
  n=limitar(n)
  const destino=n*distancia
  navegacion?.kill()
  if(n>0){
    prepararFoto(n)
    if(!intento)cargar()
  }
  if(reducido.matches||directo||Math.abs(n-valor)>2){
    window.scrollTo(0,destino)
    tramo.scrollTrigger.update()
    tramo.scrollTrigger.getTween()?.progress?.(1)
    pintar(n)
    return
  }
  const scroll={y:window.scrollY}
  navegacion=gsap.to(scroll,{y:destino,ease:'power2.inOut',duration:n===2?1.62:1.13,
    onUpdate:()=>window.scrollTo(0,scroll.y)})
}
function preparar() {
  const anterior=distancia?window.scrollY/distancia:0
  distancia=Math.max(500,Math.round(window.innerHeight*1.04))
  viaje.style.setProperty('--ruta',distancia*ultimo+'px')
  if (tramo) {
    tramo.scrollTrigger?.kill(false)
    tramo.kill()
    window.scrollTo(0,limitar(anterior)*distancia)
  }
  const progreso = {v:0}
  tramo = gsap.to(progreso,{
    v:ultimo,ease:'none',onUpdate:()=>pintar(progreso.v),
    scrollTrigger:{trigger:viaje,start:'top top',end:()=>'+='+distancia*ultimo,
      invalidateOnRefresh:true,scrub:reducido.matches?true:.28}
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
  if(ev.altKey || ev.metaKey || ev.ctrlKey) return
  if(galeria.open && ['ArrowLeft','ArrowRight'].includes(ev.key)) mostrarFoto(ev.key==='ArrowLeft'?-1:1)
  if(document.querySelector('dialog[open]')) return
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
estadoActual(0)
preparar()
window.addEventListener('wheel',()=>navegacion?.kill(),{passive:true})
window.addEventListener('touchstart',()=>navegacion?.kill(),{passive:true})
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
  lienzo.style.opacity=0
  lienzo.style.pointerEvents='none'
  console.warn('Recorrido en fotografías',error)
}
lienzo.addEventListener('webglcontextlost',respaldo)
async function cargar(){
  intento=true
  if(navigator.connection?.saveData || !window.WebGL2RenderingContext)return
  try {
    const {iniciarVisor}=await import('./visor.js?v=2')
    render=await iniciarVisor(lienzo,()=>pintar(valor))
    pintar(valor)
  } catch(error){respaldo(error)}
}
