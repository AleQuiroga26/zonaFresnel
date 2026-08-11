const elipse = document.getElementById("fresnel");
const obstaculo = document.getElementById("obstaculo");

const slider = document.getElementById("alturaObstaculo");
const valorObstaculo = document.getElementById("valorObstaculo");

const posicionSlider =
    document.getElementById("posicionObstaculo");

const valorPosicion =
    document.getElementById("valorPosicionObstaculo");

const estadoEnlace =
    document.getElementById("estadoEnlace");

const torreIzquierda =
    document.getElementById("antenaTorreIzquierda");

const cabezaIzquierda =
    document.getElementById("antenaCabezaIzquierda");

const torreDerecha =
    document.getElementById("antenaTorreDerecha");

const cabezaDerecha =
    document.getElementById("antenaCabezaDerecha");


// Ondas

const ondaIzquierda1 =
    document.getElementById("ondaIzquierda1");

const ondaIzquierda2 =
    document.getElementById("ondaIzquierda2");

const ondaDerecha1 =
    document.getElementById("ondaDerecha1");

const ondaDerecha2 =
    document.getElementById("ondaDerecha2");

const alturaAntenaIzquierda =
    document.getElementById("alturaAntenaIzquierda");

const alturaAntenaDerecha =
    document.getElementById("alturaAntenaDerecha");

const valorAntenaIzquierda =
    document.getElementById("valorAntenaIzquierda");

const valorAntenaDerecha =
    document.getElementById("valorAntenaDerecha");


let lineaEnlace =
    document.getElementById("lineaEnlace");


if (!lineaEnlace) {

    const lineas =
        document.querySelectorAll(
            "#simuladorSVG line"
        );

    for (const linea of lineas) {

        if (
            linea.getAttribute("stroke-dasharray")
        ) {

            lineaEnlace = linea;

            break;

        }

    }

}


let ultimoRadio = 0;

let ultimaDistancia = 0;

let ultimaFrecuencia = 0;


// ============================================================
// CORRECCIÓN:
// Tomamos la altura inicial directamente desde los sliders.
// En tu HTML ambos sliders empiezan en 67 m.
// ============================================================

let alturaRealIzquierda =
    alturaAntenaIzquierda
        ? Number(alturaAntenaIzquierda.value)
        : 30;

let alturaRealDerecha =
    alturaAntenaDerecha
        ? Number(alturaAntenaDerecha.value)
        : 30;


// ============================================================
// Configuración visual
// ============================================================

const SUELO_Y = 270;

const X_IZQUIERDA = 100;

const X_DERECHA = 800;

const CENTRO_X = 450;

const ESCALA_METROS =
    3;


// ============================================================
// Slider altura del obstáculo
// ============================================================

if (slider) {

    slider.addEventListener(
        "input",
        function () {

            const altura =
                Number(this.value);


            if (valorObstaculo) {

                valorObstaculo.textContent =
                    altura + " m";

            }


            actualizarObstaculo();

            actualizarEstado();

        }
    );

}


// ============================================================
// Slider posición del obstáculo
// ============================================================

if (posicionSlider) {

    posicionSlider.addEventListener(
        "input",
        function () {

            actualizarPosicionObstaculo();

        }
    );

}


// ============================================================
// Slider antena izquierda
// ============================================================

if (alturaAntenaIzquierda) {

    alturaAntenaIzquierda.addEventListener(
        "input",
        function () {

            alturaRealIzquierda =
                Number(this.value);


            if (valorAntenaIzquierda) {

                valorAntenaIzquierda.textContent =
                    alturaRealIzquierda + " m";

            }


            actualizarAntenas();

            actualizarEstado();

        }
    );

}


// ============================================================
// Slider antena derecha
// ============================================================

if (alturaAntenaDerecha) {

    alturaAntenaDerecha.addEventListener(
        "input",
        function () {

            alturaRealDerecha =
                Number(this.value);


            if (valorAntenaDerecha) {

                valorAntenaDerecha.textContent =
                    alturaRealDerecha + " m";

            }


            actualizarAntenas();

            actualizarEstado();

        }
    );

}


// ============================================================
// CALCULAR FRESNEL
// ============================================================

function calcularFresnel() {

    const distanciaElemento =
        document.getElementById("distancia");

    const frecuenciaElemento =
        document.getElementById("frecuencia");

    const resultadoElemento =
        document.getElementById("resultado");


    if (
        !distanciaElemento ||
        !frecuenciaElemento ||
        !resultadoElemento
    ) {

        return;

    }


    const distanciaTexto =
        distanciaElemento.value
            .trim()
            .replace(",", ".");


    const frecuenciaTexto =
        frecuenciaElemento.value
            .trim()
            .replace(",", ".");


    const expresion =
        /^\d+(\.\d+)?$/;


    if (
        !expresion.test(distanciaTexto) ||
        !expresion.test(frecuenciaTexto)
    ) {

        resultadoElemento.innerHTML = `
            <span style="color:#dc2626;">
                ⚠️ Ingrese únicamente números válidos.
            </span>
        `;

        return;

    }


    const d =
        parseFloat(distanciaTexto);

    const f =
        parseFloat(frecuenciaTexto);


    if (
        !Number.isFinite(d) ||
        !Number.isFinite(f) ||
        d <= 0 ||
        f <= 0
    ) {

        resultadoElemento.innerHTML = `
            <span style="color:#dc2626;">
                ⚠️ La distancia y la frecuencia
                deben ser mayores que cero.
            </span>
        `;

        return;

    }


    const F1 =
        8.656 *
        Math.sqrt(d / f);


    const resultado =
        Math.trunc(F1 * 100) / 100;


    ultimoRadio =
        resultado;

    ultimaDistancia =
        d;

    ultimaFrecuencia =
        f;


    resultadoElemento.innerHTML = `
        📡

        <br><br>

        Primer radio de Fresnel

        <br><br>

        <strong>
            ${resultado.toFixed(2)} metros
        </strong>
    `;


    actualizarAntenas();

    actualizarObstaculo();

    actualizarPosicionObstaculo();

    actualizarFresnel();

    actualizarEstado();


    const fecha =
        new Date().toLocaleString("es-AR");


    const historial =
        JSON.parse(
            localStorage.getItem(
                "historialFresnel"
            )
        ) || [];


    historial.push({

        distancia: d,

        frecuencia: f,

        resultado: resultado,

        fecha: fecha

    });


    localStorage.setItem(
        "historialFresnel",
        JSON.stringify(historial)
    );

}


// ============================================================
// ACTUALIZAR ANTENAS
// ============================================================

function actualizarAntenas() {

    const alturaVisualIzquierda =
        alturaRealIzquierda *
        ESCALA_METROS;


    const alturaVisualDerecha =
        alturaRealDerecha *
        ESCALA_METROS;


    const yIzquierda =
        SUELO_Y -
        alturaVisualIzquierda;


    if (torreIzquierda) {

        torreIzquierda.setAttribute(
            "x1",
            X_IZQUIERDA
        );

        torreIzquierda.setAttribute(
            "y1",
            SUELO_Y
        );

        torreIzquierda.setAttribute(
            "x2",
            X_IZQUIERDA
        );

        torreIzquierda.setAttribute(
            "y2",
            yIzquierda
        );

    }


    if (cabezaIzquierda) {

        cabezaIzquierda.setAttribute(
            "cx",
            X_IZQUIERDA
        );

        cabezaIzquierda.setAttribute(
            "cy",
            yIzquierda
        );

    }


    const yDerecha =
        SUELO_Y -
        alturaVisualDerecha;


    if (torreDerecha) {

        torreDerecha.setAttribute(
            "x1",
            X_DERECHA
        );

        torreDerecha.setAttribute(
            "y1",
            SUELO_Y
        );

        torreDerecha.setAttribute(
            "x2",
            X_DERECHA
        );

        torreDerecha.setAttribute(
            "y2",
            yDerecha
        );

    }


    if (cabezaDerecha) {

        cabezaDerecha.setAttribute(
            "cx",
            X_DERECHA
        );

        cabezaDerecha.setAttribute(
            "cy",
            yDerecha
        );

    }


    actualizarOndas(
        yIzquierda,
        yDerecha
    );

    actualizarLineaEnlace();

}


// ============================================================
// ACTUALIZAR ONDAS
// ============================================================

function actualizarOndas(
    yIzquierda,
    yDerecha
) {

    if (ondaIzquierda1) {

        ondaIzquierda1.setAttribute(
            "d",
            `
            M${X_IZQUIERDA - 10}
            ${yIzquierda}
            Q${X_IZQUIERDA}
            ${yIzquierda - 15}
            ${X_IZQUIERDA + 10}
            ${yIzquierda}
            `
        );

    }


    if (ondaIzquierda2) {

        ondaIzquierda2.setAttribute(
            "d",
            `
            M${X_IZQUIERDA - 16}
            ${yIzquierda}
            Q${X_IZQUIERDA}
            ${yIzquierda - 28}
            ${X_IZQUIERDA + 16}
            ${yIzquierda}
            `
        );

    }


    if (ondaDerecha1) {

        ondaDerecha1.setAttribute(
            "d",
            `
            M${X_DERECHA - 10}
            ${yDerecha}
            Q${X_DERECHA}
            ${yDerecha - 15}
            ${X_DERECHA + 10}
            ${yDerecha}
            `
        );

    }


    if (ondaDerecha2) {

        ondaDerecha2.setAttribute(
            "d",
            `
            M${X_DERECHA - 16}
            ${yDerecha}
            Q${X_DERECHA}
            ${yDerecha - 28}
            ${X_DERECHA + 16}
            ${yDerecha}
            `
        );

    }

}


// ============================================================
// ACTUALIZAR LÍNEA DE ENLACE
// ============================================================

function actualizarLineaEnlace() {

    if (!lineaEnlace)
        return;


    const yIzquierda =
        SUELO_Y -
        (
            alturaRealIzquierda *
            ESCALA_METROS
        );


    const yDerecha =
        SUELO_Y -
        (
            alturaRealDerecha *
            ESCALA_METROS
        );


    lineaEnlace.setAttribute(
        "x1",
        X_IZQUIERDA
    );

    lineaEnlace.setAttribute(
        "y1",
        yIzquierda
    );

    lineaEnlace.setAttribute(
        "x2",
        X_DERECHA
    );

    lineaEnlace.setAttribute(
        "y2",
        yDerecha
    );

}


// ============================================================
// ALTURA DE LA LÍNEA EN EL OBSTÁCULO
// ============================================================

function obtenerAlturaLineaEnMetros() {

    if (!posicionSlider)
        return 0;


    const porcentaje =
        Number(posicionSlider.value);


    const alturaLinea =
        alturaRealIzquierda +
        (
            (
                alturaRealDerecha -
                alturaRealIzquierda
            ) *
            porcentaje /
            100
        );


    return alturaLinea;

}


// ============================================================
// RADIO LOCAL DE FRESNEL
// ============================================================

function obtenerRadioLocal() {

    if (
        ultimaDistancia <= 0 ||
        ultimaFrecuencia <= 0 ||
        !posicionSlider
    ) {

        return 0;

    }


    const porcentaje =
        Number(posicionSlider.value);


    const d1 =
        ultimaDistancia *
        (
            porcentaje /
            100
        );


    const d2 =
        ultimaDistancia -
        d1;


    if (
        d1 <= 0 ||
        d2 <= 0
    ) {

        return 0;

    }


    const radio =
        17.32 *
        Math.sqrt(
            (
                d1 *
                d2
            ) /
            (
                ultimaFrecuencia *
                (
                    d1 +
                    d2
                )
            )
        );


    return radio;

}


// ============================================================
// ACTUALIZAR ZONA DE FRESNEL
// ============================================================

function actualizarFresnel() {

    if (!elipse)
        return;


    const yIzquierda =
        SUELO_Y -
        (
            alturaRealIzquierda *
            ESCALA_METROS
        );


    const yDerecha =
        SUELO_Y -
        (
            alturaRealDerecha *
            ESCALA_METROS
        );


    const centroY =
        (
            yIzquierda +
            yDerecha
        ) / 2;


    const dx =
        X_DERECHA -
        X_IZQUIERDA;


    const dy =
        yDerecha -
        yIzquierda;


    const angulo =
        Math.atan2(
            dy,
            dx
        ) *
        180 /
        Math.PI;


    let radio =
        ultimoRadio;


    if (radio <= 0) {

        radio = 15;

    }


    let ry =
        radio *
        ESCALA_METROS;


    if (ry < 20)
        ry = 20;


    if (ry > 120)
        ry = 120;


    const rx =
        Math.min(
            350,
            Math.max(
                180,
                dx / 2
            )
        );


    elipse.setAttribute(
        "cx",
        CENTRO_X
    );


    elipse.setAttribute(
        "cy",
        centroY
    );


    elipse.setAttribute(
        "rx",
        rx
    );


    elipse.setAttribute(
        "ry",
        ry
    );


    elipse.setAttribute(
        "transform",
        `rotate(${angulo} ${CENTRO_X} ${centroY})`
    );

}


// ============================================================
// POSICIÓN DEL OBSTÁCULO
// ============================================================

function actualizarPosicionObstaculo() {

    if (
        !obstaculo ||
        !posicionSlider
    ) {

        return;

    }


    const porcentaje =
        Number(posicionSlider.value);


    const x =
        X_IZQUIERDA +
        (
            (
                X_DERECHA -
                X_IZQUIERDA
            ) *
            porcentaje /
            100
        );


    obstaculo.setAttribute(
        "x",
        x - 12
    );


    if (valorPosicion) {

        if (porcentaje < 30) {

            valorPosicion.textContent =
                "Cerca de la antena izquierda";

        }

        else if (porcentaje > 70) {

            valorPosicion.textContent =
                "Cerca de la antena derecha";

        }

        else {

            valorPosicion.textContent =
                "Centro del enlace";

        }

    }


    actualizarEstado();

}


// ============================================================
// ACTUALIZAR OBSTÁCULO
// ============================================================

function actualizarObstaculo() {

    if (!obstaculo)
        return;


    const altura =
        slider
            ? Number(slider.value)
            : 0;


    let alturaVisual =
        altura *
        ESCALA_METROS;


    if (alturaVisual > SUELO_Y)
        alturaVisual = SUELO_Y;


    obstaculo.setAttribute(
        "height",
        alturaVisual
    );


    obstaculo.setAttribute(
        "y",
        SUELO_Y -
        alturaVisual
    );

}


// ============================================================
// ESTADO DEL ENLACE
// ============================================================

function actualizarEstado() {

    if (!estadoEnlace)
        return;


    if (
        ultimoRadio <= 0 ||
        ultimaDistancia <= 0 ||
        ultimaFrecuencia <= 0
    ) {

        estadoEnlace.className =
            "estado bueno";


        estadoEnlace.innerHTML =
            "ℹ️ Realizá un cálculo para analizar el enlace.";


        if (obstaculo) {

            obstaculo.setAttribute(
                "fill",
                "#16a34a"
            );

        }

        return;

    }


    const alturaObstaculo =
        slider
            ? Number(slider.value)
            : 0;


    const alturaLinea =
        obtenerAlturaLineaEnMetros();


    const radioLocal =
        obtenerRadioLocal();


    if (radioLocal <= 0) {

        return;

    }


    const despeje =
        alturaLinea -
        alturaObstaculo;


    const despejeRecomendado =
        radioLocal *
        0.60;


    let porcentajeDespeje =
        (
            despeje /
            radioLocal
        ) *
        100;


    if (porcentajeDespeje > 100)
        porcentajeDespeje = 100;


    if (
        despeje >=
        despejeRecomendado
    ) {

        estadoEnlace.className =
            "estado bueno";


        estadoEnlace.innerHTML = `
            🟢 <strong>Enlace correcto.</strong><br>

            El obstáculo mantiene
            el despeje recomendado.

            <br><br>

            Radio local:
            <strong>
                ${radioLocal.toFixed(2)} m
            </strong>

            <br>

            Altura de la línea:
            <strong>
                ${alturaLinea.toFixed(2)} m
            </strong>

            <br>

            Despeje:
            <strong>
                ${Math.max(0, despeje).toFixed(2)} m
            </strong>
        `;


        if (obstaculo) {

            obstaculo.setAttribute(
                "fill",
                "#16a34a"
            );

        }

    }

    else if (
        despeje >= 0
    ) {

        estadoEnlace.className =
            "estado advertencia";


        estadoEnlace.innerHTML = `
            🟡 <strong>Advertencia.</strong><br>

            El obstáculo invade parcialmente
            la Zona de Fresnel.

            <br><br>

            Radio local:
            <strong>
                ${radioLocal.toFixed(2)} m
            </strong>

            <br>

            Altura de la línea:
            <strong>
                ${alturaLinea.toFixed(2)} m
            </strong>

            <br>

            Despeje:
            <strong>
                ${despeje.toFixed(2)} m
            </strong>
        `;


        if (obstaculo) {

            obstaculo.setAttribute(
                "fill",
                "#f59e0b"
            );

        }

    }

    else {

        estadoEnlace.className =
            "estado malo";


        estadoEnlace.innerHTML = `
            🔴 <strong>Interferencia importante.</strong><br>

            El obstáculo alcanza la línea
            directa del enlace.

            <br><br>

            Radio local:
            <strong>
                ${radioLocal.toFixed(2)} m
            </strong>

            <br>

            Altura de la línea:
            <strong>
                ${alturaLinea.toFixed(2)} m
            </strong>

            <br>

            Despeje:
            <strong>
                ${despeje.toFixed(2)} m
            </strong>
        `;


        if (obstaculo) {

            obstaculo.setAttribute(
                "fill",
                "#dc2626"
            );

        }

    }


    actualizarFresnel();

}


// ============================================================
// LIMPIAR FORMULARIO
// ============================================================

function limpiarFormulario() {

    const distancia =
        document.getElementById("distancia");

    const frecuencia =
        document.getElementById("frecuencia");

    const resultado =
        document.getElementById("resultado");


    if (distancia)
        distancia.value = "";


    if (frecuencia)
        frecuencia.value = "";


    if (resultado) {

        resultado.textContent =
            "Esperando cálculo...";

    }


    ultimoRadio = 0;

    ultimaDistancia = 0;

    ultimaFrecuencia = 0;


    if (slider) {

        slider.value = 10;

    }


    if (valorObstaculo) {

        valorObstaculo.textContent =
            "10 m";

    }


    if (obstaculo) {

        obstaculo.setAttribute(
            "height",
            30
        );

        obstaculo.setAttribute(
            "y",
            240
        );

        obstaculo.setAttribute(
            "x",
            438
        );

        obstaculo.setAttribute(
            "fill",
            "#16a34a"
        );

    }


    if (posicionSlider) {

        posicionSlider.value = 50;

    }


    if (valorPosicion) {

        valorPosicion.textContent =
            "Centro del enlace";

    }


    // Mantengo el comportamiento original:
    // al limpiar, las antenas vuelven a 30 m.
    alturaRealIzquierda = 30;

    alturaRealDerecha = 30;


    if (alturaAntenaIzquierda) {

        alturaAntenaIzquierda.value =
            30;

    }


    if (alturaAntenaDerecha) {

        alturaAntenaDerecha.value =
            30;

    }


    if (valorAntenaIzquierda) {

        valorAntenaIzquierda.textContent =
            "30 m";

    }


    if (valorAntenaDerecha) {

        valorAntenaDerecha.textContent =
            "30 m";

    }


    actualizarAntenas();

    actualizarObstaculo();

    actualizarPosicionObstaculo();

    actualizarFresnel();


    if (estadoEnlace) {

        estadoEnlace.className =
            "estado bueno";


        estadoEnlace.innerHTML =
            "ℹ️ Realizá un cálculo para analizar el enlace.";

    }


    if (distancia) {

        distancia.focus();

    }

}


// ============================================================
// ENTER EN DISTANCIA
// ============================================================

const distanciaInput =
    document.getElementById("distancia");

const frecuenciaInput =
    document.getElementById("frecuencia");


if (distanciaInput) {

    distanciaInput.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Enter") {

                calcularFresnel();

            }

        }
    );

}


// ============================================================
// ENTER EN FRECUENCIA
// ============================================================

if (frecuenciaInput) {

    frecuenciaInput.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Enter") {

                calcularFresnel();

            }

        }
    );

}


// ============================================================
// INICIALIZACIÓN
// ============================================================

actualizarAntenas();

actualizarObstaculo();

actualizarPosicionObstaculo();

actualizarFresnel();

actualizarEstado();