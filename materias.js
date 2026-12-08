let materias = [];

(async () => {
    const usuario = await exigirSesion();
    if (!usuario) return;

    document.getElementById("btnSalir").addEventListener("click", cerrarSesion);
    document.getElementById("btnAgregar").addEventListener("click", agregarMateria);

    // Menú de materias según la carrera con la que se creó la cuenta
    const carrera = usuario.user_metadata.carrera;
    const selectMateria = document.getElementById("nombreMateria");
    (CARRERAS[carrera] || []).forEach(nombre => {
        const opcion = document.createElement("option");
        opcion.value = nombre;
        opcion.textContent = nombre;
        selectMateria.appendChild(opcion);
    });

    await cargarMaterias();
})();

async function agregarMateria() {
    const selectMateria = document.getElementById("nombreMateria");
    const nombre = selectMateria.value;
    const docente = document.getElementById("docenteMateria").value.trim();
    const mensaje = document.getElementById("mensaje");

    if (nombre === "") {
        mensaje.textContent = "Selecciona una materia";
        return;
    }

    if (materias.some(m => m.nombre === nombre)) {
        mensaje.textContent = "Esa materia ya está agregada";
        return;
    }

    const { error } = await db.from("materias").insert({ nombre, docente });

    if (error) {
        mensaje.textContent = "Error al guardar: " + error.message;
        return;
    }

    mensaje.textContent = "";
    selectMateria.value = "";
    document.getElementById("docenteMateria").value = "";

    await cargarMaterias();
}

async function cargarMaterias() {
    const mensaje = document.getElementById("mensaje");
    const { data, error } = await db.from("materias").select("*").order("id");

    if (error) {
        mensaje.textContent = "Error al cargar: " + error.message;
        return;
    }

    materias = data;

    const lista = document.getElementById("listaMaterias");
    lista.innerHTML = "";

    materias.forEach(m => {
        const texto = m.docente ? m.nombre + " - " + m.docente : m.nombre;
        lista.appendChild(crearItem(texto, [
            { texto: "Eliminar", clase: "eliminar", onClick: () => eliminarMateria(m.id) }
        ]));
    });
}

async function eliminarMateria(id) {
    await db.from("materias").delete().eq("id", id);
    await cargarMaterias();
}
