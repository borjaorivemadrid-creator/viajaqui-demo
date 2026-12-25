// Arranque: se carga al final.

setRoute("Tottus Chamisero");
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
