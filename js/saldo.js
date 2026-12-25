// Recarga, historial y pago de pasaje (simulados).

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
  if (!p)
    return (r.textContent = "Primero inicia sesión o prueba sin cuenta: toca Ingresar, arriba.");
  if (!Number.isInteger(m) || m <= 0) return (r.textContent = "Escribe un valor válido.");
  if (m > p.bal) return (r.textContent = "Saldo insuficiente. Carga en Mi saldo desde el menú.");
  p.bal -= m;
  const d = stamp();
  p.hist.unshift(["Pago de pasaje", -m, d]);
  save();
  paint();
  r.textContent = "✓ Pago simulado de " + fmt(m) + " · " + d;
};
