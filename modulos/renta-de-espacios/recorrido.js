import {gsap, ScrollTrigger} from './lib/movimiento.js'
import {etapas, fotos, espacios} from './espacios.js'

const buscar = selector=>document.querySelector(selector)
const icono = (nombre,clase='')=>`<svg aria-hidden="true" class="${clase}"><use href="#${nombre}"/></svg>`
const viaje = buscar('#viaje')
const escenario = buscar('.escena')
const punto = buscar('#punto')
const fondos = buscar('.respaldo')
const velo = buscar('.velo')
const menu = buscar('#menu')
const galeria = buscar('#galeria')
const solicitud = buscar('#solicitud')
const ficha = buscar('#ficha')
const planta = buscar('.tablero img')
const formulario = buscar('#datos')
const elegir = formulario.elements.evento
const siguiente = buscar('#siguiente')
const anterior = buscar('#anterior')
const reducido = matchMedia('(prefers-reduced-motion: reduce)')
const ultimo = etapas.length-1
const limitar = gsap.utils.clamp(0,ultimo)
const dos = i=>String(i).padStart(2,'0')
let indice=0, valor=0, foto=0, render, distancia, tramo, navegacion
let cargando=true
const entrada={avance:1}

function crearPaginas() {
  const capitulos=[buscar('.portada')]
  for(const [i,evento] of etapas.entries()) {
    if (i>0) {
      const capa = document.createElement('section')
      capa.className = 'capitulo' + (evento.aerea?' aerea':'') + (evento.titulo.length>10?' largo':'')
      capa.innerHTML = `
        <p class="tipo">${evento.tipo||evento.espacio}</p>
        <h2>${evento.titulo}<span>.</span></h2>
        <p class="detalle">${evento.texto}</p>
        ${evento.aforo?`<button class="aforo" aria-haspopup="dialog" aria-label="${evento.aforo}. Ver aforos y servicios de ${evento.espacio}">${icono('personas')}<span>${evento.aforo}</span>${icono('info')}</button>`:''}
        <div class="acciones">
          <button class="principal cotizar">Cotizar evento ${icono('flecha','salir')}</button>
          <button class="fotos">${icono('foto')}Ver fotos</button>
        </div>`
      buscar('#capitulos').append(capa)
      capitulos.push(capa)
    }
    if (evento.aerea) {
      const piso=document.createElement('small')
      piso.textContent=evento.tipo
      buscar('#opciones').append(piso)
    }
    const boton = document.createElement('button')
    boton.dataset.ir = i
    boton.innerHTML = (i===ultimo?'Consultar fecha':evento.titulo)+icono('flecha','derecha')
    buscar('#opciones').append(boton)
    if (evento.espacio) {
      const texto = evento.aerea?evento.espacio:evento.espacio+' · '+evento.titulo
      elegir.add(new Option(texto,i))
    }
  }
  return capitulos
}

const paginas=crearPaginas()
const capas = new Map()
function imagenFondo(id) {
  if (!capas.has(id)) {
    const img = new Image()
    img.src='assets/'+id+'.webp'
    img.alt=''
    fondos.append(img)
    capas.set(id,img)
  }
  return capas.get(id)
}
function mostrarFotos(t) {
  const a=Math.floor(t), b=Math.ceil(t)
  const imagen=imagenFondo(etapas[a].fotos[0])
  const llegada=imagenFondo(etapas[b].fotos[0])
  for(const img of capas.values()) img.style.opacity=img===imagen?1:0
  if (imagen!==llegada) {
    fondos.append(llegada)
    llegada.style.opacity=t-a
  }
}
function estadoActual(n) {
  const direccion = Math.sign(n-indice)
  for (const [i,capa] of paginas.entries()) {
    capa.inert=i!==n
    capa.style.visibility=i===n?'visible':'hidden'
    capa.style.opacity=i===n?1:0
    if (!direccion || reducido.matches) continue
    capa.getAnimations().filter(a=>a.id==='cambio').forEach(a=>a.cancel())
    if (i===indice) {
      capa.animate({visibility:['visible','visible'],opacity:[1,0],translate:['0 0','0 '+(-14*direccion)+'px']},
        {id:'cambio',duration:140,easing:'ease-in'})
    } else if (i===n) {
      capa.animate({opacity:[0,1],translate:['0 '+(18*direccion)+'px','0 0']},
        {id:'cambio',duration:330,delay:130,fill:'backwards',easing:'ease-out'})
    }
  }
  indice=n
  const etapa = etapas[n]
  buscar('#numero').innerHTML=dos(n+1)+'<small> / '+dos(etapas.length)+'</small>'
  anterior.disabled=n===0
  siguiente.setAttribute('aria-label', n===ultimo?'Volver al inicio':'Vista siguiente')
  siguiente.querySelector('use').setAttribute('href',n===ultimo?'#inicio':'#flecha')
  buscar('#estado').textContent = etapa.titulo
  for (const boton of menu.querySelectorAll('[data-ir]')) {
    if(Number(boton.dataset.ir)===n) boton.setAttribute('aria-current','step')
    else boton.removeAttribute('aria-current')
  }
}
const rampa = (t,inicio,fin)=>gsap.parseEase('power1.inOut')(gsap.utils.clamp(0,1,(t-inicio)/(fin-inicio)))
function pintar(posicion) {
  const t = reducido.matches ? Math.round(posicion) : limitar(posicion)
  valor=t
  const n=Math.round(t)
  if (t>0 || reducido.matches) {
    gsap.killTweensOf(entrada)
    entrada.avance=1
  }
  if(n!==indice) estadoActual(n)
  const final=rampa(t,7.12,7.94)
  const enPlano= rampa(t,1.04,1.65) - rampa(t,4.12,4.5)+rampa(t,5.15,5.88)
  const opacidad = render ? final : (cargando && t===0 ? 0 : 1)
  if(opacidad>0) mostrarFotos(render?ultimo:t)
  fondos.style.opacity=opacidad
  planta.hidden=!cargando || t>0
  const lienzo=buscar('#museo')
  lienzo.style.opacity = render ? 1-final : 0
  lienzo.style.pointerEvents = render&&t<7.75?'auto':'none'
  const oscuro = .77 + .17 * rampa(t,1.02,1.95)
  const cruce = rampa(t,4.46,4.67)-rampa(t,4.84,4.99)
  velo.style.opacity=render?Math.max(enPlano*oscuro,final,cruce):opacidad*.97
  escenario.style.setProperty('--cielo',enPlano)
  const luz = rampa(t,1.2,2)-rampa(t,2.16,2.94)
  const violeta = rampa(t,3.14,3.95)-rampa(t,4.1,4.57)
  escenario.style.setProperty('--atardecer',luz)
  escenario.style.setProperty('--violeta',violeta)
  if(render && final<1) render(t,entrada.avance)
  punto.style.visibility = render && t<.41?'visible':'hidden'
  punto.style.opacity = (1-rampa(t,.03,.4))*rampa(entrada.avance,.52,1)
}

function ir(n) {
  const destino = limitar(n)*distancia
  navegacion?.kill()
  if (reducido.matches) {
    window.scrollTo(0,destino)
    return
  }
  const scroll = {y: window.scrollY}
  navegacion=gsap.to(scroll,{
    y:destino,
    ease:'power2.inOut', duration:Math.min(2.6,.91+Math.abs(n-valor)*.26),
    onUpdate:()=>window.scrollTo(0,scroll.y)
  })
}
function preparar() {
  const anterior=distancia?window.scrollY/distancia:0
  distancia=Math.max(500,Math.round(window.innerHeight*1.18))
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
      invalidateOnRefresh:true,scrub:reducido.matches?true:.35}
  })
  pintar(limitar(window.scrollY/distancia))
}
function mostrarFoto(incremento=0) {
  const lista=etapas[indice].fotos
  foto=(foto+incremento+lista.length)%lista.length
  const id=lista[foto]
  buscar('#imagen').src='assets/'+id+'.webp'
  buscar('#imagen').alt=fotos[id]
  buscar('#leyenda').textContent=`${fotos[id]} · ${foto+1} / ${lista.length}`
}
function mostrarFicha() {
  const nombre=etapas[indice].espacio
  const {m2,aforos,servicios}=espacios[nombre]
  buscar('#tituloFicha').textContent=nombre
  buscar('#ficha tbody').innerHTML=aforos.map(([montaje,personas])=>
    `<tr><td>${montaje}</td><td>${personas}</td></tr>`).join('')
  buscar('#servicios').innerHTML=servicios.map(s=>`<p>${s}</p>`).join('')
  buscar('#medidas').textContent=m2 ? `Superficie útil de ${m2} m².` :
    'El montaje en 3D es ilustrativo. Al cotizar, solicita los m² útiles para tu evento.'
  ficha.showModal()
}

function cotizar() {
  if(ficha.open) ficha.close()
  elegir.value=String(indice===ultimo?1:indice)
  solicitud.showModal()
}

document.addEventListener('click',event=>{
  const boton=event.target.closest('button')
  if(!boton) return
  if(boton.dataset.ir!==undefined) {
    const n=Number(boton.dataset.ir)
    menu.close()
    ir(n)
  }
  if(boton.matches('.cerrar')) boton.closest('dialog').close()
  if(boton.matches('.aforo')) mostrarFicha()
  if(boton.matches('.cotizar')) cotizar()
  if(boton.matches('.fotos')) {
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

function respaldo() {
  cargando=false
  render=null
  pintar(valor)
}
buscar('#museo').addEventListener('webglcontextlost',respaldo)
async function cargar() {
  try {
    const {iniciarVisor}=await import('./visor.js')
    render=await iniciarVisor(buscar('#museo'),punto,()=>pintar(valor))
    cargando=false
    if (!reducido.matches && valor===0) {
      entrada.avance=0
      gsap.to(entrada,{avance:1,duration:1.5,ease:'power2.inOut',onUpdate:()=>pintar(valor)})
    }
    pintar(valor)
  } catch(error) {
    console.warn('Recorrido en fotografías',error)
    respaldo()
  }
}
cargar()
