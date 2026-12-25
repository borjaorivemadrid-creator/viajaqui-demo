// Pantalla "Favoritos" y viaje predeterminado, el que aparece arriba en Inicio.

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
const igual = (x, y) => !!x && !!y && x[0] == y[0] && x[1] == y[1];
let pred = null;
try {
  pred = JSON.parse(localStorage.getItem("viajaqui-pred"));
} catch (e) {}
pred = favs.find((f) => igual(f, pred)) || null;
function predeterminar(viaje) {
  pred = viaje;
  try {
    localStorage.setItem("viajaqui-pred", JSON.stringify(viaje));
  } catch (e) {}
}
function paintFavs() {
  pintarProximo();
  $("nfav").textContent = favs.length || "";
  $("favs").replaceChildren(
    ...(favs.length
      ? favs.map(([a, b], i) => {
          const c = document.createElement("article"),
            es = igual([a, b], pred),
            go = el("button", a + " → " + b),
            fijar = el("button", es ? "★ Predeterminado" : "Predeterminar"),
            fila = document.createElement("div"),
            del = el("button", "Quitar");
          go.type = fijar.type = del.type = "button";
          go.className = "viaje";
          fijar.className = es ? "fijo" : "";
          fijar.setAttribute("aria-pressed", es);
          fila.className = "row";
          fijar.onclick = () => {
            predeterminar(es ? null : [a, b]);
            paintFavs();
          };
          go.onclick = () => {
            $("a").value = a;
            $("b").value = b;
            show();
            document.querySelector("[data-s=buscar]").click();
          };
          del.onclick = () => {
            favs.splice(i, 1);
            if (es) predeterminar(null);
            keep();
            paintFavs();
          };
          fila.append(fijar, del);
          c.append(go, fila);
          return c;
        })
      : [el("p", "Aún no tienes favoritos. Guárdalos desde Arma tu viaje.")]),
  );
}
$("guardar").onclick = () => {
  const a = $("a").value,
    b = $("b").value;
  if (a == b) return ($("gmsg").textContent = "Elige un destino distinto del origen.");
  if (!favs.some((f) => f[0] == a && f[1] == b)) {
    favs.push([a, b]);
    keep();
    // El primer viaje guardado queda como predeterminado; después se cambia en Favoritos.
    if (favs.length == 1) predeterminar([a, b]);
    paintFavs();
  }
  $("gmsg").textContent = igual([a, b], pred)
    ? "★ Viaje guardado. Es tu viaje predeterminado y aparece en Inicio."
    : "★ Viaje guardado en Favoritos.";
};
for (const i of ["a", "b"]) $(i).addEventListener("input", () => ($("gmsg").textContent = ""));
paintFavs();
