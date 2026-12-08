(async () => {
    const usuario = await exigirSesion();
    if (!usuario) return;

    document.getElementById("btnSalir").addEventListener("click", cerrarSesion);

    async function contar(tabla) {
        const { count } = await db.from(tabla).select("*", { count: "exact", head: true });
        return count || 0;
    }

    const totales = [
        await contar("materias"),
        await contar("actividades"),
        await contar("recordatorios")
    ];

    document.getElementById("totalMaterias").textContent = totales[0];
    document.getElementById("totalActividades").textContent = totales[1];
    document.getElementById("totalRecordatorios").textContent = totales[2];

    // Gráfica (si Chart.js no cargó, por ejemplo sin internet, el resto sigue funcionando)
    if (typeof Chart !== "undefined") {
        new Chart(document.getElementById("grafica"), {
            type: "bar",
            data: {
                labels: ["Materias", "Actividades", "Recordatorios"],
                datasets: [{
                    label: "Total registrado",
                    data: totales,
                    backgroundColor: ["#1565c0", "#42a5f5", "#90caf9"]
                }]
            },
            options: {
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
            }
        });
    }
})();
