// Laboratorio de seguridad web (lógica pura, sin DOM).
// Una tienda ficticia con fallos típicos: inyección SQL, XSS, acceso a datos ajenos (IDOR)
// y contraseñas débiles. Nada de esto toca un servidor real.

export const USUARIOS = [
  { id: 1, usuario: "admin", clave: "Zq7!mR2#vL9$", rol: "administrador" },
  { id: 2, usuario: "maria", clave: "Primavera2026", rol: "cliente" },
  { id: 3, usuario: "estudiante", clave: "netlab123", rol: "cliente" },
];

// ---------- Inyección SQL ----------

export const consultaLogin = (u, p) => `SELECT * FROM usuarios WHERE usuario = '${u}' AND clave = '${p}'`;

// Evalúa la cláusula WHERE de la consulta armada a mano, como lo haría la base de datos.
// Soporta comparaciones con =, AND, OR, paréntesis y comentarios -- y #.
export function evaluarLogin(u, p, preparada = false) {
  const sql = consultaLogin(u, p);
  if (preparada) {
    const fila = USUARIOS.find((x) => x.usuario === u && x.clave === p);
    return { sql: "SELECT * FROM usuarios WHERE usuario = ? AND clave = ?", params: [u, p], filas: fila ? [fila] : [], preparada: true };
  }
  try {
    const where = sql.slice(sql.indexOf("WHERE") + 5);
    const toks = tokens(where);
    const filas = USUARIOS.filter((fila) => { const ps = { t: toks, i: 0 }; const v = expr(ps, fila); if (ps.i < ps.t.length) throw new Error("cerca de «" + ps.t[ps.i].v + "»"); return truthy(v); });
    return { sql, filas };
  } catch (e) {
    return { sql, filas: [], error: "Error de sintaxis SQL " + e.message };
  }
}

function tokens(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === "-" && s[i + 1] === "-") break;
    if (ch === "#") break;
    if (ch === "'") {
      let j = i + 1, v = "";
      while (j < s.length && s[j] !== "'") v += s[j++];
      if (j >= s.length) throw new Error("(comilla sin cerrar)");
      out.push({ k: "str", v }); i = j + 1; continue;
    }
    if (ch === "(" || ch === ")" || ch === "=" || ch === ";") { out.push({ k: ch, v: ch }); i++; continue; }
    if (ch === "<" && s[i + 1] === ">") { out.push({ k: "<>", v: "<>" }); i += 2; continue; }
    if (ch === "!" && s[i + 1] === "=") { out.push({ k: "<>", v: "!=" }); i += 2; continue; }
    const m = /^[A-Za-z_][A-Za-z_0-9]*|^\d+/.exec(s.slice(i));
    if (!m) throw new Error("cerca de «" + ch + "»");
    const w = m[0], W = w.toUpperCase();
    if (W === "AND" || W === "OR" || W === "NOT") out.push({ k: W, v: w });
    else if (/^\d/.test(w)) out.push({ k: "num", v: +w });
    else out.push({ k: "id", v: w });
    i += w.length;
  }
  while (out.length && out[out.length - 1].k === ";") out.pop();
  return out;
}
const truthy = (v) => !(v === false || v === 0 || v === "" || v == null);
function expr(ps, fila) { let v = termino(ps, fila); while (ps.t[ps.i]?.k === "OR") { ps.i++; const w = termino(ps, fila); v = truthy(v) || truthy(w); } return v; }
function termino(ps, fila) { let v = factor(ps, fila); while (ps.t[ps.i]?.k === "AND") { ps.i++; const w = factor(ps, fila); v = truthy(v) && truthy(w); } return v; }
function factor(ps, fila) {
  if (ps.t[ps.i]?.k === "NOT") { ps.i++; return !truthy(factor(ps, fila)); }
  const a = valor(ps, fila);
  const op = ps.t[ps.i]?.k;
  if (op === "=" || op === "<>") { ps.i++; const b = valor(ps, fila); const ig = String(a) === String(b); return op === "=" ? ig : !ig; }
  return a;
}
function valor(ps, fila) {
  const t = ps.t[ps.i++];
  if (!t) throw new Error("(la consulta termina antes de tiempo)");
  if (t.k === "(") { const v = expr(ps, fila); if (ps.t[ps.i++]?.k !== ")") throw new Error("(falta un paréntesis)"); return v; }
  if (t.k === "str" || t.k === "num") return t.v;
  if (t.k === "id") { if (!(t.v.toLowerCase() in fila)) throw new Error(`(columna desconocida «${t.v}»)`); return fila[t.v.toLowerCase()]; }
  throw new Error("cerca de «" + t.v + "»");
}

// ---------- XSS ----------

export const escaparHTML = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Analiza un comentario como lo pintaría la página. No ejecuta nada: dice qué se ejecutaría.
export function analizarComentario(texto, escapar = false) {
  const html = escapar ? escaparHTML(texto) : texto;
  if (escapar) return { html, ejecuta: false, motivo: "Los caracteres < > \" ' se convirtieron en texto: el navegador los muestra, pero no los interpreta como código." };
  const hallazgos = [];
  const sc = /<script\b[^>]*>([\s\S]*?)<\/script\s*>/i.exec(texto);
  if (sc) hallazgos.push({ tipo: "etiqueta <script>", codigo: sc[1].trim() || "(vacío)" });
  const ev = /<[a-z][^>]*\s(on[a-z]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(texto);
  if (ev) hallazgos.push({ tipo: `atributo ${ev[1]}`, codigo: (ev[3] ?? ev[4] ?? ev[5] ?? "").trim() });
  const js = /<a\b[^>]*href\s*=\s*["']?\s*javascript:([^"'>]*)/i.exec(texto);
  if (js) hallazgos.push({ tipo: "enlace javascript:", codigo: js[1].trim() });
  return { html, ejecuta: hallazgos.length > 0, hallazgos, motivo: hallazgos.length ? "La página pegó tu texto tal cual dentro del HTML, así que el navegador lo trató como código." : /</.test(texto) ? "Hay HTML, pero ninguna parte se ejecuta. Prueba con una etiqueta que corra código." : "Texto normal: no hay nada que el navegador interprete como código." };
}

// ---------- IDOR (referencia directa insegura a objetos) ----------

export const FACTURAS = {
  1001: { dueno: "estudiante", cliente: "Estudiante NetLab", total: "L 1,250.00", detalle: "Router de práctica y 2 cables de consola" },
  1002: { dueno: "maria", cliente: "María (otra clienta)", total: "L 18,400.00", detalle: "Laptop, tarjeta terminada en 4417, dirección de entrega en Tegucigalpa" },
  1003: { dueno: "admin", cliente: "Administración", total: "L 96,000.00", detalle: "Licencias anuales del sistema · nota interna: NETLAB{idor_cambia_el_numero}" },
};

export function pedirFactura(url, sesion = "estudiante", controlAcceso = false) {
  const m = /^\/api\/facturas\?id=(\d+)$/.exec(url.trim());
  if (!m) return { estado: 400, cuerpo: { error: "Petición no válida. Usa /api/facturas?id=NÚMERO" } };
  const f = FACTURAS[m[1]];
  if (!f) return { estado: 404, cuerpo: { error: "No existe esa factura" } };
  if (controlAcceso && f.dueno !== sesion) return { estado: 403, cuerpo: { error: "Prohibido: esta factura no es tuya" } };
  return { estado: 200, cuerpo: { id: +m[1], ...f }, ajena: f.dueno !== sesion };
}

// ---------- Contraseñas ----------

export const DICCIONARIO = ["123456", "password", "12345678", "qwerty", "111111", "abc123", "contraseña", "admin", "honduras", "honduras123", "catracho", "teamo", "iloveyou", "netlab123", "futbol", "olimpia", "motagua", "princesa", "dragon", "monkey", "Primavera2026", "verano2026", "123456789", "000000"];

// Entropía aproximada en bits según el alfabeto que usa la contraseña.
export function fuerza(clave) {
  let alfabeto = 0;
  if (/[a-zñ]/.test(clave)) alfabeto += 27;
  if (/[A-ZÑ]/.test(clave)) alfabeto += 27;
  if (/\d/.test(clave)) alfabeto += 10;
  if (/[^A-Za-zñÑ0-9]/.test(clave)) alfabeto += 33;
  const bits = clave.length ? Math.round(clave.length * Math.log2(Math.max(alfabeto, 1))) : 0;
  const enDiccionario = DICCIONARIO.some((d) => d.toLowerCase() === clave.toLowerCase());
  const patron = /^(.)\1+$/.test(clave) || /^(?:0?123456789|abcdef|qwerty)/i.test(clave);
  const efectiva = enDiccionario || patron ? Math.min(bits, 10) : bits;
  // Supone un atacante con 10 000 millones de intentos por segundo contra un hash rápido.
  const seg = Math.pow(2, efectiva) / 2 / 1e10;
  const nivel = efectiva < 28 ? 0 : efectiva < 40 ? 1 : efectiva < 60 ? 2 : efectiva < 80 ? 3 : 4;
  return { bits, efectiva, enDiccionario, seg, nivel, texto: ["Muy débil", "Débil", "Regular", "Fuerte", "Muy fuerte"][nivel], tiempo: tiempoLegible(seg) };
}

export function tiempoLegible(s) {
  if (s < 1) return "al instante";
  const u = [["siglos", 3.15e9], ["años", 3.15e7], ["días", 86400], ["horas", 3600], ["minutos", 60], ["segundos", 1]];
  for (const [n, v] of u) if (s >= v) { const x = s / v; return x > 1e6 ? "más de un millón de " + n : `${x < 10 ? x.toFixed(1).replace(".", ",") : Math.round(x).toLocaleString("es")} ${n}`; }
  return "al instante";
}

// SHA-256 en hexadecimal (navegador o Node 20+).
export async function sha256(t) {
  const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Hash filtrado de la cuenta de María (sin sal): el reto es encontrarlo con el diccionario.
export async function hashFiltrado() { return sha256("Primavera2026"); }

// Prueba el diccionario contra un hash, como haría un atacante tras una filtración.
export async function ataqueDiccionario(hash, lista = DICCIONARIO, sal = "") {
  const intentos = [];
  for (const w of lista) { const h = await sha256(sal + w); intentos.push([w, h.slice(0, 12)]); if (h === hash) return { encontrada: w, intentos }; }
  return { encontrada: null, intentos };
}

export const MISIONES = [
  { n: 1, titulo: "Entra como admin sin saber su contraseña", pista: "Escribe en el usuario: admin' -- (con un espacio al final). Las dos rayas comentan el resto de la consulta, incluida la parte de la contraseña." },
  { n: 2, titulo: "Activa la consulta preparada y comprueba que el truco ya no funciona", pista: "Marca «Usar consulta preparada» y repite lo mismo. Ahora tu texto viaja como dato, no como parte del código SQL." },
  { n: 3, titulo: "Haz que un comentario ejecute código (XSS)", pista: "Publica un comentario con <img src=x onerror=alert(1)> o con <script>alert(1)</script>." },
  { n: 4, titulo: "Activa el escapado y comprueba que el mismo comentario ya no se ejecuta", pista: "Marca «Escapar la salida» y publica otra vez el mismo comentario." },
  { n: 5, titulo: "Lee una factura que no es tuya cambiando el número (IDOR)", pista: "Tu factura es la 1001. Cambia la dirección a /api/facturas?id=1003 y pulsa Enviar." },
  { n: 6, titulo: "Activa el control de acceso y comprueba que ahora responde 403", pista: "Marca «Comprobar el dueño en el servidor» y pide de nuevo la factura 1003." },
  { n: 7, titulo: "Recupera la contraseña de María con el hash filtrado", pista: "Pulsa «Atacar con diccionario». Si una contraseña común está en la lista, su hash coincide." },
  { n: 8, titulo: "Crea una contraseña «Muy fuerte» que no esté en el diccionario", pista: "Usa una frase larga: por ejemplo cuatro palabras al azar con un número y un signo. La longitud pesa más que los símbolos." },
];
