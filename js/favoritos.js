// Pantalla "Favoritos".

let favs = [];
try {
  favs = JSON.parse(localStorage.getItem("viajaqui-favs")) || [];
} catch (e) {}
const keep = () => {
  try {
    localStorage.setItem("viajaqui-favs", JSON.stringify(favs));
  } catch (e) {}
};
favs = favs.filter(([a, b]) => all.includes(a) && all.includes(b));
function paintFavs() {
  $("nfav").textContent = favs.length || "";
  $("favs").replaceChildren(
    ...(favs.length
      ? favs.map(([a, b], i) => {
          const c = document.createElement("article"),
            go = el("button", a + " → " + b),
            del = el("button", "Quitar");
          go.type = del.type = "button";
          go.onclick = () => {
            $("a").value = a;
            $("b").value = b;
            show();
            document.querySelector("[data-s=buscar]").click();
          };
          del.onclick = () => {
            favs.splice(i, 1);
            keep();
            paintFavs();
          };
          c.append(go, del);
          return c;
        })
      : [el("p", "Aún no tienes favoritos. Guárdalos desde Buscar bus.")]),
  );
}
$("guardar").onclick = () => {
  const a = $("a").value,
    b = $("b").value;
  if (a == b) return ($("gmsg").textContent = "Elige un destino distinto del origen.");
  if (!favs.some((f) => f[0] == a && f[1] == b)) {
    favs.push([a, b]);
    keep();
    paintFavs();
  }
  $("gmsg").textContent = "★ Viaje guardado en Favoritos.";
};
for (const i of ["a", "b"]) $(i).addEventListener("input", () => ($("gmsg").textContent = ""));
paintFavs();
