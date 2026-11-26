// ── El menú de la cabecera, accesible (Día 18) ──────────────────────────
// Son tres páginas más el botón del tema. En un celular de 360 px el menú se
// pliega para que lo primero que se vea sea la agenda; desde 48rem se muestra
// siempre (eso lo decide el CSS).
//
//   1. un <button> de verdad: se enfoca con Tab y se activa con Enter o espacio
//   2. aria-expanded, actualizado en cada cambio
//   3. aria-controls, que apunta al id del menú
//   4. Escape cierra y el foco vuelve al botón
const botonMenu = document.querySelector("#menu-toggle");
const menu = document.querySelector("#menu-principal");

function abrirMenu() {
  menu.hidden = false;
  botonMenu.setAttribute("aria-expanded", "true");
}

function cerrarMenu({ devolverFoco = false } = {}) {
  menu.hidden = true;
  botonMenu.setAttribute("aria-expanded", "false");
  if (devolverFoco) botonMenu.focus();
}

// Empieza plegado. Si el JavaScript no carga, el menú queda abierto y se usa igual.
cerrarMenu();

botonMenu.addEventListener("click", () => {
  botonMenu.getAttribute("aria-expanded") === "true" ? cerrarMenu() : abrirMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && botonMenu.getAttribute("aria-expanded") === "true") {
    cerrarMenu({ devolverFoco: true });
  }
});
