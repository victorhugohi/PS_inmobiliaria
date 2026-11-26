// ── Agenda una visita ───────────────────────────────────────────────────
// El formulario se valida mientras se escribe (Día 9), se revisa en un
// <dialog> (Día 18) y arma el mensaje de WhatsApp.
//
// El pedido no se guarda en ningún lado: la página no tiene dónde guardarlo.
// Por eso se manda por WhatsApp, y la agente lo anota a mano.

const form = document.querySelector("#form-visita");
const campos = {
  nombre: form.elements.nombre,
  celular: form.elements.celular,
  propiedad: form.elements.propiedad,
  fecha: form.elements.fecha,
};
let datos = null;

// ── 1. Las reglas: cada una devuelve el mensaje de error, o "" ──────────
const REGLAS = {
  nombre: (v) => (v.trim().length < 3 ? "Escribe tu nombre completo." : ""),
  celular: (v) => (/^[67]\d{7}$/.test(v) ? "" : "Son 8 dígitos y empieza con 6 o 7, sin espacios."),
  propiedad: (v) => (v ? "" : "Elige la propiedad que quieres visitar."),
  fecha: (v) => {
    if (!v || v < hoyTexto()) return "Elige hoy o un día que viene.";
    // getDay() 0 es domingo: ese día no hay visitas
    const [anio, mes, dia] = v.split("-").map(Number);
    return new Date(anio, mes - 1, dia).getDay() === 0 ? "Los domingos no hay visitas." : "";
  },
};

function validarCampo(nombre) {
  const campo = campos[nombre];
  const mensaje = REGLAS[nombre](campo.value);
  document.querySelector(`#error-${nombre}`).textContent = mensaje;
  campo.setAttribute("aria-invalid", String(mensaje !== ""));
  return mensaje === "";
}

function validarHorario() {
  const elegido = form.elements.horario.value !== "";
  document.querySelector("#error-horario").textContent = elegido ? "" : "Elige mañana o tarde.";
  return elegido;
}

// ── 2. Cuándo se valida ─────────────────────────────────────────────────
// Al salir del campo la primera vez; después, con cada tecla. Así nadie ve un
// error en un campo que todavía no empezó a llenar.
Object.keys(campos).forEach((nombre) => {
  campos[nombre].addEventListener("blur", () => validarCampo(nombre));
  campos[nombre].addEventListener("input", () => {
    if (campos[nombre].hasAttribute("aria-invalid")) validarCampo(nombre);
  });
});
form.addEventListener("change", (event) => { if (event.target.name === "horario") validarHorario(); });

const mensaje = form.elements.mensaje;
mensaje.addEventListener("input", () => {
  document.querySelector("#quedan").textContent = `Quedan ${mensaje.maxLength - mensaje.value.length} caracteres.`;
});

// El calendario no deja elegir un día pasado
campos.fecha.min = hoyTexto();

// ── 3. Enviar: primero se revisa en el dialog ───────────────────────────
const dialogo = document.querySelector("#revisar");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const resultados = [...Object.keys(campos).map(validarCampo), validarHorario()];
  if (resultados.includes(false)) {
    (form.querySelector("[aria-invalid=true]") ?? form.elements.horario[0]).focus();
    return;
  }

  // textContent, no innerHTML: el nombre lo escribió la persona
  const resumen = document.querySelector("#resumen-dialogo");
  resumen.innerHTML = "";
  filasDelPedido().forEach(([etiqueta, valor]) => {
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");
    dt.textContent = etiqueta;
    dd.textContent = valor;
    resumen.append(dt, dd);
  });
  dialogo.showModal();
});

function filasDelPedido() {
  const propiedad = buscarPorId(datos.propiedades, Number(campos.propiedad.value));
  const filas = [
    ["Nombre", campos.nombre.value.trim()],
    ["Celular", campos.celular.value],
    ["Propiedad", `${propiedad.titulo}, ${propiedad.zona}`],
    ["Día", `${fechaLarga(campos.fecha.value)}, en la ${form.elements.horario.value}`],
  ];
  if (mensaje.value.trim()) filas.push(["Mensaje", mensaje.value.trim()]);
  return filas;
}

// ── 4. Confirmar: se arma el enlace de WhatsApp ─────────────────────────
// wa.me abre WhatsApp con el texto escrito. encodeURIComponent convierte los
// espacios, tildes y saltos de línea en algo que puede ir en una dirección.
dialogo.addEventListener("close", () => {
  if (dialogo.returnValue !== "confirmar") return;

  const texto = ["Hola, quiero visitar una propiedad.", ...filasDelPedido().map(([e, v]) => `${e}: ${v}`)].join("\n");
  const enlace = document.querySelector("#enlace-whatsapp");
  enlace.href = `https://wa.me/591${datos.agente.whatsapp}?text=${encodeURIComponent(texto)}`;

  document.querySelector("#listo-texto").textContent =
    `Gracias, ${campos.nombre.value.trim()}. Toca el botón para enviar el mensaje; te respondo para confirmar la hora.`;
  const listo = document.querySelector("#listo");
  listo.hidden = false;
  listo.focus();
});

// ── 5. Arrancar: las opciones y la propiedad que llega en la dirección ──
// Desde una tarjeta se llega con contacto.html?propiedad=3: esa queda elegida.
async function iniciar() {
  datos = await cargarDatos();
  if (!datos) return;

  datos.propiedades
    .filter((p) => p.estado === "disponible")
    .forEach((p) => campos.propiedad.add(new Option(`${p.titulo}, ${p.zona} (${p.operacion})`, p.id)));

  const elegida = new URLSearchParams(location.search).get("propiedad");
  if (elegida && [...campos.propiedad.options].some((o) => o.value === elegida)) {
    campos.propiedad.value = elegida;
  }

  document.querySelector("#horario-atencion").textContent = datos.agente.horario + ".";
  const zonas = document.querySelector("#zonas");
  Object.keys(datos.zonas).forEach((zona) => {
    const li = document.createElement("li");
    li.textContent = zona;
    zonas.append(li);
  });
}

iniciar();
