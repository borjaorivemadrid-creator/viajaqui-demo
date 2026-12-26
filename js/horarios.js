// Pantalla "Horarios".

$("hor").innerHTML = R.flatMap((r) =>
  ["1", "0"].map((s) => {
    const { hacia, paraderos, horario } = r.sentidos[s];
    return `<article><span class="chip">${r.n}</span> <b>Dirección ${hacia}</b><p>Desde ${paraderos[0][0]}</p>${horario.map((d, i) => `<p><b>${D[i]}:</b> ${d[0]} a ${d[1]}, cada ${d[2]}${d[3] ? " a " + d[3] : ""} min</p>`).join("")}</article>`;
  }),
).join("");
