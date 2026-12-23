export const fotos = {
  portada: {
    pie: 'Flores y mesas de banquete bajo las arcadas del MIDE',
    alt: 'Mesas con manteles verdes y arreglos altos de flores blancas bajo los arcos iluminados del MIDE',
  },
  fachada: {
    pie: 'El antiguo convento en la esquina de Tacuba y Bolívar',
    alt: 'Dos pendones verdes flanquean la esquina del MIDE, donde se cruzan las calles Tacuba y Bolívar',
  },
  tacuba: {
    pie: 'La puerta de entrada al MIDE en Tacuba 17',
    alt: 'Portón abierto del museo en Tacuba 17, junto a las vitrinas de la fachada de tezontle',
  },
  arcos: {
    pie: 'Vista del patio central y su fuente',
    alt: 'La fuente de piedra ocupa el centro del Claustro Principal, rodeado de columnas y arcos de cantera',
  },
  reflejo: {
    pie: 'Reflejo de las arcadas en la fuente',
    alt: 'Los arcos iluminados en violeta se reflejan en el agua sobre los azulejos de la fuente',
  },
  mesa: {
    pie: 'Montaje de una cena junto al jardín del evento',
    alt: 'Mesa de madera con copas, servilletas oscuras y un centro de flores rosas entre velas altas',
  },
  recepcion: {
    pie: 'Recepción en el patio iluminado',
    alt: 'Filas de sillas transparentes frente a pantallas azules entre los arcos del patio',
  },
  arcadas: {
    pie: 'Iluminación de las arcadas del Claustro Principal',
    alt: 'Desde una esquina del Claustro se ven dos corredores con vigas de madera y columnas iluminadas en morado',
  },
  patio: {
    pie: 'Mesas alrededor de la fuente del Claustro',
    alt: 'Mesas redondas con manteles blancos y centros de flores naranjas alrededor de la fuente',
  },
  fuente: {
    pie: 'Ceremonia junto a la fuente',
    alt: 'Dos bloques de sillas a ambos lados de la fuente decorada con follaje y flores en el Claustro Principal',
  },
  'fuente-floral': {
    pie: 'Flores blancas sobre la fuente del Claustro en una boda',
    alt: 'Una corona de flores blancas rodea la fuente frente a un fondo de telas blancas bajo los arcos',
  },
  boda: {
    pie: 'Banquete de bodas en el Claustro',
    alt: 'Mesas de boda con mantelería clara y velas frente a un arco floral iluminado en el Claustro',
  },
  gala: {
    pie: 'Cena de gala en el Claustro',
    alt: 'Mesas largas con manteles negros bajo lámparas colgantes y arreglos florales suspendidos',
  },
  auditorio: {
    pie: 'Iluminación y montaje de auditorio en el patio',
    alt: 'Un pasillo con flores de colores y velas separa dos filas de sillas bajo las arcadas iluminadas en violeta',
  },
  taller: {
    pie: 'Sala Aristóteles con mesas de trabajo',
    alt: 'Mesas en cuadro con flores al centro y dos rotafolios en la Sala Aristóteles',
  },
  editorial: {
    pie: 'Sala Aristóteles en formato auditorio',
    alt: 'Un pasillo central divide las filas de sillas frente a la mesa de ponentes de la Sala Aristóteles',
  },
}

const patio = 'Claustro Principal'
const sala = 'Sala Aristóteles'
const claustro = ['arcadas', 'patio', 'fuente', 'boda', 'gala', 'auditorio']
const aristoteles = ['taller', 'editorial']

export const espacios = {
  [patio]: {
    m2: 460, lados: '21.5 × 21.5 m', nota: 'La estimación incluye la fuente y excluye los corredores.',
    aforos: [['Auditorio', 'Hasta 500'], ['Cóctel', 'Hasta 500'], ['Banquete', '350 a 400']],
    servicios: [
      'La velaria retráctil protege del sol y la lluvia. Hay un área de cocina y un espacio privado que puede funcionar como camerino.',
      'Pregunta por la renta de pantallas, la cubierta para la fuente y las tarimas de hasta 9.76 × 3.66 m.',
    ],
  },
  [sala]: {
    m2: 72, lados: '12 × 6 m', nota: 'Estimación basada en el recinto que el plano identifica como Auditorio I. Confirma con Eventos que corresponde a esta sala.',
    aforos: [['Auditorio', 'Hasta 30'], ['Cóctel', 'Hasta 30'], ['Cena', 'Hasta 30']],
    servicios: [
      'La sala cuenta con wifi, proyector, Apple TV, sonido e iluminación básica.',
      'Puedes solicitar mesas y sillas para una sesión de trabajo y organizar una pausa de café en la misma sala.',
    ],
  },
}

const todo = ['portada', 'fachada', 'tacuba', 'arcos', ...claustro, 'recepcion', ...aristoteles]
export const etapas = [
  {titulo:'Inicio', grupo:'El museo', fotos:todo},
  {
    titulo:'Tacuba 17', tipo:'MIDE  /  Ciudad de México', estilo:'derecha', fondo:'fachada',
    alt: 'Peatones y una ciclista junto al MIDE en Tacuba y Bolívar. Las rampas con pasamanos bordean la fachada de balcones y vitrinas',
    texto:'Desde la esquina de Bolívar, sigue los pendones verdes hasta la entrada del MIDE, en el antiguo convento de Betlemitas.',
    fotos:['fachada','tacuba','arcos'], avanzar:'Ver la entrada',
  },
  {
    titulo:'Del otro lado', tipo:'Museo Interactivo de Economía', estilo:'izquierda umbral', fondo:'tacuba',
    alt: 'El portón de madera se abre hacia el zaguán y deja ver la fuente del patio al fondo',
    texto:'Al fondo del zaguán se asoma la fuente del Claustro. Ahí empieza el recorrido por los espacios en renta del MIDE.',
    fotos:['tacuba','arcos','taller'], avanzar:'Seguir la fuente',
  },
  {
    titulo:patio, grupo:'Planta baja', tipo:'MIDE  /  Planta baja', espacio:patio, estilo:'plano', mapa:'planta-baja', fondo:'arcos',
    alt: 'Plano de la planta baja del MIDE con el Claustro Principal resaltado alrededor de la fuente',
    texto:'La fuente marca el centro del patio. A su alrededor puedes distribuir las mesas, abrir una pista de baile o montar un escenario.',
    aforo:'Hasta 500 personas', fotos:['arcos','reflejo',...claustro], avanzar:'Levantar las arcadas',
  },
  {
    titulo:'Entre arcadas', tipo:'Planta baja', estilo:'izquierda relieve', espacio:patio, fondo:'reflejo',
    alt: 'Maqueta del patio con cuatro galerías de arcos y la fuente al centro',
    texto:'Imagina la llegada de tus invitados bajo los arcos. Hay una cocina para el banquete y un espacio privado que puedes usar como camerino.',
    aforo:'Hasta 500 personas', fotos:['reflejo','arcos','arcadas'], avanzar:'Ver el banquete',
  },
  {
    titulo:'Boda', tipo:'Banquete', espacio:patio, estilo:'izquierda', fondo:'boda', montaje:true,
    alt: 'Mesas redondas para la boda frente a un arco floral, con luces suspendidas sobre la fuente',
    texto:'Al caer la tarde, las guirnaldas iluminan la fuente. Recibe a tus invitados bajo las arcadas y reúne a todos para cenar en el patio.',
    aforo:'350 a 400 personas', fotos:['boda','portada','fuente','fuente-floral','gala'],
  },
  {
    titulo:'Conferencia', tipo:'Auditorio', espacio:patio, estilo:'derecha', fondo:'auditorio', montaje:true,
    alt: 'Filas de sillas a ambos lados de la fuente frente a la pantalla de la conferencia',
    texto:'El mismo patio se convierte en auditorio. Puedes sumar hasta 16 pantallas HD para que la presentación se vea desde las últimas filas.',
    aforo:'Hasta 500 personas', fotos:['auditorio','arcadas'],
  },
  {
    titulo:'Cóctel', tipo:'Recepción', espacio:patio, estilo:'izquierda', fondo:'recepcion', montaje:true,
    alt: 'Mesas altas y dos barras de bebidas bajo los arcos iluminados en violeta',
    texto:'Termina la charla y se encienden las barras. Entre las mesas altas y los sillones, tus invitados pueden seguir la conversación.',
    aforo:'Hasta 500 personas', fotos:['recepcion','arcadas','patio'],
  },
  {
    titulo:'Velaria retráctil', grupo:'Servicios del Claustro', tipo:'Servicios', espacio:patio, aforo:'Hasta 500 personas', estilo:'derecha servicios', fondo:'arcos',
    alt: 'Vista desde el patio de la cubierta blanca extendida sobre los rieles del Claustro',
    texto:'Con la velaria abierta, el patio recibe luz natural. Al extenderla, proteges a tus invitados del sol y la lluvia.',
    fotos:['arcos','recepcion','mesa'], avanzar:'Subir al tercer piso',
  },
  {
    titulo:sala, grupo:'Tercer piso', tipo:'MIDE  /  Tercer piso', espacio:sala, estilo:'plano inverso', mapa:'tercer-piso', fondo:'taller',
    alt: 'Plano del tercer piso del MIDE con la Sala Aristóteles resaltada en el extremo inferior derecho',
    texto:'En el tercer piso, el ruido del patio queda atrás. Aquí puedes reunir a tu equipo en privado o invitar a un grupo a conversar con un autor.',
    aforo:'Hasta 30 personas', fotos:aristoteles, avanzar:'Descubrir la sala',
  },
  {
    titulo:'A puerta cerrada', tipo:'Tercer piso', espacio:sala, estilo:'derecha relieve', fondo:'taller',
    alt: 'Maqueta de la Sala Aristóteles sin mobiliario, de planta rectangular con dos ventanas laterales',
    texto:'Organiza una sesión de trabajo con wifi, proyector y sonido. Hay espacio para servir el café sin salir de la sala.',
    aforo:'Hasta 30 personas', fotos:aristoteles, avanzar:'Preparar el taller',
  },
  {
    titulo:'Taller', tipo:'Sesión de trabajo', espacio:sala, estilo:'derecha', fondo:'taller', montaje:true,
    alt: 'Mesas de trabajo en cuadro con flores al centro y rotafolios al fondo de la Sala Aristóteles',
    texto:'Las mesas en cuadro permiten que todos se vean. Deja las ideas a la vista en los rotafolios mientras el grupo trabaja.',
    aforo:'Hasta 30 según montaje', fotos:aristoteles,
  },
  {
    titulo:'Presentación editorial', tipo:'Auditorio', espacio:sala, estilo:'izquierda', fondo:'editorial', montaje:true,
    alt: 'Sillas frente a la mesa de los ponentes y la pantalla con un libro abierto en la Sala Aristóteles',
    texto:'La atención pasa de la mesa a la pantalla. Proyecta un fragmento del libro y abre la conversación entre autores y lectores.',
    aforo:'Hasta 30 personas', fotos:['editorial','taller'],
  },
  {
    titulo:'Tu evento en el MIDE', grupo:'Contacto', tipo:'Tacuba 17  /  Centro Histórico, CDMX', estilo:'centro cierre', fondo:'gala',
    alt: 'Vista nocturna de las mesas de banquete alrededor de la fuente del Claustro Principal',
    texto:'Del patio a la sala, elige dónde reunir a tus invitados. Al rentar un espacio apoyas la labor educativa del MIDE.',
    fotos:todo,
  },
]
