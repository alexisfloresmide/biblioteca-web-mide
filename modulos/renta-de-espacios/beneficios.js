// Las cuatro piezas son independientes. El primer fotograma también está
// disponible como WebP para lectura estática o conexiones con ahorro de datos.
const reducir=matchMedia('(prefers-reduced-motion: reduce)')
const automatico=()=>!reducir.matches&&!navigator.connection?.saveData
const tarjetas=new Map()
let reproductor

function pieza(lamina){
  const boton=lamina.querySelector('.animar')
  const rotulo=boton.querySelector('.etiqueta').textContent.toLowerCase()
  const contenedor=lamina.querySelector('.lienzo-lottie')
  let animacion,carga,visible=false,estado='inicial',enCurso=false

  function actualizar(){
    const puede=visible&&!document.hidden&&!document.querySelector('dialog[open]')
    const reproducir=puede&&estado==='reproduciendo'
    if(!animacion||reproducir===enCurso)return
    enCurso=reproducir
    if(enCurso)animacion.play()
    else animacion.pause()
    boton.setAttribute('aria-label',(enCurso?'Pausar':'Reproducir')+' animación de '+rotulo)
    boton.querySelector('use').setAttribute('href',enCurso?'#pause':'#play')
  }

  function cargar(){
    if(carga)return
    reproductor??=import('./lib/lottie.js')
    carga=Promise.all([
      reproductor,
      fetch('assets/beneficios/'+lamina.dataset.lottie+'.json').then(res=>{
        if(!res.ok)throw new Error('No se pudo cargar la animación')
        return res.json()
      })
    ]).then(([{default:lottie},datos])=>{
      const escena=lottie.loadAnimation({
        container:contenedor,renderer:'svg',animationData:datos,autoplay:false,loop:false,
        rendererSettings:{focusable:false,preserveAspectRatio:'xMidYMid meet'}
      })
      escena.setSubframe(false)
      escena.addEventListener('complete',()=>{
        estado='fin'
        escena.goToAndStop(0,true)
        actualizar()
      })
      escena.addEventListener('DOMLoaded',()=>{
        animacion=escena
        lamina.classList.add('lista')
        actualizar()
      })
      escena.addEventListener('data_failed',respaldo)
    }).catch(respaldo)
  }
  function respaldo(){
    lamina.classList.remove('lista')
    boton.disabled=true
    animacion?.destroy()
    animacion=null
  }
  function iniciar(){
    estado='reproduciendo'
    cargar()
    actualizar()
  }
  boton.addEventListener('click',()=>{
    if(estado==='reproduciendo'&&enCurso){
      estado='pausa'
      actualizar()
    }else iniciar()
  })
  lamina.closest('article').addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse'&&estado==='fin'&&automatico())iniciar()
  })
  return {
    cargar,actualizar,
    mostrar(valor){
      visible=valor
      if(visible&&estado==='inicial'&&automatico())iniciar()
      else actualizar()
    },
    reducirMovimiento(){
      estado='inicial'
      animacion?.goToAndStop(0,true)
      actualizar()
    }
  }
}

const cerca=new IntersectionObserver(entradas=>{
  for(const e of entradas)if(e.isIntersecting&&automatico())tarjetas.get(e.target).cargar()
},{rootMargin:'260px 0px'})
const vista=new IntersectionObserver(entradas=>{
  for(const e of entradas)tarjetas.get(e.target).mostrar(e.intersectionRatio>=.15)
},{threshold:.15})
for(const lamina of document.querySelectorAll('[data-lottie]')){
  tarjetas.set(lamina,pieza(lamina))
  cerca.observe(lamina)
  vista.observe(lamina)
}
function actualizar(){tarjetas.forEach(t=>t.actualizar())}
const ventana=new MutationObserver(actualizar)
document.querySelectorAll('dialog').forEach(dialogo=>ventana.observe(dialogo,{attributes:true,attributeFilter:['open']}))
document.addEventListener('visibilitychange',actualizar)
reducir.addEventListener('change',()=>{
  tarjetas.forEach((t,lamina)=>{
    if(reducir.matches)t.reducirMovimiento()
    else {vista.unobserve(lamina);vista.observe(lamina)}
  })
})
