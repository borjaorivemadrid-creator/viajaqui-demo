// Datos de la demo: recorridos, horarios, coordenadas y avisos.
// Para cambiar horarios o paraderos, edita solo este archivo.
// Horario: [primer bus, último bus, frecuencia en min, frecuencia fuera de punta (opcional)]
// y cada lista va en orden: lunes a viernes, sábado, domingo o festivo.

// Cada paradero: [nombre, latitud, longitud], en el orden en que pasa el bus. En las dos
// direcciones el bus entra a Chamisero, da la vuelta y sale, por eso algunos se repiten.
const ENTRADA_CHAMISERO = [
  ["Tottus Chamisero", -33.305402, -70.664886],
  ["Alianza Francesa", -33.319249, -70.651331],
  ["Jumbo", -33.322461, -70.646979],
  ["Parque Chamisero", -33.324437, -70.634083],
];
const SALIDA_CHAMISERO = [
  ["Jumbo", -33.321467, -70.647113],
  ["Alianza Francesa", -33.319686, -70.649963],
  ["Tottus Chamisero", -33.30521, -70.664556],
];
const LIBERTADORES = [
  ["Arauco Outlet", -33.3291519, -70.6990143],
  ["El Alba 1", -33.303081, -70.682714],
  ["El Alba 3", -33.3035804, -70.6690542],
];
// Los mismos, al revés: el outlet va al frente, en la otra calzada de la autopista (estimado).
const HACIA_LIBERTADORES = [
  ["El Alba 3", -33.3035804, -70.6690542],
  ["El Alba 1", -33.303081, -70.682714],
  ["Arauco Outlet", -33.329302, -70.699178],
];
const PIEDRA_ROJA = [
  ["Clínica Alemana", -33.2866288, -70.6528804],
  ["Copec", -33.2837862, -70.6518581],
  ["Hacienda de Chicureo", -33.2833385, -70.6432191],
  ["Laguna Piedra Roja", -33.2797984, -70.6290018],
  ["Los Portones", -33.2602024, -70.6264647],
  ["La Fuente", -33.2589803, -70.6266712],
  ["Canquén", -33.258637, -70.642875],
];
// Los mismos, de vuelta: donde la avenida tiene dos calzadas, van al frente (ubicación estimada).
const DESDE_PIEDRA_ROJA = [
  ["Canquén", -33.258637, -70.642875],
  ["La Fuente", -33.2589803, -70.6266712],
  ["Los Portones", -33.260248, -70.626721],
  ["Laguna Piedra Roja", -33.279532, -70.628875],
  ["Hacienda de Chicureo", -33.282955, -70.643391],
  ["Copec", -33.283507, -70.651849],
  ["Clínica Alemana", -33.286636, -70.65306],
];
const R = [
  {
    n: "R232",
    // Direcciones: 1 es hacia Piedra Roja y 0 es la misma ruta al revés.
    sentidos: {
      1: {
        hacia: "Piedra Roja",
        paraderos: [...LIBERTADORES, ...ENTRADA_CHAMISERO, ...SALIDA_CHAMISERO, ...PIEDRA_ROJA],
        horario: [
          ["06:00", "21:00", 30, 60],
          ["06:35", "18:50", 120],
          ["07:35", "19:35", 120],
        ],
      },
      0: {
        hacia: "Los Libertadores",
        paraderos: [
          ...DESDE_PIEDRA_ROJA,
          ...ENTRADA_CHAMISERO,
          ...SALIDA_CHAMISERO,
          ...HACIA_LIBERTADORES,
        ],
        horario: [
          ["06:00", "20:35", 45],
          ["07:35", "20:35", 60],
          ["08:35", "20:15", 60],
        ],
      },
    },
  },
];
const D = ["Lunes a viernes", "Sábado", "Domingo o festivo"];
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
