// =====================================================
// 0. ESTADO DEL JUEGO (todas las variables que cambian)
// =====================================================
let contador = 0;     // líneas de código que tienes (se gastan en mejoras)
let escritas = 0;     // líneas escritas en total: numera el editor y nunca baja
let porClic = 1;      // líneas que da cada clic (suben con las mejoras)
let porSegundo = 0;   // líneas que escriben tus empleados cada segundo
let cafeMulti = 1;    // multiplicador del café (×1 = sin efecto)
let cafeExtra = 0;    // multiplicador extra que dan las mejoras de café
let teclaMulti = 1;   // multiplicador de los premios del minijuego del teclado
let salaCafe = false; // true con la mejora "Café para todos"
let binario = false;  // true al llegar al final: el editor solo escribe unos y ceros

const compradas = new Set(["hola_mundo"]); // ids de las mejoras que ya tienes
const plantilla = [];                      // tus empleados (personas y máquinas)
let sel = null;                            // id de la mejora elegida en el árbol (null = ninguna)


// =====================================================
// 1. DATOS
// =====================================================

// Líneas de código que van saliendo en el editor (cada <i> es un color)
const CODIGO = [
    '<i class="kw">function</i> <i class="fn">mejorar</i>() {',
    '  <i class="kw">const</i> cafe = <i class="st">"doble"</i>;',
    '  <i class="kw">return</i> clics * <i class="nu">2</i>;',
    '}',
    '<i class="cm">// TODO: dormir un poco</i>',
    '<i class="kw">for</i> (<i class="kw">let</i> i = <i class="nu">0</i>; i &lt; n; i++) {',
    '  <i class="fn">compilar</i>(proyecto);',
    '<i class="kw">if</i> (bug) <i class="fn">arreglar</i>();',
    '<i class="fn">console</i>.log(<i class="st">"Hola, mundo"</i>);',
    '<i class="kw">import</i> { ideas } <i class="kw">from</i> <i class="st">"./cabeza"</i>;'
];

// Tipos de empleado. Las personas (humano: true) se distraen; las máquinas no.
//   porSeg → líneas que escribe cada uno por segundo
const TIPOS = {
    becario:  { nombre: "Becario",         plural: "becarios",       iconos: ["🧑‍🎓"],             porSeg: 1,   humano: true },
    junior:   { nombre: "Junior",          plural: "juniors",        iconos: ["🧑‍💻", "👩‍💻", "👨‍💻"], porSeg: 4,   humano: true },
    senior:   { nombre: "Senior",          plural: "seniors",        iconos: ["👩‍💼", "👨‍💼", "🧔"],  porSeg: 15,  humano: true },
    ia:       { nombre: "Asistente IA",    plural: "asistentes IA",  iconos: ["🤖"],               porSeg: 10,  humano: false },
    servidor: { nombre: "Servidor IA",     plural: "servidores IA",  iconos: ["🗄️"],               porSeg: 100, humano: false },
    agente:   { nombre: "Agente autónomo", plural: "agentes",        iconos: ["🦾"],               porSeg: 500, humano: false }
};

// Lo que hace una persona cuando se distrae
const DISTRACCIONES = ["📱", "💤", "🎮", "💬", "🍩"];

// Las mejoras. Para añadir una, copia una línea.
//   x, y      → posición en el mapa (mide 1400 × 500)
//   req       → id (o lista de ids) de lo que hay que tener antes (null = nada)
//   clic      → líneas extra por clic
//   contrata  → [tipo, cuántos] empleados que entran
//   despide   → tipo de empleado que se va (todos los de ese tipo)
//   cafe      → multiplicador extra para la cafetera
//   teclas    → multiplicador extra para el minijuego del teclado
//   tipo      → "ia" (círculo violeta) o "fin" (círculo rojo)
//   efecto    → texto del efecto cuando no se puede calcular (opcional)
const MEJORAS = [
    { id: "hola_mundo", nombre: "Hola mundo", icono: "👋", coste: 0, x: 100, y: 250, req: null, efecto: "Punto de partida", desc: 'Tu primer programa: console.log("Hola mundo"). Una línea por clic y toda la oficina para ti.' },

    // Acto 1: tú solo, cada vez más rápido
    { id: "raton", nombre: "Ratón ergonómico", icono: "🖱️", coste: 15, x: 330, y: 90, req: "hola_mundo", clic: 1, desc: "Menos cansancio, más clics. Empiezas a coger ritmo." },
    { id: "teclado", nombre: "Teclado mecánico", icono: "⌨️", coste: 100, x: 560, y: 90, req: "raton", clic: 2, teclas: 1, desc: "Cada tecla suena a progreso. El minijuego del teclado da el doble." },
    { id: "cafe", nombre: "Café doble", icono: "☕", coste: 300, x: 790, y: 90, req: "teclado", clic: 3, cafe: 1, desc: "Sin café no hay código. La cafetera multiplica un punto más." },
    { id: "sala_cafe", nombre: "Café para todos", icono: "🫖", coste: 800, x: 1020, y: 90, req: "cafe", efecto: "Se distraen la mitad y vuelven solos al trabajo", desc: "Una cafetera en la oficina. La gente se distrae menos y, si lo hace, vuelve sola al rato." },

    // Acto 2: la empresa crece
    { id: "becarios", nombre: "Contratar becarios", icono: "🎓", coste: 40, x: 330, y: 250, req: "hola_mundo", contrata: ["becario", 3], desc: "Tres becarios que escriben mucho y cobran poco. Vigila que no se distraigan." },
    { id: "juniors", nombre: "Contratar juniors", icono: "👥", coste: 250, x: 560, y: 250, req: "becarios", contrata: ["junior", 4], desc: "Cuatro juniors con ganas de aprender. La empresa crece." },
    { id: "seniors", nombre: "Equipo senior", icono: "🏢", coste: 1200, x: 790, y: 250, req: "juniors", contrata: ["senior", 3], desc: "Tres seniors. Caros, pero lo saben todo." },

    // Acto 3: llega la IA y los empleados sobran
    { id: "asistente", nombre: "Asistente de IA", icono: "🤖", coste: 600, x: 330, y: 410, req: "becarios", contrata: ["ia", 1], tipo: "ia", desc: "Completa tus líneas en un segundo y nunca se distrae. Solo es una ayuda... por ahora." },
    { id: "sust_becarios", nombre: "Sustituir becarios", icono: "📦", coste: 1000, x: 560, y: 410, req: ["asistente", "becarios"], despide: "becario", contrata: ["ia", 2], tipo: "ia", desc: "La IA hace su trabajo sin cobrar. Los becarios recogen sus cosas." },
    { id: "sust_juniors", nombre: "Sustituir juniors", icono: "📉", coste: 4000, x: 790, y: 410, req: ["sust_becarios", "juniors"], despide: "junior", contrata: ["servidor", 1], tipo: "ia", desc: "La IA no pide vacaciones ni aumentos. Adiós, juniors." },
    { id: "sust_seniors", nombre: "Sustituir seniors", icono: "🚪", coste: 15000, x: 1020, y: 410, req: ["sust_juniors", "seniors"], despide: "senior", contrata: ["servidor", 3], tipo: "ia", desc: "Hasta los seniors sobran. Ya solo quedas tú." },

    // Acto 4: el final
    { id: "agentes", nombre: "Agentes autónomos", icono: "🦾", coste: 40000, x: 1020, y: 250, req: "sust_seniors", contrata: ["agente", 2], tipo: "ia", desc: "Programan solos, sin supervisión. Ya nadie mira el código." },
    { id: "origen_binario", nombre: "Origen binario", icono: '<span class="bin">01</span>', coste: 100000, x: 1250, y: 250, req: "agentes", tipo: "fin", efecto: "Fin de la historia", desc: "Las máquinas se escriben a sí mismas y todo vuelve a su origen: unos y ceros. Ya no queda nadie para leerlos." }
];

// Para encontrar una mejora por su id: por["raton"]
const por = Object.fromEntries(MEJORAS.map(m => [m.id, m]));

// Un elemento al azar de una lista
const alAzar = lista => lista[Math.floor(Math.random() * lista.length)];


// =====================================================
// 2. CLICKER Y CONTADOR
// =====================================================
const boton = document.getElementById("miBoton");
const sprite = document.getElementById("spriteMouse");
const textoLineas = document.getElementById("CodeLine");   // el número grande del monitor
const textoStats = document.getElementById("Stats");
const textoArbol = document.getElementById("LineasArbol"); // el contador pequeño del árbol
const editor = document.getElementById("editor");
const infoPlantilla = document.getElementById("infoPlantilla");
const infoDistraidos = document.getElementById("infoDistraidos");

// Lo que vale ahora un clic: las líneas por clic de las mejoras × el café
function valorClic() {
    return porClic * cafeMulti;
}

// Una línea para el editor: código normal o, al final, unos y ceros
function lineaDeCodigo() {
    if (!binario) return alAzar(CODIGO);
    let s = "";
    for (let i = 0; i < 24; i++) s += Math.random() < 0.5 ? "0" : "1";
    return '<i class="bi">' + s + "</i>";
}

// Suma líneas, las hace aparecer en el editor y actualiza los números
function ganar(n) {
    // Solo dibujamos las que caben en el editor (cada línea mide 26px)
    const caben = Math.max(4, Math.floor((editor.clientHeight - 28) / 26));
    const desde = Math.max(escritas + 1, escritas + n - caben + 1);
    for (let num = desde; num <= escritas + n; num++) {
        const fila = document.createElement("div");
        fila.className = "linea";
        fila.innerHTML = '<span class="num">' + num + '</span><span class="cod">' + lineaDeCodigo() + "</span>";
        editor.append(fila);
    }
    while (editor.children.length > caben) editor.firstChild.remove();

    escritas += n;
    contador += n;
    actualizarLineas();
}

// El número grande no salta: sube (o baja) poco a poco hasta el valor real
let mostrado = 0;
let animando = false;

function animarNumero() {
    mostrado += (contador - mostrado) * 0.2; // cada fotograma recorre el 20 % que falta
    if (Math.abs(contador - mostrado) < 0.5) mostrado = contador;
    textoLineas.textContent = Math.round(mostrado).toLocaleString("es-ES");
    if (mostrado !== contador) requestAnimationFrame(animarNumero);
    else animando = false;
}

// Escribe en pantalla las líneas, las estadísticas y el estado de la oficina
function actualizarLineas() {
    porSegundo = calcularPorSegundo();
    const humanos = plantilla.filter(e => TIPOS[e.tipo].humano).length;
    const maquinas = plantilla.length - humanos;
    const distraidos = plantilla.filter(e => e.distraido).length;

    textoStats.textContent = "Por clic: " + valorClic() + " · Por segundo: " + porSegundo + " · Empleados: " + humanos;
    textoArbol.textContent = contador.toLocaleString("es-ES") + " líneas";
    infoPlantilla.textContent = "👥 " + humanos + " personas · 🤖 " + maquinas + " máquinas";
    if (distraidos) infoDistraidos.textContent = "📱 " + distraidos + (distraidos === 1 ? " distraído" : " distraídos") + ": ¡haz clic!";
    else infoDistraidos.textContent = "";

    if (!animando) {
        animando = true;
        requestAnimationFrame(animarNumero);
    }
    actualizarBotonComprar(); // por si hay una ficha abierta y ya llegas al coste
}

// Un texto que sube y se desvanece dentro de un elemento (para los premios)
function flotar(texto, contenedor) {
    const s = document.createElement("span");
    s.className = "flota";
    s.textContent = texto;
    contenedor.append(s);
    setTimeout(() => s.remove(), 900);
}

// Cuando presionas el botón del ratón
boton.addEventListener("mousedown", e => {
    e.preventDefault();
    sprite.src = "Sprites/Mouseclick UI (32x32)/Mouse2.png";
    ganar(valorClic());
    // Un pequeño "latido" del número grande en cada clic
    textoLineas.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }],
        { duration: 160 }
    );
});

// Cuando sueltas el botón (o sacas el ratón antes de soltar)
boton.addEventListener("mouseup", () => sprite.src = "Sprites/Mouseclick UI (32x32)/Mouse1.png");
boton.addEventListener("mouseleave", () => sprite.src = "Sprites/Mouseclick UI (32x32)/Mouse1.png");

document.addEventListener("contextmenu", e => e.preventDefault());


// =====================================================
// 3. EMPLEADOS (la sala de arriba)
// =====================================================
const puestos = document.getElementById("puestos");

// Líneas por segundo: solo cuentan los que están trabajando.
// El café también le llega a las personas (a las máquinas no les hace nada).
function calcularPorSegundo() {
    let total = 0;
    plantilla.forEach(emp => {
        if (emp.distraido) return;
        const t = TIPOS[emp.tipo];
        total += t.porSeg * (t.humano ? cafeMulti : 1);
    });
    return total;
}

// Crea n empleados de un tipo, cada uno con su mesa
function contratar(tipo, n) {
    const t = TIPOS[tipo];
    for (let i = 0; i < n; i++) {
        const emp = { tipo: tipo, distraido: false, hasta: 0 };
        const el = document.createElement("button");
        el.type = "button";
        el.className = "puesto " + (t.humano ? "humano" : "robot");
        el.title = t.nombre + " · " + t.porSeg + " líneas/s";
        el.innerHTML =
            '<span class="burbuja"></span>' +
            '<span class="persona">' + alAzar(t.iconos) + "</span>" +
            '<span class="mini-pantalla"></span>' +
            '<span class="escritorio"></span>';
        el.addEventListener("mousedown", e => e.preventDefault());
        el.addEventListener("click", () => {
            if (emp.distraido) volverAlTrabajo(emp, true);
        });
        emp.el = el;
        plantilla.push(emp);
        puestos.append(el);
    }
}

// Todos los empleados de un tipo recogen sus cosas y se van
function despedir(tipo) {
    for (let i = plantilla.length - 1; i >= 0; i--) {
        const emp = plantilla[i];
        if (emp.tipo !== tipo) continue;
        plantilla.splice(i, 1); // lo quitamos de la lista: ya no produce
        emp.el.classList.remove("distraido");
        emp.el.classList.add("se-va");
        emp.el.querySelector(".burbuja").textContent = "📦";
        emp.el.disabled = true;
        setTimeout(() => emp.el.remove(), 1500);
    }
}

function distraer(emp) {
    emp.distraido = true;
    emp.hasta = Date.now() + 8000; // con "Café para todos" vuelve solo a los 8 s
    emp.el.classList.add("distraido");
    emp.el.querySelector(".burbuja").textContent = alAzar(DISTRACCIONES);
    emp.el.setAttribute("aria-label", TIPOS[emp.tipo].nombre + " distraído: haz clic para que vuelva al trabajo");
    actualizarLineas();
}

// Si lo despiertas tú (conPremio), te da un empujón de líneas
function volverAlTrabajo(emp, conPremio) {
    emp.distraido = false;
    emp.el.classList.remove("distraido");
    emp.el.removeAttribute("aria-label");
    if (conPremio) {
        const premio = TIPOS[emp.tipo].porSeg * 5;
        flotar("¡A trabajar! +" + premio, emp.el);
        ganar(premio);
    } else {
        actualizarLineas();
    }
}

// Cada segundo: los empleados escriben y alguna persona puede distraerse
setInterval(() => {
    const ahora = Date.now();
    plantilla.forEach(emp => {
        if (!TIPOS[emp.tipo].humano) return; // las máquinas nunca se distraen
        if (emp.distraido) {
            if (salaCafe && ahora > emp.hasta) volverAlTrabajo(emp, false);
            return;
        }
        // Con el café activo nadie se distrae
        const probabilidad = salaCafe ? 0.012 : 0.025;
        if (cafeMulti === 1 && Math.random() < probabilidad) distraer(emp);
    });

    porSegundo = calcularPorSegundo();
    if (porSegundo > 0) ganar(porSegundo);
}, 1000);


// =====================================================
// 4. ÁRBOL DE MEJORAS
// =====================================================
const W = 1400, H = 500; // tamaño del mapa (igual que en el CSS)
const ZOOM = 1.8;        // cuánto se acerca respecto a la vista completa

const oficina = document.getElementById("oficina");
const capaArbol = document.getElementById("capaArbol");
const arbol = document.getElementById("arbol");
const mapa = document.getElementById("mapa");
const conexiones = document.getElementById("conexiones");
const ficha = document.getElementById("ficha");
const portada = document.getElementById("portada");
const btnMejoras = document.getElementById("btnMejoras");
const atras = document.getElementById("atras");

// req puede ser un id o una lista de ids: siempre lo tratamos como lista
const requisitos = m => [].concat(m.req || []);

// Una línea desde cada requisito hasta la mejora
conexiones.innerHTML = MEJORAS.map(m => requisitos(m).map(r =>
    `<line data-id="${m.id}" x1="${por[r].x}" y1="${por[r].y}" x2="${m.x}" y2="${m.y}"/>`
).join("")).join("");

// Un botón redondo por cada mejora
MEJORAS.forEach(m => {
    const b = document.createElement("button");
    b.className = "nodo";
    b.dataset.id = m.id; // guardamos el id dentro del propio botón
    b.style.left = m.x + "px";
    b.style.top = m.y + "px";
    b.innerHTML = m.icono + '<span class="etiqueta">' + m.nombre + "</span>";
    b.setAttribute("aria-label", m.nombre);
    b.addEventListener("click", e => {
        e.stopPropagation(); // sin esto el clic llegaría al árbol y cerraría el zoom al instante
        abrirMejora(m.id);
    });
    mapa.append(b);
});

// Devuelve si una mejora está "comprada", "disponible" o "bloqueada"
function estadoMejora(m) {
    if (compradas.has(m.id)) return "comprada";
    if (requisitos(m).every(r => compradas.has(r))) return "disponible";
    return "bloqueada";
}

// Repinta las clases de cada círculo y el color de cada línea
function actualizarArbol() {
    mapa.querySelectorAll(".nodo").forEach(b => {
        const m = por[b.dataset.id];
        b.className = "nodo " + (m.tipo || "") + " " + estadoMejora(m) + (sel === m.id ? " sel" : "");
    });
    conexiones.querySelectorAll("line").forEach(l => {
        l.classList.toggle("on", compradas.has(l.dataset.id));
    });
}

// Suma los efectos de todas las mejoras compradas
function recalcular() {
    porClic = 1;
    cafeExtra = 0;
    teclaMulti = 1;
    MEJORAS.forEach(m => {
        if (!compradas.has(m.id)) return;
        porClic += m.clic || 0;
        cafeExtra += m.cafe || 0;
        teclaMulti += m.teclas || 0;
    });
    salaCafe = compradas.has("sala_cafe");
}

// LA CÁMARA: decide cuánto y hacia dónde movemos el mapa
function colocarCamara() {
    const w = arbol.clientWidth;  // ancho de la ventana
    const h = arbol.clientHeight; // alto de la ventana
    const m = sel && por[sel];    // la mejora elegida (o null)

    // Escala: la que hace caber todo el mapa (con un margen); con zoom, ZOOM veces más
    const base = Math.min(w / W, (h - 60) / H);
    const s = m ? base * ZOOM : base;

    // Como transform-origin es 0 0, un punto (px, py) del mapa acaba en pantalla
    // en (x + px*s, y + py*s). Despejamos x e y para centrar la mejora en el
    // espacio que deja libre la ficha (a la derecha). Sin zoom, centramos todo el mapa.
    const libre = w - ficha.offsetWidth - 28;
    const x = m ? libre / 2 - m.x * s : (w - W * base) / 2;
    const y = m ? h / 2 - m.y * s : (h - H * base) / 2 + 20;

    mapa.style.transform = "translate(" + x + "px, " + y + "px) scale(" + s + ")";
    arbol.classList.toggle("con-zoom", !!m);
}

// Texto con lo que da una mejora
function textoEfecto(m) {
    if (m.efecto) return m.efecto;
    const partes = [];
    if (m.clic) partes.push("+" + m.clic + " por clic");
    if (m.despide) partes.push("Se van los " + TIPOS[m.despide].plural);
    if (m.contrata) {
        const t = TIPOS[m.contrata[0]];
        const n = m.contrata[1];
        partes.push("+" + n + " " + (n === 1 ? t.nombre.toLowerCase() : t.plural) + " (" + n * t.porSeg + " líneas/s)");
    }
    if (m.cafe) partes.push("Café: +" + m.cafe + " al multiplicador");
    if (m.teclas) partes.push("Teclado: premios ×" + (1 + m.teclas));
    return partes.join(" · ") || "Sin efecto";
}

// Rellena la ficha con los datos de la mejora elegida
function mostrarFicha() {
    const m = por[sel];
    const e = estadoMejora(m);

    let estado = "Coste: " + m.coste.toLocaleString("es-ES") + " líneas";
    if (e === "comprada") estado = "✓ Mejora activa";
    if (e === "bloqueada") estado = "Requiere: " + requisitos(m).filter(r => !compradas.has(r)).map(r => por[r].nombre).join(" y ");

    ficha.innerHTML =
        "<h3>" + m.icono + " " + m.nombre + "</h3>" +
        "<p>" + m.desc + "</p>" +
        '<p class="ficha-efecto">' + textoEfecto(m) + "</p>" +
        '<p class="ficha-estado">' + estado + "</p>" +
        '<div class="ficha-botones">' +
        (e === "disponible" ? '<button class="btn" id="comprar">Comprar</button>' : "") +
        '<button class="btn btn-sec" id="volver">Volver</button>' +
        "</div>";

    actualizarBotonComprar();
}

// Activa o desactiva el botón de comprar según tus líneas (sin volver a dibujar la ficha)
function actualizarBotonComprar() {
    const b = document.getElementById("comprar");
    if (!b || !sel) return;
    const faltan = por[sel].coste - contador;
    b.disabled = faltan > 0;
    b.textContent = faltan > 0 ? "Faltan " + faltan.toLocaleString("es-ES") + " líneas" : "Comprar";
}

function abrirMejora(id) {
    sel = id;
    mostrarFicha();
    ficha.inert = false; // inert: mientras la ficha está oculta, el teclado no llega a ella
    ficha.classList.add("abierta");
    actualizarArbol();
    colocarCamara();     // aquí empieza el zoom
}

function cerrarMejora() {
    sel = null;
    ficha.classList.remove("abierta");
    ficha.inert = true;
    actualizarArbol();
    colocarCamara();     // y aquí vuelve a la vista completa
}

function comprarMejora() {
    const m = por[sel];
    if (estadoMejora(m) !== "disponible" || contador < m.coste) return; // comprobación de seguridad
    contador -= m.coste;
    compradas.add(m.id);
    if (m.despide) despedir(m.despide);
    if (m.contrata) contratar(m.contrata[0], m.contrata[1]);
    recalcular();
    actualizarLineas();
    actualizarArbol();
    mostrarFicha(); // ahora mostrará "Mejora activa"
    if (m.id === "origen_binario") setTimeout(mostrarFinal, 900);
}

// Los botones de la ficha se crean de nuevo cada vez, así que escuchamos en la ficha
// y miramos en cuál se ha hecho clic (se llama "delegación de eventos")
ficha.addEventListener("click", e => {
    e.stopPropagation(); // un clic en la ficha no debe cerrar el zoom
    if (e.target.id === "comprar") comprarMejora();
    if (e.target.id === "volver") cerrarMejora();
});

// Clic en el fondo del árbol: volver a la vista completa
arbol.addEventListener("click", () => {
    if (sel) cerrarMejora();
});

// Clic en la zona oscura de fuera del árbol: volver a la oficina
capaArbol.addEventListener("click", e => {
    if (e.target === capaArbol) cerrarArbol();
});

// --- Abrir y cerrar el árbol ---
const arbolAbierto = () => capaArbol.classList.contains("abierto");

function abrirArbol() {
    capaArbol.classList.add("abierto");
    capaArbol.inert = false;
    oficina.inert = true;  // mientras miras las mejoras, la oficina no recibe clics
    colocarCamara();       // por si la ventana cambió de tamaño mientras estaba oculto
    atras.focus();
}

function cerrarArbol() {
    if (sel) cerrarMejora(); // si había una mejora con zoom, volvemos a la vista completa
    capaArbol.classList.remove("abierto");
    capaArbol.inert = true;
    oficina.inert = false;
    portada.focus();
}

portada.addEventListener("click", abrirArbol);
portada.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrirArbol();
    }
});
btnMejoras.addEventListener("click", abrirArbol);

atras.addEventListener("click", e => {
    e.stopPropagation(); // que el clic no llegue al fondo del árbol
    cerrarArbol();
});

// Escape: cierra el final, luego quita el zoom y, si ya no hay zoom, vuelve a la oficina
document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!finalPantalla.hidden) cerrarFinal();
    else if (sel) cerrarMejora();
    else if (arbolAbierto()) cerrarArbol();
});

window.addEventListener("resize", colocarCamara);


// =====================================================
// 5. CAFETERA: mantén pulsado y suelta en la zona dorada
// =====================================================
let cafeFin = 0;       // instante (en ms) en que se acaba el efecto
let cafeDuracion = 0;  // cuánto dura el efecto (en ms)

const escenaCafe = document.getElementById("escenaCafe");
const cafeLiquido = document.getElementById("cafeLiquido");
const cafeZona = document.getElementById("cafeZona");
const cafeChorro = document.getElementById("cafeChorro");
const cafeEstado = document.getElementById("cafeEstado");
const cafeBarra = document.getElementById("cafeBarra");
const cafeBoton = document.getElementById("cafeBoton");

const TAZA_Y = 53, TAZA_ALTO = 124; // dónde empieza y cuánto mide el interior de la taza (px)
const BANDA = 14;                   // alto de la zona dorada (en % de la taza)
let nivel = 0;         // cuánto café hay en la taza (0-100)
let centro = 70;       // dónde está el centro de la zona dorada
let sirviendo = false; // true mientras mantienes pulsado
let ocupado = false;   // true mientras el café hace efecto (o tras un fallo)
let ultimo = 0;        // para medir el tiempo entre fotogramas

// Coloca la zona dorada en un sitio distinto cada vez
function nuevaZona() {
    centro = 55 + Math.random() * 30; // entre el 55 % y el 85 %
    cafeZona.style.bottom = (centro - BANDA / 2) + "%";
    cafeZona.style.height = BANDA + "%";
}

function reiniciarTaza() {
    nivel = 0;
    ocupado = false;
    escenaCafe.classList.remove("fallo", "caliente");
    cafeBoton.classList.remove("ocupado");
    cafeLiquido.style.transition = "none";
    cafeLiquido.style.height = "0%";
    cafeBarra.style.width = "0%";
    cafeEstado.textContent = "Mantén pulsado y suelta en la zona dorada";
    nuevaZona();
}

// Se llama en cada fotograma mientras mantienes pulsado
function servir(t) {
    if (!sirviendo) return;
    nivel += Math.max(0, t - ultimo) / 1000 * 38; // sube 38 puntos por segundo
    ultimo = t;
    const visible = Math.min(nivel, 100);
    cafeLiquido.style.height = visible + "%";
    cafeChorro.style.height = (TAZA_Y + TAZA_ALTO * (1 - visible / 100)) + "px"; // el chorro llega hasta el café
    if (nivel >= 100) soltar(); // se desborda
    else requestAnimationFrame(servir);
}

function empezarServir() {
    if (sirviendo || ocupado) return;
    sirviendo = true;
    nivel = 0;
    cafeLiquido.style.transition = "none";
    cafeEstado.textContent = "Sirviendo...";
    ultimo = performance.now();
    requestAnimationFrame(servir);
}

function soltar() {
    if (!sirviendo) return;
    sirviendo = false;
    ocupado = true;
    cafeBoton.classList.add("ocupado");
    cafeChorro.style.height = "0";

    if (nivel >= 100) return fallar("¡Derramado! Inténtalo otra vez");
    const d = Math.abs(nivel - centro); // distancia al centro de la zona dorada
    if (d <= BANDA / 2) premiar(3, 15, "¡Perfecto!");
    else if (d <= 15) premiar(2, 10, "Bien");
    else fallar(nivel < centro ? "Te has quedado corto" : "Te has pasado");
}

function fallar(texto) {
    cafeEstado.textContent = texto;
    escenaCafe.classList.add("fallo");
    setTimeout(reiniciarTaza, 1200);
}

function premiar(multi, segundos, texto) {
    cafeMulti = multi + cafeExtra;
    cafeDuracion = segundos * 1000;
    cafeFin = Date.now() + cafeDuracion;
    escenaCafe.classList.add("caliente");
    flotar(texto + " ×" + cafeMulti, escenaCafe);
    cafeLiquido.style.transition = "height " + segundos + "s linear"; // el café baja mientras dura el efecto
    cafeLiquido.style.height = "0%";
    cafeBarra.style.width = "100%";
    // Con café, los distraídos vuelven al trabajo
    plantilla.forEach(emp => { if (emp.distraido) volverAlTrabajo(emp, false); });
    actualizarLineas();
}

// Cuenta atrás del efecto del café
setInterval(() => {
    if (cafeMulti === 1) return;
    const resta = cafeFin - Date.now();
    if (resta <= 0) {
        cafeMulti = 1;
        reiniciarTaza();
        actualizarLineas();
        return;
    }
    cafeEstado.textContent = "Toda la oficina ×" + cafeMulti + " · " + Math.ceil(resta / 1000) + " s";
    cafeBarra.style.width = (resta / cafeDuracion * 100) + "%";
}, 200);

// Ratón / dedo: mantener y soltar (con "pointer capture" soltar fuera del botón también cuenta)
cafeBoton.addEventListener("pointerdown", e => {
    cafeBoton.setPointerCapture(e.pointerId);
    empezarServir();
});
cafeBoton.addEventListener("pointerup", soltar);
cafeBoton.addEventListener("pointercancel", soltar);

// Teclado: también se puede mantener Espacio o Enter
cafeBoton.addEventListener("keydown", e => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
        e.preventDefault();
        empezarServir();
    }
});
cafeBoton.addEventListener("keyup", e => {
    if (e.key === " " || e.key === "Enter") soltar();
});


// =====================================================
// 6. TECLADO: pulsa las teclas iluminadas en la zona dorada
// =====================================================
// Cada tecla iluminada se va "cargando" de abajo arriba. Si la pulsas
// cuando la carga está en la zona dorada: ¡Perfecto! (premio ×5 y sube el combo).
// Si la pulsas fuera: Bien (premio ×2). Si se llena del todo o pulsas otra
// tecla, pierdes el combo.
const FILAS = ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"];
const DURACION = 2200; // ms que tarda una tecla en llenarse
const ZONA = 0.2;      // alto de la zona dorada (20 % de la tecla)

const tecTeclas = document.getElementById("tecTeclas");
const tecMensaje = document.getElementById("tecMensaje");
const tecCombo = document.getElementById("tecCombo");

const teclas = {};          // letra → su botón
const activas = new Map();  // letra → { inicio, zona } de las teclas iluminadas
let combo = 1;              // multiplicador (1 a 5)
let reloj = 0;              // reloj propio del minijuego: se para con el árbol abierto
let antes = 0;              // instante del fotograma anterior
let proxima = 1500;         // cuándo se ilumina la siguiente tecla (según "reloj")

// Dibujamos el teclado
FILAS.forEach(fila => {
    const div = document.createElement("div");
    div.className = "tec-fila";
    [...fila].forEach(letra => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "tecla";
        b.innerHTML = '<span class="tecla-fondo"><span class="tecla-carga"></span><span class="tecla-zona"></span></span><b>' + letra + "</b>";
        // También se pueden pulsar con el ratón o el dedo
        b.addEventListener("pointerdown", e => {
            e.preventDefault();
            pulsar(letra);
        });
        teclas[letra] = b;
        div.append(b);
    });
    tecTeclas.append(div);
});

function mostrarCombo() {
    tecCombo.querySelectorAll("i").forEach((p, i) => p.classList.toggle("on", i < combo));
    tecCombo.querySelector("b").textContent = "×" + combo;
}

// Cuantas más teclas aciertas seguidas, más se iluminan a la vez (hasta 3)
const maxActivas = () => 1 + Math.floor(combo / 2);

function encender() {
    const libres = Object.keys(teclas).filter(k => !activas.has(k));
    const letra = alAzar(libres);
    const zona = 0.5 + Math.random() * 0.3; // la zona dorada empieza entre el 50 % y el 80 %
    activas.set(letra, { inicio: reloj, zona: zona });
    const b = teclas[letra];
    b.classList.add("activa");
    const z = b.querySelector(".tecla-zona");
    z.style.bottom = zona * 100 + "%";
    z.style.height = ZONA * 100 + "%";
}

function apagar(letra) {
    activas.delete(letra);
    const b = teclas[letra];
    b.classList.remove("activa");
    const carga = b.querySelector(".tecla-carga");
    carga.style.height = "0";
    carga.classList.remove("en-zona");
}

// Un efecto de un momento en una tecla (pulsada, mal, perfecta)
function marcar(b, clase, ms) {
    b.classList.remove(clase);
    void b.offsetWidth; // truco para poder repetir la animación
    b.classList.add(clase);
    setTimeout(() => b.classList.remove(clase), ms);
}

function perderCombo(texto) {
    combo = 1;
    mostrarCombo();
    tecMensaje.textContent = texto;
}

function pulsar(letra) {
    if (pausado()) return;
    const b = teclas[letra];
    marcar(b, "pulsada", 100);

    const a = activas.get(letra);
    if (!a) {
        marcar(b, "mal", 300);
        return perderCombo("La " + letra + " no tocaba. Combo perdido");
    }

    const p = (reloj - a.inicio) / DURACION; // cuánto se había llenado (0 a 1)
    apagar(letra);
    const perfecto = p >= a.zona && p <= a.zona + ZONA;
    const premio = valorClic() * teclaMulti * combo * (perfecto ? 5 : 2);

    if (perfecto) {
        marcar(b, "perfecta", 300);
        combo = Math.min(5, combo + 1);
        tecMensaje.textContent = "¡Perfecto! Sigue así";
        flotar("¡Perfecto! +" + premio, b);
    } else {
        tecMensaje.textContent = p < a.zona ? "Un poco pronto" : "Un poco tarde";
        flotar("+" + premio, b);
    }
    mostrarCombo();
    ganar(premio);
}

// El minijuego se para mientras miras las mejoras o el final
const pausado = () => arbolAbierto() || !finalPantalla.hidden;

// Se llama en cada fotograma
function bucleTeclado(ahora) {
    // Avanzamos nuestro reloj solo si no está en pausa (y como mucho 100 ms de golpe,
    // por si la pestaña estuvo oculta)
    if (!pausado()) reloj += Math.min(ahora - antes, 100);
    antes = ahora;

    if (!pausado()) {
        // ¿Toca iluminar otra tecla?
        if (reloj >= proxima && activas.size < maxActivas()) {
            encender();
            proxima = reloj + 700 + Math.random() * 800;
        }
        // Llenamos las teclas iluminadas
        activas.forEach((a, letra) => {
            const p = (reloj - a.inicio) / DURACION;
            if (p >= 1) {
                apagar(letra);
                marcar(teclas[letra], "mal", 300);
                perderCombo("¡Se te escapó la " + letra + "!");
                return;
            }
            const carga = teclas[letra].querySelector(".tecla-carga");
            carga.style.height = p * 100 + "%";
            carga.classList.toggle("en-zona", p >= a.zona && p <= a.zona + ZONA);
        });
    }
    requestAnimationFrame(bucleTeclado);
}

// El teclado físico: cualquier letra cuenta, no hace falta hacer clic antes
document.addEventListener("keydown", e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const letra = e.key.toUpperCase();
    if (!teclas[letra]) return;
    e.preventDefault();
    pulsar(letra);
});


// =====================================================
// 7. EL FINAL: "Origen binario"
// =====================================================
const finalPantalla = document.getElementById("final");
const lluvia = document.getElementById("lluvia");

function mostrarFinal() {
    binario = true;
    let s = "";
    for (let i = 0; i < 6000; i++) s += Math.random() < 0.5 ? "0" : "1";
    lluvia.textContent = s;
    document.getElementById("finalLineas").textContent = escritas.toLocaleString("es-ES");
    if (arbolAbierto()) cerrarArbol();
    finalPantalla.hidden = false;
    oficina.inert = true;
    document.getElementById("finalSeguir").focus();
}

function cerrarFinal() {
    finalPantalla.hidden = true;
    oficina.inert = false;
}

document.getElementById("finalSeguir").addEventListener("click", cerrarFinal);


// =====================================================
// 8. ARRANQUE
// =====================================================
ficha.inert = true;
capaArbol.inert = true; // el árbol empieza cerrado
recalcular();
actualizarArbol();
actualizarLineas();
colocarCamara(); // colocamos la cámara SIN animación...
// ...y activamos la animación dos fotogramas después, para que no haga zoom nada más cargar
requestAnimationFrame(() => requestAnimationFrame(() => mapa.classList.add("anim")));

reiniciarTaza();
mostrarCombo();
requestAnimationFrame(t => {
    antes = t;
    requestAnimationFrame(bucleTeclado);
});
