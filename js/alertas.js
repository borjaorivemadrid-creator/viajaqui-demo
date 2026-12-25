// Pantalla "Alertas".

$("avisos").innerHTML = AVISOS.filter((a) => a[0] != "R230")
  .map(
    ([r, t, d, f]) =>
      `<article><span class="chip">${r}</span> <b>${t}</b><p>${d}</p><p><small>Publicada: ${f}</small></p></article>`,
  )
  .join("");
