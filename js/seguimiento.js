// Pantalla "Seguir mi bus": mapa, posición estimada y línea de paraderos.

// Simulación de administrador: segundos por tramo entre paraderos.
const SEG_TRAMO = 8;
let path = [],
  aviso = false,
  timer,
  sim = null;
for (const r of R)
  for (const s of ["1", "0"])
    $("sr").add(new Option(r.n + " → " + r.sentidos[s].hacia, r.n + "|" + s));
const AZUL = "#1a73e8";
let map,
  layer,
  marca,
  fondo,
  hecho,
  terminada = false,
  drawn = "",
  listaPrevia = "";
if (window.L) {
  map = L.map("map");
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap",
  }).addTo(map);
  layer = L.layerGroup().addTo(map);
  // Lo que falta va punteado; lo ya recorrido lo tapa con una línea continua.
  fondo = L.polyline([], { color: AZUL, weight: 5, opacity: 0.9, dashArray: "1 9" });
  hecho = L.polyline([], { color: AZUL, weight: 7, opacity: 1 });
  marca = L.marker([0, 0], {
    icon: L.divIcon({
      className: "",
      // La flecha chica gira alrededor del bus y apunta hacia donde avanza.
      html: '<div class="bus"><i class="flecha"></i>🚌</div>',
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
  const [n, o] = $("sr").value.split("|");
  fondo.setLatLngs(rutas[$("sr").value].linea);
  layer.clearLayers();
  R.find((r) => r.n == n).sentidos[o].paraderos.forEach(([, lat, lng], i) => {
    const mio = i == me;
    L.circleMarker([lat, lng], {
      radius: mio ? 9 : 5,
      color: mio ? "#d93025" : AZUL,
      fillColor: "#fff",
      fillOpacity: 1,
      weight: 3,
    })
      .addTo(layer)
      .bindTooltip(mio ? "Tu paradero" : etiqueta(path, i), {
        permanent: mio,
        direction: mio ? "auto" : "top",
        offset: mio ? [18, 0] : [0, 0],
      });
  });
}
function track() {
  const [n, o] = $("sr").value.split("|"),
    { hacia, horario: h } = R.find((q) => q.n == n).sentidos[o],
    d = new Date();
  const now = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  const me = +$("sp").value,
    arr = next(h[tipoDia(d.getDay())], now, me * 3)[0];
  let run = arr != null && now >= arr - me * 3,
    pos = run ? (now - (arr - me * 3)) / 3 : 0,
    left = arr == null ? null : Math.ceil(arr - now);
  // El aviso salta a los 6 minutos, o a un paradero de distancia en la simulación.
  let cerca = run && left <= 6,
    texto =
      arr == null
        ? "Hoy ya no quedan buses. Mañana pasa por " + path[me] + " a las " + hm(manana(h, me))
        : left <= 0
          ? "Tu bus está en el paradero"
          : "El bus llegará a las " + hm(arr) + " (en " + left + " min)";
  if (sim != null) {
    run = true;
    const s = (Date.now() - sim) / 1000,
      fin = (path.length - 1) * SEG_TRAMO;
    if (s >= fin && !terminada) {
      terminada = true;
      clearInterval(timer);
      pintarSimular();
    }
    pos = Math.min(s / SEG_TRAMO, path.length - 1);
    const seg = Math.ceil(me * SEG_TRAMO - s);
    cerca = seg > 0 && seg <= SEG_TRAMO;
    texto =
      "SIMULACIÓN: " +
      (terminada
        ? "el bus llegó a " + path[path.length - 1] + ". Fin del recorrido"
        : seg > 0
          ? "el bus llega en " + seg + " s"
          : pos < me + 0.25
            ? "el bus está en tu paradero"
            : "el bus ya pasó por tu paradero");
  }
  if ($("eta").textContent != texto) $("eta").textContent = texto;
  if (aviso && cerca) {
    $("smsg").textContent = "🔔 Tu bus está cerca.";
    aviso = false;
    try {
      navigator.vibrate(300);
    } catch (e) {}
  }
  if (map) {
    const key = $("sr").value + "|" + me;
    if (key != drawn) {
      draw(me);
      fit();
      // Las líneas van después de encuadrar el mapa, y los paraderos encima de ellas.
      for (const l of [fondo, hecho]) l.addTo(map);
      layer.eachLayer((l) => l.bringToFront());
      layer.getLayers()[me].bringToFront();
      drawn = key;
    }
    const hay = arr != null || sim != null;
    hay ? marca.addTo(map) : marca.remove();
    const ruta = rutas[$("sr").value],
      m = avance(ruta, Math.min(pos, path.length - 1));
    hecho.setLatLngs(hay ? recorrido(ruta, m) : []);
    if (hay) {
      marca.setLatLng(puntoEn(ruta, m).punto).setOpacity(run ? 1 : 0.6);
      marca.getElement().querySelector(".flecha").style.transform = `rotate(${rumbo(ruta, m)}deg)`;
    }
  }
  const at = run ? Math.min(Math.round(pos), path.length - 1) : -1;
  // Los paraderos en orden, con el bus y tu paradero marcados.
  const lista =
    `<h2>Dirección ${hacia}</h2>` +
    path
      .map(
        (_, i) =>
          `<p${i == at ? ' class="aqui"' : ""}>${i == at ? "🚌" : "●"} ${etiqueta(path, i)}${i == me ? " (tu paradero)" : ""}</p>`,
      )
      .join("");
  if (lista != listaPrevia) $("linea").innerHTML = listaPrevia = lista;
}
$("centrar").onclick = fit;
// Botón chico de la simulación, abajo a la izquierda. "\uFE0E" evita que se vea como emoji.
function pintarSimular() {
  const [icono, nombre] = terminada
    ? ["↻", "Simular de nuevo"]
    : sim == null
      ? ["▶", "Simular salida del bus"]
      : ["■", "Detener simulación"];
  $("simular").textContent = icono + "\uFE0E";
  $("simular").title = nombre;
  $("simular").setAttribute("aria-label", nombre);
}
pintarSimular();
$("simular").onclick = () => {
  sim = sim == null || terminada ? Date.now() : null;
  terminada = false;
  restart();
  pintarSimular();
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
  aviso = false;
  $("smsg").textContent = "";
  clearInterval(timer);
  track();
  if (!terminada) timer = setInterval(track, sim == null ? 2000 : 100);
}
// "i" indica cuál de las dos pasadas es, cuando el bus pasa dos veces por el paradero.
function setRoute(stop, i) {
  const [n, o] = $("sr").value.split("|");
  path = nombres(
    R.find((r) => r.n == n),
    o,
  );
  $("sp").replaceChildren(...path.map((_, k) => new Option(etiqueta(path, k), k)));
  $("sp").value = i ?? Math.max(0, path.indexOf(stop));
  restart();
}
$("sr").onchange = () =>
  ((sim = null), (terminada = false), pintarSimular(), 0) || setRoute(path[$("sp").value]);
$("sp").onchange = restart;
$("out").addEventListener("click", (e) => {
  const t = e.target.dataset.t;
  if (!t) return;
  $("sr").value = t;
  setRoute($("a").value, e.target.dataset.i);
  document.querySelector("[data-s=seg]").click();
  scrollTo(0, 0);
});
$("avisar").onclick = () => {
  aviso = true;
  $("smsg").textContent =
    sim == null
      ? "Te avisaremos en esta pantalla cuando falten 6 minutos."
      : "Te avisaremos en esta pantalla cuando el bus simulado esté por llegar.";
  track();
};
