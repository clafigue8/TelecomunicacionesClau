// Laboratorio de retos en terminal Linux (lógica pura, sin DOM).
// Un sistema de archivos simulado con banderas NETLAB{...} escondidas.
// Todo es ficticio: no ejecuta nada real.

const ME = "estudiante";

// Genera un registro largo de autenticación con la bandera escondida entre ruido.
function authLog() {
  const ips = ["10.0.5.23", "10.0.5.77", "203.0.113.45", "198.51.100.9", "10.0.5.12"];
  const usuarios = ["root", "admin", "estudiante", "soporte", "test", "oracle"];
  const out = [];
  for (let i = 0; i < 400; i++) {
    const h = String(8 + Math.floor(i / 40)).padStart(2, "0"), m = String((i * 7) % 60).padStart(2, "0"), s = String((i * 13) % 60).padStart(2, "0");
    const ip = ips[i % ips.length], u = usuarios[(i * 5) % usuarios.length];
    const ok = i % 9 === 0;
    out.push(`Dec 22 ${h}:${m}:${s} srv-web sshd[${1200 + i}]: ${ok ? "Accepted password" : "Failed password"} for ${u} from ${ip} port ${40000 + i} ssh2`);
    if (i === 287) out.push(`Dec 22 ${h}:${m}:${s} srv-web sshd[${1200 + i}]: note: NETLAB{grep_encuentra_la_aguja}`);
  }
  return out.join("\n");
}

const b64 = (t) => (typeof btoa === "function" ? btoa(t) : Buffer.from(t, "utf8").toString("base64"));
const deb64 = (t) => (typeof atob === "function" ? atob(t) : Buffer.from(t, "base64").toString("utf8"));

// Cada entrada: tipo d (carpeta) o f (archivo), dueño, permisos estilo ls y contenido.
function crearFS() {
  const F = (contenido, extra = {}) => ({ t: "f", dueno: ME, perm: "-rw-r--r--", c: contenido, ...extra });
  const D = (extra = {}) => ({ t: "d", dueno: "root", perm: "drwxr-xr-x", ...extra });
  return {
    "/": D(), "/home": D(), "/home/estudiante": D({ dueno: ME }),
    "/home/estudiante/LEEME.txt": F("Bienvenida al reto. Hay 7 banderas con la forma NETLAB{...}.\nEmpieza mirando bien tu carpeta: no todo se ve con un ls normal.\nEscribe help para ver los comandos."),
    "/home/estudiante/.bienvenida": F("Muy bien: los archivos que empiezan por punto están ocultos.\nBandera 1: NETLAB{los_puntos_esconden_cosas}\nPista para la 2: hay notas del administrador con espacios en el nombre."),
    "/home/estudiante/notas del admin.txt": F("Recordatorio: el respaldo viejo de la configuración quedó en algún lugar del sistema con extensión .bak\nBandera 2: NETLAB{comillas_para_los_espacios}"),
    "/home/estudiante/mensaje.b64": F(b64("Bandera 5: NETLAB{base64_no_es_cifrado}\nCodificar no es proteger: cualquiera puede revertirlo.")),
    "/var": D(), "/var/backups": D(), "/var/log": D(),
    "/var/backups/config.bak": F("# Respaldo de la configuración del servidor web\nDB_USER=webapp\nDB_PASS=Verano2026!\n# Bandera 3: NETLAB{find_lo_encuentra_todo}\n# Pista para la 4: alguien dejó una nota dentro del registro de accesos SSH (es largo).", { dueno: "root" }),
    "/var/log/auth.log": F(authLog(), { dueno: "root", perm: "-rw-r--r--" }),
    "/opt": D(),
    "/opt/secreto.txt": F("Bandera 6: NETLAB{sudo_mal_configurado}\nSi un usuario puede usar find como root, puede leer lo que quiera.", { dueno: "root", perm: "-rw-------" }),
    "/root": D({ perm: "drwx------" }),
    "/root/bandera.txt": F("Bandera 7: NETLAB{suid_es_poder_prestado}\nUn programa con SUID corre con los permisos de su dueño.", { dueno: "root", perm: "-rw-------" }),
    "/usr": D(), "/usr/bin": D(), "/usr/local": D(), "/usr/local/bin": D(),
    "/usr/bin/find": F("(binario)", { dueno: "root", perm: "-rwxr-xr-x", bin: true }),
    "/usr/bin/passwd": F("(binario)", { dueno: "root", perm: "-rwsr-xr-x", bin: true }),
    "/usr/local/bin/visor": F("(binario) visor <archivo>: muestra un archivo de texto.", { dueno: "root", perm: "-rwsr-xr-x", bin: true }),
    "/etc": D(),
    "/etc/passwd": F("root:x:0:0:root:/root:/bin/bash\nestudiante:x:1000:1000:Estudiante:/home/estudiante:/bin/bash\nwebapp:x:1001:1001::/var/www:/usr/sbin/nologin", { dueno: "root" }),
    "/etc/shadow": F("root:$6$...:19700:0:99999:7:::\nestudiante:$6$...:19700:0:99999:7:::", { dueno: "root", perm: "-rw-r-----" }),
    "/etc/sudoers": F("estudiante ALL=(root) NOPASSWD: /usr/bin/find", { dueno: "root", perm: "-r--r-----" }),
  };
}

export const BANDERAS = [
  { n: 1, flag: "NETLAB{los_puntos_esconden_cosas}", titulo: "Archivos ocultos", pista: "Prueba ls -a en tu carpeta. Los archivos que empiezan por punto no salen con un ls normal." },
  { n: 2, flag: "NETLAB{comillas_para_los_espacios}", titulo: "Nombres con espacios", pista: "Un nombre con espacios se escribe entre comillas: cat \"notas del admin.txt\"" },
  { n: 3, flag: "NETLAB{find_lo_encuentra_todo}", titulo: "Buscar archivos", pista: "find / -name \"*.bak\" busca en todo el sistema los archivos que terminan en .bak" },
  { n: 4, flag: "NETLAB{grep_encuentra_la_aguja}", titulo: "Buscar dentro de un registro", pista: "El registro /var/log/auth.log tiene más de 400 líneas. grep NETLAB /var/log/auth.log muestra solo las que contienen esa palabra." },
  { n: 5, flag: "NETLAB{base64_no_es_cifrado}", titulo: "Decodificar", pista: "El archivo mensaje.b64 está en Base64. Usa base64 -d mensaje.b64" },
  { n: 6, flag: "NETLAB{sudo_mal_configurado}", titulo: "Escalar con sudo", pista: "sudo -l dice qué puedes ejecutar como root. find tiene la opción -exec: sudo find /opt -name secreto.txt -exec cat {} \\;" },
  { n: 7, flag: "NETLAB{suid_es_poder_prestado}", titulo: "Programas con SUID", pista: "find / -perm -4000 lista los programas con SUID. Hay uno raro en /usr/local/bin que muestra archivos: pruébalo con /root/bandera.txt" },
];

export function crearReto() { return { cwd: "/home/estudiante", root: false, hist: [], hechas: [] }; }

const norm = (p) => { const out = []; for (const s of p.split("/")) { if (!s || s === ".") continue; if (s === "..") out.pop(); else out.push(s); } return "/" + out.join("/"); };
const ruta = (r, p) => (!p || p === "~" ? "/home/estudiante" : p.startsWith("~/") ? norm("/home/estudiante/" + p.slice(2)) : p.startsWith("/") ? norm(p) : norm(r.cwd + "/" + p));
const hijos = (FS, dir) => Object.keys(FS).filter((k) => k !== dir && k.startsWith(dir === "/" ? "/" : dir + "/") && !k.slice(dir === "/" ? 1 : dir.length + 1).includes("/")).sort();
const nombre = (p) => p.split("/").pop() || "/";
const puedeLeer = (r, e) => r.root || e.dueno === ME || e.perm[7] === "r";
const puedeEntrar = (r, e) => r.root || e.dueno === ME || e.perm[9] === "x";

// Divide una línea en palabras respetando comillas y la barra invertida.
export function partir(linea) {
  const out = []; let cur = "", q = null, hay = false;
  for (let i = 0; i < linea.length; i++) {
    const ch = linea[i];
    if (q) { if (ch === q) q = null; else cur += ch; continue; }
    if (ch === "\"" || ch === "'") { q = ch; hay = true; continue; }
    if (ch === "\\" && i + 1 < linea.length) { cur += linea[++i]; hay = true; continue; }
    if (/\s/.test(ch)) { if (cur || hay) out.push(cur); cur = ""; hay = false; continue; }
    cur += ch;
  }
  if (q) return null;
  if (cur || hay) out.push(cur);
  return out;
}

const comodin = (pat) => new RegExp("^" + pat.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$");

export const prompt = (r) => `${r.root ? "root" : ME}@netlab:${r.cwd === "/home/estudiante" ? "~" : r.cwd.replace(/^\/home\/estudiante/, "~")}${r.root ? "#" : "$"}`;

const AYUDA = `Comandos disponibles:
  ls [-a] [-l] [ruta]     lista archivos (-a muestra los ocultos, -l los permisos)
  cd <ruta>               cambia de carpeta (cd .. sube un nivel)
  pwd                     muestra la carpeta actual
  cat <archivo>           muestra un archivo
  head / tail [-n N] <a>  primeras o últimas líneas
  wc -l <archivo>         cuenta líneas
  grep [-i] [-n] <texto> <archivo>   busca texto dentro de un archivo
  find <ruta> [-name "patrón"] [-perm -4000] [-exec cmd {} \\;]
  base64 -d <archivo>     decodifica Base64
  whoami, id             quién eres
  sudo -l                 qué puedes ejecutar como root
  sudo <comando>          ejecuta como root (si te lo permiten)
  history, clear, exit
Cuando encuentres una bandera NETLAB{...}, escríbela en la casilla de banderas.`;

// Ejecuta un comando y devuelve el texto de salida ("\f" significa borrar la pantalla).
export function ejecutar(r, FS, linea) {
  linea = linea.trim();
  if (!linea) return "";
  r.hist.push(linea);
  return correr(r, FS, linea);
}

function correr(r, FS, linea) {
  const a = partir(linea);
  if (!a) return "bash: falta cerrar una comilla";
  let [cmd, ...args] = a;
  if (cmd === "/usr/local/bin/visor") cmd = "visor";
  if (cmd === "/usr/bin/find") cmd = "find";
  const leer = (p) => {
    const ab = ruta(r, p), e = FS[ab];
    if (!e) return { err: `${cmd}: ${p}: No existe el archivo o el directorio` };
    if (e.t === "d") return { err: `${cmd}: ${p}: Es un directorio` };
    if (!puedeLeer(r, e)) return { err: `${cmd}: ${p}: Permiso denegado` };
    return { txt: e.c, e, ab };
  };
  switch (cmd) {
    case "help": case "ayuda": return AYUDA;
    case "clear": return "\f";
    case "pwd": return r.cwd;
    case "whoami": return r.root ? "root" : ME;
    case "id": return r.root ? "uid=0(root) gid=0(root) grupos=0(root)" : "uid=1000(estudiante) gid=1000(estudiante) grupos=1000(estudiante)";
    case "history": return r.hist.map((h, i) => String(i + 1).padStart(4) + "  " + h).join("\n");
    case "echo": return args.join(" ");
    case "exit":
      if (r.root) { r.root = false; return "exit (vuelves a ser estudiante)"; }
      return "Para salir del laboratorio, usa el botón Volver.";
    case "cd": {
      const ab = ruta(r, args[0]), e = FS[ab];
      if (!e) return `bash: cd: ${args[0]}: No existe el archivo o el directorio`;
      if (e.t !== "d") return `bash: cd: ${args[0]}: No es un directorio`;
      if (!puedeEntrar(r, e)) return `bash: cd: ${args[0]}: Permiso denegado`;
      r.cwd = ab; return "";
    }
    case "ls": {
      const ops = args.filter((x) => x.startsWith("-")).join(""), rutas = args.filter((x) => !x.startsWith("-"));
      const todos = ops.includes("a"), largo = ops.includes("l");
      const ab = ruta(r, rutas[0] || "."), e = FS[ab];
      if (!e) return `ls: no se puede acceder a '${rutas[0]}': No existe el archivo o el directorio`;
      const fila = (p, n) => { const x = FS[p]; return largo ? `${x.perm} 1 ${x.dueno.padEnd(10)} ${x.dueno.padEnd(10)} ${String(x.t === "d" ? 4096 : (x.c || "").length).padStart(6)} dic 22 10:15 ${n}` : n; };
      if (e.t === "f") return fila(ab, rutas[0]);
      if (!puedeEntrar(r, e)) return `ls: no se puede abrir el directorio '${rutas[0] || ab}': Permiso denegado`;
      let lista = hijos(FS, ab).map((p) => [p, nombre(p)]);
      if (!todos) lista = lista.filter(([, n]) => !n.startsWith("."));
      const extra = todos ? [[ab, "."], [ab, ".."]] : [];
      const items = [...extra, ...lista].map(([p, n]) => fila(p, /\s/.test(n) && !largo ? `'${n}'` : n));
      return largo ? items.join("\n") : items.join("   ");
    }
    case "cat": {
      if (!args.length) return "cat: falta el nombre del archivo";
      return args.map((p) => { const x = leer(p); return x.err || x.txt; }).join("\n");
    }
    case "head": case "tail": {
      let n = 10; const rest = [];
      for (let i = 0; i < args.length; i++) { if (args[i] === "-n") n = +args[++i] || 10; else if (/^-\d+$/.test(args[i])) n = +args[i].slice(1); else rest.push(args[i]); }
      const x = leer(rest[0] || ""); if (x.err) return x.err;
      const ls = x.txt.split("\n"); return (cmd === "head" ? ls.slice(0, n) : ls.slice(-n)).join("\n");
    }
    case "wc": {
      const p = args.find((x) => !x.startsWith("-")); const x = leer(p || ""); if (x.err) return x.err;
      return `${x.txt.split("\n").length} ${p}`;
    }
    case "grep": {
      const ops = args.filter((x) => /^-[a-z]+$/.test(x)).join(""), rest = args.filter((x) => !/^-[a-z]+$/.test(x));
      if (rest.length < 2) return "Uso: grep [-i] [-n] <texto> <archivo>";
      const [pat, p] = rest, x = leer(p); if (x.err) return x.err;
      const re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), ops.includes("i") ? "i" : "");
      const res = x.txt.split("\n").map((l, i) => [l, i + 1]).filter(([l]) => re.test(l));
      return res.length ? res.map(([l, i]) => (ops.includes("n") ? i + ":" : "") + l).join("\n") : "";
    }
    case "base64": {
      if (args[0] !== "-d" && args[0] !== "--decode") return "Este laboratorio solo decodifica: base64 -d <archivo>";
      const x = leer(args[1] || ""); if (x.err) return x.err;
      try { return deb64(x.txt.trim()); } catch { return "base64: entrada no válida"; }
    }
    case "file": {
      const ab = ruta(r, args[0] || ""), e = FS[ab]; if (!e) return `${args[0]}: no existe`;
      return `${args[0]}: ${e.t === "d" ? "directory" : e.bin ? "ELF 64-bit LSB executable" + (e.perm[3] === "s" ? ", setuid" : "") : /^[A-Za-z0-9+/=\s]+$/.test(e.c) && e.c.length > 20 ? "ASCII text (parece Base64)" : "ASCII text"}`;
    }
    case "find": return find(r, FS, args);
    case "visor": {
      if (!args[0]) return "Uso: visor <archivo>";
      const ab = ruta(r, args[0]), e = FS[ab];
      if (!e) return `visor: ${args[0]}: no existe`;
      if (e.t === "d") return `visor: ${args[0]}: es un directorio`;
      return e.c; // corre como root gracias al bit SUID
    }
    case "sudo": {
      if (!args.length) return "uso: sudo -l | sudo <comando>";
      if (args[0] === "-l") return "El usuario estudiante puede ejecutar los siguientes comandos en netlab:\n    (root) NOPASSWD: /usr/bin/find";
      if (r.root) return correr(r, FS, args.map((x) => (/[\s;]/.test(x) ? JSON.stringify(x) : x)).join(" "));
      if (args[0] !== "find" && args[0] !== "/usr/bin/find") return `Lo siento, el usuario estudiante no tiene permiso para ejecutar '${args.join(" ")}' como root en netlab.`;
      r.root = true;
      const out = find(r, FS, args.slice(1), true);
      if (!r.shell) r.root = false;
      delete r.shell;
      return out;
    }
    case "su": return "su: Fallo de autenticación (no conoces la contraseña de root)";
    case "rm": case "mv": case "cp": case "chmod": case "nano": case "vim": case "vi": return `${cmd}: en este reto no hace falta modificar archivos. Solo mira y busca.`;
    default: return `${cmd}: no se encontró la orden. Escribe help para ver la lista.`;
  }
}

function find(r, FS, args, comoRoot = false) {
  let i = 0; const inicio = args[0] && !args[0].startsWith("-") ? args[i++] : ".";
  let pat = null, perm = false, tipo = null, exec = null;
  for (; i < args.length; i++) {
    const x = args[i];
    if (x === "-name" || x === "-iname") pat = comodin(args[++i] || "*");
    else if (x === "-perm") { const v = args[++i]; perm = v === "-4000" || v === "-u=s" || v === "/4000"; }
    else if (x === "-type") tipo = args[++i];
    else if (x === "-exec") { const j = args.indexOf(";", i); exec = args.slice(i + 1, j < 0 ? undefined : j); i = j < 0 ? args.length : j; }
    else if (x === "2>/dev/null") continue;
    else return `find: predicado desconocido '${x}'`;
  }
  const base = ruta(r, inicio);
  if (!FS[base]) return `find: '${inicio}': No existe el archivo o el directorio`;
  const errores = [], res = [];
  const recorrer = (p) => {
    const e = FS[p];
    if (e.t === "d" && p !== base && !puedeEntrar(r, e)) { errores.push(`find: '${p}': Permiso denegado`); return; }
    const ok = (!pat || pat.test(nombre(p))) && (!perm || e.perm[3] === "s") && (!tipo || tipo === e.t);
    if (ok) res.push(p);
    if (e.t === "d") { if (p !== base || puedeEntrar(r, e)) hijos(FS, p).forEach(recorrer); else errores.push(`find: '${p}': Permiso denegado`); }
  };
  recorrer(base);
  if (exec) {
    if (exec[0] === "/bin/sh" || exec[0] === "/bin/bash" || exec[0] === "sh" || exec[0] === "bash") {
      if (!comoRoot) return "$ (se abre una shell como estudiante: no ganas nada)";
      r.shell = true;
      return "# Se abrió una shell como root. Escribe whoami para comprobarlo y exit para volver.";
    }
    if (!["cat", "head", "tail", "wc", "ls"].includes(exec[0])) return `find: -exec: en este reto solo puedes usar cat, head, tail, wc o ls`;
    return res.slice(0, 20).map((p) => correr(r, FS, exec.map((x) => (x === "{}" ? JSON.stringify(p) : x)).join(" "))).join("\n");
  }
  const salida = res.map((p) => (inicio.startsWith("/") ? p : "." + p.slice(base.length) || "."));
  return [...salida, ...errores.slice(0, 4)].join("\n");
}

export function comprobarBandera(r, texto) {
  const t = texto.trim();
  const b = BANDERAS.find((x) => x.flag === t);
  if (!b) return { ok: false, msg: /^NETLAB\{.*\}$/.test(t) ? "Esa bandera no es correcta. Revisa que esté copiada completa." : "Las banderas tienen la forma NETLAB{...}." };
  if (r.hechas.includes(b.n)) return { ok: true, repetida: true, n: b.n, msg: `Ya tenías la bandera ${b.n}.` };
  r.hechas.push(b.n);
  return { ok: true, n: b.n, msg: `✓ Bandera ${b.n} · ${b.titulo}. Te faltan ${BANDERAS.length - r.hechas.length}.` };
}

export const crearSistema = crearFS;
