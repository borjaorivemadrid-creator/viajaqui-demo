// Pantalla "Seguir mi bus": mapa, posición estimada y línea de paraderos.

// Simulación de administrador: segundos por tramo entre paraderos.
const SEG_TRAMO = 8;
let path = [],
  aviso = false,
  timer,
  sim = null;
// Viaje que se sigue: recorrido, dirección, dónde se sube uno y cuántos paraderos dura.
// "fijo" es el recorrido y dirección elegidos a mano en "Arma tu viaje", si los hay.
let viaje = null,
  fijo = null,
  abordo = null;
// Mientras no se use el GPS, si el bus pasa por tu paradero con esta pantalla abierta se supone
// que lo tomaste: "abordo" guarda ese viaje hasta un poco después de llegar al destino.
const ABORDO = "viajaqui-abordo",
  ESPERA_FIN = 3;
const minutoDe = (d) => d.getHours() * 60 + d.getMinutes();
const sigueViaje = (v) =>
  v.dia == new Date().toDateString() && minutoDe(new Date()) < v.llega + v.demora + ESPERA_FIN;
function subir(v) {
  abordo = v;
  try {
    if (v)
      localStorage.setItem(
        ABORDO,
        JSON.stringify({
          a: $("sp").value,
          b: $("sd").value,
          id: v.id,
          llega: v.llega,
          dia: v.dia,
        }),
      );
    else localStorage.removeItem(ABORDO);
  } catch (e) {}
}
function elegirBus() {
  if (abordo && !sigueViaje(abordo)) subir(null);
  if (!abordo && viaje?.llega != null && pantalla == "seg")
    if (minutoDe(new Date()) > viaje.llega && sigueViaje(viaje)) subir(viaje);
  if (abordo) return abordo;
  const bus = busDe([$("sp").value, $("sd").value], fijo);
  return bus ? { ...bus, dia: new Date().toDateString() } : null;
}
for (const id of ["sp", "sd"]) $(id).replaceChildren(...all.map((s) => new Option(s)));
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
  // Mientras el bus no sale, un rótulo al lado dice a qué hora parte.
  marca.bindTooltip("", { permanent: true, direction: "auto", offset: [20, 0] });
  new ResizeObserver(() => {
    if ($("map").clientWidth) {
      map.invalidateSize();
      fit();
    }
  }).observe($("map"));
} else $("map").textContent = "No se pudo cargar el mapa. Revisa tu conexión.";
function fit() {
  if (map && viaje) map.fitBounds(rutas[viaje.id].linea, { padding: [20, 20] });
}
function draw(me, destino) {
  const lugares = viaje.paraderos;
  fondo.setLatLngs(rutas[viaje.id].linea);
  layer.clearLayers();
  lugares.forEach(([, lat, lng], i) => {
    const mio = i == me,
      fin = i == destino,
      // El rótulo del que está más al norte va arriba y el otro abajo, para que no se tapen.
      norte = lat >= lugares[mio ? destino : me][1];
    L.circleMarker([lat, lng], {
      radius: mio || fin ? 9 : 5,
      color: mio ? "#d93025" : fin ? "#188038" : AZUL,
      fillColor: "#fff",
      fillOpacity: 1,
      weight: 3,
    })
      .addTo(layer)
      .bindTooltip(mio ? "Tu paradero" : fin ? "Tu destino" : etiqueta(path, i), {
        permanent: mio || fin,
        direction: (mio || fin) && !norte ? "bottom" : "top",
        offset: mio || fin ? [0, norte ? -8 : 8] : [0, 0],
      });
  });
}
// Sin viaje posible: se explica por qué y se limpia el mapa.
function sinViaje() {
  $("ebus").hidden = $("edest").hidden = $("linea").hidden = $("perdido").hidden = true;
  $("eta").textContent =
    $("sp").value == $("sd").value
      ? "Elige un destino distinto de tu paradero"
      : "No hay un bus directo para ese viaje";
  drawn = "";
  if (map) for (const l of [fondo, hecho, marca]) l.remove();
  if (map) layer.clearLayers();
}
function track() {
  // Se sigue el bus que pasa primero; durante la simulación no se cambia de bus.
  if (sim == null) viaje = elegirBus();
  if (!viaje) return sinViaje();
  path = nombres(viaje.r, viaje.s);
  const d = new Date(),
    now = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60,
    { i: me, largo, llega: arr, hacia, espera, demora } = viaje,
    destino = me + largo,
    lugar = path[destino];
  let run = arr != null && now >= arr - espera,
    pos = run ? posicionEn(rutas[viaje.id], now - (arr - espera)) : 0,
    left = arr == null ? null : Math.max(0, Math.ceil(arr - now));
  // El aviso salta a los 6 minutos, o a un paradero de distancia en la simulación.
  let cerca = run && !abordo && left <= 6,
    texto =
      arr == null
        ? "Hoy ya no quedan buses. Mañana pasa por " + path[me] + " a las " + hm(viaje.manana)
        : left <= 0
          ? "Tu bus está en el paradero"
          : "El bus llegará a las " + hm(arr) + " (en " + left + " min)",
    texto2 =
      arr == null
        ? "Llegarías a " + lugar + " a las " + hm(viaje.manana + demora) + "."
        : `Llegas a ${lugar} a las ${hm(arr + demora)}, en ${left + demora} min.`;
  if (abordo) {
    const falta = Math.max(0, Math.ceil(arr + demora - now));
    pos = Math.min(pos, destino);
    texto = falta ? "Vas en camino a " + lugar : "Llegaste a " + lugar;
    texto2 = falta ? `Llegas a las ${hm(arr + demora)}, en ${falta} min.` : "";
  }
  $("perdido").hidden = !abordo || sim != null || !texto2;
  $("avisar").hidden = !!abordo && sim == null;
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
    const seg = Math.ceil(me * SEG_TRAMO - s),
      segFin = Math.ceil(destino * SEG_TRAMO - s);
    cerca = seg > 0 && seg <= SEG_TRAMO;
    texto =
      "SIMULACIÓN: " +
      (terminada
        ? "el bus llegó a " + path[path.length - 1] + ". Fin del recorrido"
        : seg > 0
          ? "el bus llega en " + seg + " s"
          : pos < me + 0.25
            ? "el bus está en tu paradero"
            : segFin > 0
              ? "vas en camino"
              : "llegaste a " + lugar);
    texto2 = segFin > 0 ? "Llegas a " + lugar + " en " + segFin + " s." : "";
  }
  $("ebus").hidden = $("linea").hidden = false;
  $("edest").hidden = !texto2;
  for (const [id, t] of [
    ["elinea", viaje.n],
    ["ehacia", "Dirección " + hacia],
    ["eta", texto],
    ["edest", texto2],
  ])
    if ($(id).textContent != t) $(id).textContent = t;
  if (aviso && cerca) {
    $("smsg").textContent = "🔔 Tu bus está cerca.";
    aviso = false;
    try {
      navigator.vibrate(300);
    } catch (e) {}
  }
  if (map) {
    const key = [viaje.id, me, destino].join("|");
    if (key != drawn) {
      draw(me, destino);
      fit();
      // Las líneas van después de encuadrar el mapa, y los paraderos encima de ellas.
      for (const l of [fondo, hecho]) l.addTo(map);
      layer.eachLayer((l) => l.bringToFront());
      for (const i of [destino, me]) layer.getLayers()[i].bringToFront();
      drawn = key;
    }
    // El bus está siempre en el mapa: en el punto que le toca por horario o, si aún no sale,
    // en el primer paradero.
    marca.addTo(map);
    const ruta = rutas[viaje.id],
      m = avance(ruta, Math.min(pos, path.length - 1));
    hecho.setLatLngs(recorrido(ruta, m));
    marca.setLatLng(puntoEn(ruta, m).punto);
    marca.getElement().querySelector(".flecha").style.transform = `rotate(${rumbo(ruta, m)}deg)`;
    const rotulo =
      arr == null ? "Mañana a las " + hm(viaje.manana - espera) : "Sale a las " + hm(arr - espera);
    if (marca.getTooltip().getContent() != rotulo) marca.setTooltipContent(rotulo);
    run ? marca.closeTooltip() : marca.openTooltip();
  }
  const at = Math.min(Math.round(pos), path.length - 1);
  // Los paraderos en orden, con el bus, tu paradero y tu destino marcados.
  const lista =
    `<h2>Dirección ${hacia}</h2>` +
    path
      .map(
        (_, i) =>
          `<p${i == at ? ' class="aqui"' : ""}>${i == at ? "🚌" : "●"} ${etiqueta(path, i)}${i == me ? " (tu paradero)" : i == destino ? " (tu destino)" : ""}</p>`,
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
  if (!viaje) return;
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
// El viaje es uno solo: el mismo de "Arma tu viaje". "id" fija un recorrido y dirección.
function seguir(a, b, id = null) {
  $("a").value = $("sp").value = a;
  $("b").value = $("sd").value = b;
  show();
  fijo = id;
  viaje = null;
  subir(null);
  sim = null;
  terminada = false;
  pintarSimular();
  restart();
}
for (const id of ["sp", "sd"]) $(id).onchange = () => seguir($("sp").value, $("sd").value);
$("perdido").onclick = () => {
  viaje = null;
  subir(null);
  restart();
};
// Si la app se cerró durante el viaje, al abrirla se retoma.
function retomar() {
  try {
    const g = JSON.parse(localStorage.getItem(ABORDO)),
      bus = g && busDe([g.a, g.b], g.id),
      v = bus && { ...bus, llega: g.llega, dia: g.dia };
    if (!v || !sigueViaje(v)) return false;
    seguir(g.a, g.b, g.id);
    subir(v);
    restart();
    return true;
  } catch (e) {
    return false;
  }
}
// Al abrir la pantalla se copia el viaje armado, si cambió.
function copiarViaje() {
  const a = $("a").value,
    b = $("b").value;
  if (a != $("sp").value || b != $("sd").value) seguir(a, b);
}
$("out").addEventListener("click", (e) => {
  const id = e.target.dataset.t;
  if (!id) return;
  seguir($("a").value, $("b").value, id);
  abrir("seg");
});
$("avisar").onclick = () => {
  aviso = true;
  $("smsg").textContent =
    sim == null
      ? "Te avisaremos en esta pantalla cuando falten 6 minutos."
      : "Te avisaremos en esta pantalla cuando el bus simulado esté por llegar.";
  track();
};
