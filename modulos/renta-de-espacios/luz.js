import * as THREE from 'three'

// Los dos acabados se calculan en las mismas coordenadas que las aristas del modelo.
// Así el barrido puede detenerse o recorrerse al revés sin desalinear el dibujo.
const parametros = `
  varying vec3 lugar;
  uniform float corte;
  uniform float tinta;
  uniform float noche;
  uniform float fiesta;
  uniform float salon;
  uniform float alto;
  float papel(vec3 p) {
    return smoothstep(tinta - 0.55, tinta + 0.55, p.x - 0.52 * p.z);
  }
  bool ocultar(vec3 p) {
    vec2 limite = mix(vec2(10.69),vec2(3.78,4.86),salon);
    vec2 borde = smoothstep(limite, limite+vec2(.23), p.xz);
    float nivel = mix(10.0, 4.1, salon);
    float h = mix(nivel, .54, corte*max(borde.x,borde.y));
    return p.y > min(h,alto);
  }
`
const colorEscena = `
  if(ocultar(lugar)) discard;
  vec2 p = abs(lugar.xz);
  float radio = max(p.x,p.y);
  float suelo = 1.0 - smoothstep(0.,.06,lugar.y);
  vec2 modulos = mod(p+3.,6.)-3.;
  float columna = min(length(vec2(modulos.x,p.y-12.)), length(vec2(p.x-12.,modulos.y)));
  float penumbra = smoothstep(10.4,14.,radio);
  float pie = 1.0 - smoothstep(.12,1.6,columna);
  float fuente = 1.0 - smoothstep(2.07,2.85,length(p));
  float sombra = 1.0-.44 * penumbra - suelo*(.47*pie+.50*fuente);
  float altura = max(lugar.y,0.);
  float foco = exp(-columna*columna / (.39+altura*.21)) * exp(-altura*.24);
  float banio = 1. - smoothstep(11.6,15.2,radio);
  float rayos = .36 + .64 * cos(0.52 * (lugar.x + lugar.z));
  vec3 lampara = mix(vec3(1.,.42,.095),vec3(.64,.09,1.15),fiesta);
  vec3 destello = lampara * (1.6*foco+.2*rayos*(1.-banio));
  vec3 patio = outgoingLight * sombra + noche * destello * (1. - .82 * suelo);
  float borde = max(p.x/4.,p.y/5.);
  float contacto = 1.0 - .38 * smoothstep(.83,1.,borde) * (1.0-smoothstep(.0,1.4,altura));
  float franja = .5+.5*cos(lugar.z*2.25);
  vec3 sala = outgoingLight * contacto * (.9+.12*franja) + vec3(.115,.081,.043)*franja*smoothstep(1.9,3.9,altura);
  outgoingLight = max(vec3(.0025,.0023,.0035),mix(patio,sala,salon));
  float grano = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  outgoingLight *= (.946+grano*.108);
  float azul = papel(lugar);
  vec3 linea = vec3(.006,.029,.111) + min(outgoingLight,vec3(.9))*vec3(.09,.23,.46);
  float tramado = step(.90, fract((gl_FragCoord.x-gl_FragCoord.y)*.16));
  linea += vec3(.018,.03,.046) * tramado * (1.-suelo);
  outgoingLight = mix(outgoingLight, linea, azul);
`

function inyectar(material, variables, acabado) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, variables)
    shader.vertexShader = 'uniform float origen; varying vec3 lugar;\n' + shader.vertexShader.replace(
      '#include <project_vertex>',
      'lugar = (modelMatrix * vec4(transformed,1.)).xyz - vec3(origen,0.,0.);\n#include <project_vertex>'
    )
    shader.fragmentShader = parametros + shader.fragmentShader.replace(
      '#include <opaque_fragment>', acabado+'\n#include <opaque_fragment>'
    )
  }
  material.customProgramCacheKey = () => acabado
}

export function iluminar(escena, patio, sala, perfiles) {
  const sol = new THREE.DirectionalLight(0xffe6c7, 2.6)
  const cielo = new THREE.HemisphereLight(0xfff8ed,0xe6c9c4,1.65)
  const relleno = new THREE.DirectionalLight(0xb2caff, .68)
  sol.position.set(-8,24,12)
  relleno.position.set(8,12,-14)
  sol.castShadow = true
  const sombra = sol.shadow
  const tamano = window.innerWidth < 800 ? 1024 : 2048
  sombra.mapSize.set(tamano,tamano)
  sombra.normalBias = .022
  sombra.bias = -.00024
  Object.assign(sombra.camera,{left:-23,right:23,bottom:-23,top:23,near:.5,far:65})
  sombra.camera.updateProjectionMatrix()
  escena.add(sol, sol.target, cielo, relleno)

  const comunes = {
    origen:{value:0}, tinta:{value:-27}, noche:{value:0}, fiesta:{value:0},
    corte:{value:1}, salon:{value:0}, alto:{value:10},
  }
  const cuarto = {...comunes, origen:{value:32}, corte:{value:1}, salon:{value:1}, tinta:{value:30}}
  for (const espacio of [patio,sala]) {
    const materiales = new Set()
    espacio.traverse(objeto=>{
      if (!objeto.isMesh) return
      objeto.castShadow = true
      objeto.receiveShadow = true
      const material = objeto.material
      if (materiales.has(material)) return
      materiales.add(material)
      inyectar(material, espacio===sala?cuarto:comunes, colorEscena)
    })
  }

  const geometria = new THREE.BufferGeometry()
  const vertices = new THREE.Int16BufferAttribute(perfiles,3)
  geometria.setAttribute('position',vertices)
  const pluma = new THREE.LineBasicMaterial({color:0xdbf1ff,transparent:true,depthWrite:false})
  inyectar(pluma,comunes,`
    if (ocultar(lugar)) discard;
    float azul = papel(lugar);
    diffuseColor.a = azul * .67;
    if(diffuseColor.a < .005) discard;
  `)
  const lineas = new THREE.LineSegments(geometria,pluma)
  lineas.scale.setScalar(1/1800)
  lineas.frustumCulled = false
  // Adelantar los trazos una fracción de la profundidad para resolver las caras coplanares.
  const aristas = pluma.onBeforeCompile
  pluma.onBeforeCompile = shader => {
    aristas(shader)
    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\ngl_Position.z -= .000009 * gl_Position.w;')
  }
  patio.add(lineas)
  const calida = new THREE.Color(0xffba78)
  const mediodia = new THREE.Color(0xfff5dd)
  const violeta = new THREE.Color(0xa791fc)
  const dia = new THREE.Color(0xf8faff)
  const tarde = new THREE.Color(0xffcda5)
  const noche = new THREE.Color(0x9074d2)
  return ({tinta,corte,altura,corteSala,dusk,party,room})=>{
    comunes.origen.value=patio.position.x
    cuarto.origen.value=sala.position.x
    comunes.tinta.value = tinta
    comunes.corte.value = corte
    comunes.noche.value = dusk
    comunes.fiesta.value = party
    comunes.alto.value = altura
    cuarto.corte.value = corteSala
    lineas.visible = tinta<25
    sol.position.x = -8 + 32 * room
    sol.target.position.x = 32 * room
    sol.color.copy(mediodia).lerp(calida,dusk).lerp(violeta,party)
    cielo.color.copy(dia).lerp(tarde,dusk).lerp(noche,party)
    cielo.intensity = 1.40 - .51*dusk + .2*room
    sol.intensity = 2.25 - 1.21*dusk - .65*room
    relleno.intensity = .72-.29*dusk
  }
}
