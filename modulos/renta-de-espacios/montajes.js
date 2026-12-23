import * as THREE from 'three';
import { fundirLote, fundirMaterial } from './fundidos.js?v=7';

const GIRO_PLANO = -Math.PI / 2;
const EJE_Y = new THREE.Vector3(0, 1, 0);
const LOGOTIPO_MIDE = new URL('./assets/mide-blanco.svg', import.meta.url);
const ANGULO_AUREO = Math.PI * (3 - Math.sqrt(5));

function crearTexturaRadial(tamano, opacidad) {
    const datos = new Uint8Array(tamano * tamano * 4);
    for (let fila = 0; fila < tamano; fila++) {
        for (let columna = 0; columna < tamano; columna++) {
            const radio = Math.hypot(
                (columna + 0.5) / tamano * 2 - 1,
                (fila + 0.5) / tamano * 2 - 1,
            );
            const offset = (fila * tamano + columna) * 4;
            datos[offset] = 255;
            datos[offset + 1] = 255;
            datos[offset + 2] = 255;
            datos[offset + 3] = Math.round(255 * opacidad * Math.max(0, 1 - radio ** 2) ** 3);
        }
    }
    const textura = new THREE.DataTexture(datos, tamano, tamano);
    textura.minFilter = THREE.LinearFilter;
    textura.magFilter = THREE.LinearFilter;
    textura.needsUpdate = true;
    return textura;
}

function crearPantallaMide(repintar) {
    const lienzo = document.createElement('canvas');
    lienzo.width = 1024;
    lienzo.height = 512;
    const ctx = lienzo.getContext('2d');
    const fondo = ctx.createLinearGradient(0, 0, 1024, 512);
    fondo.addColorStop(0, '#1d173a');
    fondo.addColorStop(0.6, '#352365');
    fondo.addColorStop(1, '#5745a1');
    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = 'rgba(231,223,255,0.18)';
    ctx.lineWidth = 2;
    for (let x = 544; x <= 978; x += 61) {
        ctx.beginPath();
        ctx.moveTo(x, 110);
        ctx.lineTo(x, 405);
        ctx.stroke();
    }
    for (let y = 110; y <= 405; y += 49) {
        ctx.beginPath();
        ctx.moveTo(544, y);
        ctx.lineTo(978, y);
        ctx.stroke();
    }

    const alturas = [67, 107, 93, 154, 177, 218, 245];
    const degradado = ctx.createLinearGradient(0, 407, 0, 150);
    degradado.addColorStop(0, 'rgba(165,145,255,.14)');
    degradado.addColorStop(1, 'rgba(213,193,255,.68)');
    ctx.fillStyle = degradado;
    alturas.forEach((altura, indice) => ctx.fillRect(558 + indice * 60, 405 - altura, 30, altura));
    const curva = [[564, 308], [625, 263], [685, 278], [746, 211], [807, 230], [868, 165], [929, 129]];
    ctx.strokeStyle = '#f3cf80';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    curva.forEach(([x, y], indice) => indice === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.stroke();
    ctx.fillStyle = '#fae3a6';
    for (const [x, y] of curva) {
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = '#f5eeff';
    ctx.font = '400 154px "MIDE Sharp 20", Arial, sans-serif';
    ctx.letterSpacing = '1.6px';
    ctx.fillText('MIDE', 68, 291, 417);
    ctx.fillStyle = '#d8c5ff';
    ctx.fillRect(77, 326, 80, 5);
    ctx.fillRect(77, 344, 50, 5);
    ctx.strokeStyle = '#a797d1';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 976, 464);

    const textura = new THREE.CanvasTexture(lienzo);
    textura.colorSpace = THREE.SRGBColorSpace;
    const marca = new Image();
    marca.onload = () => {
        ctx.fillStyle = fondo;
        ctx.fillRect(63, 150, 447, 169);
        ctx.drawImage(marca, 76, 157, 412, 412 * 279.86 / 902.4);
        textura.needsUpdate = true;
        repintar?.();
    };
    marca.src = LOGOTIPO_MIDE.href;
    return textura;
}

function crearMantel() {
    // El dobladillo casi roza las losetas. Los pliegues se abren hacia el
    // suelo y se cierran sobre el canto redondeado de la mesa.
    const tela = perfilRedondo([
        [.991,-.382],[1,-.388],[1.006,-.375],[1.003,-.365],[1,-.359],
        [.982,-.224],[.945,-.027],[.92,.19],[.905,.366],[.898,.42],
        [.895,.445],[.89,.458],[.88,.467],[.85,.47],[0,.47],
    ], 126);
    const p = tela.getAttribute('position');
    const luz = [];
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const angulo = Math.atan2(z, x);
        const caida = THREE.MathUtils.clamp((.447 - y) * 1.2, 0, 1);
        const fase = 21 * angulo + .64 * Math.sin(7*angulo) + .45 * y;
        const pliegue = Math.cos(fase) * .057 + Math.cos(2*fase) * .014 + Math.sin(9*angulo) * .02;
        const radio = 1 + caida * pliegue;
        p.setXYZ(i, x * radio, y + caida * (.006 * Math.sin(9*angulo) + .008 * Math.cos(fase)), z * radio);
        const valor = 1 - caida * (.22 - .19 * Math.cos(fase)) - (y < -.367 ? .09 : 0);
        luz.push(valor, valor, valor);
    }
    tela.setAttribute('color', new THREE.Float32BufferAttribute(luz, 3));
    tela.computeVertexNormals();
    // Igualar las normales en el encuentro de la pieza torneada.
    const n = tela.getAttribute('normal');
    const niveles = tela.parameters.points.length;
    for (let i = 0; i < niveles; i++) {
        const j = p.count - niveles + i;
        const normal = new THREE.Vector3().fromBufferAttribute(n,i)
            .add(new THREE.Vector3().fromBufferAttribute(n,j)).normalize();
        n.setXYZ(i,normal.x,normal.y,normal.z);
        n.setXYZ(j,normal.x,normal.y,normal.z);
    }
    return tela;
}

// Contornos concéntricos de sección redondeada. Los respaldos abrazan al
// asiento y tienen espesor real, con una costura retraída junto al canto.
function tapiceria(curva, peralte, borde = .19) {
    const vertices = [], uv = [], caras = [], colores = [];
    const vueltas = [
        [.81,-.46,.86], [.97,-.36,.97], [1,-.13,.96],
        [.98,-.04,.65], [1,.05,.84], [.96,.32,.98], [.77,.455,1],
    ];
    const contorno = [];
    for (let esquina = 0; esquina < 4; esquina++) {
        const cx = (.5 - borde) * (esquina === 0 || esquina === 3 ? 1 : -1);
        const cy = (.5 - borde) * (esquina < 2 ? 1 : -1);
        for (let i = 0; i < 3; i++) {
            const a = esquina * Math.PI / 2 + i * Math.PI / 4;
            contorno.push([cx + borde * Math.cos(a), cy + borde * Math.sin(a)]);
        }
        if (curva && esquina % 2 === 0) contorno.push([0, esquina ? -.5 : .5]);
    }
    const lados = contorno.length;
    function agregar(x,y,z,luz) {
        vertices.push(x,y,z + curva * x*x + peralte * y);
        uv.push(x+.5,y+.5);
        colores.push(luz,luz,luz);
    }
    vueltas.forEach(([ancho,z,luz],capa)=>{
        for(let i=0;i<lados;i++){
            const [x, y] = contorno[i];
            agregar(ancho*x,ancho*y,z,luz);
            if(capa===0)continue;
            const p = capa*lados+i, q = capa*lados+(i+1)%lados;
            caras.push(p-lados,q-lados,q,q,p,p-lados);
        }
    });
    for(const lado of [-1,1]){
        const centro = vertices.length/3;
        agregar(0,0,.5*lado,1);
        const inicio = lado<0 ? 0 : (vueltas.length-1)*lados;
        for(let i=0;i<lados;i++){
            const p = inicio+i, q = inicio+(i+1)%lados;
            if(lado<0)caras.push(centro,q,p);
            else caras.push(centro,p,q);
        }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colores,3));
    geo.setIndex(caras);
    geo.computeVertexNormals();
    return geo;
}

function crearCojin() {
    const contorno = new THREE.Shape();
    contorno.moveTo(-0.4, -0.4);
    contorno.lineTo(0.4, -0.4);
    contorno.lineTo(0.4, 0.4);
    contorno.lineTo(-0.4, 0.4);
    contorno.closePath();
    const cojin = new THREE.ExtrudeGeometry(contorno, {
        depth: 0.8, steps: 1, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 1,
    });
    cojin.center();
    return cojin;
}

function crearTrama(esMadera) {
    const tamano = 64;
    const datos = new Uint8Array(tamano * tamano * 4);
    for (let y = 0; y < tamano; y++) {
        for (let x = 0; x < tamano; x++) {
            const a = x / tamano * Math.PI * 2;
            const b = y / tamano * Math.PI * 2;
            const ruido = ((x * 7919 + y * 104729 + x * y * 313) % 97) / 97 - 0.5;
            const patron = esMadera
                ? Math.cos(a * 14 + 0.7 * Math.sin(b) + 0.2 * Math.cos(b * 3)) * 28 + Math.sin(a * 5 + b) * 13
                : Math.cos(a * 8) * 19 + Math.cos(b * 8) * 20 + Math.cos((a + b) * 4) * 10;
            const indice = (y * tamano + x) * 4;
            const tono = 151 + patron + ruido * 26;
            datos.set([tono, tono, tono, 255], indice);
        }
    }
    const textura = new THREE.DataTexture(datos, tamano, tamano);
    textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
    textura.repeat.set(esMadera ? 3 : 6, esMadera ? 1 : 6);
    textura.generateMipmaps = true;
    textura.minFilter = THREE.LinearMipmapLinearFilter;
    textura.magFilter = THREE.LinearFilter;
    textura.needsUpdate = true;
    return textura;
}

function crearFlor(petalos, vueltas) {
    const posiciones = [];
    const indices = [];
    const colores = [];
    for (let vuelta = 0; vuelta < vueltas; vuelta++) {
        const tamano = 1 - vuelta * 0.33;
        const alto = vuelta * 0.212;
        for (let petalo = 0; petalo < petalos; petalo++) {
            const angulo = petalo * Math.PI * 2 / petalos + vuelta * 0.39;
            const coseno = Math.cos(angulo);
            const seno = Math.sin(angulo);
            const inicio = posiciones.length / 3;
            const forma = [
                [0, 0.11, 0.01, 0.66], [-0.27, 0.28, 0.51, 0.75], [-0.39, 0.52, 0.83, 0.91],
                [0, 0.39, 1, 1], [0.39, 0.49, 0.83, 0.93], [0.30, 0.26, 0.49, 0.81],
                [0, 0.23, 0.68, 0.88],
            ];
            forma.forEach(([x, y, z, luz]) => {
                posiciones.push((x * coseno + z * seno) * tamano, y * tamano + alto, (z * coseno - x * seno) * tamano);
                colores.push(luz, luz, luz);
            });
            for (let borde = 0; borde < 6; borde++) indices.push(inicio + 6, inicio + borde, inicio + (borde + 1) % 6);
        }
    }
    const flor = new THREE.BufferGeometry();
    flor.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
    flor.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
    flor.setIndex(indices);
    flor.computeVertexNormals();
    return flor;
}

function crearHoja() {
    const hoja = new THREE.BufferGeometry();
    hoja.setAttribute('position', new THREE.Float32BufferAttribute([
        0, 0, 0, -0.32, 0.07, 0.29, -0.22, 0.13, 0.69,
        0, 0.19, 1, 0.22, 0.13, 0.69, 0.32, 0.08, 0.29, 0, 0.27, 0.49,
    ], 3));
    hoja.setIndex([6, 0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0]);
    hoja.computeVertexNormals();
    return hoja;
}

function crearCortina() {
    const geometria = new THREE.PlaneGeometry(1, 1, 96, 5);
    const posiciones = geometria.getAttribute('position');
    for (let i = 0; i < posiciones.count; i++) {
        const x = posiciones.getX(i);
        const y = posiciones.getY(i);
        const ancho = 0.98 + Math.sin((y + 0.5) * Math.PI) * 0.055;
        const pliegue = Math.cos(x * Math.PI * 31 + y * 0.83) * 0.026 + Math.sin(x * Math.PI * 57) * 0.008;
        posiciones.setXYZ(i, x * ancho, y + (1 - y - 0.5) * 0.021 * Math.sin(x * Math.PI * 15), pliegue);
    }
    geometria.computeVertexNormals();
    return geometria;
}

function perfilRedondo(puntos, segmentos = 18) {
    return new THREE.LatheGeometry(puntos.map(([radio, altura]) => new THREE.Vector2(radio, altura)), segmentos);
}

function crearRecursos(repintar) {
    const material = (color, roughness = 0.76, metalness = 0, extras = {}) =>
        new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extras });
    const luminoso = (color) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(3.35), toneMapped: false });
    const radial = crearTexturaRadial(64, 0.76);
    const tejido = crearTrama(false);
    const veta = crearTrama(true);
    return {
        geometria: {
            caja: new THREE.BoxGeometry(1, 1, 1),
            disco: new THREE.CylinderGeometry(1, 1, 1, 24),
            anillo: new THREE.RingGeometry(0.946, 1, 36),
            bola: new THREE.SphereGeometry(1, 10, 7),
            bulbo: new THREE.SphereGeometry(1, 7, 5),
            tubo: new THREE.CylinderGeometry(1, 1, 1, 6),
            rama: new THREE.CylinderGeometry(0.75, 1, 1, 5),
            plano: new THREE.PlaneGeometry(1, 1),
            copa: new THREE.CylinderGeometry(1, 0.44, 1, 24),
            vaso: perfilRedondo([[0.03, -0.49], [0.81, -0.49], [0.90, -0.35], [0.99, 0.47], [0.96, 0.5], [0.80, -0.36]], 20),
            caliz: perfilRedondo([[0.02, -0.50], [0.52, -0.44], [0.82, -0.19], [1.00, 0.20], [0.88, 0.50], [0.82, 0.48], [0.91, 0.19], [0.49, -0.38]], 24),
            botella: perfilRedondo([[0, -0.5], [0.72, -0.5], [0.95, -0.44], [1, -0.31], [0.96, 0.14], [0.85, 0.22], [0.42, 0.31], [0.36, 0.49], [0, 0.49]], 14),
            tablero: perfilRedondo([[0,-.5],[.95,-.5],[.994,-.32],[1,.21],[.992,.41],[.96,.5],[0,.5]],64),
            tapizado: perfilRedondo([[0,-.5],[.83,-.5],[.95,-.41],[1,-.13],[1,.17],[.94,.38],[.75,.47],[0,.5]],36),
            aro: new THREE.TorusGeometry(1,.041,6,36),
            plato: perfilRedondo([[0, -0.5], [0.61, -0.5], [0.93, -0.18], [1, 0.38], [0.94, 0.5], [0.68, 0.08], [0, 0.08]], 24),
            mantel: crearMantel(),
            asiento: tapiceria(0, -.21, .17),
            respaldo: tapiceria(2.6, -.74, .155),
            cabecero: tapiceria(2.8, -.18, .16),
            pie: perfilRedondo([[0,0],[.94,0],[1,.025],[.96,.053],[.52,.077],[.33,.105],[.21,.149],[.16,.246],[.16,.857],[.2,.931],[.41,.963],[.54,.969],[.58,1],[0,1]],28),
            aroFino: new THREE.TorusGeometry(1,.012,5,36),
            florero: perfilRedondo([[0,0],[.59,0],[.68,.08],[.48,.17],[.32,.28],[.47,.34],[.72,.43],[.94,.62],[1,.87],[1,.99],[.93,1],[.9,.74],[0,.65]],24),
            cojin: crearCojin(),
            flor: crearFlor(5, 2),
            florChica: crearFlor(5, 1),
            hoja: crearHoja(),
            cortina: crearCortina(),
        },
        acabado: {
            mantel: material(0xf9f4ea, 0.89, 0, { vertexColors:true,bumpMap: tejido, bumpScale: 0.007 }),
            sillaGala: material(0xe3cbb0,.87,0,{vertexColors:true,bumpMap:tejido,bumpScale:.006}),
            tapiz: material(0x424959,.81,0,{vertexColors:true,bumpMap:tejido,bumpScale:.006}),
            respaldoNogal: material(0x75442c,.47,0,{vertexColors:true,bumpMap:veta,bumpScale:.008}),
            lino: material(0xc9b59e, 0.89, 0, { bumpMap: tejido, bumpScale: 0.016 }),
            organza: material(0xf7eadd, 0.81, 0, { side: THREE.DoubleSide, bumpMap: tejido, bumpScale: 0.011 }),
            loza: material(0xf4ece0, 0.24),
            petalo: material(0xffffff, 0.47, 0, { side: THREE.DoubleSide, vertexColors: true, emissive: 0xf7d6ab, emissiveIntensity: 0.123 }),
            follaje: material(0xffffff, 0.65, 0, { side: THREE.DoubleSide }),
            tallo: material(0x5b5d3c, 0.87),
            madera: material(0x6b4531, 0.55, 0, { bumpMap: veta, bumpScale: 0.018 }),
            laton: material(0xc9a275, 0.39, 0.36),
            latonOscuro: material(0x98704c, 0.43, 0.31),
            acero: material(0xb3ab9d, 0.3, 0.47),
            negro: material(0x211e23),
            mora: material(0x432735, 0.86, 0, { bumpMap: tejido, bumpScale: 0.014 }),
            ciruela: material(0x352831),
            lavanda: material(0x73505b, 0.78, 0, { bumpMap: tejido, bumpScale: 0.012 }),
            conferencia: material(0x3d4146, 0.83, 0, { bumpMap: tejido, bumpScale: 0.014 }),
            bordeEscenario: material(0x4d4854, 0.95, 0, { bumpMap: tejido, bumpScale: 0.01 }),
            cristal: material(0xfff4eb, 0.17, 0.18, { opacity: 0.25, transparent: true, depthWrite: false }),
            bordeCristal: material(0xfff4e1, 0.16, 0.18, {opacity:.64,transparent:true,depthWrite:false}),
            bebida: material(0xd99b64, 0.33),
            vino: material(0x673d45, 0.41),
            filamento: luminoso(0xffe1b8),
            llama: luminoso(0xffc36a),
            ciruelaLuz: luminoso(0xc78eaa),
            pantalla: new THREE.MeshBasicMaterial({ map: crearPantallaMide(repintar), toneMapped: false }),
            sombra: new THREE.MeshBasicMaterial({
                map: radial, color: 0x271b15, transparent: true, depthWrite: false,
                polygonOffset: true, polygonOffsetFactor: -1,
            }),
            destello: new THREE.MeshBasicMaterial({
                map: radial, color: 0xffae58, transparent: true, opacity: 0.29,
                depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
            }),
        },
    };
}

// Las piezas se dibujan en lotes por material. Un anclaje reúne las distintas
// partes de un mueble (incluida su sombra) para moverlas como un solo cuerpo.
const { smoothstep: suave, clamp: limitar } = THREE.MathUtils;
const recorridoFila = 5.34;

class Mobiliario {
    constructor(nombre, recursos) {
        this.grupo = new THREE.Group();
        this.grupo.name = nombre;
        this.recursos = recursos;
        this.lotes = new Map();
        this.pieza = new THREE.Object3D();
        this.anclajes = [];
        this.mallas = [];
    }

    anclar(x, z, tipo, base = null, giro = 0, orden = 0) {
        // El tiempo de cada fila depende de su distancia al fondo del patio.
        // Los elementos de sobremesa heredan el desplazamiento de su mesa.
        const fase = limitar((z + 9 + .11 * Math.abs(x)) / 18, 0, 1);
        this.anclaje = {
            x, z, tipo, fase, base, giro, orden,
            avance: 1, presencia: 1, visible: true, matriz: new THREE.Matrix4(),
        };
        this.anclajes.push(this.anclaje);
        return this.anclaje;
    }

    guardar(geometria, acabado, tono = null) {
        const clave = `${geometria}/${acabado}`;
        let lote = this.lotes.get(clave);
        if (!lote) {
            lote = { geometria, acabado, matrices: [], tonos: [], anclajes: [] };
            this.lotes.set(clave, lote);
        }
        this.pieza.updateMatrix();
        lote.matrices.push(this.pieza.matrix.clone());
        lote.tonos.push(tono);
        lote.anclajes.push(this.anclaje);
    }

    colocar(geometria, acabado, x, y, z, ancho, alto, fondo, giroY = 0, giroX = 0, giroZ = 0, tono = null) {
        this.pieza.position.set(x, y, z);
        this.pieza.rotation.set(giroX, giroY, giroZ, 'XYZ');
        this.pieza.scale.set(ancho, alto, fondo);
        this.guardar(geometria, acabado, tono);
    }

    varilla(acabado, inicio, fin, radio, geometria = 'tubo') {
        const direccion = fin.clone().sub(inicio);
        const longitud = direccion.length();
        if (longitud < 0.000001) return;
        this.pieza.position.copy(inicio).addScaledVector(direccion, 0.5);
        this.pieza.quaternion.setFromUnitVectors(EJE_Y, direccion.multiplyScalar(1 / longitud));
        this.pieza.scale.set(radio, longitud, radio);
        this.guardar(geometria, acabado);
    }

    sombra(x, z, ancho, fondo) {
        this.colocar('plano', 'sombra', x, 0.016, z, ancho, fondo, 1, 0, GIRO_PLANO);
    }

    terminar() {
        const color = new THREE.Color();
        for (const [clave, lote] of this.lotes) {
            const instancias = new THREE.InstancedMesh(
                this.recursos.geometria[lote.geometria],
                this.recursos.acabado[lote.acabado],
                lote.matrices.length,
            );
            instancias.name = clave;
            lote.matrices.forEach((matriz, indice) => instancias.setMatrixAt(indice, matriz));
            if (lote.tonos.some(tono => tono !== null)) {
                lote.tonos.forEach((tono, indice) => instancias.setColorAt(indice, color.setHex(tono ?? 0xffffff)));
                instancias.instanceColor.setUsage(THREE.DynamicDrawUsage);
            }
            instancias.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            this.mallas.push({
                instancias, anclajes: lote.anclajes, alfa: fundirLote(instancias, true),
                originales: instancias.instanceMatrix.array.slice(),
                tonos: instancias.instanceColor?.array.slice(),
                indices: Uint32Array.from(lote.anclajes, (_, i) => i),
            });
            instancias.computeBoundingSphere();
            // Conservar las piezas que estén entrando por las alas del patio.
            instancias.boundingSphere.radius += 6.5;
            instancias.userData.omitirSombra = ['petalo', 'follaje', 'tallo', 'cristal', 'bordeCristal'].includes(lote.acabado);
            if (lote.acabado === 'sombra') instancias.renderOrder = 1;
            if (lote.acabado === 'destello') instancias.renderOrder = 2;
            this.grupo.add(instancias);
        }
        this.lotes.clear();
        this.grupo.visible = false;
        return this;
    }

    programar(inicio, listo, salida, fin, { abre = false, cierra = false } = {}) {
        this.inicio = inicio;
        this.fin = fin;
        for (const a of this.anclajes) {
            const f = a.fase;
            const fila = a.tipo === 'fila';
            const orden = limitar((Math.abs(a.x) - 1.23) / 6.96, 0, 1);
            let entrada = (abre ? .01 : .35) + f * (abre ? .414 : .337);
            let duracion = abre ? .392 : .234;
            let retirar = cierra ? .18 + .444 * (1-f) : .049 + .35 * f;
            let cierre = cierra ? .366 : .275;
            if (fila) {
                // En cada fila se ocupa primero el asiento del pasillo. Al
                // retirar la fila empiezan los que están junto a las arcadas.
                entrada += .068 * orden;
                duracion = .249;
                retirar = .32 * f + .067 * (1-orden);
                cierre = .251;
            } else if (a.tipo === 'escenario') {
                entrada = abre ? 0 : .299;
                duracion = .308;
                retirar = 0;
                cierre = .284;
            } else if (a.tipo === 'proyeccion') {
                entrada = .277;
                duracion = .373;
                retirar = 0;
                cierre = .27;
            } else if (a.tipo === 'cable') {
                entrada += .195;
                duracion = .298;
                retirar = cierra ? .033 : .034 + .29*f;
                cierre = .21;
            } else if (a.base) {
                const mesa = a.base;
                const asiento = a.tipo === 'silla';
                const demora = (asiento ? .45 : .64) + .26 * a.orden;
                const espera = (asiento ? .04 : 0) + .17 * (1 - a.orden);
                const paso = mesa.llegada - mesa.entrada;
                const final = mesa.retirada - mesa.salida;
                a.entrada = mesa.entrada + paso * demora;
                a.llegada = Math.min(listo, a.entrada + paso * (asiento ? .65 : .52));
                a.salida = Math.max(salida, mesa.salida - final * (.29 - espera));
                a.retirada = a.salida + final * .66;
                continue;
            }
            a.entrada = inicio + (listo - inicio) * entrada;
            a.llegada = Math.min(listo, a.entrada + (listo - inicio) * duracion);
            a.salida = salida + (fin - salida) * retirar;
            a.retirada = Math.min(fin, a.salida + (fin - salida) * cierre);
        }
    }

    animar(t) {
        const antes = this.grupo.visible;
        if (t <= this.inicio || t >= this.fin) {
            this.grupo.visible = false;
            return antes;
        }

        let mover = false;
        let visible = false;
        for (const ancla of this.anclajes) {
            const avance = suave(t, ancla.entrada, ancla.llegada)
                - suave(t, ancla.salida, ancla.retirada);
            // Los accesorios terminan de llegar cuando su mesa ya está visible.
            // Las sillas de conferencia se funden antes de cruzar las columnas.
            const limite = ancla.tipo === 'fila'
                ? 1 - suave(Math.abs(ancla.x) + recorridoFila * (1 - avance), 10.18, 11.31) : 1;
            ancla.presencia = avance * limite * (ancla.base?.presencia ?? 1);
            ancla.visible = ancla.presencia > .002;
            visible ||= ancla.visible;
            ancla.cambio = avance !== ancla.avance || !!ancla.base?.cambio;
            if (!ancla.cambio) continue;
            mover = true;
            ancla.avance = avance;
            if (ancla.tipo === 'proyeccion') {
                // La gráfica se descubre con la lona, sin estirar la marca.
                const textura = this.recursos.acabado.pantalla.map;
                textura.repeat.y = avance;
                textura.offset.y = 1 - avance;
            }
            if (ancla.visible) transformar(ancla);
        }
        this.grupo.visible = visible;
        if (!mover) return antes !== visible;

        // Se compactan las piezas visibles al principio del lote. Así tampoco
        // pasan las piezas ocultas por los sombreadores ni por el mapa de sombras.
        // Las matrices y los tonos originales se mantienen intactos al retroceder.
        for (const { instancias, anclajes, originales, tonos, indices, alfa } of this.mallas) {
            let actualizar = false;
            let visibles = 0;
            for (let i = 0; i < anclajes.length; i++) {
                const ancla = anclajes[i];
                if (!ancla.visible) continue;
                const posicion = visibles++;
                if (!ancla.cambio && posicion < instancias.count && indices[posicion] === i) continue;
                matriz.fromArray(originales, i * 16).premultiply(ancla.matriz);
                instancias.setMatrixAt(posicion, matriz);
                alfa.setX(posicion, ancla.presencia);
                if (tonos && indices[posicion] !== i) {
                    instancias.instanceColor.setXYZ(posicion, tonos[i * 3], tonos[i * 3 + 1], tonos[i * 3 + 2]);
                    instancias.instanceColor.needsUpdate = true;
                }
                indices[posicion] = i;
                actualizar = true;
            }
            instancias.visible = visibles > 0;
            instancias.count = visibles;
            if (actualizar) {
                instancias.instanceMatrix.needsUpdate = true;
                alfa.needsUpdate = true;
            }
        }
        return antes || visible;
    }
}

const matriz = new THREE.Matrix4();
// Los apoyos se desplazan sobre el piso. Las piezas de sobremesa se
// orientan sobre la cubierta sin alterar la altura del conjunto.
function transformar({ x, z, tipo, avance, matriz, base, giro, orden }) {
    if (avance === 1 && (!base || base.avance === 1)) return matriz.identity();
    const resto = 1 - avance;
    if (tipo === 'proyeccion') {
        return matriz.makeScale(1, avance, 1).setPosition(0, 4.18 * resto, 0);
    }
    if (tipo === 'cable') {
        // Mantener la forma de cada candil al tender las guirnaldas.
        return matriz.makeTranslation(0, .56 * resto, 0);
    }
    const lado = Math.sign(x);
    let dx = 0, dy = 0, dz = 0, angulo = 0;
    if (tipo === 'fila') {
        // Una silla de cada fila tras otra sale desde la galería lateral,
        // gira en el último tramo y se alinea mirando a la pantalla.
        dx = lado * recorridoFila * resto;
        dz = .155 * Math.sin(Math.PI * resto);
        angulo = lado * 1.19 * suave(resto, .02, .835);
    } else if (tipo === 'silla') {
        dx = -.316 * Math.sin(giro) * resto;
        dz = -.316 * Math.cos(giro) * resto;
        angulo = .521 * resto;
    } else if (tipo === 'menaje') {
        // Ajustar las plazas en abanico, desde el borde hasta su posición
        // final. Una leve elevación permite que copas y platos salven el lino.
        const arco = (.048 + .067 * orden) * resto;
        dx = Math.cos(giro) * arco;
        dz = -Math.sin(giro) * arco;
        dy = .038 * Math.sin(Math.PI * avance);
        angulo = -.51 * resto;
    } else if (tipo === 'centro') {
        dy = .092 * Math.sin(Math.PI * avance);
        angulo = .83 * resto;
    } else if (tipo === 'escenario') {
        dz = -.63 * resto;
    } else if (tipo === 'barra') {
        dz = -1.3 * resto;
    } else {
        const carrera = tipo === 'luminaria' ? .63 : Math.min(.226 * Math.abs(x), 10.07 - Math.abs(x));
        dx = lado * carrera * resto;
        dz = Math.sign(z) * .45 * resto;
        angulo = lado * .32 * resto;
    }
    matriz.makeRotationY(angulo);
    const c = matriz.elements[0], s = matriz.elements[8];
    matriz.setPosition(x * (1-c) - z*s + dx, dy, z * (1-c) + x*s + dz);
    if (base) matriz.premultiply(base.matriz);
}

function silla(m, x, z, giro, estructura, detalle = true) {
    const mesa = m.anclaje;
    const gala = estructura === 'madera';
    m.anclar(x, z, gala ? 'silla' : 'fila', gala ? mesa : null, giro, .5 + .5*Math.sin(giro));
    m.sombra(x, z, .97, 1.04);
    const cos = Math.cos(giro), sen = Math.sin(giro);
    const local = (geometria, color, dx, y, dz, ancho, alto, fondo, inclinacion = 0) => {
        m.pieza.position.set(x + dx * cos + dz * sen, y, z - dx * sen + dz * cos);
        m.pieza.rotation.set(inclinacion, giro, 0, 'YXZ');
        m.pieza.scale.set(ancho,alto,fondo);
        m.guardar(geometria,color);
    };
    const punto = (dx, y, dz) => new THREE.Vector3(x + dx * cos + dz * sen, y, z - dx * sen + dz * cos);
    const liston = (a,b,radio) => m.varilla(estructura,punto(...a),punto(...b),radio,'rama');
    for (const dx of [-.19,.19]) {
        liston([dx * 1.11,.014,.223],[dx,.428,.166],gala ? .021 : .015);
        liston([dx * 1.08,.014,-.237],[dx,.43,-.157],gala ? .022 : .016);
        liston([dx,.418,-.157],[dx * 1.04,.901,-.221],gala ? .022 : .016);
        if (detalle && gala) liston([dx * 1.04,.218,.195],[dx * 1.04,.229,-.197],.012);
        local('tubo','negro',dx*1.08,.014,-.237,.019,.028,.019);
        local('tubo','negro',dx*1.11,.014,.223,.019,.028,.019);
    }
    local('cojin', estructura, 0, .41, 0, .438,.039,.409);
    local('asiento', gala ? 'sillaGala' : 'tapiz', 0,.459,.006, .463,.437,.085,GIRO_PLANO);
    if (gala) {
        local('cabecero','respaldoNogal',0,.907,-.25,.49,.082,.051);
        liston([-.181,.49,-.162],[.176,.88,-.207],.017);
        liston([.181,.49,-.179],[-.176,.88,-.224],.017);
        local('bola','laton',0,.686,-.218,.016,.016,.011);
        local('cojin',estructura,0,.238,-.186,.385,.029,.026);
    } else {
        local('respaldo','tapiz',0,.768,-.237,.473,.342,.073);
        for (const lado of [-1,1]) {
            local('tubo','negro',lado*.173,.784,-.258,.012,.016,.012,Math.PI/2);
            local('tubo','acero',lado*.173,.784,-.268,.007,.004,.007,Math.PI/2);
        }
    }
    m.anclaje = mesa;
}

function vela(m, x, z, y, altura, radio, farol = false) {
    const base = farol ? y + altura * .4 : y;
    if (farol) {
        m.colocar('vaso', 'cristal', x, y + altura * 0.58, z, radio * 1.35, altura * 1.18, radio * 1.35);
        m.colocar('anillo', 'bordeCristal', x, y + altura * 1.15, z, radio * 1.3, radio * 1.3, 1, 0, GIRO_PLANO);
    }
    m.colocar('disco','loza',x,y+(base-y+altura*.28)/2,z,radio,base-y+altura*.28,radio);
    m.colocar('bulbo', 'llama', x, base + altura * 0.32, z, 0.011, 0.029, 0.010, 0, 0, 0.08);
    m.colocar('plano', 'destello', x, base + altura * 0.32, z + 0.08, 0.27, 0.27, 1);
}

const PALETA_FLORES = [0xfff4d2, 0xd37b69, 0xfffbeb, 0xffe8e3, 0xe9b879];
const PALETA_HOJAS = [0x365235, 0x698154, 0x839136, 0x364a3e];

function flor(m, x, y, z, escala, indice, chica = false) {
    const angulo = indice * ANGULO_AUREO;
    const tono = PALETA_FLORES[indice % PALETA_FLORES.length];
    m.colocar(chica ? 'florChica' : 'flor', 'petalo', x, y, z, escala, escala, escala,
        angulo, Math.sin(angulo) * 0.74, Math.cos(angulo) * 0.55, tono);
}

function hoja(m, x, y, z, escala, indice) {
    const angulo = indice * ANGULO_AUREO;
    m.colocar('hoja', 'follaje', x, y, z, escala * 0.78, escala, escala,
        angulo, Math.sin(angulo) * 0.65, Math.cos(angulo) * 0.49, PALETA_HOJAS[indice % PALETA_HOJAS.length]);
}

function flores(m, x, z, y, escala = 1, semilla = 0) {
    m.colocar('florero','latonOscuro',x,y,z,.158*escala,.128*escala,.158*escala);
    m.colocar('anillo', 'laton', x, y + 0.128 * escala, z, 0.157 * escala, 0.157 * escala, 1, 0, GIRO_PLANO);
    for (let i = 0; i < 16; i++) {
        const angulo = (i + semilla) * ANGULO_AUREO;
        const radio = Math.sqrt(i) * 0.069 * escala;
        const puntaX = x + Math.cos(angulo) * radio;
        const puntaZ = z + Math.sin(angulo) * radio * 0.82;
        const altura = (0.29 + 0.07 * Math.sin(i * 2.4 + semilla) - radio * 0.28) * escala;
        m.varilla('tallo', new THREE.Vector3(x, y + 0.11 * escala, z),
            new THREE.Vector3(puntaX, y + altura, puntaZ), 0.005 * escala, 'rama');
        hoja(m, puntaX, y + altura - 0.10 * escala, puntaZ, 0.142 * escala, i + semilla);
        flor(m, puntaX, y + altura, puntaZ, (0.045 + 0.032 * ((i * 3 + 1) % 4) / 3) * escala, i + semilla);
        flor(m, puntaX - 0.052 * escala, y + altura + 0.044 * escala, puntaZ,
            0.023 * escala, i + semilla + 1, true);
    }
}

function mesaDeGala(m, x, z, giro, detalle) {
    const mesa = m.anclar(x, z, 'mesa');
    m.sombra(x, z, 3.91, 3.86);
    m.colocar('mantel', 'mantel', x, 0.368, z, 1.19, 0.92, 1.19);
    m.anclar(x,z,'centro',mesa);
    m.colocar('anillo', 'laton', x, 0.805, z, 0.36, 0.36, 1, 0, GIRO_PLANO);
    flores(m, x, z, 0.80, 1.46, Math.round((x + 9.5) * 3));
    for (let i = 0; i < 6; i++) {
        const angulo = giro + i * Math.PI / 3;
        const dx = Math.sin(angulo);
        const dz = Math.cos(angulo);
        const plazaX = x + 0.80 * dx;
        const plazaZ = z + 0.80 * dz;
        m.anclaje = mesa;
        silla(m, x + 1.43 * dx, z + 1.43 * dz, angulo + Math.PI + Math.sin(giro + i) * 0.037,
            'madera', detalle);
        m.anclar(plazaX, plazaZ, 'menaje', mesa, angulo, i/5);
        m.colocar('plato', 'laton', plazaX, 0.812, plazaZ, 0.15, 0.025, 0.15);
        m.colocar('plato', 'loza', plazaX, 0.827, plazaZ, 0.123, 0.026, 0.123);
        m.colocar('cojin', 'lino', plazaX, 0.843, plazaZ, 0.118, 0.014, 0.063, angulo + 0.12);
        if (detalle) {
            for (const lado of [-1, 1]) {
                m.colocar('cojin', 'acero', plazaX + lado * 0.173 * dz, 0.809, plazaZ - lado * 0.173 * dx,
                    0.014, 0.009, 0.15, angulo);
            }
        }
        for (const [paso, alto] of detalle ? [[0.154, 0.21], [0.245, 0.16]] : [[0.154, 0.21]]) {
            const copaX = x + 0.62 * dx + paso * dz;
            const copaZ = z + 0.62 * dz - paso * dx;
            m.colocar('disco', 'bordeCristal', copaX, 0.806, copaZ, 0.029, 0.009, 0.029);
            m.colocar('tubo', 'bordeCristal', copaX, 0.8 + alto * 0.25, copaZ, 0.004, alto * 0.52, 0.004);
            m.colocar('caliz', 'cristal', copaX, 0.8 + alto * 0.77, copaZ, 0.043, alto * 0.5, 0.043);
            m.colocar('anillo', 'bordeCristal', copaX, 0.8 + alto * 1.02, copaZ, 0.037, 0.037, 1, 0, GIRO_PLANO);
        }
    }
    for (let i = 0; i < 3; i++) {
        const angulo = giro + i * Math.PI * 2 / 3;
        const vx = x + .46 * Math.sin(angulo), vz = z + .46 * Math.cos(angulo);
        m.anclar(vx, vz, 'menaje', mesa, angulo, i/2);
        vela(m, vx, vz, .802,
            0.13 + 0.054 * i, 0.038, true);
    }
}

function guirnaldas(m) {
    for (const z of [-8.4, -4.2, 0, 4.2, 8.4]) {
        m.anclar(0, z, 'cable');
        let anterior;
        for (let i = 0; i <= 33; i++) {
            const x = -11.8 + i * 23.6 / 33;
            const y = 5.4 - 0.94 * (1 - (x / 11.8) ** 2);
            const punto = new THREE.Vector3(x, y, z + 0.13 * Math.sin(i * 0.4));
            if (anterior) m.varilla('negro', anterior, punto, 0.008);
            anterior = punto;
            if (i === 0 || i === 33) continue;
            const caida = i % 4 === 0 ? 0.23 + 0.25 * (1 + Math.sin(i * 2.14 + z)) / 2 : 0.046;
            m.colocar('tubo', 'negro', x, y - caida / 2, punto.z, 0.007, caida, 0.007);
            m.colocar('tubo', 'latonOscuro', x, y - caida - 0.019, punto.z, 0.022, 0.039, 0.022);
            m.colocar('bulbo', 'filamento', x, y - caida - 0.069, punto.z, 0.021, 0.034, 0.021);
            if (i % 4 === 0) m.colocar('caliz', 'cristal', x, y - caida - 0.067, punto.z,
                0.038, 0.102, 0.038, 0, Math.PI);
            m.colocar('plano', 'destello', x, y - caida - 0.069, punto.z + 0.05, 0.27, 0.27, 1);
        }
    }
}

function arcoFloral(m, centro, z, radio, alto, semilla) {
    const apoyo = 1.28;
    const puntos = [];
    for (let i = 0; i < 8; i++) puntos.push(new THREE.Vector3(centro + radio, 0.16 + i * 0.14, z));
    for (let i = 0; i <= 32; i++) {
        const angulo = i * Math.PI / 32;
        puntos.push(new THREE.Vector3(centro + Math.cos(angulo) * radio, apoyo + Math.sin(angulo) * alto, z));
    }
    for (let i = 1; i <= 8; i++) puntos.push(new THREE.Vector3(centro - radio, apoyo - i * 0.14, z));

    puntos.forEach((punto, i) => {
        if (i > 0) m.varilla('latonOscuro', puntos[i - 1], punto, 0.031);
        const cantidad = Math.sin(i * 0.58 + semilla) > 0.15 ? 6 : 4;
        for (let j = 0; j < cantidad; j++) {
            const indice = i * 7 + j + semilla;
            const angulo = indice * ANGULO_AUREO;
            const escala = 0.057 + 0.049 * (1 + Math.cos(angulo * 1.3)) / 2;
            const dispersion = 0.09 + j * 0.042;
            const x = punto.x + Math.sin(angulo) * dispersion;
            const y = punto.y + Math.cos(angulo) * dispersion * 0.68;
            const fondo = punto.z + 0.035 + 0.15 * Math.sin(j * 1.8 + i * 0.86);
            flor(m, x, Math.max(y, 0.07), fondo, escala, indice, j % 3 !== 0);
            if (j % 2 === 0) hoja(m, x, Math.max(y - 0.083, 0.08), fondo - 0.045, escala * 1.9, indice);
        }
    });
}

function boda(recursos) {
    const m = new Mobiliario('Boda', recursos);
    for (const lado of [-1, 1]) {
        for (const [x, z] of [[3.98, 3.64], [8.4, 5.45], [7.9, 1.05], [7.9, -3.17], [4.56, -5.53], [8.52, -7.67]]) {
            mesaDeGala(m, lado * x, z, (lado * x + z) * 0.13, x < 5);
        }
    }
    const altarZ = -8.75;
    m.anclar(0, altarZ, 'escenario');
    m.sombra(0, altarZ, 7, 4.3);
    m.colocar('disco', 'lino', 0, 0.077, altarZ, 2.95, 0.15, 1.24);
    m.colocar('cortina', 'organza', 0, 2.19, altarZ - 0.98, 6.18, 4.20, 2.55);
    for (const lado of [-1, 1]) {
        m.colocar('cortina', 'lino', 2.89 * lado, 2.19, altarZ - 0.78, 1.40, 4.21, 2.36);
        m.colocar('tubo', 'latonOscuro', 3.47 * lado, 2.2, altarZ - 0.82, 0.048, 4.26, 0.048);
        m.colocar('plano', 'destello', 2.03 * lado, 2.87, altarZ - 0.71, 3.8, 4.4, 1);
        for(let j=0;j<11;j++){
            const x = (0.12 + j * 0.257) * lado;
            const y = 3.9 - 0.31 * Math.sin(j * 0.65 + lado) - 0.16 * j % 0.29;
            m.colocar('tubo', 'laton', x, (y + 4.28) / 2, altarZ - 0.64, 0.005, 4.29-y, 0.005);
            m.colocar('bulbo', 'filamento', x, y, altarZ - 0.64, 0.027, 0.043, 0.027);
            m.colocar('plano', 'destello', x, y, altarZ - 0.56, 0.59, 0.59, 1);
        }
    }
    m.colocar('caja', 'latonOscuro', 0, 4.3, altarZ - 0.82, 7.13, 0.083, 0.083);
    arcoFloral(m, -1.31, altarZ - 0.51, 1.38, 2.02, 4);
    arcoFloral(m, 1.28, altarZ - 0.39, 1.45, 2.16, 43);
    m.colocar('cojin', 'lino', 0, 0.62, altarZ + 0.06, 1.73, 0.085, 0.59);
    for (const x of [-0.62, 0.62]) {
        m.colocar('tubo', 'laton', x, 0.38, altarZ + 0.06, 0.034, 0.43, 0.034);
        flores(m, x, altarZ + 0.15, 0.663, 1.1, x < 0 ? 15 : 20);
    }
    for (const x of [-2.64, 2.62]) flores(m, x, altarZ + 0.46, 0.155, 1.48, 13);
    guirnaldas(m);
    return m.terminar();
}

function iluminacionDeEscenario(m, x, z) {
    m.colocar('caja', 'negro', x, 0.1, z, 0.34, 0.18, 0.35);
    m.colocar('tubo', 'negro', x, 0.35, z, 0.052, 0.43, 0.052);
    m.colocar('disco', 'negro', x, 0.57, z, 0.11, 0.23, 0.11, 0, 0.79);
    m.colocar('disco', 'filamento', x, 0.65, z + 0.083, 0.073, 0.023, 0.073, 0, 0.79);
}

function conferencia(recursos) {
    const m = new Mobiliario('Conferencia', recursos);
    m.anclar(0, -8.75, 'escenario');
    m.sombra(0, -8.1, 14.2, 6.4);
    m.colocar('caja', 'negro', 0, 0.185, -8.42, 10.9, 0.36, 4.2);
    m.colocar('caja', 'bordeEscenario', 0, 0.358, -8.42, 10.96, 0.053, 4.26);
    m.colocar('caja', 'latonOscuro', 0, 0.24, -6.297, 10.74, 0.017, 0.023);
    m.colocar('caja', 'negro', 0, 0.09, -5.99, 2.45, 0.18, 0.7);
    m.colocar('caja', 'bordeEscenario', 0, 0.194, -5.99, 2.45, 0.03, 0.7);

    const tarima = m.anclaje;
    m.anclar(0, -9.82, 'proyeccion');
    m.colocar('caja', 'negro', 0, 2.38, -9.82, 7.3, 3.6, 0.2);
    m.colocar('plano', 'pantalla', 0, 2.38, -9.71, 7.1, 3.4, 1);
    m.anclaje = tarima;
    for (const lado of [-1, 1]) {
        const x = 4.28 * lado;
        m.colocar('cortina', 'conferencia', x, 1.91, -9.81, 1.20, 3.04, 0.86);
        const altavozX = 5.02 * lado;
        m.colocar('caja', 'negro', altavozX, 0.5, -7.47, 0.52, 0.23, 0.41);
        m.colocar('tubo', 'negro', altavozX, 0.96, -7.47, 0.027, 0.71, 0.027);
        m.colocar('cojin', 'negro', altavozX, 1.62, -7.47, 0.36, 0.70, 0.38);
        for (const y of [1.49, 1.73]) {
            m.colocar('disco', 'bordeEscenario', altavozX, y, -7.275, 0.105, 0.018, 0.105, 0, Math.PI / 2);
            m.colocar('disco', 'negro', altavozX, y, -7.261, 0.077, 0.018, 0.077, 0, Math.PI / 2);
        }
        iluminacionDeEscenario(m, 3.9 * lado, -7.12);
    }
    m.colocar('caja', 'negro', -3.69, 0.431, -7.84, 0.83, 0.12, 0.59);
    m.colocar('cojin', 'madera', -3.69, 0.897, -7.84, 0.54, 0.97, 0.39);
    m.colocar('caja', 'negro', -3.69, 1.4, -7.84, 0.83, 0.09, 0.65, 0, 0.09);
    m.colocar('tubo', 'negro', -3.47, 1.54, -7.98, 0.014, 0.23, 0.014, 0, 0.3);
    m.colocar('bola', 'negro', -3.47, 1.65, -8.02, 0.028, 0.026, 0.049);
    m.colocar('plato', 'negro', 2.9, 0.744, -7.92, 0.31, 0.035, 0.30);
    m.colocar('tubo', 'acero', 2.9, 0.557, -7.92, 0.028, 0.36, 0.028);
    m.colocar('vaso', 'cristal', 2.9, 0.807, -7.92, 0.043, 0.091, 0.043);

    for (const lado of [-1, 1]) {
        for (const z of [-5.0, -3.86, -2.72, -1.58, 0.2, 1.34, 2.48, 3.62, 4.76, 5.9, 7.04]) {
            for (let i = 0; i < 9; i++) {
                const x = 1.23 + i * 0.87;
                if (Math.abs(z) < 3.1 && x < 3.25) continue;
                silla(m, lado * x, z, Math.PI, 'negro');
            }
        }
    }
    return m.terminar();
}

function periquera(m, x, z, giro) {
    const mesa = m.anclar(x, z, 'mesa');
    m.sombra(x, z, 2.93, 2.93);
    m.colocar('pie','latonOscuro',x,.001,z,.345,1.061,.345);
    m.colocar('tubo','laton',x,.277,z,.063,.027,.063);
    m.colocar('tubo','laton',x,.897,z,.062,.026,.062);
    m.colocar('tablero', 'madera', x, 1.092, z, .519, .072, .519);
    m.colocar('disco', 'latonOscuro', x, 1.028, z, .18, .052, .18);
    m.colocar('aro', 'latonOscuro', x, 1.088, z, .514, .514, .25, 0, GIRO_PLANO);
    m.colocar('aroFino','laton',x,1.132,z,.443,.443,.443,0,GIRO_PLANO);
    m.colocar('anillo', 'latonOscuro', x, 1.133, z, 0.515, 0.515, 1, 0, GIRO_PLANO);
    for (const lado of [-1, 1]) {
        const dx = Math.cos(giro) * lado;
        const dz = Math.sin(giro) * lado;
        const tx = x + 0.97 * dx;
        const tz = z + 0.97 * dz;
        m.anclar(tx,tz,'silla',mesa,Math.atan2(-dx,-dz),lado > 0 ? .15 : .72);
        m.sombra(tx,tz,1.04,1.04);
        m.colocar('pie','latonOscuro',tx,.002,tz,.215,.659,.215);
        m.colocar('tapizado', 'mora', tx, .719, tz, .25, .11, .25);
        m.colocar('aroFino','lavanda',tx,.729,tz,.249,.249,.249,0,GIRO_PLANO);
        m.colocar('disco', 'latonOscuro', tx, .658, tz, .17, .026, .17);
        m.colocar('aro', 'laton', tx, .258, tz, .213, .213, .213, 0, GIRO_PLANO);
        m.colocar('tubo', 'laton', tx, .258, tz, .009, .42, .009, giro, Math.PI/2);
        const copaX = x + dx * 0.305;
        const copaZ = z + dz * 0.305;
        m.anclar(copaX,copaZ,'menaje',mesa,Math.atan2(dx,dz),lado > 0 ? .2 : .7);
        m.colocar('disco','bordeCristal',copaX,1.131,copaZ,.036,.006,.036);
        m.colocar('tubo', 'bordeCristal', copaX, 1.17, copaZ, 0.004, 0.078, 0.004);
        m.colocar('disco','latonOscuro',copaX,1.129,copaZ,.068,.003,.068);
        m.colocar('caliz', 'cristal', copaX, 1.242, copaZ, 0.063, 0.082, 0.063);
        m.colocar('copa', lado>0?'bebida':'vino', copaX, 1.23, copaZ, .052, .039, .052);
        m.colocar('hoja','follaje',copaX+.033,1.274,copaZ-.014,.043,.1,.065,giro,-.78,.56,0x9cb84e);
        m.colocar('disco','bebida',copaX+.045,1.277,copaZ,.021,.006,.021,giro,.39,1.45);
        m.colocar('anillo', 'bordeCristal', copaX, 1.284, copaZ, 0.056, 0.056, 1, 0, GIRO_PLANO);
    }
    m.anclar(x,z,'centro',mesa);
    vela(m, x, z, 1.128, 0.149, 0.046, true);
    flores(m, x+.156*Math.sin(giro), z-.156*Math.cos(giro), 1.129, .51, Math.round(Math.abs(x*10)));
}

function barra(m, x, z) {
    m.anclar(x, z, 'barra');
    m.sombra(x, z, 6.4, 3.4);
    m.colocar('caja', 'negro', x, 0.5, z, 4.9, 1, 0.89);
    m.colocar('caja', 'ciruela', x, 0.56, z + 0.466, 4.87, 0.88, 0.07);
    for (let i = 0; i < 45; i++) {
        m.colocar('cojin', 'madera', x - 2.37 + i * 0.108, 0.55, z + 0.51, 0.058, 0.8, 0.061);
    }
    m.colocar('caja', 'latonOscuro', x, 0.143, z + 0.56, 4.85, 0.039, 0.053);
    m.colocar('caja', 'filamento', x, 0.988, z + 0.54, 4.88, 0.024, 0.041);
    m.colocar('plano', 'destello', x, 0.99, z + 0.59, 6.6, 0.65, 1);
    m.colocar('plano', 'destello', x, 0.025, z + 0.63, 7.8, 3.4, 1, 0, GIRO_PLANO);
    m.colocar('caja', 'madera', x, 1.06, z, 5.08, 0.12, 1.04);
    m.colocar('caja', 'negro', x, 1.41, z - 1.11, 4.79, 2.8, 0.13);
    for (const y of [1.0, 1.58, 2.16]) {
        m.colocar('caja', 'latonOscuro', x, y, z - 1, 4.62, 0.06, 0.36);
        m.colocar('caja', 'filamento', x, y - 0.025, z - 0.807, 4.58, 0.016, 0.024);
        m.colocar('plano', 'destello', x, y + 0.18, z - 0.80, 7.35, 0.91, 1);
        for (let i = 0; i < 15; i++) {
            const botellaX = x - 2.04 + i * 0.29 + Math.sin(i * 3.71 + y) * 0.059;
            const altura = 0.24 + (i % 4) * 0.057;
            const fondo = z - 0.96 + Math.sin(i * 1.7) * 0.082;
            const radio = 0.066 + 0.018 * (i % 3);
            const color = i % 3 === 0 ? 'vino' : 'bebida';
            m.colocar('botella', color, botellaX, y + 0.028 + altura / 2, fondo, radio, altura, radio);
            m.colocar('tubo', 'laton', botellaX, y + altura + 0.029, fondo, radio * 0.39, 0.022, radio * 0.39);
            m.colocar('cojin', 'lino', botellaX, y + altura * 0.48, fondo + radio * 0.93,
                radio * 1.45, altura * 0.28, 0.006, Math.sin(i * 3.74) * 0.37);
        }
    }
    for (const dx of [-1.88, 1.88]) {
        flores(m, x + dx, z + 0.085, 1.12, 0.85);
    }
}

function candiles(m) {
    const z = -8.72;
    m.anclar(0, z, 'cable');
    m.varilla('negro', new THREE.Vector3(-11.8, 5.4, z), new THREE.Vector3(11.8, 5.4, z), 0.018);
    for (const lado of [-1, 1]) {
        for (let i = -3; i <= 3; i++) {
            const x = (4.42 + i * 0.69) * lado;
            const y = 3.43 + Math.sin(i * 2.45) * 0.36;
            const cable = 5.4 - y - 0.31;
            m.colocar('tubo', 'negro', x, 5.4 - cable / 2, z, 0.009, cable, 0.009);
            m.colocar('disco', 'laton', x, y + 0.256, z, 0.078, 0.11, 0.078);
            m.colocar('tubo', 'filamento', x, y, z, 0.048, 0.41, 0.048);
            m.colocar('disco', 'laton', x, y - 0.222, z, 0.063, 0.038, 0.063);
            m.colocar('plano', 'destello', x, y, z + 0.099, 1.1, 1.65, 1);
        }
    }
}

function salaCoctel(m, x, z) {
    m.anclar(x, z, 'barra');
    m.sombra(x, z, 5.35, 3.7);
    m.colocar('cojin', 'ciruela', x, 0.18, z, 3.34, 0.28, 0.87);
    for(const dx of [-1.02,0,1.02]) {
        m.colocar('cojin','mora',x+dx,.627,z-.35,1.02,.61,.212,0,-.103);
        m.colocar('cojin','latonOscuro',x+dx,.087,z+.425,1.01,.024,.027);
    }
    for (const lado of [-1, 1]) {
        m.colocar('cojin', 'mora', x + 1.63 * lado, 0.49, z, 0.19, 0.38, 0.89);
        m.colocar('cojin', 'lavanda', x + 1.24 * lado, 0.66, z - 0.22, 0.42, 0.36, 0.17,
            0.21 * lado, -0.2, 0.05 * lado);
    }
    for (const dx of [-1.0, 0, 1.0]) {
        m.colocar('cojin', 'mora', x + dx, 0.425, z + 0.061, 0.978, 0.185, 0.66);
    }
    m.colocar('disco', 'laton', x, 0.06, z + 1.15, 0.37, 0.12, 0.37);
    m.colocar('tubo', 'laton', x, 0.29, z + 1.15, 0.073, 0.48, 0.073);
    m.colocar('tablero','madera',x,.525,z+1.15,.59,.095,.59);
    m.colocar('aroFino','laton',x,.573,z+1.15,.544,.544,.544,0,GIRO_PLANO);
    vela(m, x - 0.18, z + 1.15, 0.58, 0.17, 0.06, true);
    vela(m, x + 0.09, z + 1.15, 0.58, 0.22, 0.062, true);
}

function coctel(recursos) {
    const m = new Mobiliario('Cóctel', recursos);
    barra(m, -4.42, -8.65);
    barra(m, 4.42, -8.65);
    candiles(m);
    salaCoctel(m, -5.5, 4.8);
    salaCoctel(m, 5.5, 4.8);

    for (const lado of [-1, 1]) {
        for (const [x, z] of [[8.1, -5.5], [4.82, -2.94], [8.55, -0.06], [4.28, 1.95], [8.9, 5.05], [2.89, 6.44], [1.85, -5.45]]) {
            periquera(m, lado * x, z, (x + z) * 0.45);
        }
        for (const z of [-7.4, -3.57, 0.24, 4.05, 7.86]) {
            const x = 10.72 * lado;
            m.anclar(x, z, 'luminaria');
            m.sombra(x, z, 1.5, 1.5);
            m.colocar('cojin', 'negro', x, 0.065, z, 0.29, 0.13, 0.29);
            m.colocar('tubo', 'negro', x, 0.57, z, 0.027, 0.94, 0.027);
            m.colocar('copa', 'latonOscuro', x, 1.09, z, 0.119, 0.15, 0.119);
            m.colocar('vaso', 'cristal', x, 1.19, z, 0.082, 0.16, 0.082);
            m.colocar('bola', 'ciruelaLuz', x, 1.17, z, 0.033, 0.054, 0.033);
            m.colocar('plano', 'destello', x, 1.17, z + 0.09, 0.42, 0.44, 1);
        }
    }
    return m.terminar();
}

// Iluminación del montaje en metros del patio. Instancias de un mismo lote
// comparten el programa, incluso al entrar y salir en distinto orden.
function iluminarMontajes(materiales) {
    const hora = { value: new THREE.Vector2() };
    for (const material of Object.values(materiales)) {
        if (!material.isMeshStandardMaterial) continue;
        material.onBeforeCompile = shader => {
            shader.uniforms.velas = hora;
            shader.vertexShader = 'varying vec3 puntoPatio;\n' + shader.vertexShader.replace(
                '#include <project_vertex>',
                'puntoPatio=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
            shader.fragmentShader = 'varying vec3 puntoPatio; uniform vec2 velas;\n' + shader.fragmentShader.replace(
                '#include <opaque_fragment>', `
                    vec3 q=puntoPatio;
                    vec2 p=vec2(abs(q.x),q.z);
                    float cerca=min(min(distance(p,vec2(3.98,3.64)),distance(p,vec2(8.4,5.45))),
                        min(distance(p,vec2(7.9,1.05)),distance(p,vec2(7.9,-3.17))));
                    cerca=min(cerca,min(distance(p,vec2(4.56,-5.53)),distance(p,vec2(8.52,-7.67))));
                    float vela=exp(-2.3*cerca*cerca-5.*abs(q.y-1.01));
                    float altar=exp(-.078*q.x*q.x-.33*abs(q.z+9.1));
                    float esBarra=exp(-.13*(p.x-4.42)*(p.x-4.42)-.7*abs(q.z+9.3));
                    vec3 n=inverseTransformDirection(normal,viewMatrix);
                    vec3 v=normalize(cameraPosition-q);
                    vec3 reflejo=reflect(-v,n);
                    float filo=pow(1.-clamp(dot(v,n),0.,1.),3.);
                    float especular=pow(max(0.,reflejo.y),24.);
                    vec3 calida=vec3(1.0,.622,.276);
                    vec3 acento=velas.x*(vec3(1.,.72,.47)*(.22+.83*altar+vela*1.75));
                    acento+=velas.y*(vec3(.47,.22,.38)+calida*.86*esBarra);
                    outgoingLight+=(diffuseColor.rgb+.035)*acento*(.65+.42*n.y+.21*n.z);
                    outgoingLight+=vec3(1.,.82,.61)*(.4*especular+.34*filo)*pow(1.-roughnessFactor,2.);
                    outgoingLight+=metalnessFactor*vec3(.41,.34,.26)*(.17+.49*abs(reflejo.x));
                    outgoingLight+=vec3(.032,.023,.016)*filo*roughnessFactor;
                    outgoingLight*=mix(.57,1.,smoothstep(.0,.69,q.y));
                    #include <opaque_fragment>`);
        };
        material.customProgramCacheKey = () => 'iluminacion-patio';
    }
    return hora;
}

export function crearMontajes(repintar) {
    const recursos = crearRecursos(repintar);
    const luz = iluminarMontajes(recursos.acabado);
    for (const material of Object.values(recursos.acabado)) fundirMaterial(material);
    const banquete = boda(recursos);
    const auditorio = conferencia(recursos);
    const fiesta = coctel(recursos);
    banquete.programar(4.16, 4.95, 5.04, 5.96, { abre: true });
    auditorio.programar(5.04, 5.96, 6.04, 6.96);
    fiesta.programar(6.04, 6.96, 7.28, 7.95, { cierra: true });
    return {
        boda: banquete.grupo,
        conferencia: auditorio.grupo,
        coctel: fiesta.grupo,
        animar(t) {
            luz.value.set(1 - THREE.MathUtils.smoothstep(t, 5.11, 5.91), THREE.MathUtils.smoothstep(t, 6.09, 6.95));
            const a = banquete.animar(t);
            const b = auditorio.animar(t);
            const c = fiesta.animar(t);
            return a || b || c;
        },
    };
}
