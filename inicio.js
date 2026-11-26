// ── La portada ──────────────────────────────────────────────────────────

// ── 1. Las preguntas frecuentes, con jQuery (Días 10 y 11) ──────────────
// No dependen de los datos: funcionan aunque datos.json no cargue.
// .hide() las pliega al empezar; sin JavaScript quedan abiertas y se leen igual.
$(".respuesta").hide();

$(".acordeon").on("click", function () {
  const abierta = $(this).attr("aria-expanded") === "true";
  $(this).attr("aria-expanded", String(!abierta));
  $(`#${$(this).attr("aria-controls")}`).slideToggle(200);
});

// ── 2. El resumen, calculado con reduce (Día 7) ─────────────────────────
// Cuántas hay de cada operación: { venta: 4, alquiler: 3, anticrético: 2 }
function resumen(propiedades) {
  const disponibles = propiedades.filter((p) => p.estado === "disponible");
  const cuenta = disponibles.reduce((total, p) => {
    total[p.operacion] = (total[p.operacion] ?? 0) + 1;
    return total;
  }, {});

  const enVenta = disponibles.filter((p) => p.operacion === "venta");
  const masEconomica = enVenta.reduce((min, p) => (p.precio < min.precio ? p : min), enVenta[0]);

  return `Hoy hay ${disponibles.length} propiedades disponibles: ${cuenta.venta ?? 0} en venta, ` +
         `${cuenta.alquiler ?? 0} en alquiler y ${cuenta["anticrético"] ?? 0} en anticrético. ` +
         `En venta, desde ${formatoPrecio(masEconomica)}.`;
}

// ── 3. Arrancar ─────────────────────────────────────────────────────────
const destacadas = document.querySelector("#destacadas");
escucharFavoritas(destacadas);

async function iniciar() {
  const datos = await cargarDatos();
  if (!datos) return;

  document.querySelector("#resumen").textContent = resumen(datos.propiedades);
  document.querySelector("#horario").textContent = datos.agente.horario + ".";

  datos.propiedades
    .filter((p) => p.destacada)
    .forEach((p) => destacadas.append(crearTarjeta(p, { favorita: preferencias.favoritas.includes(p.id) })));
}

iniciar();
