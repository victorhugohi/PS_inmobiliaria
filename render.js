// ── Las tarjetas y las favoritas ────────────────────────────────────────
// La portada y el catálogo pintan las mismas tarjetas: la función vive en un
// solo archivo y las dos páginas la usan.

// ── 1. Una tarjeta de propiedad: la usan la portada y el catálogo (Día 8) ──
function crearTarjeta(propiedad, { favorita = false } = {}) {
  const articulo = document.createElement("article");
  articulo.className = `tarjeta operacion-${normalizar(propiedad.operacion)}`;
  articulo.classList.toggle("reservada", propiedad.estado === "reservada");
  articulo.dataset.id = propiedad.id;

  articulo.innerHTML = `
    <img src="${propiedad.imagen}" alt="" width="400" height="260" loading="lazy">
    <p class="etiqueta">${OPERACIONES[propiedad.operacion]}</p>
    ${propiedad.estado === "reservada" ? `<p class="reservada-aviso">Reservada</p>` : ""}
    <h3>${escapar(propiedad.titulo)}</h3>
    <p class="zona">${escapar(propiedad.zona)}</p>
    <p class="precio">${formatoPrecio(propiedad)}</p>
    <p class="caracteristicas">${caracteristicas(propiedad)}</p>
    <p class="descripcion">${escapar(propiedad.descripcion)}</p>
    <div class="tarjeta-acciones">
      <a class="boton" href="contacto.html?propiedad=${propiedad.id}">Agendar visita<span class="visualmente-oculto">: ${escapar(propiedad.titulo)}</span></a>
      <button type="button" class="favorita" data-id="${propiedad.id}" aria-pressed="${favorita}">
        <span aria-hidden="true">${favorita ? "♥" : "♡"}</span> Favorita<span class="visualmente-oculto">: ${escapar(propiedad.titulo)}</span>
      </button>
    </div>
  `;
  return articulo;
}

// ── 2. Marcar una favorita ──────────────────────────────────────────────
// Devuelve true si quedó marcada. Se guarda la lista de ids, no las
// propiedades enteras: los datos de cada una siguen viniendo de datos.json.
function alternarFavorita(id) {
  const lista = preferencias.favoritas;
  const marcada = lista.includes(id);
  preferencias.favoritas = marcada ? lista.filter((x) => x !== id) : [...lista, id];
  guardarPreferencias(preferencias);
  return !marcada;
}

// Un solo listener por contenedor: sirve para las tarjetas que se pinten después (Día 9)
function escucharFavoritas(contenedor, alCambiar) {
  contenedor.addEventListener("click", (event) => {
    const boton = event.target.closest(".favorita");
    if (!boton) return;
    const marcada = alternarFavorita(Number(boton.dataset.id));
    boton.setAttribute("aria-pressed", String(marcada));
    boton.querySelector("[aria-hidden]").textContent = marcada ? "♥" : "♡";
    if (alCambiar) alCambiar();
  });
}
