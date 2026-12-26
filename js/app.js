// Arranque: se carga al final.

// Parte con el viaje en curso, el predeterminado o un ejemplo.
if (!retomar()) seguir(...(pred || ["Tottus Chamisero", "Parque Chamisero"]));
mostrar(pantallaActual());
completo(!!history.state?.mapa);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
