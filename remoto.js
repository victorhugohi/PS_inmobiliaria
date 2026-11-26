// ── Cargar los datos con fetch (Día 12) ─────────────────────────────────
// Las tres páginas cargan el mismo datos.json: cargarDatos() devuelve los
// datos, o null si algo falló.
//
// Abierto con doble clic (file://), fetch falla. Hay que abrirlo con un
// servidor local: Live Server en el editor, o python3 -m http.server.

const $estado = document.querySelector("#estado");

// ── 1. Los tres estados: cargando, listo y error ────────────────────────
function mostrarEstado(texto, tipo) {
  $estado.textContent = texto;
  $estado.className = `estado ${tipo}`;
  $estado.hidden = tipo === "ok";
}

// ── 2. fetch y async/await ──────────────────────────────────────────────
// fetch no lanza un error con un 404: hay que mirar respuesta.ok a mano.
async function cargarDatos() {
  mostrarEstado("Cargando las propiedades...", "cargando");

  try {
    const respuesta = await fetch("datos.json");
    if (!respuesta.ok) {
      throw new Error(`el servidor respondió ${respuesta.status}`);
    }
    const datos = await respuesta.json();
    mostrarEstado("", "ok");
    return datos;

  } catch (error) {
    mostrarEstado(`No se pudieron cargar las propiedades (${error.message}). Vuelve a intentar en un momento.`, "error");
    return null;
  }
}
