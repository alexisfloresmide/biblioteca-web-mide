import * as THREE from 'three'
import {sobrePlano} from './planos.js?v=16'
const {smoothstep:s,lerp:L,clamp}=THREE.MathUtils
const grados=180/Math.PI

function toma(camara,w,h,fov,cx,cy,x,y,z,ox,oy,oz,giro){
  // A 250 m, un near fijo de 6 cm redondeaba juntas y losetas al mismo
  // valor del búfer de profundidad. En altura queda libre el espacio sobre el techo.
  camara.near=clamp((y-15)*.28,.06,48)
  camara.fov=fov
  camara.position.set(x,y,z)
  camara.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h)
  camara.lookAt(ox+Math.tan(giro)*Math.hypot(x-ox,z-oz),oy,oz)
  camara.updateMatrixWorld()
}

export const umbral=2.34
export const enlace={x:.56,z:18.83}
const fondoPatio=6.83,tiempoPatio=.321,curvaPatio=1.64
const velocidadPatio=fondoPatio*curvaPatio/tiempoPatio

export function calle(camara,w,h,t,giro){
  const movil=w<=h
  const abre=s(t,-.04,1.08),entra=s(t,1.095,1.973)
  // Al volver desde Bolívar, dirigir la mirada a lo largo de Tacuba
  // antes de centrar la puerta. La trayectoria de ida queda despejada.
  const paseo=s(t,1.20,1.56)*Math.pow(1-s(t,1.56,1.97),1.44)
  const bolivar=s(t,1.01,1.24)*(1-s(t,1.24,1.52))
  // La cúbica sale del zaguán con la misma velocidad con que la cámara
  // continúa hacia la fuente, tanto en móvil como en escritorio.
  const duracion=umbral-1.97,distancia=movil?13.25:12.25
  const avance=clamp((t-1.97)/duracion,0,1)
  const tangente=velocidadPatio*duracion/distancia
  const cruza=avance*avance*(3-tangente+(tangente-2)*avance)
  const tramo=abre*(1-entra)
  const x=L(movil?1.85:.52,movil?-39.4:-40.1,abre)*(1-entra)
  // Librar los toldos de la acera opuesta y pasar sobre el barandal de
  // Tacuba. La cámara desciende al nivel del museo antes del zaguán.
  const barandal=s(t,1.48,1.95)*(1-s(t,2.074,2.305))
  const y=L(movil?4.18:4.45,4.93,abre)-3.12*entra+1.13*barandal
  const curva=4*tramo*(1-tramo)*(movil?3.27:1.7)
  const orilla=L(movil?22.1:20.4,9.25,s(t,.991,1.38))
  const z=L(L(movil?5.73:4.94,orilla,abre),movil?6.15:5.15,entra)-curva*(1-s(t,1,1.385))-distancia*cruza
  const centro=s(t,1.985,2.29)
  const cx=movil?L(.7,.5,abre):L(L(.735,.445,abre)+.218*entra,.5,centro)
  // Mantener las ruedas y los pasos dentro del encuadre al nivel de calle.
  const peaton=s(t,1.14,1.49)*(1-s(t,1.815,2.18))
  const cy=movil?.407-.057*abre+.042*entra+.108*centro+.089*bolivar-.047*peaton:
    L(.447,.5,abre)-.151*peaton*clamp(w/h/1.65,.67,1.15)
  // En retrato también se ve el retorno de Bolívar. El objetivo vuelve a
  // su ángulo original antes de cruzar el zaguán.
  const esquina=movil?s(t,.4,.89)*(1-s(t,1.04,1.54))*(1-s(w/h,.46,.8)):0
  const fov=movil?66+8*entra+7*paseo+16*esquina+3*bolivar:clamp(83*h/w,36,69)+9*paseo+10*bolivar
  toma(camara,w,h,fov,cx,cy,x,y,z,3.82*(1-abre)-(movil?28.2+.45*esquina:24.9)*tramo+(movil?7.9:9.3)*paseo-(movil?3.6:6.8)*bolivar,
    6.16-.2*abre-3.65*entra-.5*centro+.16*barandal-1.07*bolivar,.5-.75*abre-4.7*tramo-6.85*bolivar-10.5*cruza,giro*.32*(1-centro))
}

// Al elevarse sobre la fuente, la cámara conserva el centro de los anillos.
// El último fotograma cenital es la proyección del plano a idéntica escala.
function fuente(camara,w,h,t,radioPlano,cenital,cx,cy){
  const giro=s(t,umbral,2.64)
  const vuelo=s(t,2.376,2.739)
  const trazo=s(t,2.551,2.951)
  const fov=L(w<=h?74:clamp(83*h/w,36,69),cenital,vuelo)
  const radio=4.9+fondoPatio*Math.pow(1-clamp((t-umbral)/tiempoPatio,0,1),curvaPatio)
  const z=radio*Math.cos(vuelo*Math.PI*.5)
  const x=enlace.x*(1-giro)+.54*Math.sin(Math.PI*giro)
  const y=L(1.81,5.7,vuelo)*Math.pow(radioPlano/5.7,trazo)
  const objetivo=L(enlace.x,0,s(t,umbral,2.481))
  const hacia=L(1.81,.35,s(t,umbral,2.56))
  camara.up.set(0,1-vuelo,-vuelo)
  toma(camara,w,h,fov,cx,cy,x,y,z,objetivo,hacia,0,0)
  camara.up.set(0,1,0)
}

// La proyección cenital y la vista interior comparten el mismo pivote.
// El encuadre del primer fotograma coincide con el botón táctil de cada plano.
export function edificio(camara,w,h,tiempo,giro,salon,marco){
  const movil=w<=h
  const regreso=!salon&&tiempo>12.15
  const t=regreso?5:tiempo
  const mapa=sobrePlano(salon,t,w,h,marco)
  const retorna=!salon&&t>7
  const intro=salon?t-9:Math.min(t-3,(8.55-t)*4.3)
  // El giro parte de cero para coincidir exactamente con la planta cenital.
  const maqueta=s(intro,0,1.08)
  const descenso=s(intro,.91,1.999)
  // Alcanzar el interior del perímetro antes de bajar del nivel de la cornisa.
  // Al salir, repartir el giro lateral durante la subida y despejar la
  // velaria antes de inclinar la toma sobre las arcadas.
  const punto=1-Math.pow(1-descenso,salon?3.24:retorna?4.2:5.34)
  const flotar=salon?0:s(t,7.055,7.54)
  const cubierta=flotar*(1-s(t,8,8.164))
  const apertura=salon?6.9:17.5
  const cenital=clamp(48*h/w,26,55)
  const fovLocal=salon?(movil?69:clamp(75*h/w,38,62)):(movil?78:clamp(96*h/w,44,72))
  const fov=L(L(cenital,movil?65:50,maqueta),fovLocal,descenso)
  const anchoVista=salon?(movil?Math.max(16.6,31*w/h):Math.max(26,19.6*w/h)):
    (movil?Math.max(57,112*w/h):Math.max(85,68*w/h))
  const radio0=mapa.ancho*h/w/(2*Math.tan(cenital/2/grados))
  if(t<3&&!regreso){
    fuente(camara,w,h,t,radio0,cenital,mapa.centro,mapa.altura)
    return
  }
  // Reservar la franja de lectura bajo las cotas en pantallas muy cortas.
  // Ajustar la maqueta al área que realmente queda por encima del texto.
  // El marco se mide al cambiar el diseño, nunca durante el desplazamiento.
  const libre=movil?clamp(marco[3]??.55,.20,.55):.55
  const lateral=movil?0:1-s(marco[4]??.6,.44,.59)
  const compacta=movil?1-s(h,480,568):0
  const radio1=anchoVista*Math.max(1+(salon?.25:.18)*compacta+.24*lateral,(salon?.55:.52)/libre)*h/w/(2*Math.tan(fov/2/grados))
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
  const costado=salon?L(.355,.228,lateral):retorna?.275:L(.685,.772,lateral)
  const centro=L(mapa.centro,movil?.5:costado,maqueta)
  const ejeMovil=Math.min(.47*libre,L(.232,.267,s(h,568,760))-(salon?.038:.024)*compacta)
  const eje=L(mapa.altura,movil?ejeMovil:.418,maqueta)
  let x,y,z,ox,oy,oz,u,v
  let grua=0
  if(salon){
    const editorial=s(t,10.97,12.06),libro=s(t,12.04,12.9)
    // Seguir el pasillo desde arriba mientras se forman las filas.
    grua=Math.sin(editorial*Math.PI)**2
    x=L(.11,-.27,editorial)*(1-libro)+.9*grua
    y=1.395+.15*editorial+.63*libro+1.65*grua
    z=5.48-.34*editorial-9.52*libro+.22*grua
    ox=0
    oy=1.22+.23*editorial+.725*libro-.81*grua
    oz=-2.28-2.54*libro+2.13*grua
    u=movil?.5:.366+.27*editorial-.136*libro
    v=movil?.336+.164*libro+.13*grua:.49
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
    // Desde el cóctel seguimos el avance del borde de la velaria.
    x=L(x,movil?0:1,flotar)
    y=L(y,2.12,flotar)
    z=L(z,8.6,flotar)
    oy=L(oy,12.7,cubierta)
    oz=L(oz,-1.82,cubierta)
    u=L(u,movil?.5:.37,flotar)
    v=L(v,movil?.30:.49,flotar)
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
  const interior=s(intro,1.06,1.99)
  const fx=L(posX,x,punto),fz=L(posZ,z,punto)
  const fy=(posY+2.7)*Math.pow((y+2.7)/(posY+2.7),descenso)-2.7
  camara.up.set(-Math.sin(azimut)*(1-maqueta),maqueta,-Math.cos(azimut)*(1-maqueta)).normalize()
  const acercar=salon?3.1*s(t,11,11.94):0
  toma(camara,w,h,fov-acercar+grua*11+cubierta*(movil?4:14),L(centro,u,descenso),L(eje,v,descenso),fx,fy,fz,
    L(0,ox,interior),L(altura,oy,interior),L(0,oz,interior),
    giro*.53*descenso*(1-s(t,12,12.76)))
  camara.up.set(0,1,0)
}
