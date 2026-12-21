// Las coordenadas se miden en metros del edificio. El grano se mantiene fijo
// en la piedra al girar la maqueta y la veta sigue la dirección de la duela.
export const texturas=`
  varying vec3 coordenada;
  varying vec3 lugar;
  varying vec3 lado;
  uniform sampler2D roca;
  uniform sampler2D detalle;
  uniform sampler2D espejo;
  uniform vec2 resolucionMide;
  uniform float planoReflejo, materialMide, fiesta, tarde, limite, acabado, corte, viento, pulso;
  float azar(vec2 v){
    vec3 h=fract(vec3(v.xyx)*.1031);
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  vec3 relieveMide(vec3 n,vec3 sitio,float h){
    vec3 dx=dFdx(sitio),dy=dFdy(sitio);
    vec3 a=cross(dy,n),b=cross(n,dx);
    float det=dot(dx,a);
    return normalize(abs(det)*n-sign(det)*(dFdx(h)*a+dFdy(h)*b));
  }
  vec3 mosaico(vec2 punto){
    vec2 baldosa=fract(punto*6.5)-.5;
    float r=length(baldosa),a=atan(baldosa.y,baldosa.x);
    float filtro=clamp(fwidth(r)*.6,.006,.13);
    vec3 marfil=vec3(.69,.63,.49);
    vec3 azul=vec3(.026,.073,.177);
    float flor=.236+.106*cos(a*8.);
    float trazo=min(abs(r-flor),abs(r-.417));
    float petalo=1.-smoothstep(flor-filtro,flor+filtro,r);
    vec3 color=mix(marfil,vec3(.10,.225,.33),petalo*.9);
    color=mix(color,azul,1.-smoothstep(.006,.021+filtro,trazo));
    color=mix(color,vec3(.68,.38,.067),1.-smoothstep(.056,.087+filtro,r));
    float esquina=length(abs(baldosa)-.5);
    color=mix(color,azul,1.-smoothstep(.13,.143+filtro,esquina));
    color=mix(color,vec3(.23,.24,.205),smoothstep(.477-filtro,.502,max(abs(baldosa.x),abs(baldosa.y))));
    return mix(color,vec3(.255,.306,.318),smoothstep(.045,.18,fwidth(r)));
  }
`

export const superficie=`
  vec3 p=lugar;
  float nivel=limite+pulso*dot(p.xz,vec2(.103,.091));
  if(p.y>nivel||p.y>corte||p.y<planoReflejo)discard;
  vec3 n=abs(lado);
  vec2 st=n.y>.7?coordenada.xz:vec2(n.z>n.x?coordenada.x:coordenada.z,coordenada.y);
  #ifdef CARPINTERIA
    st=coordenada.xy;
  #endif
  vec3 grano=texture2D(detalle,st*.76).rgb;
  float poro=texture2D(detalle,st*2.67).g;
  float irregular=texture2D(detalle,st*.29).b;
  vec3 veta=texture2D(roca,st*vec2(.72,.51)).rgb;
  vec3 ojo=normalize(cameraPosition-p);
  float fresnel=pow(1.-clamp(dot(lado,ojo),0.,1.),3.);
  float relieve=0.;
  float espesor=0.;
  if(materialMide==1.){
    // Tezontle. La fotografía aporta la distribución de la roca volcánica.
    vec3 c=max(vec3(.14),veta*vec3(3.05,3.29,3.65));
    c*=.28+grano.g*.81+poro*.53;
    diffuseColor.rgb*=mix(vec3(.94),c, .86);
    relieve=.0042*(veta.r+grano.g*.46+poro*.29);
  }else if(materialMide==2.){
    float surco=smoothstep(.31,.56,grano.g);
    float grises=.78*(irregular-.5)+.38*(grano.b-.5)+.32*(grano.g-.5)+.14*(poro-.5);
    diffuseColor.rgb*=vec3(.96,.98,1.015)*(.945+grises+.10*surco);
    relieve=.0011*(.65*grano.g+.45*veta.r+.4*poro+.36*surco);
  }else if(materialMide==3.||materialMide==10.){
    vec2 vetaUV=st*vec2(1.52,.55)+vec2(.05*grano.b,.01);
    if(materialMide==10.)vetaUV+=azar(vec2(floor(p.x*7.5+.5),.5));
    espesor=texture2D(detalle,vetaUV).r;
    diffuseColor.rgb*=vec3(.98,.88,.81)*(.43+1.05*espesor+.23*(irregular-.5));
    relieve=.00065*espesor;
    roughnessFactor=.27+.16*espesor;
  }else if(materialMide==4.){
    vec2 losa=st/vec2(.865,.865);
    vec2 anchoJunta=min(fwidth(losa),.25);
    vec2 canto=abs(fract(losa)-.5);
    vec2 junta=smoothstep(.495-anchoJunta*.47,.498+anchoJunta*.47,canto)*min(vec2(1.),.013/max(anchoJunta,vec2(.0001)));
    float borde=max(junta.x,junta.y);
    espesor=azar(floor(losa));
    diffuseColor.rgb*=mix(.76,1.1,espesor)*(1.-borde*.71)*(.55+.32*grano.g+.39*grano.b+.18*poro);
    relieve=.0015*grano.g+.0005*poro-.003*borde;
    roughnessFactor=.52+.23*grano.b;
  }else if(materialMide==7.){
    diffuseColor.rgb=mosaico(st)*(.85+.27*grano.g);
    roughnessFactor=.33;
  }else if(materialMide==8.){
    float tejido=texture2D(detalle,st*3.6).g;
    diffuseColor.rgb*=(.93+.14*tejido);
    relieve=.0001*tejido;
  }else if(materialMide==9.){
    diffuseColor.rgb*=vec3(.97,.996,1.04)*(.945+.115*grano.b+.033*(poro-.5)+.09*(irregular-.5));
    relieve=.00047*(poro+grano.b);
  }else if(materialMide==15.){
    roughnessFactor=max(.82,roughnessFactor);
    diffuseColor.rgb*=.95+.09*grano.g;
  }else if(materialMide==11.){
    diffuseColor.rgb*=.835+.24*grano.g;
    relieve=.00033*poro;
  }
  if(relieve!=0.)normal=relieveMide(normal,-vViewPosition,relieve*acabado);
`

export const reflejos=`
  vec2 reflejada=gl_FragCoord.xy/resolucionMide;
  reflejada.y=1.-reflejada.y;
  if(materialMide==5.){
    outgoingLight+=vec3(1.19,.72,.31)*(.23+1.14*tarde);
  }else if(materialMide==6.){
    vec3 r=reflect(-ojo,lado);
    vec2 vista=r.xy/max(.22,abs(r.z));
    vec2 uv=vec2(.9,.62)*vista+st*.042+grano.b*.013;
    float follaje=texture2D(detalle,uv*.72).b+.4*texture2D(detalle,uv*3.).g;
    float hojas=smoothstep(.63,.91,follaje);
    vec3 calle=mix(vec3(.056,.069,.044),vec3(.44,.64,.79),smoothstep(.05,.49,r.y));
    calle=mix(calle,vec3(.032,.058,.046),hojas);
    vec2 ventana=abs(fract(uv*vec2(4.4,2.9))-.5);
    calle*=1.-.57*step(ventana.x,.23)*step(ventana.y,.27)*(1.-smoothstep(.01,.49,uv.y));
    outgoingLight=mix(outgoingLight*.46,calle,.22+fresnel*.62);
  }else if(materialMide==10.&&p.y>-.006&&lado.y>.84){
    vec3 spec=textureLod(espejo,reflejada+vec2(espesor-.5,grano.b-.5)*.014,2.05+grano.g).rgb;
    outgoingLight+=spec*(.105+.345*fresnel)*(.53+espesor);
  }else if(materialMide==12.){
    // La ondulación de la lámina es máxima alrededor del surtidor.
    float r=length(p.xz);
    float onda=cos(91.*r-5.*viento)*.0037/(.5+1.9*r);
    vec2 d=(texture2D(detalle,p.xz*.55+viento*.025).gb-.5)*vec2(.013,.033);
    d+=p.xz*(onda/max(.001,r));
    vec3 luzAgua=textureLod(espejo,reflejada+d,.4).rgb;
    vec3 fondo=mosaico(st+d*2.)*vec3(.21,.34,.35);
    outgoingLight=mix(fondo*(1.-.63*tarde),luzAgua,.43+fresnel*.54);
    outgoingLight*=1.-.45*smoothstep(1.28,1.71,r);
  }else if(materialMide==13.){
    float rebote=pow(abs(reflect(-ojo,lado).y),6.);
    outgoingLight+=(vec3(.16,.133,.119)*rebote+.056*fresnel)*(1.-roughnessFactor);
  }
`

export function tipo(nombre){
  if(/^Aristoteles_(Patina|Pintura_)/.test(nombre))return 15
  if(/Agua de la fuente/.test(nombre))return 12
  if(/costura/.test(nombre))return 14
  if(/Pendón/.test(nombre))return 8
  if(/Tezontle/.test(nombre))return 1
  if(/Calle · adoquín/.test(nombre))return 16
  if(/Acera · loseta/.test(nombre))return 17
  if(/Cantera|Basalto/.test(nombre))return 2
  if(/Cal |Cal$|Cal_|de cal/.test(nombre))return 9
  if(/Duela/.test(nombre))return 10
  if(/Roble|Madera/.test(nombre))return 3
  if(/Loseta/.test(nombre))return 4
  if(/Cristal ámbar|_Luz/.test(nombre))return 5
  if(/Vidrio/.test(nombre))return 6
  if(/Talavera/.test(nombre))return 7
  if(/Asiento|Respaldo|Mantel|Mesa_Azul/.test(nombre))return 11
  if(/Hierro|Bronce|Acero|Laton|Herraje/.test(nombre))return 13
  return 0
}
