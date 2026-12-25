// Pantalla "Arma tu viaje": qué bus llega primero.

const all = [...new Set(R.flatMap((r) => r.stops))];
for (const s of all) {
  $("a").add(new Option(s));
  $("b").add(new Option(s));
}
$("a").value = "Tottus Chamisero";
$("b").value = "Parque Chamisero";
const now = new Date();
$("t").value = hm(now.getHours() * 60 + now.getMinutes());
$("d").value = now.getDay() == 6 ? 1 : now.getDay() == 0 ? 2 : 0;
function show() {
  const a = $("a").value,
    b = $("b").value,
    t = $("t").value ? min($("t").value) : 0;
  if (a == b) {
    $("out").innerHTML = "<article>Elige un destino distinto del origen.</article>";
    return;
  }
  const list = R.filter((r) => r.stops.includes(a) && r.stops.includes(b))
    .map((r) => {
      const out = r.stops.indexOf(a) < r.stops.indexOf(b),
        h = (out ? r.out : r.back)[$("d").value];
      const i = r.stops.indexOf(a),
        off = 3 * (out ? i : r.stops.length - 1 - i),
        [m, n] = next(h, t, off);
      return { r, h, out, off, m, n };
    })
    .sort((x, y) => (x.m ?? 9999) - (y.m ?? 9999));
  if (!list.length) {
    $("out").innerHTML =
      "<article><b>No hay bus directo.</b><p>Por ahora la demo solo tiene el R232.</p></article>";
    return;
  }
  $("out").innerHTML = list
    .map(
      (
        x,
        i,
      ) => `<article class="${i == 0 && x.m != null ? "first" : ""}"><span class="chip">${x.r.n}</span> hacia ${x.out ? x.r.end : x.r.stops[0]}
  <span class="big">${x.m == null ? "No quedan buses hoy" : (x.off ? "Llega a " : "Sale de ") + a + " a las " + hm(x.m)}</span>
  
  <p>Desde ${x.out ? x.r.stops[0] : x.r.end}. Primer bus ${x.h[0]}, último ${x.h[1]}. Cada ${x.h[2]}${x.h[3] ? " a " + x.h[3] : ""} min.</p><button type="button" data-t="${x.r.n}|${x.out ? 1 : 0}">Seguir este bus</button></article>${x.m == null ? "" : `<details><summary><span class="chip">${x.r.n}</span> Siguiente bus</summary><div>${x.n == null ? "Es el último bus del día." : (x.off ? "Llega a " : "Sale de ") + a + " a las " + hm(x.n)}</div></details>`}`,
    )
    .join("");
}
for (const i of ["a", "b", "d", "t"]) $(i).addEventListener("input", show);
$("swap").onclick = () => {
  [$("a").value, $("b").value] = [$("b").value, $("a").value];
  show();
};
show();
