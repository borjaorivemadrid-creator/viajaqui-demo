// Funciones pequeñas que usan las demás pantallas.

const $ = (id) => document.getElementById(id);
const min = (s) => +s.slice(0, 2) * 60 + +s.slice(3);
const hm = (m) => String((m / 60) | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
function next([first, last, peak, valley], t, off) {
  let m = min(first);
  const end = min(last),
    l = [m];
  while (m < end) {
    const p = (m >= 420 && m < 540) || (m >= 1020 && m < 1200);
    m = Math.min(end, m + (valley && !p ? valley : peak));
    l.push(m);
  }
  return l
    .map((x) => x + off)
    .filter((x) => x >= t)
    .slice(0, 2);
}
const el = (tag, txt) => {
  const e = document.createElement(tag);
  e.textContent = txt;
  return e;
};
const fmt = (n) => "$" + n.toLocaleString("es-CL");
const stamp = () => new Date().toLocaleString("es-CL");
// Nombres de los paraderos de un recorrido en una dirección.
const nombres = (r, s) => r.sentidos[s].paraderos.map((p) => p[0]);
// El bus pasa dos veces por algunos paraderos: la segunda se aclara en el nombre.
const etiqueta = (lista, i) => lista[i] + (lista.indexOf(lista[i]) < i ? " (segunda pasada)" : "");
// Buses que sirven para ir de "a" a "b": recorrido, dirección, dónde se sube uno, los minutos
// desde la salida del bus hasta ahí ("espera") y los que dura el viaje ("demora").
// Si el bus pasa dos veces por un paradero, se elige el viaje más corto.
function opciones(a, b) {
  const lista = [];
  if (a == b) return lista;
  for (const r of R)
    for (const s of ["1", "0"]) {
      const l = nombres(r, s);
      let mejor;
      for (let i = 0; i < l.length; i++) {
        const j = l[i] == a ? l.indexOf(b, i) : -1;
        if (j >= 0 && (!mejor || j - i < mejor.largo))
          mejor = { r, s, i, largo: j - i, ...r.sentidos[s] };
      }
      if (!mejor) continue;
      const { minutos } = rutas[r.n + "|" + s],
        espera = minutos[mejor.i];
      lista.push({ ...mejor, espera, demora: minutos[mejor.i + mejor.largo] - espera });
    }
  return lista;
}
// Horario que corre en una fecha: 0 lunes a viernes, 1 sábado, 2 domingo o festivo.
function tipoDia(d) {
  const dos = (n) => String(n).padStart(2, "0"),
    fecha = [d.getFullYear(), dos(d.getMonth() + 1), dos(d.getDate())].join("-");
  if (d.getDay() == 0 || FESTIVOS.includes(fecha)) return 2;
  return d.getDay() == 6 ? 1 : 0;
}
// Minuto en que pasa el primer bus de mañana, a "espera" minutos de la salida.
function manana(horario, espera) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return min(horario[tipoDia(d)][0]) + espera;
}
