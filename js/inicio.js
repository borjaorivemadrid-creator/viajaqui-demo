// Saludo según la hora y navegación (menú y botones).

let user = "";
function greet() {
  const hh = new Date().getHours();
  $("saludo").textContent =
    (hh >= 5 && hh < 12 ? "Buenos días" : hh >= 12 && hh < 20 ? "Buenas tardes" : "Buenas noches") +
    (user ? ", " + user : "");
}
greet();
setInterval(greet, 60000);
$("menu").onclick = () => {
  const n = $("nav");
  n.hidden = !n.hidden;
  $("menu").setAttribute("aria-expanded", !n.hidden);
};
// Tocar fuera del menú lo cierra.
addEventListener("click", (e) => {
  if ($("nav").hidden || e.target.closest("#nav, #menu")) return;
  $("nav").hidden = true;
  $("menu").setAttribute("aria-expanded", false);
});
// Cada pantalla queda en el historial del navegador, para que "atrás" vuelva a la anterior.
let pantalla = "inicio";
let paso = history.state?.paso || 0;
const PUERTAS = ["bienvenida", "crear", "entrar"];
// "atras" cambia el lado desde el que entra la pantalla.
function mostrar(id, atras) {
  if (me() && PUERTAS.includes(id)) id = "inicio";
  if (!me() && id == "perfil") id = "bienvenida";
  const puerta = PUERTAS.includes(id);
  if (id != pantalla) {
    avisar("");
    document.querySelector("main").dataset.paso = atras ? "atras" : "adelante";
  }
  if (id == "seg") copiarViaje();
  pantalla = id;
  for (const s of document.querySelectorAll("section")) s.hidden = s.id != id;
  $("fab").hidden = id != "inicio";
  $("simular").hidden = id != "seg";
  $("volver").hidden = id == "inicio" || id == "bienvenida";
  $("menu").hidden = $("yo").hidden = puerta;
  // Inicio tiene su propia nota, y el detalle está en Perfil.
  $("notas").hidden = puerta || id == "inicio" || id == "perfil";
  document.querySelector("header").hidden = id == "bienvenida";
  $("nav").hidden = true;
  $("menu").setAttribute("aria-expanded", false);
}
function abrir(id) {
  if (id != pantalla) {
    paso = (history.state?.paso || 0) + 1;
    history.pushState({ paso }, "", "#/" + id);
    scrollTo(0, 0);
  }
  mostrar(id);
}
// Pantalla que indica la dirección, por ejemplo "#/saldo".
function pantallaActual() {
  const id = location.hash.slice(2);
  if ([...document.querySelectorAll("section")].some((s) => s.id == id)) return id;
  return me() ? "inicio" : "bienvenida";
}
for (const x of document.querySelectorAll("[data-s]")) x.onclick = () => abrir(x.dataset.s);
$("volver").onclick = () => {
  if (history.state?.paso) return history.back();
  const id = PUERTAS.includes(pantalla) ? "bienvenida" : "inicio";
  history.replaceState(null, "", "#/" + id);
  mostrar(id, true);
};
addEventListener("popstate", () => {
  const nuevo = history.state?.paso || 0;
  mostrar(pantallaActual(), nuevo < paso);
  paso = nuevo;
  completo(!!history.state?.mapa);
});
