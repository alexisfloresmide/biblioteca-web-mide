import * as THREE from 'three'

const {sin,cos}=Math
const {smoothstep:s,clamp}=THREE.MathUtils
const objetivo=new THREE.Vector3()
const q=new THREE.Quaternion(),inversa=new THREE.Matrix4()

// El tiempo viene del mismo reloj que los pasos. Los intervalos tienen
// distinta duración por persona y la reapertura tarda más que el cierre.
const cerrar=u=>s(u,-.094,0)-s(u,.033,.185)
function pestaneo(t,semilla){
  const periodo=3.85+.7*cos(semilla*5)
  const n=Math.round(t/periodo)
  const dt=t-n*periodo-.87*sin(n*1.97+semilla*4)
  return cerrar(dt)+(sin(n*4.13+semilla)>.91?.81*cerrar(dt-.32):0)
}

// Huesos locales de la cara Rocketbox. Guardar el reposo una sola vez
// permite retroceder, perder un cuadro o cambiar de detalle sin acumular giros.
export function expresion(h,tipo,semilla){
  const alto=new THREE.Vector3(0,1,0).applyQuaternion(h.Head.getWorldQuaternion(q).invert())
  const lado=new THREE.Vector3().subVectors(h.LEye.position,h.REye.position).normalize()
  const frente=new THREE.Vector3().crossVectors(lado,alto).normalize()
  const centro=new THREE.Vector3().lerpVectors(h.LEye.position,h.REye.position,.5)
  const escala=h.LEye.position.distanceTo(h.REye.position)/6.2
  function control(hueso){
    const origen=hueso.position.clone()
    return (subir,avanzar,abrir=0)=>{
      hueso.position.copy(origen).addScaledVector(alto,escala*subir)
        .addScaledVector(frente,escala*avanzar).addScaledVector(lado,escala*abrir)
    }
  }
  const mitades=['L','R'].map(pref=>{
    const ojo=h[pref+'Eye']
    return {
      signo:pref==='L'?1:-1,ojo,reposo:ojo.quaternion.clone(),
      superior:control(h[pref+'EyeBlinkTop']),inferior:control(h[pref+'EyeBlinkBottom']),
      interior:control(h[pref+'InnerEyebrow']),exterior:control(h[pref+'OuterEyebrow']),
      comisura:control(h[pref+'MouthCorner']),mejilla:control(h[pref+'Cheek']),
      labio:control(h[pref+'Upperlip']),surco:control(h[pref+'Caninus'])
    }
  })
  const entrecejo=control(h.MMiddleEyebrow),labio=control(h.MUpperLip)
  const pareja=tipo==='anfitriona'||tipo==='invitado'
  const familia=tipo==='madre'||tipo==='familia'
  const asimetria=.075*sin(semilla*7)
  let activo=false
  return (u,metros2,mirada,paso,objeto,interes=1)=>{
    if(metros2>=144&&!activo)return
    activo=metros2<144
    const detalle=1-s(metros2,49,144)
    const saludo=pareja?1-paso:0
    const animo=s(sin(.81*u+.41*sin(1.47*u)),.04,.93)
    let sonrisa=(pareja?.34:familia?.42:.09)+(.26+.19*saludo)*animo+.19*saludo
    let atencion=.59*s(sin(u*1.68+.69*cos(u)),.46,1)+.25*saludo
    const parpado=pestaneo(u,semilla)*detalle
    // Fijaciones breves intercaladas con desplazamientos rápidos de los ojos.
    const fase=u*.68+.15*sin(.81*u)
    const n=Math.floor(fase)
    const cambio=s(fase-n,0,.075)
    let horizontal=.26*mirada+.095*THREE.MathUtils.lerp(sin(n*4.1),sin((n+1)*4.1),cambio)
    let vertical=.037*sin(u*1.42)+(tipo==='familia'?.09:0)
    let convergencia=.012
    if(objeto&&interes>0){
      // Objetivo en coordenadas de la cabeza, también al inclinarse.
      objetivo.copy(objeto.position).applyMatrix4(inversa.copy(h.Head.matrixWorld).invert()).sub(centro)
      const z=Math.max(.01,objetivo.dot(frente))
      horizontal+=interes*(clamp(Math.atan2(objetivo.dot(lado),z),-.34,.34)-horizontal)
      vertical+=interes*(clamp(Math.atan2(objetivo.dot(alto),z),-.38,.19)-vertical)
      convergencia+=interes*.046
      atencion-=.31*interes
      sonrisa*=1-.73*interes
    }
    // Al acercar el visor, el fotógrafo entrecierra el ojo libre.
    const visor=tipo==='foto'?1-s(objeto.rotation.x,-.045,.13):0
    sonrisa*=detalle
    atencion*=detalle
    entrecejo(atencion*.19,0)
    labio(sonrisa*.039,0)
    for(const m of mitades){
      const i=m.signo
      const risa=sonrisa*(1+i*asimetria)
      const gesto=atencion*(1+i*.13)
      q.setFromAxisAngle(alto,detalle*(horizontal-i*convergencia))
      m.ojo.quaternion.copy(q)
      q.setFromAxisAngle(lado,-vertical*detalle)
      m.ojo.quaternion.multiply(q).multiply(m.reposo)
      const cierre=i===1?Math.max(parpado,.92*visor*detalle):parpado
      const seguir=vertical*detalle*(1-cierre)
      m.superior(-1.05*cierre+.68*seguir-.045*risa,.15*cierre)
      m.inferior(.44*cierre+.24*seguir+.16*risa,.04*cierre)
      m.interior(.27*gesto-.045*parpado,0)
      m.exterior(.39*gesto+.072*risa,0)
      m.comisura(.69*risa,-.32*risa,i*.55*risa)
      m.mejilla(.36*risa,.12*risa,i*.11*risa)
      m.labio(.145*risa,-.04*risa,i*.09*risa)
      m.surco(.21*risa,.02*risa,i*.11*risa)
    }
  }
}
