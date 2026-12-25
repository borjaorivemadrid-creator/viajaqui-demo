// Datos de la demo: recorridos, horarios, coordenadas y avisos.
// Para cambiar horarios o paraderos, edita solo este archivo.
// Horario: [primer bus, último bus, frecuencia en min, frecuencia fuera de punta (opcional)]
// y cada lista va en orden: lunes a viernes, sábado, domingo o festivo.

const base = ["Los Libertadores", "Outlet Buenaventura", "Parque Industrial Los Libertadores"];
const R = [
  {
    n: "R232",
    end: "Parque Chamisero",
    stops: ["Tottus Chamisero", "Alianza Francesa", "Jumbo", "Parque Chamisero"],
    out: [
      ["06:00", "21:00", 30, 60],
      ["06:35", "18:50", 120],
      ["07:35", "19:35", 120],
    ],
    back: [
      ["06:00", "20:35", 45],
      ["07:35", "20:35", 60],
      ["08:35", "20:15", 60],
    ],
  },
];
const D = ["Lunes a viernes", "Sábado", "Domingo o festivo"];
// Coordenadas por sentido: ida (hacia Parque Chamisero) y vuelta (hacia Tottus).
const P = {
  "Tottus Chamisero": [-33.305402, -70.664886],
  "Alianza Francesa": [-33.319249, -70.651331],
  Jumbo: [-33.322461, -70.646979],
  "Parque Chamisero": [-33.324437, -70.634083],
};
const V = {
  "Tottus Chamisero": [-33.30521, -70.664556],
  "Alianza Francesa": [-33.319686, -70.649963],
  Jumbo: [-33.321467, -70.647113],
  "Parque Chamisero": [-33.32395, -70.634384],
};
const AVISOS = [
  [
    "R232",
    "Desvío temporal",
    "Trabajos en la vía: algunos paraderos podrían cambiar.",
    "23/12/2026 · 08:45",
  ],
  ["R230", "Atraso estimado", "Salidas con 10 minutos de retraso.", "23/12/2026 · 07:20"],
  [
    "General",
    "Horario de festivo",
    "El 25 de diciembre revisa el horario de festivos.",
    "22/12/2026 · 18:00",
  ],
  ["R232", "Alta demanda", "Buses con mayor ocupación en hora punta.", "22/12/2026 · 07:55"],
  [
    "R230",
    "Paradero provisorio",
    "El paradero Esmeralda se traslada unos metros.",
    "21/12/2026 · 12:10",
  ],
  [
    "R232",
    "Servicio normalizado",
    "El recorrido vuelve a su trazado habitual.",
    "20/12/2026 · 16:30",
  ],
  ["General", "Recuerda tu saldo", "Revisa tu saldo antes de subir.", "19/12/2026 · 09:00"],
];
