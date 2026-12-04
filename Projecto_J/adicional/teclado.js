let puntos = 0;
let x = 0;
let celdaObjetivo;
let duracion = 2000; //son milisegundos, esto equivale a 4 segundos
let tiempo; 
let intervaloColor;


let label = document.getElementById("puntuacion");
label.textContent = puntos;

const empezar = document.getElementById("letsGo");
empezar.addEventListener("click", resalte);

function resalte(){
    console.log("tiempo " + duracion);
    clearTimeout(tiempo);
    clearInterval(intervaloColor);

    if (celdaObjetivo) {
        celdaObjetivo.classList.remove("objetivo");
        celdaObjetivo.style.backgroundColor = "";
    }

    x = Number(Math.floor(Math.random() * (29) + 1));

    celdaObjetivo = document.getElementById(x);
    celdaObjetivo.classList.add("objetivo");

    const inicio = Date.now();

    intervaloColor = setInterval(() => {
        const transcurrido = Date.now() - inicio;
        const progreso = Math.min(transcurrido / duracion, 1); // Va de 0 (inicio) a 1 (fin)

        // Calcula el tono: empieza en 120 (verde) y baja hasta 0 (rojo)
        const tono = 120 * (1 - progreso);
        celdaObjetivo.style.backgroundColor = `hsl(${tono}, 85%, 50%)`;

        if (progreso >= 1) {
            clearInterval(intervaloColor);
        }
    }, 30);

    tiempo = setTimeout(() => {
        alert(`Tiempo acabado. Puntuacion: ${puntos}`);
        puntos = 0;
        label.textContent = puntos;
        celdaObjetivo.style.backgroundColor = "";
        celdaObjetivo.classList.remove("objetivo");
    }, duracion);
    duracion = duracion - 20;
}

const dale = (evento) => {
    const celda = evento.target;
    const id = celda.id;

    celda.dataset.disparo = "true";

    if (x == id){
        clearTimeout(tiempo);
        celda.classList.remove("objetivo");
        puntos = puntos + 1;
        label.textContent = puntos;
        console.log("impacto");
        return resalte();
    } else {
        console.log("miss");
    }
}

const celdas = document.querySelectorAll("td");
celdas.forEach((td) => {
    td.addEventListener("click", dale);
})