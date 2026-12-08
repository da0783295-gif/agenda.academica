// Conexión a Supabase y funciones compartidas.

// 1) Pega aquí los datos de Supabase: Project Settings → API
const SUPABASE_URL = "PEGA_AQUI_TU_PROJECT_URL";
const SUPABASE_KEY = "PEGA_AQUI_TU_ANON_PUBLIC_KEY";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 2) Carreras y sus materias.
// Cada materia va entre comillas y separada por coma (menos la última).
// Pendiente: agregar las materias de Enfermería y Contaduría.
const CARRERAS = {
    "Enfermería": [],
    "Contaduría": [],
    "Informática": [
        // 3.er semestre
        "Estructura de Datos",
        "Costos",
        "Desarrollo Sustentable",
        "Investigación de Operaciones 1",
        "Introducción a los Sistemas de Información",
        "Estadística",
        "Inglés 3"
    ]
};

function hoyISO() {
    // Fecha local (toISOString usa UTC y puede dar el día siguiente en la noche)
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mes + "-" + dia;
}

// Devuelve el usuario con sesión iniciada, o null
async function sesionActual() {
    const { data } = await db.auth.getSession();
    return data.session ? data.session.user : null;
}

// Las páginas internas llaman a esto: si no hay sesión, manda al login
async function exigirSesion() {
    const usuario = await sesionActual();
    if (!usuario) {
        window.location.href = "login.html";
        return null;
    }
    return usuario;
}

async function cerrarSesion() {
    await db.auth.signOut();
    window.location.href = "login.html";
}

function crearItem(texto, botones) {
    const item = document.createElement("div");
    item.className = "item";

    const span = document.createElement("span");
    span.textContent = texto;
    item.appendChild(span);

    const acciones = document.createElement("div");
    acciones.className = "acciones";
    botones.forEach(b => {
        const boton = document.createElement("button");
        boton.textContent = b.texto;
        if (b.clase) boton.className = b.clase;
        boton.addEventListener("click", b.onClick);
        acciones.appendChild(boton);
    });
    item.appendChild(acciones);

    return item;
}
