// Pantalla "Horarios".

$("hor").innerHTML = R.map((r) =>
  [
    [r.stops[0], r.out],
    [r.end, r.back],
  ]
    .map(
      ([o, h]) =>
        `<article><span class="chip">${r.n}</span> desde ${o}${h.map((d, i) => `<p><b>${D[i]}:</b> ${d[0]} a ${d[1]}, cada ${d[2]}${d[3] ? " a " + d[3] : ""} min</p>`).join("")}</article>`,
    )
    .join(""),
).join("");
