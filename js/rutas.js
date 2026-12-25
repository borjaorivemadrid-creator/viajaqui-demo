// Posición del bus sobre el trazado de js/trazados.js.

// Distancia aproximada en metros entre dos puntos [latitud, longitud].
const metros = (a, b) => Math.hypot((a[0] - b[0]) * 111195, (a[1] - b[1]) * 92930);
// Metros acumulados desde el inicio de una línea hasta cada uno de sus puntos.
function acumular(linea) {
  let total = 0;
  return linea.map((p, i) => (total += i ? metros(linea[i - 1], p) : 0));
}
// Circuito completo de cada recorrido: ida, vuelta en la rotonda y regreso.
const rutas = {};
for (const { n } of R) {
  const ida = TRAZADOS[n + "|1"],
    vuelta = TRAZADOS[n + "|0"],
    antes = [...ida.linea, ...ida.giro.slice(1)],
    linea = [...antes, ...vuelta.linea.slice(1)],
    acum = acumular(linea),
    metrosDe = (lista, desde) => lista.map((i) => acum[desde + i]);
  rutas[n] = {
    linea,
    acum,
    // Punto donde termina la ida y empieza el regreso.
    corte: ida.linea.length - 1,
    // Metros desde el inicio del circuito hasta cada paradero, por sentido.
    paraderos: {
      1: metrosDe(ida.paraderos, 0),
      0: metrosDe(vuelta.paraderos, antes.length - 1),
    },
  };
}
// Coordenadas de los paraderos: cada sentido tiene los suyos, uno a cada lado de la calle.
const coords = (names, sentido) => names.map((n) => (sentido == "1" ? P : V)[n]);
// Metros recorridos en el circuito: "pos" 1.5 es a mitad de camino entre el segundo y el
// tercer paradero. Después del último de la ida, la parte decimal es el avance de la vuelta
// en la rotonda; el regreso termina en su último paradero.
function avance(ruta, sentido, pos) {
  const hitos = [...ruta.paraderos[sentido]];
  if (sentido == "1") hitos.push(ruta.paraderos[0][0]);
  const k = Math.min(Math.floor(pos), hitos.length - 2);
  return hitos[k] + (hitos[k + 1] - hitos[k]) * Math.min(1, pos - k);
}
// Punto del circuito a "m" metros del inicio, y el índice del punto siguiente.
function puntoEn(ruta, m) {
  let i = ruta.acum.findIndex((x) => x > m);
  if (i < 0) i = ruta.linea.length - 1;
  const a = ruta.linea[i - 1],
    b = ruta.linea[i],
    f = Math.min(1, (m - ruta.acum[i - 1]) / (ruta.acum[i] - ruta.acum[i - 1]));
  return { punto: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], i };
}
// Parte del circuito entre dos distancias, separada en ida y regreso.
function trozo(ruta, desde, hasta) {
  const a = puntoEn(ruta, desde),
    b = puntoEn(ruta, hasta),
    c = ruta.corte,
    tramo = (x, y) => (x < y ? ruta.linea.slice(x, y) : []);
  return {
    ida:
      a.i > c ? [] : [a.punto, ...tramo(a.i, Math.min(b.i, c + 1)), ...(b.i > c ? [] : [b.punto])],
    vuelta:
      b.i <= c ? [] : [...(a.i > c ? [a.punto] : []), ...tramo(Math.max(a.i, c), b.i), b.punto],
  };
}
