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
for (const [tipo, valor] of TARIFAS) $("tarifa").add(new Option(tipo + " · " + fmt(valor)));
const tarifa = () => TARIFAS[$("tarifa").selectedIndex];
const pintarPago = () =>
  ($("pay").textContent = "Pagar " + fmt(tarifa()[1]) + " con mi saldo (simulado)");
$("tarifa").onchange = () => {
  $("rec").hidden = $("pase").hidden = true;
  pintarPago();
};
pintarPago();
$("pay").onclick = () => {
  const p = me(),
    [tipo, valor] = tarifa(),
    r = $("rec");
  r.hidden = false;
  $("pase").hidden = true;
  if (!p)
    return (r.textContent = "Primero inicia sesión o prueba sin cuenta: toca Ingresar, arriba.");
  if (valor > p.bal)
    return (r.textContent = "Saldo insuficiente. Carga en Mi saldo desde el menú.");
  p.bal -= valor;
  const d = stamp();
  p.hist.unshift(["Pasaje " + tipo.toLowerCase(), -valor, d]);
  save();
  paint();
  r.textContent = "✓ Pago simulado listo.";
  // El pasaje de ejemplo, como se mostraría al subir al bus.
  $("ptipo").textContent = tipo + " · " + fmt(valor);
  $("pfecha").textContent = d;
  $("pase").hidden = false;
  $("pase").scrollIntoView({ behavior: "smooth", block: "center" });
};
