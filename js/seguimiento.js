// Pantalla "Seguir mi bus": mapa, posición estimada y línea de paraderos.

// Simulación de administrador: segundos por tramo entre paraderos y por vuelta en la rotonda.
const SEG_TRAMO = 20,
  SEG_GIRO = 15;
let path = [],
  aviso = false,
  timer,
  sim = null;
for (const r of R)
  for (const o of [1, 0])
    $("sr").add(new Option(r.n + " → " + (o ? r.end : r.stops[0]), r.n + "|" + o));
let map,
  layer,
  marca,
  hecho,
  falta,
  drawn = "",
  listaPrevia = "";
if (window.L) {
  map = L.map("map");
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap",
  }).addTo(map);
  layer = L.layerGroup().addTo(map);
  falta = L.polyline([], { color: "#1a73e8", weight: 5, dashArray: "4 10" });
  hecho = L.polyline([], { color: "#1a73e8", weight: 6 });
  marca = L.marker([0, 0], {
    icon: L.divIcon({
      className: "",
      html: '<div style="font-size:20px;background:#e0a800;border:3px solid #fff;border-radius:50%;width:34px;height:34px;text-align:center;line-height:28px">🚌</div>',
      iconSize: [34, 34],
    }),
  });
  new ResizeObserver(() => {
    if ($("map").clientWidth) {
      map.invalidateSize();
      fit();
    }
  }).observe($("map"));
} else $("map").textContent = "No se pudo cargar el mapa. Revisa tu conexión.";
function fit() {
  if (map && path.length) map.fitBounds(rutas[$("sr").value].linea, { padding: [20, 20] });
}
function draw(me) {
  layer.clearLayers();
  const puntos = coords(path, $("sr").value.split("|")[1]);
  path.forEach((n, i) => {
    const c = L.circleMarker(puntos[i], {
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
  let texto =
    arr == null
      ? "No quedan buses hoy"
      : left <= 0
        ? "Tu bus está en el paradero"
        : "El bus llegará a las " + hm(arr) + " (en " + left + " min)";
  if (sim != null) {
    run = true;
    const s = (Date.now() - sim) / 1000,
      fin = (path.length - 1) * SEG_TRAMO;
    if (s >= fin + SEG_GIRO) {
      // Terminó la vuelta en la rotonda: sigue en el otro sentido, sin mover el mapa.
      sim = Date.now();
      $("sr").value = n + "|" + (o == "1" ? 0 : 1);
      drawn = "sim";
      setRoute($("sp").value);
      return;
    }
    pos = s < fin ? s / SEG_TRAMO : path.length - 1 + (s - fin) / SEG_GIRO;
    const seg = Math.ceil(me * SEG_TRAMO - s);
    texto =
      "SIMULACIÓN: " +
      (s >= fin + 2
        ? "el bus está dando la vuelta para regresar"
        : seg > 0
          ? "el bus llega en " + seg + " s"
          : pos < me + 0.15
            ? "el bus está en tu paradero"
            : "el bus ya pasó por tu paradero");
  }
  if ($("eta").textContent != texto) $("eta").textContent = texto;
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
      draw(me);
      if (drawn != "sim") fit();
      drawn = key;
    }
    const hay = arr != null || sim != null;
    for (const capa of [falta, hecho, marca]) hay ? capa.addTo(map) : capa.remove();
    if (hay) {
      const ruta = rutas[$("sr").value],
        d = dividir(ruta, avance(ruta, sim == null ? Math.min(pos, path.length - 1) : pos));
      falta.setLatLngs(d.falta);
      hecho.setLatLngs(d.hecho);
      marca.setLatLng(d.bus).setOpacity(run ? 1 : 0.6);
    }
  }
  const at = run ? Math.min(Math.round(pos), path.length - 1) : -1;
  const lista = path
    .map(
      (t, i) =>
        `<p style="${i == at ? "color:#e0a800;font-weight:800" : ""}">${i == at ? "🚌" : "●"} ${t}${i == me ? " (tu paradero)" : ""}</p>`,
    )
    .join("");
  if (lista != listaPrevia) $("linea").innerHTML = listaPrevia = lista;
}
$("centrar").onclick = fit;
$("simular").onclick = () => {
  sim = sim == null ? Date.now() : null;
  $("simular").textContent = sim == null ? "Admin: simular salida del bus" : "Detener simulación";
  clearInterval(timer);
  track();
  timer = setInterval(track, sim == null ? 2000 : 100);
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
$("full").onclick = () => {
  history.pushState({ paso: (history.state?.paso || 0) + 1, mapa: true }, "", location.hash);
  completo(true);
};
cerrar.onclick = () => history.back();
function restart() {
  pintarProximo();
  aviso = false;
  $("smsg").textContent = "";
  clearInterval(timer);
  track();
  timer = setInterval(track, sim == null ? 2000 : 100);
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
