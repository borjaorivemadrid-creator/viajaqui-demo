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
const AZUL = "#1a73e8",
  NARANJO = "#f29900";
let map,
  layer,
  marca,
  fondo,
  hecho,
  terminada = false,
  desdeSim = 0,
  drawn = "",
  listaPrevia = "";
if (window.L) {
  map = L.map("map");
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap",
  }).addTo(map);
  layer = L.layerGroup().addTo(map);
  // La ida va ancha y el regreso angosto encima: así se ven los dos cuando van por la misma calle.
  const linea = (color, weight, opacity) => L.polyline([], { color, weight, opacity });
  fondo = { ida: linea(AZUL, 10, 0.5), vuelta: linea(NARANJO, 4, 0.8) };
  hecho = { ida: linea(AZUL, 10, 1), vuelta: linea(NARANJO, 4, 1) };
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
  if (map && path.length)
    map.fitBounds(rutas[$("sr").value.split("|")[0]].linea, { padding: [20, 20] });
}
function draw(me) {
  const [n, o] = $("sr").value.split("|"),
    ruta = rutas[n],
    ultimo = ruta.acum[ruta.acum.length - 1],
    todo = trozo(ruta, 0, ultimo);
  fondo.ida.setLatLngs(todo.ida);
  fondo.vuelta.setLatLngs(todo.vuelta);
  layer.clearLayers();
  // Paraderos de los dos sentidos; "me" es el tuyo, en el sentido elegido.
  for (const s of ["1", "0"]) {
    const nombres = s == o ? path : [...path].reverse(),
      puntos = coords(nombres, s);
    nombres.forEach((nombre, i) => {
      const mio = s == o && i == me;
      L.circleMarker(puntos[i], {
        radius: mio ? 9 : 5,
        color: mio ? "#d93025" : s == "1" ? AZUL : NARANJO,
        fillColor: "#fff",
        fillOpacity: 1,
        weight: 3,
      })
        .addTo(layer)
        .bindTooltip(nombre + (mio ? " (tu paradero)" : s == "1" ? " (ida)" : " (vuelta)"), {
          permanent: mio,
          direction: mio ? "auto" : "top",
          offset: mio ? [18, 0] : [0, 0],
        });
    });
  }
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
    if (o == "1" && s >= fin + SEG_GIRO) {
      // Terminó la vuelta en la rotonda: empieza el regreso, sin mover el mapa.
      sim = Date.now();
      $("sr").value = n + "|0";
      drawn = "sim";
      setRoute($("sp").value);
      return;
    }
    if (o == "0" && s >= fin && !terminada) {
      // El recorrido se corta en el último paradero del regreso.
      terminada = true;
      clearInterval(timer);
      $("simular").textContent = "Admin: simular de nuevo";
    }
    pos = s < fin ? s / SEG_TRAMO : path.length - 1 + (o == "1" ? (s - fin) / SEG_GIRO : 0);
    const seg = Math.ceil(me * SEG_TRAMO - s);
    texto =
      "SIMULACIÓN: " +
      (terminada
        ? "el bus llegó a " + path[path.length - 1] + ". Fin del recorrido"
        : s >= fin + 2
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
      // Las líneas van después de encuadrar el mapa, y los paraderos encima de ellas.
      for (const l of [fondo.ida, fondo.vuelta, hecho.ida, hecho.vuelta]) l.addTo(map);
      layer.eachLayer((l) => l.bringToFront());
      drawn = key;
    }
    const hay = arr != null || sim != null;
    hay ? marca.addTo(map) : marca.remove();
    const ruta = rutas[n],
      m = avance(ruta, o, sim == null ? Math.min(pos, path.length - 1) : pos),
      d = hay
        ? trozo(ruta, sim == null ? ruta.paraderos[o][0] : desdeSim, m)
        : { ida: [], vuelta: [] };
    hecho.ida.setLatLngs(d.ida);
    hecho.vuelta.setLatLngs(d.vuelta);
    if (hay) marca.setLatLng(puntoEn(ruta, m).punto).setOpacity(run ? 1 : 0.6);
  }
  const at = run ? Math.min(Math.round(pos), path.length - 1) : -1;
  // Los dos sentidos, uno después del otro, con el bus y tu paradero marcados.
  const lista = ["1", "0"]
    .map((s) => {
      const actual = s == o,
        nombres = actual ? path : [...path].reverse(),
        filas = nombres.map((t, i) => {
          const bus = actual && i == at;
          return `<p${bus ? ' class="aqui"' : ""}>${bus ? "🚌" : "●"} ${t}${actual && i == me ? " (tu paradero)" : ""}</p>`;
        });
      return `<h2>${s == "1" ? "Ida" : "Vuelta"}</h2>${filas.join("")}`;
    })
    .join("");
  if (lista != listaPrevia) $("linea").innerHTML = listaPrevia = lista;
}
$("centrar").onclick = fit;
$("simular").onclick = () => {
  if (terminada) {
    // De nuevo desde el comienzo de la ida.
    terminada = false;
    sim = Date.now();
    desdeSim = 0;
    $("sr").value = $("sr").value.split("|")[0] + "|1";
    drawn = "sim";
    setRoute($("sp").value);
  } else {
    const [n, o] = $("sr").value.split("|");
    sim = sim == null ? Date.now() : null;
    desdeSim = rutas[n].paraderos[o][0];
    restart();
  }
  $("simular").textContent = sim == null ? "Admin: simular salida del bus" : "Detener simulación";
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
  if (!terminada) timer = setInterval(track, sim == null ? 2000 : 100);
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
  ((sim = null),
  (terminada = false),
  ($("simular").textContent = "Admin: simular salida del bus"),
  0) || setRoute($("sp").value);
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
