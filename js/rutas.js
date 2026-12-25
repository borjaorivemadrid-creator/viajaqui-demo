// Posición del bus sobre el trazado de js/trazados.js.

// Distancia aproximada en metros entre dos puntos [latitud, longitud].
const metros = (a, b) => Math.hypot((a[0] - b[0]) * 111195, (a[1] - b[1]) * 92930);
// Metros acumulados desde el inicio de una línea hasta cada uno de sus puntos.
function acumular(linea) {
  let total = 0;
  return linea.map((p, i) => (total += i ? metros(linea[i - 1], p) : 0));
}
const rutas = {};
for (const [clave, t] of Object.entries(TRAZADOS)) {
  const linea = [...t.linea, ...t.giro.slice(1)],
    acum = acumular(linea);
  rutas[clave] = {
    linea,
    acum,
    paraderos: t.paraderos.map((i) => acum[i]),
    largo: acum[acum.length - 1],
  };
}
// Coordenadas de los paraderos: cada sentido tiene los suyos, uno a cada lado de la calle.
const coords = (names, sentido) => names.map((n) => (sentido == "1" ? P : V)[n]);
// Metros recorridos: "pos" 1.5 es a mitad de camino entre el segundo y el tercer paradero.
// Después del último paradero, la parte decimal es el avance de la vuelta en la rotonda.
function avance(ruta, pos) {
  const hitos = [...ruta.paraderos, ruta.largo],
    k = Math.min(Math.floor(pos), hitos.length - 2);
  return hitos[k] + (hitos[k + 1] - hitos[k]) * Math.min(1, pos - k);
}
// Divide la línea donde va el bus: lo ya recorrido, el punto actual y lo que falta.
function dividir(ruta, m) {
  let i = ruta.acum.findIndex((x) => x > m);
  if (i < 0) i = ruta.linea.length - 1;
  const a = ruta.linea[i - 1],
    b = ruta.linea[i],
    f = Math.min(1, (m - ruta.acum[i - 1]) / (ruta.acum[i] - ruta.acum[i - 1])),
    bus = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  return { bus, hecho: [...ruta.linea.slice(0, i), bus], falta: [bus, ...ruta.linea.slice(i)] };
}
