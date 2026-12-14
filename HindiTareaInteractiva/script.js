
import * as pdfjsLib from
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";

// Elementos HTML
const contenedor = document.getElementById("documento");
const reproductor = document.getElementById("reproductor");
const estado = document.getElementById("estado");

// Ruta del PDF
const rutaPDF = "./documentos/tarea.pdf";

// Audios del documento
const audios = [
    {
        pagina: 1,
        x: 75,
        y: 4,
        archivo: "./audios/audio1.mp4",
        nombre: "Audio 1"
    },
    {
        pagina: 1,
        x: 40,
        y: 18,
        archivo: "./audios/audio2.mp4",
        nombre: "Audio 2"
    },
    {
        pagina: 1,
        x: 83,
        y: 35,
        archivo: "./audios/audio3.mp4",
        nombre: "Audio 3"
    },
    {
        pagina: 1,
        x: 56,
        y: 35,
        archivo: "./audios/audio4.mp4",
        nombre: "Audio 4"
    },
    {
        pagina: 1,
        x: 58,
        y: 57,
        archivo: "./audios/audio5.mp4",
        nombre: "Audio 5"
    },
    {
        pagina: 1,
        x: 33,
        y: 57,
        archivo: "./audios/audio6.mp4",
        nombre: "Audio 6"
    },
    {
        pagina: 1,
        x: 49,
        y: 77,
        archivo: "./audios/audio7.mp4",
        nombre: "Audio 7"
    }
];

// Reproducir audio
function reproducir(audio) {

    reproductor.pause();
    reproductor.src = audio.archivo;

    reproductor.play().then(() => {
        estado.textContent = "Reproduciendo: " + audio.nombre;
    }).catch(error => {
        estado.textContent = "Error al reproducir el audio";
        console.error(error);
    });

}


function colocarAudios(pagina, numeroPagina) {

    audios.forEach(audio => {

        if (audio.pagina === numeroPagina) {

            // Crear contenedor del audio
            const grupo = document.createElement("div");

            grupo.className = "grupo-audio";

            grupo.style.left = audio.x + "%";
            grupo.style.top = audio.y + "%";

            if (audio.x > 50) {
                grupo.classList.add("derecha");
            }

            // Crear botón del altavoz
            const boton = document.createElement("button");

            boton.className = "altavoz";
            boton.textContent = "🔊";
            boton.title = audio.nombre;

            boton.setAttribute("aria-label", audio.nombre);

            // Obtener la barra de reproducción
            const controles = document.getElementById("controles");

            // Colocar el reproductor debajo del altavoz
            function mostrarReproductor() {

                if (controles.parentElement !== grupo) {
                    grupo.appendChild(controles);
                }

            }

            // Detectar cuando pasa el cursor
            grupo.addEventListener("mouseenter", () => {

                mostrarReproductor();

            });

            // Permitir acceso mediante teclado
            boton.addEventListener("focus", () => {

                mostrarReproductor();

            });

            // Reproducir al hacer clic
            boton.addEventListener("click", () => {

                mostrarReproductor();
                boton.focus();
                reproducir(audio);

            });

            grupo.appendChild(boton);

            pagina.appendChild(grupo);

        }

    });

}


// Cargar todas las páginas del PDF
async function cargarPDF() {

    const pdf = await pdfjsLib.getDocument(rutaPDF).promise;

    for (let i = 1; i <= pdf.numPages; i++) {

        const paginaPDF = await pdf.getPage(i);

        const viewport = paginaPDF.getViewport({
            scale: 2
        });

        const pagina = document.createElement("div");
        pagina.className = "pagina";

        const canvas = document.createElement("canvas");

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        const contexto = canvas.getContext("2d");

        pagina.appendChild(canvas);
        contenedor.appendChild(pagina);

        await paginaPDF.render({
            canvasContext: contexto,
            viewport: viewport
        }).promise;

        colocarAudios(pagina, i);

        // Obtener coordenadas al hacer clic
        canvas.addEventListener("click", evento => {

            const rect = canvas.getBoundingClientRect();

            const x = (evento.clientX - rect.left)
                      / rect.width * 100;

            const y = (evento.clientY - rect.top)
                      / rect.height * 100;

            estado.textContent =
                `Página: ${i} | X: ${x.toFixed(2)} | Y: ${y.toFixed(2)}`;

        });

    }

    estado.textContent = "Selecciona un altavoz";

}

// Ejecutar el programa
cargarPDF().catch(error => {

    estado.textContent = "Error al cargar el PDF";
    console.error(error);

});
