import * as THREE from 'three'

// Cada fila o mesa tiene su propio tiempo de entrada. Un atributo por instancia
// conserva las llamadas de dibujo compartidas, incluso durante el fundido.
function preparar(shader){
  shader.vertexShader='attribute float presencia; varying float vPresencia;\n'+shader.vertexShader
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPresencia=presencia;')
  shader.fragmentShader='varying float vPresencia;\n'+shader.fragmentShader
}

// El mapa de profundidad integra muestras vecinas. Un patrón fijo en el
// espacio de la luz atenúa la sombra al ritmo de la pieza sin vibración.
const profundidad=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking})
profundidad.onBeforeCompile=shader=>{
  preparar(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
    #include <alphatest_fragment>
    float umbral=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    if(vPresencia<=umbral) discard;`)
}

export function fundirMaterial(material,instanciado=true){
  const anterior=material.onBeforeCompile
  material.transparent=true
  material.forceSinglePass=true
  material.defines={...material.defines,FUNDIDO_INSTANCIA:+instanciado}
  material.onBeforeCompile=shader=>{
    anterior.call(material,shader)
    if(instanciado)preparar(shader)
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      #if FUNDIDO_INSTANCIA == 1
        float capa=vPresencia;
        diffuseColor.a*=capa;
      #else
        float capa=opacity;
      #endif
      // Evitar que la oclusión ambiental siga dibujando la silueta
      // de una pieza casi invisible al final del fundido.
      if(capa<.08) {
        float umbral=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        if(capa < .08*umbral) discard;
      }`)
  }
}

export function fundirLote(lote,proyecta=false){
  // Los lotes pueden usar el mismo tablero o respaldo. Sólo se independiza
  // su lista de atributos, sin copiar los vértices ni los índices en la GPU.
  const original=lote.geometry
  const forma=new THREE.BufferGeometry()
  forma.index=original.index
  forma.attributes={...original.attributes}
  const alfa=new THREE.InstancedBufferAttribute(new Float32Array(lote.count).fill(1),1)
  alfa.setUsage(THREE.DynamicDrawUsage)
  forma.setAttribute('presencia',alfa)
  lote.geometry=forma
  if(proyecta)lote.customDepthMaterial=profundidad
  return alfa
}
