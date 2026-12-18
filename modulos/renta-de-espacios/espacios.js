export const fotos = {
  portada: 'Flores y mesas de banquete bajo las arcadas del MIDE',
  fachada: 'El antiguo convento en la esquina de Tacuba y Bolívar',
  tacuba: 'La puerta de entrada al MIDE en Tacuba 17',
  arcos: 'Vista del patio central y su fuente',
  reflejo: 'Reflejo de las arcadas en la fuente',
  mesa: 'Montaje de una cena junto al jardín del evento',
  recepcion: 'Recepción en el patio iluminado',
  arcadas: 'Iluminación de las arcadas del Claustro Principal',
  patio: 'Mesas alrededor de la fuente del Claustro',
  fuente: 'Ceremonia junto a la fuente',
  'fuente-floral': 'Flores blancas sobre la fuente del Claustro en una boda',
  boda: 'Banquete de bodas en el Claustro',
  gala: 'Cena de gala en el Claustro',
  auditorio: 'Iluminación y montaje de auditorio en el patio',
  taller: 'Sala Aristóteles con mesas de trabajo',
  editorial: 'Sala Aristóteles en formato auditorio',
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
      'La cubierta retráctil protege del sol y la lluvia. Hay un área de cocina y un espacio privado que puede funcionar como camerino.',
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
    texto:'En pleno Centro Histórico, los pendones del MIDE señalan la entrada al antiguo convento de Betlemitas.',
    fotos:['fachada','tacuba','arcos'], avanzar:'Acércate a la puerta',
  },
  {
    titulo:'Pasa al museo', tipo:'Museo Interactivo de Economía', estilo:'izquierda umbral', fondo:'tacuba',
    texto:'Cruza el portón de Tacuba. El Claustro te espera en la planta baja y la Sala Aristóteles, en el tercer piso.',
    fotos:['tacuba','arcos','taller'], avanzar:'Ver el plano',
  },
  {
    titulo:patio, grupo:'Planta baja', tipo:'MIDE  /  Planta baja', espacio:patio, estilo:'plano', mapa:'planta-baja', fondo:'arcos',
    texto:'La fuente marca el centro del patio. Bajo las arcadas puedes separar la recepción, el banquete y la pista de baile.',
    aforo:'Hasta 500 personas', fotos:['arcos','reflejo',...claustro], avanzar:'Entrar al Claustro',
  },
  {
    titulo:'A cielo abierto', tipo:'Planta baja', estilo:'centro', espacio:patio, fondo:'reflejo',
    texto:'Deja entrar la luz de la tarde. Si cambia el tiempo, la cubierta retráctil protege a tus invitados del sol y de la lluvia.',
    aforo:'Hasta 500 personas', fotos:['reflejo','arcos','arcadas'], avanzar:'Ver montajes',
  },
  {
    titulo:'Boda', tipo:'Banquete', espacio:patio, estilo:'izquierda', fondo:'boda', montaje:true,
    texto:'Recibe a tus invitados junto a la fuente. Al caer la noche, enciende las guirnaldas y reúne a todos a cenar.',
    aforo:'350 a 400 personas', fotos:['boda','portada','fuente','fuente-floral','gala'],
  },
  {
    titulo:'Conferencia', tipo:'Auditorio', espacio:patio, estilo:'derecha', fondo:'auditorio', montaje:true,
    texto:'Lleva la presentación más allá del escenario. Puedes contratar hasta 16 pantallas HD distribuidas alrededor del patio.',
    aforo:'Hasta 500 personas', fotos:['auditorio','arcadas'],
  },
  {
    titulo:'Cóctel', tipo:'Recepción', espacio:patio, estilo:'izquierda', fondo:'recepcion', montaje:true,
    texto:'Abre paso entre las mesas altas y las barras para que tus invitados puedan brindar, conversar y descubrir tu marca.',
    aforo:'Hasta 500 personas', fotos:['recepcion','arcadas','patio'],
  },
  {
    titulo:'Detrás de la celebración', grupo:'Servicios del Claustro', tipo:'Servicios', espacio:patio, aforo:'Hasta 500 personas', estilo:'derecha servicios', fondo:'mesa',
    texto:'Tu equipo cuenta con cocina y camerino. Para ampliar la pista, pregunta por la cubierta de la fuente.',
    fotos:['mesa','gala','portada'], avanzar:'Subir al tercer piso',
  },
  {
    titulo:sala, grupo:'Tercer piso', tipo:'MIDE  /  Tercer piso', espacio:sala, estilo:'plano inverso', mapa:'tercer-piso', fondo:'taller',
    texto:'Sube al tercer piso. Con las puertas cerradas, el grupo tiene privacidad para debatir, escribir o ensayar una presentación.',
    aforo:'Hasta 30 personas', fotos:aristoteles, avanzar:'Entrar a la sala',
  },
  {
    titulo:'Todos a la mesa', tipo:'Tercer piso', espacio:sala, estilo:'centro', fondo:'taller',
    texto:'Reúne al equipo en un solo lugar. La sala cuenta con wifi, proyector y sonido, además de espacio para servir café durante la pausa.',
    aforo:'Hasta 30 personas', fotos:aristoteles, avanzar:'Ver montajes',
  },
  {
    titulo:'Taller', tipo:'Sesión de trabajo', espacio:sala, estilo:'derecha', fondo:'taller', montaje:true,
    texto:'Distribuye las mesas en cuadro para intercambiar ideas cara a cara. Usa los rotafolios para recoger las propuestas del grupo.',
    aforo:'Hasta 30 según montaje', fotos:aristoteles,
  },
  {
    titulo:'Presentación editorial', tipo:'Auditorio', espacio:sala, estilo:'izquierda', fondo:'editorial', montaje:true,
    texto:'Coloca las sillas frente a la mesa de autores y proyecta fragmentos de la obra para acompañar la lectura y las preguntas.',
    aforo:'Hasta 30 personas', fotos:['editorial','taller'],
  },
  {
    titulo:'Tu evento en el MIDE', grupo:'Contacto', tipo:'Tacuba 17  /  Centro Histórico, CDMX', estilo:'centro cierre', fondo:'gala',
    texto:'Al rentar un espacio apoyas la labor educativa del museo. Cuéntanos tu idea y consulta las fechas disponibles.',
    fotos:todo,
  },
]
