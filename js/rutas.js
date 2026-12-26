// Posición del bus sobre el trazado de js/trazados.js.

// Distancia aproximada en metros entre dos puntos [latitud, longitud].
const metros = (a, b) => Math.hypot((a[0] - b[0]) * 111195, (a[1] - b[1]) * 92930);
// Metros acumulados desde el inicio de una línea hasta cada uno de sus puntos.
function acumular(linea) {
  let total = 0;
  return linea.map((p, i) => (total += i ? metros(linea[i - 1], p) : 0));
}
// Una ruta por recorrido y dirección, por ejemplo "R232|1".
const rutas = {};
for (const [id, { linea, paraderos }] of Object.entries(TRAZADOS)) {
  const acum = acumular(linea),
    hitos = paraderos.map((i) => acum[i]);
  // Minutos estimados desde la salida hasta cada paradero, con al menos uno entre dos seguidos.
  const minutos = [];
  for (const m of hitos)
    minutos.push(
      minutos.length
        ? Math.max(minutos[minutos.length - 1] + 1, Math.round((m * 60) / (VELOCIDAD * 1000)))
        : 0,
    );
  // "paraderos" son los metros desde el inicio hasta cada uno.
  rutas[id] = { linea, acum, paraderos: hitos, minutos };
}
// Metros recorridos: "pos" 1.5 es a mitad de camino entre el segundo y el tercer paradero.
function avance({ paraderos }, pos) {
  const k = Math.min(Math.floor(pos), paraderos.length - 2);
  return paraderos[k] + (paraderos[k + 1] - paraderos[k]) * Math.min(1, pos - k);
}
// Posición del bus cuando lleva "t" minutos de viaje: 1.5 es entre el segundo y tercer paradero.
function posicionEn({ minutos }, t) {
  const k = minutos.findIndex((m) => m > t) - 1;
  if (k < 0) return minutos.length - 1;
  return k + (t - minutos[k]) / (minutos[k + 1] - minutos[k]);
}
// Punto de la ruta a "m" metros del inicio, y el índice del punto siguiente.
function puntoEn(ruta, m) {
  let i = ruta.acum.findIndex((x) => x > m);
  if (i < 0) i = ruta.linea.length - 1;
  const a = ruta.linea[i - 1],
    b = ruta.linea[i],
    f = Math.min(1, (m - ruta.acum[i - 1]) / (ruta.acum[i] - ruta.acum[i - 1]));
  return { punto: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], i };
}
// Parte de la ruta desde el inicio hasta "m" metros.
function recorrido(ruta, m) {
  const { punto, i } = puntoEn(ruta, m);
  return [...ruta.linea.slice(0, i), punto];
}
// Hacia dónde avanza el bus, en grados: 0 es hacia arriba del mapa y 90 hacia la derecha.
function rumbo(ruta, m) {
  const total = ruta.acum[ruta.acum.length - 1],
    a = puntoEn(ruta, Math.max(0, m - 12)).punto,
    b = puntoEn(ruta, Math.min(total, m + 12)).punto;
  return (Math.atan2((b[1] - a[1]) * 92930, (b[0] - a[0]) * 111195) * 180) / Math.PI;
}
