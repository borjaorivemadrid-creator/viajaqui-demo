// Cuenta simulada, perfil, recarga, historial y pago de pasaje.

const KEY = "viajaqui-demo";
let db = { cur: -1, p: [] };
try {
  const g = JSON.parse(localStorage.getItem(KEY));
  if (g && g.p) db = g;
  else if (g && g.user) db = { cur: 0, p: [{ n: g.user, bal: g.bal || 0, hist: g.hist || [] }] };
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch (e) {}
};
const me = () => db.p[db.cur];
function paint() {
  const p = me();
  user = p ? p.n : "";
  greet();
  $("yo").textContent = p ? p.n : "Perfil";
  $("login").hidden = !!p;
  $("wallet").hidden = !p;
  $("hola").textContent = $("hola2").textContent = p
    ? "Saldo de prueba de " + p.n
    : "Crea o elige una cuenta en Perfil.";
  $("bal").textContent = $("bal2").textContent = p ? fmt(p.bal) : "";
  $("hist").replaceChildren(
    ...(p && p.hist.length
      ? p.hist.map(([w, v, d]) => el("article", `${fmt(v)} · ${w} · ${d}`))
      : [el("p", "Aún no hay movimientos.")]),
  );
  $("lista").replaceChildren(
    ...db.p.map((q, i) => {
      const b = el("button", q.n + (i == db.cur ? " ✓" : ""));
      b.type = "button";
      b.onclick = () => {
        db.cur = i;
        $("rec").hidden = true;
        $("msg").textContent = "";
        save();
        paint();
      };
      return b;
    }),
  );
}
function create(id) {
  const n = $(id).value.trim();
  if (!n) return $(id).focus();
  let i = db.p.findIndex((q) => q.n == n);
  if (i < 0) i = db.p.push({ n, bal: 0, hist: [] }) - 1;
  db.cur = i;
  $(id).value = "";
  save();
  paint();
}
$("crear").onclick = () => create("nom");
$("crear2").onclick = () => create("nom2");
$("salir").onclick = () => {
  db.cur = -1;
  $("rec").hidden = true;
  save();
  paint();
};
$("quien").onchange = () => ($("lo").hidden = $("quien").value != "otro");
for (const x of document.querySelectorAll("[data-m]"))
  x.onclick = () => ($("monto").value = x.dataset.m);
$("cargar").onclick = () => {
  const p = me(),
    m = Number($("monto").value),
    otro = $("quien").value == "otro",
    who = otro ? $("otro").value.trim() : "Mi tarjeta";
  if (!Number.isInteger(m) || m <= 0) return ($("msg").textContent = "Escribe un monto válido.");
  if (!who) return ($("msg").textContent = "Escribe a quién le vas a cargar.");
  if (!otro) p.bal += m;
  p.hist.unshift(["Carga a " + who, m, stamp()]);
  $("msg").textContent = "Carga simulada de " + fmt(m) + " lista.";
  $("monto").value = "";
  save();
  paint();
};
$("pay").onclick = () => {
  const p = me(),
    m = Number($("valor").value),
    r = $("rec");
  r.hidden = false;
  if (!p) return (r.textContent = "Primero crea o elige una cuenta en Perfil.");
  if (!Number.isInteger(m) || m <= 0) return (r.textContent = "Escribe un valor válido.");
  if (m > p.bal) return (r.textContent = "Saldo insuficiente. Carga en Mi saldo desde el menú.");
  p.bal -= m;
  const d = stamp();
  p.hist.unshift(["Pago de pasaje", -m, d]);
  save();
  paint();
  r.textContent = "✓ Pago simulado de " + fmt(m) + " · " + d;
};
paint();
