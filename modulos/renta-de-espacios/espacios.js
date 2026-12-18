export const fotos = {
  arcadas: 'Iluminación de las arcadas del Claustro Principal',
  patio: 'Mesas alrededor de la fuente del Claustro',
  fuente: 'Ceremonia junto a la fuente',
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

// Completar m2 solo con la superficie útil validada por Eventos.
export const espacios = {
  [patio]: {
    m2: null,
    aforos: [['Auditorio', 'Hasta 500'], ['Cóctel', 'Hasta 500'], ['Banquete', '350 a 400']],
    servicios: [
      'La cubierta retráctil protege del sol y la lluvia. Hay un área de cocina y un espacio privado que puede funcionar como camerino.',
      'Pregunta por la renta de pantallas, la cubierta para la fuente y las tarimas de hasta 9.76 × 3.66 m.',
    ],
  },
  [sala]: {
    m2: null,
    aforos: [['Auditorio', 'Hasta 30'], ['Cóctel', 'Hasta 30'], ['Cena', 'Hasta 30']],
    servicios: [
      'La sala cuenta con wifi, proyector, Apple TV, sonido e iluminación básica.',
      'Puedes solicitar mesas y sillas para una sesión de trabajo y organizar una pausa de café en la misma sala.',
    ],
  },
}

// Los modelos solo ilustran los montajes. Las capacidades son independientes del número de sillas dibujadas.
export const etapas = [
  { titulo: 'Inicio', fotos: [...claustro, ...aristoteles] },
  {
    titulo: patio, espacio: patio, tipo: 'Planta baja',
    texto: 'Dieciséis arcos rodean la fuente del antiguo convento de Betlemitas. Una cubierta retráctil permite aprovechar la luz natural y resguardarse de la lluvia.',
    fotos: claustro, aforo: 'Hasta 500 personas según el montaje', aerea: true,
  },
  {
    titulo: 'Boda', espacio: patio,
    texto: 'Recibe a tus invitados junto a la fuente y reúne a todos a cenar bajo las arcadas iluminadas.',
    fotos: ['boda', 'fuente', 'gala'], aforo: 'De 350 a 400 personas en banquete',
  },
  {
    titulo: 'Conferencia', espacio: patio,
    texto: 'Monta una tarima para los ponentes y proyecta tu presentación en las pantallas que rodean el patio.',
    fotos: ['auditorio', 'arcadas'], aforo: 'Hasta 500 personas en auditorio',
  },
  {
    titulo: 'Cóctel', espacio: patio,
    texto: 'Distribuye barras y mesas altas alrededor de la fuente para un brindis, una recepción o un lanzamiento de marca.',
    fotos: ['arcadas', 'patio', 'gala'], aforo: 'Hasta 500 personas en cóctel',
  },
  {
    titulo: sala, espacio: sala, tipo: 'Tercer piso',
    texto: 'Una sala privada con luz natural y espacio para una pausa de café. Ideal para trabajar en grupos pequeños.',
    fotos: aristoteles, aforo: 'Hasta 30 personas', aerea: true,
  },
  {
    titulo: 'Taller', espacio: sala,
    texto: 'Con las mesas en cuadro, todos pueden verse, compartir ideas y trabajar en equipo.',
    fotos: aristoteles, aforo: 'Aforo según la distribución de las mesas',
  },
  {
    titulo: 'Presentación editorial', espacio: sala,
    texto: 'Orienta las filas hacia la mesa de autores y suma proyección y sonido para la lectura y la conversación con el público.',
    fotos: ['editorial','taller'], aforo: 'Hasta 30 personas en auditorio',
  },
  {
    titulo: 'Tu fecha en el MIDE', tipo: 'Tacuba 17 · Centro Histórico, CDMX',
    texto: 'Cuéntanos qué vas a celebrar. El equipo de Eventos te ayudará a confirmar la disponibilidad, el montaje y los servicios para tu fecha.',
    fotos: ['boda', 'arcadas', 'fuente', 'gala', 'patio', 'auditorio', ...aristoteles],
  },
]
