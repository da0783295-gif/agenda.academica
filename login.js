const selectCarrera = document.getElementById("carrera");
const mensaje = document.getElementById("mensajeLogin");

Object.keys(CARRERAS).forEach(nombre => {
    const opcion = document.createElement("option");
    opcion.value = nombre;
    opcion.textContent = nombre;
    selectCarrera.appendChild(opcion);
});

// Si ya hay sesión, ir directo al panel
sesionActual().then(usuario => {
    if (usuario) window.location.href = "inicio.html";
});

document.getElementById("btnIngresar").addEventListener("click", iniciarSesion);
document.getElementById("btnCrear").addEventListener("click", crearCuenta);

async function iniciarSesion() {
    const correo = document.getElementById("correo").value.trim();
    const contrasena = document.getElementById("contrasena").value;

    if (correo === "" || contrasena === "") {
        mensaje.textContent = "Escribe tu correo y contraseña";
        return;
    }

    const { error } = await db.auth.signInWithPassword({
        email: correo,
        password: contrasena
    });

    if (error) {
        mensaje.textContent = "No se pudo iniciar sesión: " + error.message;
        return;
    }

    window.location.href = "inicio.html";
}

async function crearCuenta() {
    const correo = document.getElementById("correo").value.trim();
    const contrasena = document.getElementById("contrasena").value;
    const matricula = document.getElementById("matricula").value.trim();
    const carrera = selectCarrera.value;

    if (correo === "" || contrasena === "" || matricula === "" || carrera === "") {
        mensaje.textContent = "Para crear cuenta completa todos los campos";
        return;
    }

    const { data, error } = await db.auth.signUp({
        email: correo,
        password: contrasena,
        options: { data: { matricula, carrera } }
    });

    if (error) {
        mensaje.textContent = "No se pudo crear la cuenta: " + error.message;
        return;
    }

    if (data.session) {
        window.location.href = "inicio.html";
    } else {
        mensaje.textContent = "Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.";
    }
}
