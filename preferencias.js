// ── Lo que se guarda en el navegador (Día 13) ───────────────────────────
// Las favoritas, el tema y los filtros del catálogo. Se guardan en
// localStorage, así que siguen ahí al volver mañana, pero solo en este
// navegador: en otro celular la lista empieza vacía.

const CLAVE = "agente-inmobiliaria:preferencias";
const POR_DEFECTO = { tema: null, favoritas: [], operacion: "todas", tipo: "todos", orden: "destacadas" };

// ── 1. Leer siempre con try/catch ───────────────────────────────────────
// localStorage puede estar bloqueado (modo privado) o tener texto que no es
// JSON. En los dos casos la página tiene que seguir funcionando.
function leerPreferencias() {
  try {
    const texto = localStorage.getItem(CLAVE);
    return texto ? { ...POR_DEFECTO, ...JSON.parse(texto) } : structuredClone(POR_DEFECTO);
  } catch (error) {
    console.warn("No se pudieron leer las preferencias:", error.message);
    return structuredClone(POR_DEFECTO);
  }
}

function guardarPreferencias(prefs) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(prefs));
  } catch (error) {
    console.warn("No se pudieron guardar las preferencias:", error.message);
  }
}

const preferencias = leerPreferencias();

// ── 2. Modo oscuro ──────────────────────────────────────────────────────
// tema null = todavía no eligió, y se sigue al sistema (prefers-color-scheme).
const sistemaOscuro = window.matchMedia("(prefers-color-scheme: dark)");
const botonTema = document.querySelector("#tema-toggle");

function aplicarTema() {
  const visible = preferencias.tema ?? (sistemaOscuro.matches ? "oscuro" : "claro");
  document.documentElement.dataset.tema = visible;
  botonTema.setAttribute("aria-pressed", String(visible === "oscuro"));
}

botonTema.addEventListener("click", () => {
  preferencias.tema = document.documentElement.dataset.tema === "oscuro" ? "claro" : "oscuro";
  guardarPreferencias(preferencias);
  aplicarTema();
});

sistemaOscuro.addEventListener("change", aplicarTema);
aplicarTema();
