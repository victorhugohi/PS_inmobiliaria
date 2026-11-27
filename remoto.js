// ── Cargar los datos con fetch ──────────────────────────────────────────
// Las tres páginas cargan los mismos datos: cargarDatos() los devuelve, o null
// si algo falló.
//
// Desde el Día 12 de PS los datos salen de la base, por propiedades.php, que
// devuelve la misma forma que datos.json. Por eso solo cambió esta línea del
// fetch y nada del render. datos.json se queda en la carpeta como referencia.
//
// Se abre con Apache (XAMPP): http://localhost/sharaon/. Con doble clic, o con
// Live Server, el PHP no se ejecuta.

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
    const respuesta = await fetch("propiedades.php");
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
