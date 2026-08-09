const historial = JSON.parse(localStorage.getItem("historialFresnel")) || [];

const cuerpoTabla = document.querySelector("#tablaHistorial tbody");
const sinDatos = document.getElementById("sinDatos");

cuerpoTabla.innerHTML = "";

if (historial.length === 0) {

    document.querySelector(".tabla-responsive").style.display = "none";
    sinDatos.style.display = "flex";

} else {

    sinDatos.style.display = "none";

    historial.forEach((item, index) => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${index + 1}</td>
            <td>${item.distancia} km</td>
            <td>${item.frecuencia} GHz</td>
            <td>${item.resultado} m</td>
            <td>${item.fecha || "-"}</td>
        `;

        cuerpoTabla.appendChild(fila);

    });

}

function limpiarHistorial() {

    if (confirm("¿Desea eliminar todo el historial?")) {

        localStorage.removeItem("historialFresnel");

        location.reload();

    }

}