// ── El catálogo de propiedades ──────────────────────────────────────────
// Buscador, filtros y orden (Días 7 a 9), favoritas guardadas (Día 13),
// «cerca de mí» con Geolocation (Día 13) y el comparador con Drag & Drop y
// Canvas (Día 14).

const lista = document.querySelector("#lista-propiedades");
const buscador = document.querySelector("#buscador");
const selectTipo = document.querySelector("#filtro-tipo");
const selectOrden = document.querySelector("#orden");
const soloFavoritas = document.querySelector("#solo-favoritas");
const botonesOperacion = document.querySelectorAll("[data-operacion]");
let datos = null;
let ubicacion = null;                  // { lat, lon } cuando la persona da permiso

// ── 1. Ordenar ──────────────────────────────────────────────────────────
// Un alquiler (Bs por mes) y una venta (USD) no se comparan por precio: por eso
// el precio se ordena dentro de cada operación.
const ORDEN_OPERACION = ["venta", "anticrético", "alquiler"];
const porOperacion = (a, b) => ORDEN_OPERACION.indexOf(a.operacion) - ORDEN_OPERACION.indexOf(b.operacion);
const distancia = (p) => distanciaKm(ubicacion, datos.zonas[p.zona]);

const COMPARADORES = {
  destacadas: (a, b) => Number(b.destacada) - Number(a.destacada),
  "precio-menor": (a, b) => porOperacion(a, b) || a.precio - b.precio,
  "precio-mayor": (a, b) => porOperacion(a, b) || b.precio - a.precio,
  superficie: (a, b) => b.superficie - a.superficie,
  cercania: (a, b) => distancia(a) - distancia(b),
};

// ── 2. Filtrar y pintar, encadenando métodos ────────────────────────────
function render() {
  const busqueda = normalizar(buscador.value.trim());

  const visibles = datos.propiedades
    .filter((p) => preferencias.operacion === "todas" || p.operacion === preferencias.operacion)
    .filter((p) => preferencias.tipo === "todos" || p.tipo === preferencias.tipo)
    .filter((p) => !soloFavoritas.checked || preferencias.favoritas.includes(p.id))
    .filter((p) => normalizar(`${p.titulo} ${p.zona} ${p.descripcion}`).includes(busqueda))
    .sort(COMPARADORES[preferencias.orden]);

  lista.innerHTML = "";
  visibles.forEach((p) => lista.append(tarjetaDelCatalogo(p)));

  if (visibles.length === 0) {
    lista.innerHTML = `<p class="vacio">Ninguna propiedad coincide. Prueba con menos filtros.</p>`;
  }
  document.querySelector("#contador").textContent =
    `Se muestran ${visibles.length} de ${datos.propiedades.length} propiedades.`;
}

// La tarjeta común (render.js), más lo que solo tiene el catálogo
function tarjetaDelCatalogo(propiedad) {
  const tarjeta = crearTarjeta(propiedad, { favorita: preferencias.favoritas.includes(propiedad.id) });
  tarjeta.draggable = true;

  if (ubicacion) {
    const km = distancia(propiedad).toLocaleString("es-BO", { maximumFractionDigits: 1 });
    tarjeta.querySelector(".zona").textContent += ` · a ${km} km de ti`;
  }

  tarjeta.querySelector(".tarjeta-acciones").insertAdjacentHTML("beforeend",
    `<button type="button" class="boton secundario comparar" data-id="${propiedad.id}">Comparar<span class="visualmente-oculto">: ${escapar(propiedad.titulo)}</span></button>`);
  return tarjeta;
}

// ── 3. Los controles: cada cambio se guarda como preferencia ────────────
function marcarOperacion() {
  botonesOperacion.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.operacion === preferencias.operacion)));
}

function cambiar(clave, valor) {
  preferencias[clave] = valor;
  guardarPreferencias(preferencias);
  render();
}

selectTipo.value = preferencias.tipo;
// «Cercanía» solo vale si hay ubicación, y la ubicación no se guarda
if (preferencias.orden === "cercania") preferencias.orden = "destacadas";
selectOrden.value = preferencias.orden;
marcarOperacion();

buscador.addEventListener("input", render);
soloFavoritas.addEventListener("change", render);
selectTipo.addEventListener("change", () => cambiar("tipo", selectTipo.value));
selectOrden.addEventListener("change", () => cambiar("orden", selectOrden.value));
botonesOperacion.forEach((boton) => {
  boton.addEventListener("click", () => {
    cambiar("operacion", boton.dataset.operacion);
    marcarOperacion();
  });
});

// Con «Solo mis favoritas», quitar una favorita la saca de la lista
escucharFavoritas(lista, () => { if (soloFavoritas.checked) render(); });

// ── 4. Cerca de mí: Geolocation ─────────────────────────────────────────
// El navegador pide permiso; la página no ve la ubicación si la persona dice
// que no. La distancia es en línea recta hasta el centro de la zona.
const avisoUbicacion = document.querySelector("#ubicacion");

document.querySelector("#cerca").addEventListener("click", () => {
  if (!("geolocation" in navigator)) {
    avisoUbicacion.textContent = "Este navegador no puede dar la ubicación.";
    return;
  }
  avisoUbicacion.textContent = "Buscando tu ubicación...";

  navigator.geolocation.getCurrentPosition(
    (posicion) => {
      ubicacion = { lat: posicion.coords.latitude, lon: posicion.coords.longitude };
      avisoUbicacion.textContent = "Ordenadas de la más cercana a la más lejana. La distancia es aproximada, por zona.";
      document.querySelector("#opcion-cercania").disabled = false;
      selectOrden.value = "cercania";
      preferencias.orden = "cercania";
      render();
    },
    (error) => {
      avisoUbicacion.textContent = error.code === error.PERMISSION_DENIED
        ? "No diste permiso para usar tu ubicación. Puedes buscar por zona."
        : "No se pudo obtener tu ubicación. Puedes buscar por zona.";
    },
    { timeout: 10000 },
  );
});

// ── 5. El comparador: Drag & Drop y sessionStorage ──────────────────────
// sessionStorage, no localStorage: la comparación es de esta visita. Al cerrar
// la pestaña se olvida, a diferencia de las favoritas.
const CLAVE_COMPARAR = "agente-inmobiliaria:comparar";
const zonaComparar = document.querySelector("#comparar");
let comparadas = [];

try {
  comparadas = JSON.parse(sessionStorage.getItem(CLAVE_COMPARAR)) ?? [];
} catch {
  comparadas = [];
}

function agregarAComparar(id) {
  const aviso = document.querySelector("#comparar-aviso");
  if (comparadas.includes(id)) {
    aviso.textContent = "Esa propiedad ya está en la comparación.";
    return;
  }
  if (comparadas.length >= 3) {
    aviso.textContent = "Se comparan hasta 3. Quita una para agregar otra.";
    return;
  }
  comparadas.push(id);
  aviso.textContent = "";
  guardarComparacion();
}

function guardarComparacion() {
  try { sessionStorage.setItem(CLAVE_COMPARAR, JSON.stringify(comparadas)); } catch { /* sin almacenamiento, se compara igual */ }
  pintarComparacion();
}

// Botón «Comparar»: la forma que funciona con el dedo y con el teclado
lista.addEventListener("click", (event) => {
  const boton = event.target.closest(".comparar");
  if (boton) agregarAComparar(Number(boton.dataset.id));
});

// Arrastrar: la forma rápida con el mouse.
// dragstart guarda el id; dragover necesita preventDefault para dejar soltar.
lista.addEventListener("dragstart", (event) => {
  const tarjeta = event.target.closest(".tarjeta");
  if (tarjeta) event.dataTransfer.setData("text/plain", tarjeta.dataset.id);
});

zonaComparar.addEventListener("dragover", (event) => {
  event.preventDefault();
  zonaComparar.classList.add("encima");
});
zonaComparar.addEventListener("dragleave", () => zonaComparar.classList.remove("encima"));
zonaComparar.addEventListener("drop", (event) => {
  event.preventDefault();
  zonaComparar.classList.remove("encima");
  agregarAComparar(Number(event.dataTransfer.getData("text/plain")));
});

zonaComparar.addEventListener("click", (event) => {
  const boton = event.target.closest("[data-quitar]");
  if (!boton) return;
  comparadas = comparadas.filter((id) => id !== Number(boton.dataset.quitar));
  guardarComparacion();
});

document.querySelector("#vaciar").addEventListener("click", () => {
  comparadas = [];
  guardarComparacion();
});

function pintarComparacion() {
  const elegidas = comparadas.map((id) => buscarPorId(datos.propiedades, id)).filter(Boolean);
  const cuerpo = document.querySelector("#tabla-comparar tbody");
  cuerpo.innerHTML = "";

  elegidas.forEach((p) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <th scope="row">${escapar(p.titulo)}</th>
      <td>${escapar(p.zona)}</td>
      <td>${OPERACIONES[p.operacion]}</td>
      <td>${formatoPrecio(p)}</td>
      <td>${caracteristicas(p)}</td>
      <td><button type="button" class="boton secundario" data-quitar="${p.id}">Quitar<span class="visualmente-oculto">: ${escapar(p.titulo)}</span></button></td>
    `;
    cuerpo.append(fila);
  });

  const hayAlgo = elegidas.length > 0;
  document.querySelector("#comparar-vacio").hidden = hayAlgo;
  document.querySelector("#comparar-lleno").hidden = !hayAlgo;
  if (hayAlgo) dibujarSuperficies(elegidas);
}

// ── 6. Canvas: la superficie de cada una, en barras ─────────────────────
// La superficie sí se compara entre cualquier par de propiedades, sin
// importar la moneda. El canvas es un dibujo: los datos también están en la
// tabla, que es lo que lee un lector de pantalla.
const canvas = document.querySelector("#grafico");

function dibujarSuperficies(elegidas) {
  const escala = window.devicePixelRatio || 1;       // nítido en pantallas de alta densidad
  const ancho = canvas.clientWidth;
  const altoBarra = 28;
  const fila = altoBarra + 34;          // el nombre arriba, la barra abajo
  const alto = elegidas.length * fila;
  canvas.width = ancho * escala;
  canvas.height = alto * escala;
  canvas.style.height = `${alto}px`;
  const ctx = canvas.getContext("2d");
  ctx.scale(escala, escala);

  // Los colores salen de las custom properties: el modo oscuro también cambia el gráfico
  const estilos = getComputedStyle(document.documentElement);
  const color = (nombre) => estilos.getPropertyValue(nombre).trim();
  const maximo = Math.max(...elegidas.map((p) => p.superficie));

  ctx.clearRect(0, 0, ancho, alto);
  ctx.font = "14px system-ui, sans-serif";
  ctx.textBaseline = "middle";

  elegidas.forEach((p, i) => {
    const y = i * fila;
    const largo = (p.superficie / maximo) * (ancho - 70);
    ctx.fillStyle = color("--texto");
    ctx.fillText(`${p.titulo}, ${p.zona}`, 0, y + 12);
    ctx.fillStyle = color("--primario");
    ctx.fillRect(0, y + 24, largo, altoBarra);
    ctx.fillStyle = color("--texto");
    ctx.fillText(`${p.superficie} m²`, largo + 8, y + 24 + altoBarra / 2);
  });
}

// Al cambiar el tema o el ancho, se vuelve a dibujar
const redibujar = () => { if (datos && comparadas.length) pintarComparacion(); };
botonTema.addEventListener("click", redibujar);
window.addEventListener("resize", redibujar);

// ── 7. Arrancar ─────────────────────────────────────────────────────────
async function iniciar() {
  datos = await cargarDatos();
  if (!datos) return;
  render();
  pintarComparacion();
}

iniciar();
