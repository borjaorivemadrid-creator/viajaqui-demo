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
for (const x of document.querySelectorAll("[data-s]"))
  x.onclick = () => {
    for (const s of document.querySelectorAll("section")) s.hidden = s.id != x.dataset.s;
    $("fab").hidden = x.dataset.s != "inicio";
    $("nav").hidden = true;
    $("menu").setAttribute("aria-expanded", false);
  };
