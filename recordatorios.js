(async () => {
    const usuario = await exigirSesion();
    if (!usuario) return;

    document.getElementById("btnSalir").addEventListener("click", cerrarSesion);
    document.getElementById("btnAgregar").addEventListener("click", agregarRecordatorio);

    await cargarRecordatorios();
})();

async function agregarRecordatorio() {
    const input = document.getElementById("nombreRecordatorio");
    const texto = input.value.trim();

    if (texto === "") return;

    const { error } = await db.from("recordatorios").insert({ texto });

    if (error) {
        alert("Error al guardar: " + error.message);
        return;
    }

    input.value = "";
    await cargarRecordatorios();
}

async function cargarRecordatorios() {
    const { data, error } = await db.from("recordatorios").select("*").order("id");

    if (error) {
        alert("Error al cargar: " + error.message);
        return;
    }

    const lista = document.getElementById("listaRecordatorios");
    lista.innerHTML = "";

    data.forEach(r => {
        lista.appendChild(crearItem(r.texto, [
            { texto: "Eliminar", clase: "eliminar", onClick: () => eliminarRecordatorio(r.id) }
        ]));
    });
}

async function eliminarRecordatorio(id) {
    await db.from("recordatorios").delete().eq("id", id);
    await cargarRecordatorios();
}
