// El WebP de cada pieza coincide con el fotograma cero de su composición.
const reducir=matchMedia('(prefers-reduced-motion: reduce)')
const permitir=()=>!reducir.matches&&!navigator.connection?.saveData
const tarjetas=new Map()
let reproductor

async function cargar(lamina,pieza){
  pieza.cargando=true
  try{
    reproductor??=import('./lib/lottie.js')
    const [{default:lottie},respuesta]=await Promise.all([
      reproductor,fetch('assets/beneficios/'+lamina.dataset.lottie+'.json?v=10')
    ])
    if(!respuesta.ok)throw new Error('No se pudo cargar '+lamina.dataset.lottie)
    // El color lo comparte la tarjeta con su cartel estático. La fuente
    // de After Effects sigue incluyendo el fondo para otros usos.
    const animationData=await respuesta.json()
    animationData.layers=animationData.layers.filter(capa=>capa.nm!=='Papel')
    const escena=lottie.loadAnimation({
      container:lamina.querySelector('.lienzo-lottie'),
      renderer:'svg',animationData,autoplay:false,loop:true,
      rendererSettings:{focusable:false,preserveAspectRatio:'xMidYMid meet'}
    })
    // El SVG puede estar listo antes que los recortes incrustados del collage.
    await Promise.all(['DOMLoaded','loaded_images'].map(evento=>new Promise((resolve,reject)=>{
      escena.addEventListener(evento,resolve)
      escena.addEventListener('data_failed',reject)
    })))
    pieza.escena=escena
    actualizar()
  }catch(error){
    console.warn('Se conserva el primer fotograma de '+lamina.dataset.lottie,error)
  }
}

function actualizar(){
  const animar=permitir()
  const activa=animar&&!document.hidden&&!document.querySelector('dialog[open]')
  for(const [lamina,pieza] of tarjetas){
    if(!pieza.escena){
      if(activa&&pieza.cerca&&!pieza.cargando)cargar(lamina,pieza)
      continue
    }
    lamina.classList.toggle('lista',animar)
    if(activa&&pieza.visible)pieza.escena.play()
    else pieza.escena.pause()
  }
}

const cerca=new IntersectionObserver(entradas=>{
  for(const e of entradas)tarjetas.get(e.target).cerca=e.isIntersecting
  actualizar()
},{rootMargin:'260px 0px'})
const vista=new IntersectionObserver(entradas=>{
  for(const e of entradas)tarjetas.get(e.target).visible=e.isIntersecting
  actualizar()
})
for(const lamina of document.querySelectorAll('[data-lottie]')){
  tarjetas.set(lamina,{})
  cerca.observe(lamina)
  vista.observe(lamina)
}
const ventana=new MutationObserver(actualizar)
document.querySelectorAll('dialog').forEach(dialogo=>ventana.observe(dialogo,{attributes:true,attributeFilter:['open']}))
document.addEventListener('visibilitychange',actualizar)
reducir.addEventListener('change',actualizar)
navigator.connection?.addEventListener?.('change',actualizar)
