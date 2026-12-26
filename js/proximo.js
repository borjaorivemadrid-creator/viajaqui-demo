// Tarjeta de Inicio: próximo bus del viaje predeterminado, que se elige en "Favoritos".

const corto = (s) =>
  s.replace("Tottus Chamisero", "Tottus").replace("Industrial Los Libertadores", "Industrial");
const tipoDia = (x) => (x == 6 ? 1 : x == 0 ? 2 : 0);
// Bus que llega primero para ir de "a" a "b". Si hoy no quedan, "llega" no tiene valor.
function busDe([a, b]) {
  const d = new Date(),
    ahora = d.getHours() * 60 + d.getMinutes();
  return opciones(a, b)
    .map(({ r, s, i, horario }) => {
      const off = 3 * i,
        llega = next(horario[tipoDia(d.getDay())], ahora, off)[0];
      return {
        recorrido: r.n + "|" + s,
        parada: i,
        n: r.n,
        llega,
        faltan: llega - ahora,
        manana: min(horario[tipoDia((d.getDay() + 1) % 7)][0]) + off,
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
  if ($("sr").value != bus.recorrido || $("sp").value != bus.parada) {
    $("sr").value = bus.recorrido;
    $("sr").onchange();
    setRoute(pred[0], bus.parada);
  }
  abrir("seg");
};
setInterval(pintarProximo, 15000);
