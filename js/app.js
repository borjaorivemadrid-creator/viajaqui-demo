// Arranque: se carga al final.

// Parte con el viaje predeterminado, o con un ejemplo.
seguir(...(pred || ["Tottus Chamisero", "Parque Chamisero"]));
mostrar(pantallaActual());
completo(!!history.state?.mapa);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
