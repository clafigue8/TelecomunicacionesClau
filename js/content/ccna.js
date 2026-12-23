// Mapa del temario del examen CCNA 200-301 v2.0 (vigente desde el 3 de febrero de 2027) a los módulos de la app.
// Fuente: «CCNA 200-301 v2.0 Exam Topics», Cisco Learning Network. CCNA y Cisco son marcas de Cisco Systems, Inc.;
// esta app no está afiliada ni aprobada por Cisco.
export const CCNA_DOMINIOS = [
  { n: 1, nombre: "Infraestructura y conectividad de red", en: "Network Infrastructure and Connectivity", peso: 25 },
  { n: 2, nombre: "Switching y acceso a la red", en: "Switching and Network Access", peso: 25 },
  { n: 3, nombre: "Enrutamiento IP", en: "IP Routing", peso: 20 },
  { n: 4, nombre: "Servicios de red y seguridad", en: "Network Services and Security", peso: 20 },
  { n: 5, nombre: "IA, operación y gestión de la red", en: "AI, and Network Operations and Management", peso: 10 },
];

// Dominio principal de cada módulo que entra en el examen (los de la fase 7 y los de redes de fases anteriores).
export const CCNA_MODULOS = {
  m21: 1, m34: 1, m41: 1, m47: 1,
  m20: 2, m38: 2, m39: 2, m40: 2,
  m22: 3, m37: 3, m42: 3, m43: 3,
  m24: 4, m31: 4, m44: 4, m45: 4, m46: 4,
  m30: 5, m35: 5, m48: 5,
};

export const AVISO_MARCAS = "Esta app es un material de estudio independiente: no está afiliada, patrocinada ni aprobada por Cisco Systems. CCNA y Cisco son marcas de Cisco Systems, Inc.";

// Reparte n preguntas entre los dominios según su peso (20 → 5, 5, 4, 4, 2).
export function cupoCCNA(n) {
  const c = CCNA_DOMINIOS.map((d) => [d.n, Math.floor((n * d.peso) / 100)]);
  let resto = n - c.reduce((s, [, k]) => s + k, 0);
  for (let i = 0; resto > 0; i = (i + 1) % c.length, resto--) c[i][1]++;
  return c;
}
