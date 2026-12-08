let actividades = [];

(async () => {
    const usuario = await exigirSesion();
    if (!usuario) return;

    document.getElementById("btnSalir").addEventListener("click", cerrarSesion);
    document.getElementById("btnAgregar").addEventListener("click", agregarActividad);

    // No permitir seleccionar fechas pasadas en el calendario
    document.getElementById("fechaActividad").min = hoyISO();

    // Materias registradas en la sección Materias
    const { data: materias } = await db.from("materias").select("nombre").order("id");
    const selectMateria = document.getElementById("materiaActividad");
    (materias || []).forEach(m => {
        const opcion = document.createElement("option");
        opcion.value = m.nombre;
        opcion.textContent = m.nombre;
        selectMateria.appendChild(opcion);
    });

    await cargarActividades();
})();

async function agregarActividad() {
    const inputFecha = document.getElementById("fechaActividad");
    const selectMateria = document.getElementById("materiaActividad");
    const nombre = document.getElementById("nombreActividad").value.trim();
    const fecha = inputFecha.value;
    const materia = selectMateria.value;
    const mensaje = document.getElementById("mensaje");

    if (nombre === "" || fecha === "" || materia === "") {
        mensaje.textContent = "Completa nombre, fecha y materia";
        return;
    }

    // Validación también por código (el campo min se puede saltar escribiendo la fecha)
    if (fecha < hoyISO()) {
        mensaje.textContent = "No se pueden registrar actividades con fechas pasadas";
        return;
    }

    const { error } = await db.from("actividades").insert({ nombre, fecha, materia });

    if (error) {
        mensaje.textContent = "Error al guardar: " + error.message;
        return;
    }

    mensaje.textContent = "";
    document.getElementById("nombreActividad").value = "";
    inputFecha.value = "";
    selectMateria.value = "";

    await cargarActividades();
}

async function cargarActividades() {
    const mensaje = document.getElementById("mensaje");
    const { data, error } = await db.from("actividades").select("*").order("fecha");

    if (error) {
        mensaje.textContent = "Error al cargar: " + error.message;
        return;
    }

    actividades = data;

    const lista = document.getElementById("listaActividades");
    lista.innerHTML = "";

    actividades.forEach(a => {
        lista.appendChild(crearItem(a.nombre + " | " + a.fecha + " | " + a.materia, [
            { texto: "Recordar", onClick: () => recordarActividad(a) },
            { texto: "Eliminar", clase: "eliminar", onClick: () => eliminarActividad(a.id) }
        ]));
    });
}

// Botón para elegir una actividad y pasarla a Recordatorios
async function recordarActividad(a) {
    const texto = a.nombre + " (" + a.materia + ") - " + a.fecha;
    const mensaje = document.getElementById("mensaje");

    const { data: existentes } = await db.from("recordatorios").select("id").eq("texto", texto);

    if (existentes && existentes.length > 0) {
        mensaje.textContent = "Esa actividad ya está en tus recordatorios";
        return;
    }

    const { error } = await db.from("recordatorios").insert({ texto });

    mensaje.textContent = error
        ? "Error al guardar: " + error.message
        : "Actividad agregada a Recordatorios";
}

async function eliminarActividad(id) {
    await db.from("actividades").delete().eq("id", id);
    await cargarActividades();
}
