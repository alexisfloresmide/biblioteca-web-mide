import * as THREE from 'three'
import {sobrePlano} from './planos.js?v=4'
const {smoothstep:s,lerp:L,clamp}=THREE.MathUtils
const grados=180/Math.PI

function toma(camara,w,h,fov,cx,cy,x,y,z,ox,oy,oz,giro){
  camara.fov=fov
  camara.position.set(x,y,z)
  camara.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h)
  camara.lookAt(ox+Math.tan(giro)*Math.hypot(x-ox,z-oz),oy,oz)
  camara.updateMatrixWorld()
}

export function calle(camara,w,h,t,giro){
  const movil=w<=h
  const abre=s(t,-.04,1.09),entra=s(t,.92,2.05),cruza=s(t,1.96,2.52)
  const x=L(movil?1.85:.52,movil?26.4:25.6,abre)*(1-entra)
  const y=L(movil?4.18:4.45,2.5,abre)-.69*entra
  const z=L(movil?5.73:4.94,movil?23.6:19.6,abre)-(movil?18.96:14.96)*entra-11.64*cruza
  const cx=movil?L(.7,.5,abre):L(.735,.387,abre)+.28*entra-.167*cruza
  const cy=movil?.407-.057*abre+.07*entra+.08*cruza:.447+.043*abre
  const fov=movil?66+8*entra:clamp(83*h/w,36,69)
  toma(camara,w,h,fov,cx,cy,x,y,z,3.82*(1-abre)+(movil?9.45:9)*abre*(1-entra),6.16-.2*abre-3.64*entra-.51*cruza,
    .5-.75*abre-7.3*cruza,giro*.32*(1-cruza))
}

// La proyección cenital y la vista interior comparten el mismo pivote.
// El encuadre del primer fotograma coincide con el botón táctil de cada plano.
export function edificio(camara,w,h,tiempo,giro,salon,marco){
  const movil=w<=h
  const regreso=!salon&&tiempo>12.15
  const t=regreso?5:tiempo
  const mapa=sobrePlano(salon,t,w,h,marco)
  const intro=salon?t-9:Math.min(t-3,(8.5-t)*1.64)
  const maqueta=s(intro,.015,1.035)
  const descenso=s(intro,.92,1.97)
  const punto=s(intro,.93,1.54)
  const flotar=s(t,7,8.04)
  const retorna=!salon&&t>7
  const apertura=salon?6.9:17.5
  const cenital=clamp(48*h/w,26,55)
  const fovLocal=salon?(movil?69:clamp(75*h/w,38,62)):(movil?78:clamp(96*h/w,44,72))
  const fov=L(L(cenital,movil?65:50,maqueta),fovLocal,descenso)
  const anchoVista=salon?(movil?Math.max(18,35.7*w/h):Math.max(30,21.4*w/h)):
    (movil?Math.max(57,112*w/h):Math.max(85,68*w/h))
  const radio0=mapa.ancho*h/w/(2*Math.tan(cenital/2/grados))
  const radio1=anchoVista*h/w/(2*Math.tan(fov/2/grados))
  const radio=Math.exp(L(Math.log(radio0),Math.log(Math.max(radio1,apertura)),maqueta))
  // Giro de cuarto de vuelta al entrar en la sala. El rectángulo largo
  // corresponde al eje horizontal en el plano y al eje Z en el modelo.
  const azimut=L(salon?Math.PI/2:0,salon?.48:retorna?-.51:.61,maqueta)-.28*punto+giro*2.9*maqueta*(1-punto)
  const inclinacion=(salon?.61:.72)*maqueta
  const distancia=radio*Math.sin(inclinacion)
  const posX=distancia*Math.sin(azimut)
  const posZ=distancia*Math.cos(azimut)
  const altura=maqueta*(salon?1.18:2.86)
  const posY=altura+radio*Math.cos(inclinacion)
  const centro=L(mapa.centro,movil?.5:salon?.355:retorna?.275:.685,maqueta)
  const ejeMovil=L(.232,.267,s(h,568,760))
  const eje=L(mapa.altura,movil?ejeMovil:.418,maqueta)
  let x,y,z,ox,oy,oz,u,v
  if(salon){
    const editorial=s(t,10.98,12.1),libro=s(t,12,12.82)
    x=L(.32,-.24,editorial)*(1-libro)
    y=1.59-.04*editorial+.63*libro
    z=5.36-.13*editorial-9.57*libro
    ox=0
    oy=1.06+.39*editorial+.725*libro
    oz=-2.28-2.54*libro
    u=movil?.5:.366+.27*editorial-.136*libro
    v=movil?.336+.164*libro:.49
  }else{
    const auditorio=s(t,4.91,6.09),fiesta=s(t,5.97,7.11)
    x=2.74-6.48*auditorio+7.55*fiesta-3.9*flotar
    y=1.64+1.59*auditorio-1.57*fiesta+2.74*flotar
    z=8.83+1.41*auditorio-2.1*fiesta
    ox=0
    oy=1.83+.14*auditorio-.13*fiesta
    oz=-2.56
    u=movil?.5:.632-.273*auditorio+.273*fiesta
    v=movil?.345:.48
    if(regreso){
      const cierre=s(tiempo,12.15,13.06)
      x=-4.75+3.27*cierre
      y=1.34+.63*cierre
      z=4.18+2.72*cierre
      u=.5
      oy=3.29
      oz=-3.86
    }
  }
  // La cámara entra desde arriba antes de inclinarse a la altura de la vista.
  const interior=s(intro,1.33,1.97)
  const fx=L(posX,x,punto),fz=L(posZ,z,punto)
  const fy=L(posY,y,descenso)
  camara.up.set(-Math.sin(azimut)*(1-maqueta),maqueta,-Math.cos(azimut)*(1-maqueta)).normalize()
  toma(camara,w,h,fov,L(centro,u,descenso),L(eje,v,descenso),fx,fy,fz,
    L(0,ox,interior),L(altura,oy,interior),L(0,oz,interior),
    giro*.53*descenso*(1-s(t,12,12.76)))
  camara.up.set(0,1,0)
}
