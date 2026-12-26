// Pantalla "Arma tu viaje": qué bus llega primero.

const all = [...new Set(R.flatMap((r) => nombres(r, "1")))];
for (const s of all) {
  $("a").add(new Option(s));
  $("b").add(new Option(s));
}
$("a").value = "Tottus Chamisero";
$("b").value = "Parque Chamisero";
const now = new Date();
$("t").value = hm(now.getHours() * 60 + now.getMinutes());
$("d").value = tipoDia(now.getDay());
// Cuando ya no quedan buses: el primero de mañana, o el primero del día elegido si no es hoy.
const sinBuses = ({ h, horario, i }, a) =>
  $("d").value == tipoDia(new Date().getDay())
    ? "Hoy ya no quedan buses. Mañana pasa por " + a + " a las " + hm(manana(horario, i))
    : "Ya no quedan buses a esa hora. El primero del día pasa por " +
      a +
      " a las " +
      hm(min(h[0]) + 3 * i);
function show() {
  const a = $("a").value,
    b = $("b").value,
    t = $("t").value ? min($("t").value) : 0;
  if (a == b) {
    $("out").innerHTML = "<article>Elige un destino distinto del origen.</article>";
    return;
  }
  const list = opciones(a, b)
    .map((x) => {
      const h = x.horario[$("d").value],
        off = 3 * x.i,
        [m, n] = next(h, t, off);
      return { ...x, h, off, m, n };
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
      ) => `<article class="${i == 0 && x.m != null ? "first" : ""}"><span class="chip">${x.r.n}</span> dirección ${x.hacia}
  <span class="big">${x.m == null ? sinBuses(x, a) : (x.off ? "Llega a " : "Sale de ") + a + " a las " + hm(x.m)}</span>
  
  <p>${x.m == null ? "" : `<b>Llegas a ${b} a las ${hm(x.m + 3 * x.largo)}.</b> `}El viaje demora unos ${3 * x.largo} min.</p>
  <p>Desde ${x.paraderos[0][0]}. Primer bus ${x.h[0]}, último ${x.h[1]}. Cada ${x.h[2]}${x.h[3] ? " a " + x.h[3] : ""} min.</p><button type="button" data-t="${x.r.n}|${x.s}" data-i="${x.i}">Seguir este bus</button></article>${x.m == null ? "" : `<details><summary><span class="chip">${x.r.n}</span> Siguiente bus</summary><div>${x.n == null ? "Es el último bus del día." : (x.off ? "Llega a " : "Sale de ") + a + " a las " + hm(x.n)}</div></details>`}`,
    )
    .join("");
}
for (const i of ["a", "b", "d", "t"]) $(i).addEventListener("input", show);
$("swap").onclick = () => {
  [$("a").value, $("b").value] = [$("b").value, $("a").value];
  show();
};
show();
