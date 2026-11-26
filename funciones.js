// ── Funciones que usan las tres páginas ─────────────────────────────────
// Ninguna toca el DOM: reciben datos y devuelven datos. Por eso se pueden
// probar en la consola antes de usarlas (Día 6).

// ── 1. Dinero ───────────────────────────────────────────────────────────
// En La Paz la venta y el anticrético se negocian en dólares; el alquiler, en
// bolivianos y por mes.
function formatoPrecio(propiedad) {
  const texto = `${propiedad.moneda} ${propiedad.precio.toLocaleString("es-BO")}`;
  return propiedad.operacion === "alquiler" ? `${texto} al mes` : texto;
}

// ── 2. Lo que se lee en pantalla ────────────────────────────────────────
// En los datos va una palabra corta; en pantalla, el texto que se lee.
const OPERACIONES = { venta: "En venta", alquiler: "En alquiler", "anticrético": "En anticrético" };

function caracteristicas(propiedad) {
  const partes = [`${propiedad.superficie} m²`];
  if (propiedad.dormitorios > 0) partes.push(plural(propiedad.dormitorios, "dormitorio", "dormitorios"));
  if (propiedad.banos > 0) partes.push(plural(propiedad.banos, "baño", "baños"));
  return partes.join(" · ");
}

// 1 dormitorio, 3 dormitorios
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// ── 3. Texto seguro para innerHTML ──────────────────────────────────────
// Lo que escribe una persona puede traer < o >. Dentro de innerHTML eso se
// convierte en etiquetas. escapar() lo deja como texto.
function escapar(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

// Sin tildes ni mayúsculas: así «fatima» encuentra «Villa Fátima»
const normalizar = (texto) => texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const buscarPorId = (lista, id) => lista.find((elemento) => elemento.id === id);

// ── 4. Fechas en hora local ─────────────────────────────────────────────
// toISOString() da la fecha en UTC: en Bolivia, desde las 20:00 ya sería el
// día siguiente. Por eso la fecha se arma con la hora local.
function hoyTexto() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

// "2026-11-20" → "viernes, 20 de noviembre"
function fechaLarga(texto) {
  const [anio, mes, dia] = texto.split("-").map(Number);
  return new Date(anio, mes - 1, dia).toLocaleDateString("es-BO", { weekday: "long", day: "numeric", month: "long" });
}

// ── 5. Distancia entre dos puntos del mapa, en km ───────────────────────
// La fórmula del haversine: la Tierra es una esfera, no un plano.
function distanciaKm(a, b) {
  const rad = (grados) => (grados * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
