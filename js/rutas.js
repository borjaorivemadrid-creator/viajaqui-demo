// Trazado del recorrido por las calles (servicio OSRM) y su respaldo.

const coords = (names) => names.map((n) => (names[0] == "Parque Chamisero" ? V : P)[n]);
// Curva suave de respaldo y, si responde el servicio de rutas, trazado por las calles.
function curva(p) {
  const o = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i],
      b = p[i],
      c = p[i + 1],
      d = p[i + 2] || c;
    for (let j = 0; j < 20; j++) {
      const t = j / 20;
      o.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
        ),
      );
    }
  }
  o.push(p[p.length - 1]);
  return o;
}
function indices(g, pts) {
  let from = 0;
  return pts.map((p, i) => {
    if (i == pts.length - 1) return g.length - 1;
    let best = from,
      m = 1e9;
    for (let j = from; j < g.length; j++) {
      const d = (g[j][0] - p[0]) ** 2 + (g[j][1] - p[1]) ** 2;
      if (d < m) {
        m = d;
        best = j;
      }
    }
    return (from = best);
  });
}
const rutas = {};
function ruta(names) {
  const key = names.join();
  if (rutas[key]) return rutas[key];
  const pts = coords(names),
    g = curva(pts),
    o = (rutas[key] = { g, ix: indices(g, pts) });
  fetch(
    "https://router.project-osrm.org/route/v1/driving/" +
      pts.map((p) => p[1] + "," + p[0]).join(";") +
      "?overview=full&geometries=geojson",
  )
    .then((r) => r.json())
    .then((j) => {
      o.g = j.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]);
      o.ix = indices(o.g, pts);
      sinRodeos(o, pts, names);
      if (names[0] != "Parque Chamisero") delete rutas[[...names].reverse().join()];
      drawn = "";
      track();
    })
    .catch(() => {});
  return o;
}
// Corta cada tramo al llegar al paradero (sin vueltas de más) y descarta rodeos.
function cortar(t, a, b) {
  const d = [];
  t.forEach((p, i) => {
    const q = t[i + 1];
    if (!q) return d.push(p);
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.0002));
    for (let j = 0; j < n; j++)
      d.push([p[0] + ((q[0] - p[0]) * j) / n, p[1] + ((q[1] - p[1]) * j) / n]);
  });
  const dist = (p, c) => Math.hypot(p[0] - c[0], (p[1] - c[1]) * 0.84);
  let e = d.findIndex((p) => dist(p, b) < 0.0007);
  if (e < 0) e = d.reduce((m, p, i) => (dist(p, b) < dist(d[m], b) ? i : m), 0);
  return [a, ...d.slice(1, e), b];
}
function sinRodeos(o, pts, names) {
  const L2 = (a) =>
    a.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - a[i][0], p[1] - a[i][1]), 0);
  const g = [],
    ix = [0],
    vuelta = names[0] == "Parque Chamisero";
  for (let i = 0; i < pts.length - 1; i++) {
    let t = o.g.slice(o.ix[i], o.ix[i + 1] + 1);
    // De Parque Chamisero a Jumbo se usa la misma calle de la ida, al revés.
    if (vuelta && i == 0) {
      const ida = ruta([...names].reverse());
      t = ida.g.slice(ida.ix[ida.ix.length - 2]).reverse();
    }
    t = cortar(t, pts[i], pts[i + 1]);
    if (L2(t) > 2 * L2([pts[i], pts[i + 1]])) t = cortar([pts[i], pts[i + 1]], pts[i], pts[i + 1]);
    g.push(...(i ? t.slice(1) : t));
    ix.push(g.length - 1);
  }
  o.g = g;
  o.ix = ix;
}
function punto(o, pos) {
  const k = Math.min(Math.floor(pos), o.ix.length - 2),
    f = Math.min(1, pos - k),
    x = o.ix[k] + (o.ix[k + 1] - o.ix[k]) * f,
    i = Math.floor(x),
    p = o.g[i],
    q = o.g[i + 1] || p;
  return [p[0] + (q[0] - p[0]) * (x - i), p[1] + (q[1] - p[1]) * (x - i)];
}
