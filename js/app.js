// Arranque: se carga al final.

setRoute("Tottus Chamisero");
mostrar(pantallaActual());
completo(!!history.state?.mapa);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
