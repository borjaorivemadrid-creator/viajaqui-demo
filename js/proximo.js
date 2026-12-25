// Tarjeta de Inicio: próximo bus del viaje predeterminado, que se elige en "Favoritos".

const corto = (s) => s.replace("Tottus Chamisero", "Tottus");
const tipoDia = (x) => (x == 6 ? 1 : x == 0 ? 2 : 0);
// Bus que llega primero para ir de "a" a "b". Si hoy no quedan, "llega" no tiene valor.
function busDe([a, b]) {
  const d = new Date(),
    ahora = d.getHours() * 60 + d.getMinutes();
  return R.filter((r) => r.stops.includes(a) && r.stops.includes(b))
    .map((r) => {
      const ida = r.stops.indexOf(a) < r.stops.indexOf(b),
        h = ida ? r.out : r.back,
        off = 3 * (ida ? r.stops.indexOf(a) : r.stops.length - 1 - r.stops.indexOf(a));
      return {
        recorrido: r.n + "|" + (ida ? 1 : 0),
        n: r.n,
        llega: next(h[tipoDia(d.getDay())], ahora, off)[0],
        faltan: next(h[tipoDia(d.getDay())], ahora, off)[0] - ahora,
        manana: min(h[tipoDia((d.getDay() + 1) % 7)][0]) + off,
      };
    })
    .sort((x, y) => (x.llega ?? 9999) - (y.llega ?? 9999))[0];
}
function pintarProximo() {
  const bus = pred && busDe(pred);
  $("plinea").hidden = $("phacia").hidden = !bus;
  if (!bus) {
    $("pmin").className = "texto";
    $("pmin").textContent = "Elige tu viaje de siempre";
    $("phora").textContent = favs.length
      ? "Márcalo como predeterminado en Favoritos."
      : "Guárdalo y verás aquí cuánto falta para tu bus.";
    return;
  }
  const { llega, faltan } = bus,
    hay = llega != null,
    donde = corto(pred[0]);
  $("plinea").textContent = bus.n;
  $("phacia").textContent = "Hacia " + corto(pred[1]);
  $("pmin").className = hay && faltan > 0 && faltan < 60 ? "" : "texto";
  $("pmin").textContent = !hay
    ? "No quedan buses hoy"
    : faltan <= 0
      ? "Llegando ahora"
      : faltan < 60
        ? faltan + " min"
        : "En " + Math.floor(faltan / 60) + " h " + (faltan % 60) + " min";
  $("phora").textContent = hay
    ? "Llega a " + donde + " a las " + hm(llega)
    : "Mañana en " + donde + ", desde las " + hm(bus.manana);
}
// Con viaje predeterminado abre el seguimiento de ese bus; sin él, lleva a elegirlo.
$("proximo").onclick = () => {
  const bus = pred && busDe(pred);
  if (!bus) return abrir(favs.length ? "fav" : "buscar");
  if ($("sr").value != bus.recorrido || $("sp").value != pred[0]) {
    $("sr").value = bus.recorrido;
    $("sr").onchange();
    setRoute(pred[0]);
  }
  abrir("seg");
};
setInterval(pintarProximo, 15000);
