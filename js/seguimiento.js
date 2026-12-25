// Pantalla "Seguir mi bus": mapa, posición estimada y línea de paraderos.

let path = [],
  pos = 0,
  aviso = false,
  timer,
  sim = null;
for (const r of R)
  for (const o of [1, 0])
    $("sr").add(new Option(r.n + " → " + (o ? r.end : r.stops[0]), r.n + "|" + o));
let map,
  layer,
  buses,
  drawn = "";
if (window.L) {
  map = L.map("map");
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap",
  }).addTo(map);
  layer = L.layerGroup().addTo(map);
  buses = L.layerGroup().addTo(map);
  new ResizeObserver(() => {
    if ($("map").clientWidth) {
      map.invalidateSize();
      fit();
    }
  }).observe($("map"));
} else $("map").textContent = "No se pudo cargar el mapa. Revisa tu conexión.";
function fit() {
  if (map && path.length) map.fitBounds(coords(path), { padding: [20, 20] });
}
function draw(me) {
  layer.clearLayers();
  path.forEach((n, i) => {
    const c = L.circleMarker(coords(path)[i], {
      radius: i == me ? 9 : 5,
      color: i == me ? "#d93025" : "#1a73e8",
      fillColor: "#fff",
      fillOpacity: 1,
      weight: 3,
    }).addTo(layer);
    c.bindTooltip(i == me ? n + " (tu paradero)" : n, { permanent: i == me, direction: "top" });
  });
}
function track() {
  const [n, o] = $("sr").value.split("|"),
    r = R.find((q) => q.n == n),
    h = o == "1" ? r.out : r.back,
    d = new Date();
  const day = d.getDay() == 6 ? 1 : d.getDay() == 0 ? 2 : 0,
    now = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  const me = path.indexOf($("sp").value),
    arr = next(h[day], now, me * 3)[0];
  let run = arr != null && now >= arr - me * 3,
    pos = run ? (now - (arr - me * 3)) / 3 : 0,
    left = arr == null ? null : Math.ceil(arr - now);
  $("eta").textContent =
    arr == null
      ? "No quedan buses hoy"
      : left <= 0
        ? "Tu bus está en el paradero"
        : "El bus llegará a las " + hm(arr) + " (en " + left + " min)";
  if (sim != null) {
    // simulación de administrador: 20 segundos por tramo
    run = true;
    pos = Math.min((Date.now() - sim) / 20000, path.length - 1);
    if (o == "1" && pos >= path.length - 1) {
      sim = Date.now();
      $("sr").value = n + "|0";
      setRoute($("sp").value);
      return;
    }
    const seg = Math.ceil(me * 20 - (Date.now() - sim) / 1000);
    $("eta").textContent =
      "SIMULACIÓN: " +
      (seg > 0
        ? "el bus llega en " + seg + " s"
        : pos < me + 0.15
          ? "el bus está en tu paradero"
          : "el bus ya pasó por tu paradero");
  }
  if (aviso && run && left <= 6) {
    $("smsg").textContent = "🔔 Tu bus está cerca.";
    aviso = false;
    try {
      navigator.vibrate(300);
    } catch (e) {}
  }
  if (map) {
    const key = path.join() + me;
    if (key != drawn) {
      const nuevo = drawn.split("|")[0] != key;
      draw(me);
      if (nuevo) fit();
      drawn = key;
    }
    buses.clearLayers();
    if (arr != null || sim != null) {
      const o = ruta(path),
        p = run ? Math.min(pos, path.length - 1) : 0;
      const k = Math.min(Math.floor(p), o.ix.length - 2),
        x = o.ix[k] + (o.ix[k + 1] - o.ix[k]) * (p - k),
        ll = punto(o, p),
        corte = Math.floor(x) + 1;
      L.polyline([ll, ...o.g.slice(corte)], { color: "#1a73e8", weight: 5, dashArray: "4 10" })
        .addTo(buses)
        .bringToBack();
      if (p > 0)
        L.polyline([...o.g.slice(0, corte), ll], { color: "#1a73e8", weight: 6 })
          .addTo(buses)
          .bringToBack();
      L.marker(ll, {
        opacity: run ? 1 : 0.6,
        icon: L.divIcon({
          className: "",
          html: '<div style="font-size:20px;background:#e0a800;border:3px solid #fff;border-radius:50%;width:34px;height:34px;text-align:center;line-height:28px">🚌</div>',
          iconSize: [34, 34],
        }),
      }).addTo(buses);
    }
  }
  const at = run ? Math.round(pos) : -1;
  $("linea").innerHTML = path
    .map(
      (t, i) =>
        `<p style="${i == at ? "color:#e0a800;font-weight:800" : ""}">${i == at ? "🚌" : "●"} ${t}${i == me ? " (tu paradero)" : ""}</p>`,
    )
    .join("");
}
$("centrar").onclick = fit;
$("simular").onclick = () => {
  sim = sim == null ? Date.now() : null;
  $("simular").textContent = sim == null ? "Admin: simular salida del bus" : "Detener simulación";
  clearInterval(timer);
  track();
  timer = setInterval(track, sim == null ? 2000 : 500);
};
const cerrar = document.createElement("button");
cerrar.id = "cerrar";
cerrar.type = "button";
cerrar.textContent = "✕ Cerrar mapa";
cerrar.hidden = true;
document.body.append(cerrar);
function completo(v) {
  $("map").classList.toggle("full", v);
  cerrar.hidden = !v;
}
$("full").onclick = () => completo(true);
cerrar.onclick = () => completo(false);
function restart() {
  aviso = false;
  $("smsg").textContent = "";
  clearInterval(timer);
  track();
  timer = setInterval(track, sim == null ? 2000 : 500);
}
function setRoute(stop) {
  const [n, o] = $("sr").value.split("|"),
    r = R.find((q) => q.n == n);
  path = o == "1" ? r.stops : [...r.stops].reverse();
  $("sp").replaceChildren(...path.map((s) => new Option(s)));
  $("sp").value = path.includes(stop) ? stop : path[Math.min(6, path.length - 1)];
  restart();
}
$("sr").onchange = () =>
  ((sim = null), ($("simular").textContent = "Admin: simular salida del bus"), 0) ||
  setRoute($("sp").value);
$("sp").onchange = restart;
$("out").addEventListener("click", (e) => {
  const t = e.target.dataset.t;
  if (!t) return;
  $("sr").value = t;
  setRoute($("a").value);
  document.querySelector("[data-s=seg]").click();
  scrollTo(0, 0);
});
$("avisar").onclick = () => {
  aviso = true;
  $("smsg").textContent = "Te avisaremos en esta pantalla cuando falten 6 minutos.";
  track();
};
$("share").onclick = async () => {
  const t = `Voy en el ${$("sr").selectedOptions[0].text}. ${$("eta").textContent} a ${$("sp").value} (demo).`;
  try {
    await navigator.clipboard.writeText(t);
    $("smsg").textContent = "Copiado para pegar en un chat: " + t;
  } catch (e) {
    $("smsg").textContent = "Copia este mensaje: " + t;
  }
};
$("lleno").onclick = () =>
  ($("smsg").textContent = "Gracias. Reporte de bus lleno registrado (simulado).");
