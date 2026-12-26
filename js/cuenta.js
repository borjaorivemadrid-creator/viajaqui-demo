// Cuentas: Google, correo y contraseña, cuenta de prueba y perfil.
// El saldo de cada cuenta se guarda solo en este navegador.

const KEY = "viajaqui-demo";
let db = { cur: -1, p: [] };
try {
  const g = JSON.parse(localStorage.getItem(KEY));
  if (g && g.p) db = g;
  else if (g && g.user) db = { cur: 0, p: [{ n: g.user, bal: g.bal || 0, hist: g.hist || [] }] };
} catch (e) {}
const INVITADO = "Invitado";
const letra = (p) => [...p.n.trim()][0].toUpperCase();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch (e) {}
};
// Persona conectada con Google o correo (o null). Cada cuenta se reconoce por su "uid".
let persona = null;
const me = () => db.p[db.cur];
// Arriba a la derecha: la foto de la cuenta, o la inicial si no tiene o no se puede cargar.
function pintarYo(p) {
  $("yo").textContent = p ? letra(p) : "Ingresar";
  $("yo").className = p ? "avatar" : "";
  if (!p?.foto) return;
  const img = new Image();
  img.alt = "";
  img.referrerPolicy = "no-referrer";
  img.onload = () => me() == p && $("yo").replaceChildren(img);
  img.src = p.foto;
}
function paint() {
  const p = me();
  user = p && p.n != INVITADO ? p.n.split(" ")[0] : "";
  greet();
  pintarYo(p);
  $("yo").setAttribute("aria-label", p ? "Mi perfil" : "Ingresar");
  $("login").hidden = !!p;
  $("wallet").hidden = !p;
  $("hola").textContent = $("hola2").textContent = p
    ? "Saldo de prueba de " + p.n
    : "Inicia sesión o prueba sin cuenta.";
  $("bal").textContent = $("bal2").textContent = p ? fmt(p.bal) : "";
  $("hist").replaceChildren(
    ...(p && p.hist.length
      ? p.hist.map(([w, v, d]) => el("article", `${fmt(v)} · ${w} · ${d}`))
      : [el("p", "Aún no hay movimientos.")]),
  );
  $("cnombre").textContent = p ? p.n : "";
  $("cletra").textContent = p ? letra(p) : "";
  $("cbal").textContent = p ? fmt(p.bal) : "";
  $("cdetalle").textContent = p?.uid
    ? persona?.email || "Cuenta conectada"
    : "Cuenta de prueba en este dispositivo";
  const foto = p?.foto;
  $("cfoto").hidden = !foto;
  $("cletra").hidden = !!foto;
  if (foto) $("cfoto").src = foto;
  $("cfoto").onerror = () => {
    $("cfoto").hidden = true;
    $("cletra").hidden = false;
  };
  const invitados = db.p.map((q, i) => [q, i]).filter(([q, i]) => !q.uid && i != db.cur);
  $("otras").hidden = !p || !!p.uid || !invitados.length;
  $("lista").replaceChildren(
    ...invitados.map(([q, i]) => {
      const b = el("button", "Usar la cuenta de " + q.n);
      b.type = "button";
      b.onclick = () => {
        elegir(i);
      };
      return b;
    }),
  );
}
// Mensaje para la persona, en la pantalla de cuenta que esté abierta.
const avisar = (t) => document.querySelectorAll(".aviso").forEach((x) => (x.textContent = t));
function elegir(i) {
  db.cur = i;
  $("rec").hidden = $("pase").hidden = true;
  $("msg").textContent = "";
  avisar("");
  save();
  paint();
}
function probarSinCuenta() {
  let i = db.p.findIndex((q) => !q.uid);
  if (i < 0) i = db.p.push({ n: INVITADO, bal: 0, hist: [] }) - 1;
  elegir(i);
  abrir("inicio");
}
for (const x of document.querySelectorAll("[data-invitado]")) x.onclick = probarSinCuenta;

const ERRORES = {
  "auth/popup-closed-by-user": "Cerraste la ventana de Google antes de terminar.",
  "auth/cancelled-popup-request": "Cerraste la ventana de Google antes de terminar.",
  "auth/popup-blocked": "Tu navegador bloqueó la ventana de Google. Permítela e intenta de nuevo.",
  "auth/network-request-failed": "No hay conexión. Revisa tu internet e intenta de nuevo.",
  "auth/unauthorized-domain": "Falta autorizar esta página en Firebase (dominios autorizados).",
  "auth/operation-not-allowed": "Falta activar esta forma de ingreso en Firebase.",
  "auth/email-already-in-use": "Ese correo ya tiene cuenta. Inicia sesión.",
  "auth/invalid-email": "Revisa el correo: parece incompleto.",
  "auth/weak-password": "Elige una contraseña más larga.",
  "auth/password-does-not-meet-requirements": "Elige una contraseña más segura.",
  "auth/invalid-credential": "El correo o la contraseña no coinciden.",
  "auth/wrong-password": "El correo o la contraseña no coinciden.",
  "auth/user-not-found": "El correo o la contraseña no coinciden.",
  "auth/too-many-requests": "Hubo muchos intentos. Espera unos minutos y prueba de nuevo.",
};
const error = (e) => avisar(ERRORES[e.code] || "No se pudo completar. Intenta de nuevo.");

// Firebase se carga al abrir la app: si se cargara al tocar el botón, el celular podría
// bloquear la ventana de Google.
let fb = null,
  auth = null;
// Guarda en este dispositivo la cuenta que confirmó Firebase.
function recibir(u) {
  persona = u;
  let i = db.p.findIndex((q) => q.uid == u.uid);
  if (i < 0) i = db.p.push({ n: "Usuario", uid: u.uid, bal: 0, hist: [] }) - 1;
  db.p[i].n = u.displayName?.trim() || db.p[i].n;
  db.p[i].foto = u.photoURL || "";
  elegir(i);
}
async function conectar() {
  if (!GOOGLE_CONFIG || auth) return;
  fb = await import("./vendor/firebase.js");
  auth = fb.getAuth(fb.initializeApp(GOOGLE_CONFIG));
  auth.languageCode = "es";
  fb.onAuthStateChanged(auth, (u) => {
    if (u) {
      if (persona?.uid == u.uid) return;
      recibir(u);
    } else {
      persona = null;
      if (!me()?.uid) return;
      elegir(-1);
    }
    mostrar(pantalla);
  });
}
// Ejecuta un ingreso con los botones bloqueados y lleva a Inicio si resulta.
let ocupado = false;
async function ingresar(accion) {
  if (ocupado) return;
  if (!GOOGLE_CONFIG)
    return avisar("El ingreso con cuenta todavía no está conectado. Puedes probar sin cuenta.");
  if (!auth) {
    avisar("Conectando. Intenta de nuevo en unos segundos.");
    return conectar().catch(() => error({ code: "auth/network-request-failed" }));
  }
  const botones = document.querySelectorAll(".google, .puerta [type=submit]");
  ocupado = true;
  botones.forEach((b) => (b.disabled = true));
  avisar("");
  try {
    recibir(await accion());
    $("fcrear").reset();
    $("fentrar").reset();
    revisarClave();
    abrir("inicio");
  } catch (e) {
    error(e);
  }
  ocupado = false;
  botones.forEach((b) => (b.disabled = false));
}
for (const x of document.querySelectorAll(".google"))
  x.onclick = () =>
    ingresar(async () => {
      const proveedor = new fb.GoogleAuthProvider();
      proveedor.setCustomParameters({ prompt: "select_account" });
      return (await fb.signInWithPopup(auth, proveedor)).user;
    });
$("fcrear").onsubmit = (e) => {
  e.preventDefault();
  const nombre = $("cnom").value.trim();
  if (!nombre) return avisar("Escribe tu nombre.");
  ingresar(async () => {
    const { user: u } = await fb.createUserWithEmailAndPassword(
      auth,
      $("ccor").value.trim(),
      $("ccla").value,
    );
    // La cuenta ya existe: si falla guardar el nombre, igual se entra.
    await fb.updateProfile(u, { displayName: nombre }).catch(() => {});
    return u;
  });
};
$("fentrar").onsubmit = (e) => {
  e.preventDefault();
  ingresar(
    async () =>
      (await fb.signInWithEmailAndPassword(auth, $("ecor").value.trim(), $("ecla").value)).user,
  );
};
$("olvido").onclick = async () => {
  const correo = $("ecor").value.trim();
  if (!correo || !$("ecor").checkValidity()) {
    avisar("Escribe tu correo arriba y vuelve a tocar aquí.");
    return $("ecor").focus();
  }
  if (!auth) return avisar("Conectando. Intenta de nuevo en unos segundos.");
  try {
    await fb.sendPasswordResetEmail(auth, correo);
  } catch (e) {
    if (e.code != "auth/user-not-found") return error(e);
  }
  avisar("Si ese correo tiene cuenta, te llegará un enlace para cambiar la contraseña.");
};
for (const x of document.querySelectorAll("[data-ver]"))
  x.onclick = () => {
    const c = $(x.dataset.ver),
      ver = c.type == "password";
    c.type = ver ? "text" : "password";
    x.textContent = ver ? "Ocultar" : "Mostrar";
  };
function revisarClave() {
  const bien = $("ccla").value.length >= 8;
  $("cayuda").className = bien ? "bien" : "";
  $("cayuda").textContent = bien ? "Listo, tiene 8 o más." : "Usa 8 caracteres o más.";
}
$("ccla").oninput = revisarClave;
$("salir2").onclick = async () => {
  if (me()?.uid && auth) {
    try {
      await fb.signOut(auth);
    } catch (e) {
      return error(e);
    }
  }
  persona = null;
  elegir(-1);
  abrir("bienvenida");
};
// Sin conexión con Firebase no se piden correos ni contraseñas.
for (const x of document.querySelectorAll(".falta")) x.hidden = !!GOOGLE_CONFIG;
for (const x of document.querySelectorAll(".puerta fieldset")) x.disabled = !GOOGLE_CONFIG;
paint();
conectar().catch(() => {});
