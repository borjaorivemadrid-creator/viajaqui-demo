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
// Cada pantalla queda en el historial del navegador, para que "atrás" vuelva a la anterior.
let pantalla = "inicio";
function mostrar(id) {
  pantalla = id;
  for (const s of document.querySelectorAll("section")) s.hidden = s.id != id;
  $("fab").hidden = id != "inicio";
  $("volver").hidden = id == "inicio";
  $("nav").hidden = true;
  $("menu").setAttribute("aria-expanded", false);
}
function abrir(id) {
  if (id != pantalla) {
    history.pushState({ paso: (history.state?.paso || 0) + 1 }, "", "#/" + id);
    scrollTo(0, 0);
  }
  mostrar(id);
}
// Pantalla que indica la dirección, por ejemplo "#/saldo".
function pantallaActual() {
  const id = location.hash.slice(2);
  return document.querySelector(`[data-s="${CSS.escape(id)}"]`) ? id : "inicio";
}
for (const x of document.querySelectorAll("[data-s]")) x.onclick = () => abrir(x.dataset.s);
$("volver").onclick = () => {
  if (history.state?.paso) return history.back();
  history.replaceState(null, "", "#/inicio");
  mostrar("inicio");
};
addEventListener("popstate", () => {
  mostrar(pantallaActual());
  completo(!!history.state?.mapa);
});
