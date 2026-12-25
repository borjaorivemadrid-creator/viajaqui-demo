// Tarjeta de Inicio: próximo bus del recorrido y paradero elegidos en "Seguir mi bus".

function pintarProximo() {
  const [n, o] = $("sr").value.split("|"),
    r = R.find((q) => q.n == n),
    h = o == "1" ? r.out : r.back,
    mio = path.indexOf($("sp").value),
    d = new Date(),
    dia = (x) => (x == 6 ? 1 : x == 0 ? 2 : 0),
    ahora = d.getHours() * 60 + d.getMinutes(),
    llega = next(h[dia(d.getDay())], ahora, mio * 3)[0],
    faltan = llega - ahora,
    donde = path[mio].replace("Tottus Chamisero", "Tottus");
  $("plinea").textContent = n;
  $("phacia").textContent = "Hacia " + path[path.length - 1];
  const hay = llega != null;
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
    : "Mañana en " + donde + ", desde las " + hm(min(h[dia((d.getDay() + 1) % 7)][0]) + mio * 3);
}
setInterval(pintarProximo, 15000);
