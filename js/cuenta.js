// Cuentas: iniciar sesión o crear cuenta con Google, invitados y perfil.
// El saldo de cada cuenta se guarda solo en este navegador.

const KEY = "viajaqui-demo";
let db = { cur: -1, p: [] };
try {
  const g = JSON.parse(localStorage.getItem(KEY));
  if (g && g.p) db = g;
  else if (g && g.user) db = { cur: 0, p: [{ n: g.user, bal: g.bal || 0, hist: g.hist || [] }] };
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch (e) {}
};
// Usuario de Google conectado (o null). Cada cuenta de Google se reconoce por su "uid".
let google = null;
const me = () => db.p[db.cur];
function paint() {
  const p = me();
  user = p ? p.n : "";
  greet();
  $("yo").textContent = p ? p.n.split(" ")[0] : "Ingresar";
  $("login").hidden = !!p;
  $("wallet").hidden = !p;
  $("hola").textContent = $("hola2").textContent = p
    ? "Saldo de prueba de " + p.n
    : "Inicia sesión o entra como invitado en Perfil.";
  $("bal").textContent = $("bal2").textContent = p ? fmt(p.bal) : "";
  $("hist").replaceChildren(
    ...(p && p.hist.length
      ? p.hist.map(([w, v, d]) => el("article", `${fmt(v)} · ${w} · ${d}`))
      : [el("p", "Aún no hay movimientos.")]),
  );
  $("acceso").hidden = !!p;
  $("cuenta").hidden = !p;
  $("cnombre").textContent = p ? p.n : "";
  $("cdetalle").textContent = !p
    ? ""
    : p.uid
      ? google?.email || "Cuenta de Google"
      : "Invitado en este celular";
  $("cfoto").hidden = !(p?.uid && google?.photoURL);
  if (!$("cfoto").hidden) $("cfoto").src = google.photoURL;
  const invitados = db.p.map((q, i) => [q, i]).filter(([q]) => !q.uid);
  $("lista").replaceChildren(
    ...invitados.map(([q, i]) => {
      const b = el("button", "Entrar como " + q.n);
      b.type = "button";
      b.onclick = () => {
        elegir(i);
      };
      return b;
    }),
  );
}
function elegir(i) {
  db.cur = i;
  $("rec").hidden = true;
  $("msg").textContent = $("amsg").textContent = "";
  save();
  paint();
}
$("invitado").onclick = () => {
  const n = $("nom").value.trim();
  if (!n) return $("nom").focus();
  let i = db.p.findIndex((q) => !q.uid && q.n == n);
  if (i < 0) i = db.p.push({ n, bal: 0, hist: [] }) - 1;
  $("nom").value = "";
  elegir(i);
};

// Pestañas "Iniciar sesión" y "Crear cuenta". Google usa el mismo ingreso para ambas.
let modo = "entrar";
function elegirModo(m) {
  modo = m;
  $("tentrar").setAttribute("aria-pressed", m == "entrar");
  $("tcrear").setAttribute("aria-pressed", m == "crear");
  $("atitulo").textContent = m == "entrar" ? "Hola de nuevo" : "Crea tu cuenta";
  $("atexto").textContent =
    m == "entrar"
      ? "Entra con la cuenta de Google que ya usaste aquí."
      : "Usa tu cuenta de Google. No tienes que inventar otra contraseña.";
  $("amsg").textContent = "";
}
$("tentrar").onclick = () => elegirModo("entrar");
$("tcrear").onclick = () => elegirModo("crear");
elegirModo("entrar");

const ERRORES = {
  "auth/popup-closed-by-user": "Cerraste la ventana de Google antes de terminar.",
  "auth/cancelled-popup-request": "Cerraste la ventana de Google antes de terminar.",
  "auth/popup-blocked": "Tu navegador bloqueó la ventana de Google. Permítela e intenta de nuevo.",
  "auth/network-request-failed": "No hay conexión. Revisa tu internet e intenta de nuevo.",
  "auth/unauthorized-domain": "Falta autorizar esta página en Firebase (dominios autorizados).",
  "auth/operation-not-allowed": "Falta activar Google en Firebase (Authentication).",
};
// Firebase se carga al abrir la app: si se cargara al tocar el botón, el celular podría
// bloquear la ventana de Google.
let fb = null,
  auth = null;
function entrarGoogle(u) {
  google = u;
  const n = u.displayName || "Usuario";
  let i = db.p.findIndex((q) => q.uid == u.uid);
  if (i < 0) i = db.p.push({ n, uid: u.uid, bal: 0, hist: [] }) - 1;
  db.p[i].n = n;
  elegir(i);
}
async function conectarGoogle() {
  if (!GOOGLE_CONFIG || auth) return;
  fb = await import("./vendor/firebase.js");
  auth = fb.getAuth(fb.initializeApp(GOOGLE_CONFIG));
  auth.languageCode = "es";
  fb.onAuthStateChanged(auth, (u) => {
    if (u) return google?.uid == u.uid || entrarGoogle(u);
    google = null;
    if (me()?.uid) elegir(-1);
  });
}
$("google").onclick = async () => {
  const aviso = (t) => ($("amsg").textContent = t);
  if (!GOOGLE_CONFIG)
    return aviso("El ingreso con Google aún no está conectado. Por ahora, entra como invitado.");
  if (!auth) {
    aviso("Conectando con Google. Toca el botón de nuevo en unos segundos.");
    return conectarGoogle().catch(() => aviso(ERRORES["auth/network-request-failed"]));
  }
  $("google").disabled = true;
  aviso("");
  try {
    const proveedor = new fb.GoogleAuthProvider();
    proveedor.setCustomParameters({ prompt: "select_account" });
    const r = await fb.signInWithPopup(auth, proveedor),
      nueva = fb.getAdditionalUserInfo(r)?.isNewUser;
    entrarGoogle(r.user);
    $("cmsg").textContent = nueva
      ? "Tu cuenta quedó creada."
      : modo == "crear"
        ? "Ya tenías cuenta, así que iniciamos tu sesión."
        : "Sesión iniciada.";
  } catch (e) {
    aviso(ERRORES[e.code] || "No se pudo entrar con Google. Intenta de nuevo.");
  }
  $("google").disabled = false;
};
async function salir() {
  $("cmsg").textContent = "";
  if (me()?.uid && auth) {
    try {
      await fb.signOut(auth);
    } catch (e) {
      return ($("cmsg").textContent = "No se pudo cerrar la sesión. Intenta de nuevo.");
    }
  }
  google = null;
  elegir(-1);
}
$("salir").onclick = $("salir2").onclick = salir;
$("ircrear").onclick = () => {
  elegirModo("crear");
  abrir("perfil");
};
$("irentrar").onclick = () => {
  elegirModo("entrar");
  abrir("perfil");
};
paint();
conectarGoogle().catch(() => {});
