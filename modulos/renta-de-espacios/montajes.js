import * as THREE from 'three';

const GIRO_PLANO = -Math.PI / 2;
const EJE_Y = new THREE.Vector3(0, 1, 0);
const LOGOTIPO_MIDE = new URL('./assets/mide-blanco.svg', import.meta.url);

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

function crearPantallaMide() {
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
    ctx.font = '900 160px system-ui, sans-serif';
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
    };
    marca.src = LOGOTIPO_MIDE.href;
    return textura;
}

function crearMantel() {
    const tela = new THREE.LatheGeometry([
        new THREE.Vector2(1.00, -0.40),
        new THREE.Vector2(0.95, -0.34),
        new THREE.Vector2(0.91, -0.06),
        new THREE.Vector2(0.89, 0.32),
        new THREE.Vector2(0.92, 0.41),
        new THREE.Vector2(0.89, 0.46),
        new THREE.Vector2(0.00, 0.47),
    ], 64);
    const posiciones = tela.getAttribute('position');
    for (let i = 0; i < posiciones.count; i++) {
        const x = posiciones.getX(i);
        const y = posiciones.getY(i);
        const z = posiciones.getZ(i);
        const angulo = Math.atan2(z, x);
        const amplitud = Math.max(0, (0.44 - y) * 1.18);
        const pliegue = 1 + amplitud * (0.037 * Math.cos(16 * angulo) + 0.014 * Math.sin(9 * angulo));
        posiciones.setXYZ(i, x * pliegue, y, z * pliegue);
    }
    tela.computeVertexNormals();
    return tela;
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

function crearRecursos() {
    const material = (color, roughness = 0.76, metalness = 0) =>
        new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const luminoso = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
    const radial = crearTexturaRadial(64, 0.76);
    return {
        geometria: {
            caja: new THREE.BoxGeometry(1, 1, 1),
            disco: new THREE.CylinderGeometry(1, 1, 1, 24),
            anillo: new THREE.RingGeometry(0.81, 1, 18),
            bola: new THREE.SphereGeometry(1, 10, 7),
            tubo: new THREE.CylinderGeometry(1, 1, 1, 6),
            plano: new THREE.PlaneGeometry(1, 1),
            copa: new THREE.CylinderGeometry(1, 0.44, 1, 8),
            mantel: crearMantel(),
            cojin: crearCojin(),
        },
        acabado: {
            mantel: material(0xf3e6d4),
            lino: material(0xe7d8bc),
            loza: material(0xfbefe0, 0.28),
            blanco: material(0xffe3cb),
            petalo: material(0xd5848b),
            follaje: material(0x606e3e),
            madera: material(0x764e3c),
            laton: material(0xdab881, 0.43, 0.36),
            latonOscuro: material(0x9e6e3d, 0.46, 0.3),
            negro: material(0x251e2c),
            mora: material(0x522743),
            ciruela: material(0x32253b),
            lavanda: material(0x605279),
            conferencia: material(0x443957),
            bordeEscenario: material(0x645477),
            cristal: material(0xc0d4d0, 0.26, 0.17),
            bebida: material(0xbc7450, 0.32),
            vino: material(0x6f384b),
            filamento: luminoso(0xffd993),
            llama: luminoso(0xffb761),
            ciruelaLuz: luminoso(0xdc8abf),
            pantalla: new THREE.MeshBasicMaterial({ map: crearPantallaMide(), toneMapped: false }),
            sombra: new THREE.MeshBasicMaterial({
                map: radial, color: 0x2b2055, transparent: true, depthWrite: false,
                polygonOffset: true, polygonOffsetFactor: -1,
            }),
            destello: new THREE.MeshBasicMaterial({
                map: radial, color: 0xffb667, transparent: true, opacity: 0.55,
                depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
            }),
        },
    };
}

class Mobiliario {
    constructor(nombre, recursos) {
        this.grupo = new THREE.Group();
        this.grupo.name = nombre;
        this.recursos = recursos;
        this.lotes = new Map();
        this.pieza = new THREE.Object3D();
    }

    guardar(geometria, acabado) {
        const clave = `${geometria}/${acabado}`;
        let lote = this.lotes.get(clave);
        if (!lote) {
            lote = { geometria, acabado, matrices: [] };
            this.lotes.set(clave, lote);
        }
        this.pieza.updateMatrix();
        lote.matrices.push(this.pieza.matrix.clone());
    }

    colocar(geometria, acabado, x, y, z, ancho, alto, fondo, giroY = 0, giroX = 0, giroZ = 0) {
        this.pieza.position.set(x, y, z);
        this.pieza.rotation.set(giroX, giroY, giroZ);
        this.pieza.scale.set(ancho, alto, fondo);
        this.guardar(geometria, acabado);
    }

    varilla(acabado, inicio, fin, radio) {
        const direccion = fin.clone().sub(inicio);
        const longitud = direccion.length();
        this.pieza.position.copy(inicio).addScaledVector(direccion, 0.5);
        this.pieza.quaternion.setFromUnitVectors(EJE_Y, direccion.multiplyScalar(1 / longitud));
        this.pieza.scale.set(radio, longitud, radio);
        this.guardar('tubo', acabado);
    }

    sombra(x, z, ancho, fondo) {
        this.colocar('plano', 'sombra', x, 0.016, z, ancho, fondo, 1, 0, GIRO_PLANO);
    }

    terminar() {
        for (const [clave, lote] of this.lotes) {
            const instancias = new THREE.InstancedMesh(
                this.recursos.geometria[lote.geometria],
                this.recursos.acabado[lote.acabado],
                lote.matrices.length,
            );
            instancias.name = clave;
            lote.matrices.forEach((matriz, indice) => instancias.setMatrixAt(indice, matriz));
            instancias.instanceMatrix.needsUpdate = true;
            instancias.computeBoundingSphere();
            if (lote.acabado === 'sombra') instancias.renderOrder = 1;
            if (lote.acabado === 'destello') instancias.renderOrder = 2;
            this.grupo.add(instancias);
        }
        return this.grupo;
    }
}

function silla(m, x, z, giro, asiento, estructura) {
    const cos = Math.cos(giro);
    const sen = Math.sin(giro);
    const local = (geometria, color, dx, y, dz, ancho, alto, fondo, inclinacion = 0) =>
        m.colocar(geometria, color, x + dx * cos + dz * sen, y, z - dx * sen + dz * cos,
            ancho, alto, fondo, giro, inclinacion);

    for (const dx of [-0.19, 0.19]) {
        local('caja', estructura, dx, 0.225, 0.18, 0.028, 0.45, 0.028);
        local('caja', estructura, dx, 0.46, -0.18, 0.029, 0.92, 0.029);
    }
    local('cojin', asiento, 0, 0.455, 0, 0.46, 0.085, 0.46);
    local('cojin', asiento, 0, 0.815, -0.18, 0.43, 0.26, 0.058, -0.08);
}

function vela(m, x, z, y, altura, radio) {
    m.colocar('disco', 'loza', x, y + altura / 2, z, radio, altura, radio);
    m.colocar('bola', 'llama', x, y + altura + 0.025, z, radio * 0.28, 0.031, radio * 0.28);
}

function flores(m, x, z, y, escala = 1) {
    m.colocar('copa', 'laton', x, y + 0.09 * escala, z, 0.145 * escala, 0.18 * escala, 0.145 * escala);
    for (let i = 0; i < 9; i++) {
        const angulo = i * 2.39996;
        const radio = Math.sqrt(i) * 0.081 * escala;
        const puntaX = x + Math.cos(angulo) * radio;
        const puntaZ = z + Math.sin(angulo) * radio;
        const altura = (0.285 + (i % 3) * 0.043) * escala;
        m.colocar('bola', 'follaje', puntaX, y + altura - 0.08 * escala, puntaZ,
            0.13 * escala, 0.045 * escala, 0.077 * escala, angulo);
        m.colocar('bola', i % 3 === 0 ? 'petalo' : 'blanco', puntaX, y + altura, puntaZ,
            0.089 * escala, 0.067 * escala, 0.084 * escala);
        m.colocar('bola', 'loza', puntaX, y + altura + 0.048 * escala, puntaZ,
            0.047 * escala, 0.032 * escala, 0.04 * escala);
    }
}

function mesaDeGala(m, x, z, giro) {
    m.sombra(x, z, 4.3, 4.1);
    m.colocar('mantel', 'mantel', x, 0.368, z, 1.19, 0.92, 1.19);
    m.colocar('anillo', 'laton', x, 0.8, z, 0.36, 0.36, 1, 0, GIRO_PLANO);
    flores(m, x, z, 0.8, 1.25);
    for (let i = 0; i < 6; i++) {
        const angulo = giro + i * Math.PI / 3;
        const dx = Math.sin(angulo);
        const dz = Math.cos(angulo);
        const plazaX = x + 0.80 * dx;
        const plazaZ = z + 0.80 * dz;
        silla(m, x + 1.46 * dx, z + 1.46 * dz, angulo + Math.PI, 'lino', 'laton');
        m.colocar('disco', 'laton', plazaX, 0.805, plazaZ, 0.151, 0.015, 0.151);
        m.colocar('disco', 'loza', plazaX, 0.819, plazaZ, 0.123, 0.014, 0.123);
        m.colocar('caja', 'lino', plazaX, 0.833, plazaZ, 0.105, 0.011, 0.047, angulo);
        m.colocar('caja', 'latonOscuro', plazaX + 0.18 * dz, 0.807, plazaZ - 0.18 * dx,
            0.018, 0.011, 0.17, angulo);
        const copaX = x + 0.6 * dx + 0.16 * dz;
        const copaZ = z + 0.6 * dz - 0.16 * dx;
        m.colocar('tubo', 'cristal', copaX, 0.861, copaZ, 0.009, 0.106, 0.009);
        m.colocar('copa', 'cristal', copaX, 0.937, copaZ, 0.047, 0.064, 0.047);
    }
    for (let i = 0; i < 3; i++) {
        const angulo = giro + i * Math.PI * 2 / 3;
        vela(m, x + 0.46 * Math.sin(angulo), z + 0.46 * Math.cos(angulo), 0.81,
            0.12 + 0.047 * i, 0.028);
    }
}

function guirnaldas(m) {
    for (const z of [-8.4, -4.2, 0, 4.2, 8.4]) {
        let anterior;
        for (let i = 0; i <= 33; i++) {
            const x = -11.8 + i * 23.6 / 33;
            const y = 5.4 - 0.94 * (1 - (x / 11.8) ** 2);
            const punto = new THREE.Vector3(x, y, z + 0.13 * Math.sin(i * 0.4));
            if (anterior) m.varilla('negro', anterior, punto, 0.015);
            anterior = punto;
            if (i === 0 || i === 33) continue;
            m.colocar('tubo', 'latonOscuro', x, y - 0.038, punto.z, 0.024, 0.069, 0.024);
            m.colocar('bola', 'filamento', x, y - 0.094, punto.z, 0.034, 0.052, 0.034);
            m.colocar('plano', 'destello', x, y - 0.094, punto.z + 0.066, 0.35, 0.35, 1);
        }
    }
}

function boda(recursos) {
    const m = new Mobiliario('Boda', recursos);
    for (const lado of [-1, 1]) {
        for (const [x,z] of [[7.88,-7.6], [7.88,-2.6], [7.88,2.5], [7.88,7.6],
            [3.5,-5.05], [3.5,4.4], [3.5,8.45]]) {
            mesaDeGala(m, lado*x, z, (lado*x+z)*.13);
        }
    }
    const altarZ = -8.75;
    m.sombra(0, altarZ, 6.6, 4.8);
    m.colocar('disco', 'lino', 0, 0.073, altarZ, 2.22, 0.14, 1.3);
    for (const radio of [1.66, 1.84]) {
        let anterior;
        for (let i = 0; i <= 20; i++) {
            const angulo = i * Math.PI / 20;
            const punto = new THREE.Vector3(Math.cos(angulo) * radio, 1.36 + Math.sin(angulo) * radio, altarZ - 0.5);
            if (anterior) m.varilla('laton', anterior, punto, 0.025);
            anterior = punto;
        }
        for (const x of [-radio, radio]) {
            m.colocar('tubo', 'laton', x, 0.744, altarZ - 0.5, 0.03, 1.23, 0.03);
        }
    }
    for (let i = 0; i < 13; i++) {
        const angulo = (0.32 + i * 0.072) * Math.PI;
        const x = Math.cos(angulo) * 1.82;
        const y = 1.34 + Math.sin(angulo) * 1.82;
        m.colocar('bola', 'follaje', x, y, altarZ - 0.44, 0.25, 0.195, 0.164, i);
        m.colocar('bola', i % 3 === 0 ? 'petalo' : 'blanco', x, y + 0.09, altarZ - 0.32, 0.13, 0.13, 0.125);
    }
    for (const x of [-1.65, 1.65]) flores(m, x, altarZ + 0.52, 0.15, 1.3);
    guirnaldas(m);
    return m.terminar();
}

function iluminacionDeEscenario(m, x, z) {
    m.colocar('caja', 'negro', x, 0.1, z, 0.34, 0.18, 0.35);
    m.colocar('tubo', 'negro', x, 0.37, z, 0.049, 0.6, 0.049);
    m.colocar('tubo', 'ciruelaLuz', x, 0.7, z, 0.08, 0.15, 0.08, 0, 0.5);
}

function conferencia(recursos) {
    const m = new Mobiliario('Conferencia', recursos);
    m.sombra(0, -8.1, 14.2, 6.4);
    m.colocar('caja', 'negro', 0, 0.185, -8.42, 10.9, 0.36, 4.2);
    m.colocar('caja', 'bordeEscenario', 0, 0.358, -8.42, 10.96, 0.053, 4.26);
    m.colocar('caja', 'ciruelaLuz', 0, 0.24, -6.297, 10.74, 0.017, 0.023);
    m.colocar('caja', 'negro', 0, 0.09, -5.99, 2.45, 0.18, 0.7);
    m.colocar('caja', 'bordeEscenario', 0, 0.194, -5.99, 2.45, 0.03, 0.7);

    m.colocar('caja', 'negro', 0, 2.38, -9.82, 7.3, 3.6, 0.2);
    m.colocar('plano', 'pantalla', 0, 2.38, -9.71, 7.1, 3.4, 1);
    for (const lado of [-1, 1]) {
        const x = 4.28 * lado;
        m.colocar('caja', 'ciruela', x, 1.85, -9.81, 0.98, 2.89, 0.3);
        m.colocar('caja', 'ciruelaLuz', x + lado * 0.28, 1.85, -9.64, 0.025, 2.75, 0.017);
        m.colocar('caja', 'negro', 5.02 * lado, 0.64, -7.17, 0.47, 0.57, 0.52);
        iluminacionDeEscenario(m, 3.9 * lado, -7.12);
    }
    m.colocar('caja', 'negro', -3.69, 0.431, -7.84, 0.83, 0.12, 0.59);
    m.colocar('caja', 'lavanda', -3.69, 0.897, -7.84, 0.62, 0.97, 0.45);
    m.colocar('caja', 'negro', -3.69, 1.4, -7.84, 0.83, 0.09, 0.65, 0, 0.09);
    m.colocar('tubo', 'negro', -3.47, 1.54, -7.98, 0.014, 0.23, 0.014, 0, 0.3);
    m.colocar('bola', 'negro', -3.47, 1.65, -8.02, 0.028, 0.026, 0.049);

    for (const lado of [-1, 1]) {
        for (const z of [-5.0, -3.86, -2.72, -1.58, 0.2, 1.34, 2.48, 3.62, 4.76, 5.9, 7.04]) {
            m.sombra(lado * 5.55, z, 4.25, 1.5);
            for (let i = 0; i < 9; i++) {
                const x = 1.23 + i * 0.87;
                if (Math.abs(z) < 3.1 && x < 3.25) continue;
                silla(m, lado * x, z, Math.PI, 'conferencia', 'negro');
            }
        }
    }
    return m.terminar();
}

function periquera(m, x, z, giro) {
    m.sombra(x, z, 2.93, 2.93);
    m.colocar('disco', 'latonOscuro', x, 0.04, z, 0.32, 0.075, 0.32);
    m.colocar('tubo', 'laton', x, 0.545, z, 0.061, 1.06, 0.061);
    m.colocar('disco', 'mora', x, 1.095, z, 0.54, 0.092, 0.54);
    m.colocar('disco', 'latonOscuro', x, 1.139, z, 0.54, 0.014, 0.54);
    m.colocar('disco', 'ciruela', x, 1.153, z, 0.507, 0.024, 0.507);
    for (const lado of [-1, 1]) {
        const dx = Math.cos(giro) * lado;
        const dz = Math.sin(giro) * lado;
        const tx = x + 0.97 * dx;
        const tz = z + 0.97 * dz;
        m.colocar('disco', 'latonOscuro', tx, 0.038, tz, 0.2, 0.066, 0.2);
        m.colocar('tubo', 'laton', tx, 0.36, tz, 0.033, 0.67, 0.033);
        m.colocar('disco', 'mora', tx, 0.719, tz, 0.25, 0.11, 0.25);
        m.colocar('anillo', 'laton', tx, 0.258, tz, 0.213, 0.213, 1, 0, GIRO_PLANO);
        m.colocar('tubo', 'cristal', x + dx * 0.3, 1.234, z + dz * 0.3, 0.009, 0.104, 0.009);
        m.colocar('copa', 'bebida', x + dx * 0.3, 1.321, z + dz * 0.3, 0.061, 0.07, 0.061);
    }
    vela(m, x, z, 1.165, 0.102, 0.05);
    m.colocar('plano', 'destello', x, 1.296, z + 0.088, 0.54, 0.54, 1);
}

function barra(m, x, z) {
    m.sombra(x, z, 6.4, 3.4);
    m.colocar('caja', 'negro', x, 0.5, z, 4.9, 1, 0.89);
    m.colocar('caja', 'mora', x, 0.56, z + 0.466, 4.87, 0.88, 0.07);
    for (let i = 0; i < 45; i++) {
        m.colocar('caja', 'ciruela', x - 2.37 + i * 0.108, 0.55, z + 0.51, 0.058, 0.8, 0.061);
    }
    m.colocar('caja', 'latonOscuro', x, 0.143, z + 0.56, 4.85, 0.039, 0.053);
    m.colocar('caja', 'filamento', x, 0.988, z + 0.54, 4.88, 0.024, 0.041);
    m.colocar('caja', 'madera', x, 1.06, z, 5.08, 0.12, 1.04);
    m.colocar('caja', 'negro', x, 1.41, z - 1.11, 4.79, 2.8, 0.13);
    for (const y of [1.0, 1.58, 2.16]) {
        m.colocar('caja', 'latonOscuro', x, y, z - 1, 4.62, 0.06, 0.36);
        m.colocar('caja', 'filamento', x, y - 0.025, z - 0.807, 4.58, 0.016, 0.024);
        for (let i = 0; i < 15; i++) {
            const botellaX = x - 2.04 + i * 0.29;
            const altura = 0.17 + (i % 4) * 0.047;
            const color = i % 3 === 0 ? 'vino' : 'bebida';
            m.colocar('tubo', color, botellaX, y + 0.028 + altura / 2, z - 0.94, 0.055, altura, 0.055);
            m.colocar('tubo', color, botellaX, y + altura + 0.056, z - 0.94, 0.029, 0.057, 0.029);
            m.colocar('tubo', 'laton', botellaX, y + altura + 0.085, z - 0.94, 0.028, 0.025, 0.028);
        }
    }
    for (const dx of [-1.88, 1.88]) {
        flores(m, x + dx, z + 0.085, 1.12, 0.85);
    }
}

function salaCoctel(m, x, z) {
    m.sombra(x, z, 5.35, 3.7);
    m.colocar('cojin', 'ciruela', x, 0.18, z, 3.34, 0.28, 0.87);
    m.colocar('cojin', 'mora', x, 0.62, z - 0.35, 3.36, 0.61, 0.21);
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
    m.colocar('disco', 'madera', x, 0.525, z + 1.15, 0.59, 0.095, 0.59);
    vela(m, x - 0.18, z + 1.15, 0.58, 0.17, 0.06);
    vela(m, x + 0.09, z + 1.15, 0.58, 0.22, 0.062);
}

function coctel(recursos) {
    const m = new Mobiliario('Cóctel', recursos);
    barra(m, -4.42, -8.65);
    barra(m, 4.42, -8.65);
    salaCoctel(m, -6.9, 7.5);
    salaCoctel(m, 6.9, 7.5);

    for (const lado of [-1, 1]) {
        for (const [x, z] of [[7.7, -4.65], [4.65, -3.32], [8.6, 0.3], [5.08, 2.25], [8.2, 4.51], [2.95, 5.7], [1.75,-5.5]]) {
            periquera(m, lado * x, z, (x + z) * 0.45);
        }
        for (const z of [-7.4, -3.57, 0.24, 4.05, 7.86]) {
            const x = 10.72 * lado;
            m.sombra(x, z, 1.5, 1.5);
            m.colocar('disco', 'negro', x, 0.066, z, 0.195, 0.13, 0.195);
            m.colocar('tubo', 'ciruelaLuz', x, 0.827, z, 0.034, 1.48, 0.034);
            m.colocar('plano', 'destello', x, 0.82, z + 0.083, 0.43, 1.58, 1);
        }
    }
    return m.terminar();
}

export function crearMontajes() {
    const recursos = crearRecursos();
    return {
        boda: boda(recursos),
        conferencia: conferencia(recursos),
        coctel: coctel(recursos),
    };
}
