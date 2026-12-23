// TeleClau · lógica de la interfaz. Sitio estático: todo el progreso vive en localStorage.
import { MODULOS } from "./content/temario.js";
import { GLOSARIO, CATEGORIAS } from "./content/glosario.js";
import { PROBLEMAS, comprobar } from "./content/problemas.js";
import { FASES, DATOS, RECURSOS } from "./content/extras.js";
import { CCNA_DOMINIOS, CCNA_MODULOS, AVISO_MARCAS, cupoCCNA } from "./content/ccna.js";
import { LABS_A } from "./labs-a.js";
import { LABS_B } from "./labs-b.js";
import { LABS_C } from "./labs-c.js";
import { h, alRedimensionar } from "./labkit.js";
import * as E from "./engine.js";
import { rng } from "./dsp.js";
import { ask, getKey, setKey, errorText, MODEL } from "./claude.js";

const LABS = [...LABS_A, ...LABS_B, ...LABS_C];
const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const modById = (id) => MODULOS.find((m) => m.id === id);
const labById = (id) => LABS.find((l) => l.id === id);
const BANCO = MODULOS.flatMap((m) => m.quiz.map((q, i) => ({ ...q, mod: m.id, key: `q:${m.id}:${i}` })));
// El diagnóstico usa solo las preguntas con dificultad calibrada (las incorporadas de Telecomall llevan nodiag).
const BANCO_DIAG = BANCO.filter((q) => !q.nodiag);
const N_QUIZ = 8;
const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ===================== Estado ===================== */
const KEY = "teleclau:v1";
const BASE = { xp: 0, racha: 0, ultimoDia: null, mejorRacha: 0, minutos: 0, hechos: {}, quiz: {}, srs: {}, diag: null, labs: [], resueltos: 0, cat: "Todas", dir: "termino", tema: "auto", actividad: {}, tutor: [], examenes: [], modoTutor: "profe", dias: {}, letra: "m" };
let S = load();
migrarTelecomall();
/* Telecomall se fusionó en TeleClau: la primera vez se suma su XP, se copia su clave de API y sus temas leídos. */
function migrarTelecomall() {
  if (S.migradoTA) return;
  S.migradoTA = true;
  try {
    const ta = JSON.parse(localStorage.getItem("telecomall:v1") || "null");
    if (ta && ta.xp > 0) { S.xp += ta.xp; S.migradoXP = ta.xp; }
    const MAPA = { sistemas: "m01", senales: "m02", decibelios: "m03", ruido: "m04", capacidad: "m11", "mod-analogica": "m06", muestreo: "m08", "mod-digital": "m10", codificacion: "m12", multiplex: "m13", guiados: "m33", fibra: "m18", antenas: "m16", propagacion: "m17", espectro: "m32", osi: "m19", ethernet: "m20", ip: "m21", enrutamiento: "m22", transporte: "m23", telefonia: "m25", acceso: "m28", moviles: "m26", inalambricas: "m34", satelite: "m27", seguridad: "m31", gestion: "m35", sdn: "m30", tendencias: "m36" };
    for (const k of Object.keys(S.dias || {})) if (k.startsWith("ta:")) { const id = MAPA[k.slice(3)]; if (id) S.dias["tc:" + id] = S.dias[k]; delete S.dias[k]; }
    if (!localStorage.getItem("teleclau:apikey") && localStorage.getItem("telecomall:apikey")) localStorage.setItem("teleclau:apikey", localStorage.getItem("telecomall:apikey"));
  } catch { /* sin datos previos */ }
  save();
}
function load() {
  try { return { ...BASE, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...BASE }; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* almacenamiento lleno o bloqueado */ } }
function ganar(xp) {
  S.xp += xp;
  Object.assign(S, E.actualizarRacha(S));
  const d = E.hoy(); S.actividad[d] = (S.actividad[d] || 0) + xp;
  save(); stats();
  if (xp > 0) toast(`+${xp} XP`);
}
let toastT;
function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.hidden = false; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => { t.classList.remove("on"); t.hidden = true; }, 1600);
}

// Minutos de estudio: cuenta mientras la pestaña está visible y hubo actividad reciente.
let ultimaAct = Date.now();
["pointerdown", "keydown", "scroll"].forEach((e) => addEventListener(e, () => (ultimaAct = Date.now()), { passive: true }));
setInterval(() => { if (document.visibilityState === "visible" && Date.now() - ultimaAct < 120000) { S.minutos++; save(); stats(); } }, 60000);

/* ===================== Tema ===================== */
function aplicarTema() {
  if (S.tema === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", S.tema);
  document.documentElement.setAttribute("data-letra", S.letra || "m");
}

/* ===================== Cabecera ===================== */
const pctRuta = () => Math.round((100 * Object.keys(S.hechos).length) / MODULOS.length);
function stats() {
  $("xp").textContent = S.xp.toLocaleString("es");
  $("streak").textContent = S.racha && S.ultimoDia >= E.hoy() - 1 ? S.racha : 0;
  $("planpct").textContent = pctRuta() + "%";
  $("lvl").textContent = S.diag ? E.NIVELES[S.diag.nivel - 1].nombre : "—";
  const r = $("ruler"); r.innerHTML = ""; r.style.gridTemplateColumns = `repeat(${FASES.length},1fr)`;
  for (const f of FASES) {
    const ms = MODULOS.filter((m) => m.fase === f.n), hechos = ms.filter((m) => S.hechos[m.id]).length;
    r.append(h("a", { href: "#ruta", cls: "fase-chip" + (hechos === ms.length ? " done" : hechos ? " now" : ""), title: `${f.nombre}: ${hechos}/${ms.length}` }, [h("span", { text: "F" + f.n }), h("i", { style: `width:${(100 * hechos) / ms.length}%` })]));
  }
  const due = pendientes().length;
  const a = document.querySelector('#tabs a[href="#practica"]');
  if (a) a.textContent = due ? `Práctica (${due})` : "Práctica";
}

/* ===================== Router ===================== */
const VISTAS = ["inicio", "temario", "ficha", "ruta", "modulo", "diagnostico", "lab", "practica", "examen", "tarjetas", "formulas", "tutor", "recursos", "ajustes"];
let limpiar = [];
function ruta() {
  limpiar.forEach((f) => f()); limpiar = [];
  const [v, arg] = (location.hash.slice(1) || "temario").split("/");
  const vista = VISTAS.includes(v) ? v : "temario";
  document.querySelectorAll("section.view").forEach((s) => (s.hidden = s.id !== "v-" + vista));
  document.querySelectorAll("#tabs a").forEach((a) => { const t = a.getAttribute("href").slice(1); t === (vista === "modulo" ? "ruta" : vista === "ficha" ? "temario" : vista) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  ({ inicio: vInicio, temario: vTemario, ficha: () => vFicha(arg), ruta: vRuta, modulo: () => vModulo(arg), diagnostico: vDiag, lab: () => vLab(arg), practica: vPractica, examen: () => vExamen(arg), tarjetas: vTarjetas, formulas: vFormulas, tutor: vTutor, recursos: vRecursos, ajustes: vAjustes })[vista]();
  const act = document.querySelector("#tabs a[aria-current]"); if (act) act.scrollIntoView({ block: "nearest", inline: "center" });
  scrollTo(0, 0);
}
addEventListener("hashchange", ruta);

/* ===================== Inicio ===================== */
function siguienteModulo() { return MODULOS.find((m) => !S.hechos[m.id]) || null; }
function vInicio() {
  const box = $("v-inicio"); box.innerHTML = "";
  const hora = new Date().getHours(), saludo = hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches";
  const dato = DATOS[E.hoy() % DATOS.length], sig = siguienteModulo(), due = pendientes().length;
  box.append(
    h("div", { cls: "panel hello" }, [
      h("span", { cls: "label", text: new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }) }),
      h("h2", { text: saludo + " 👋" }),
      h("p", { cls: "quote", html: "<b>¿Sabías que…?</b> " + dato }),
    ]),
    !S.diag ? h("div", { cls: "panel cta" }, [h("h3", { text: "Empieza por el diagnóstico" }), h("p", { cls: "intro", text: "Un test adaptativo de 10 a 18 preguntas que estima tu nivel en telecomunicaciones y te dice por qué módulos empezar." }), h("div", { cls: "row" }, [h("a", { cls: "btn", href: "#diagnostico", text: "Hacer el diagnóstico" }), h("a", { cls: "btn ghost", href: "#modulo/m01", text: "Saltar y empezar por el módulo 1" })])]) : null,
    h("div", { cls: "cards3" }, [
      h("a", { cls: "panel big", href: sig ? "#modulo/" + sig.id : "#ruta" }, [h("span", { cls: "label", text: "Sigue la ruta" }), h("b", { text: sig ? `${sig.icono} ${sig.titulo}` : "¡Ruta completada! 🎓" }), h("small", { text: sig ? `Fase ${sig.fase} · módulo ${sig.num} de ${MODULOS.length}` : "Repasa o explora los laboratorios" })]),
      h("a", { cls: "panel big", href: "#practica" }, [h("span", { cls: "label", text: "Repaso espaciado" }), h("b", { text: due ? `${due} pendiente${due > 1 ? "s" : ""} hoy` : "Al día ✨" }), h("small", { text: "Preguntas y problemas que fallaste vuelven justo antes de olvidarlos." })]),
      h("a", { cls: "panel big", href: "#lab" }, [h("span", { cls: "label", text: "Laboratorio" }), h("b", { text: `${LABS.length} simuladores` }), h("small", { text: "Modulación, antenas, fibra, subredes, Dijkstra, TCP…" })]),
      h("a", { cls: "panel big", href: "#examen/ccna" }, [h("span", { cls: "label", text: "Simulacro de redes" }), h("b", { text: "Examen por dominios" }), h("small", { text: "Preguntas repartidas como los temas del examen CCNA 200-301 v2.0 (desde el 3 de febrero de 2027)." })]),
    ]),
  );
  // Problema del día
  const gens = PROBLEMAS, d = E.hoy(), pg = gens[d % gens.length], prob = pg.gen(rng(d));
  const pd = h("div", { cls: "panel" }, [h("span", { cls: "label", text: "Problema del día · " + modById(pg.mod).titulo }), h("h3", { text: pg.titulo })]);
  pd.append(problemaUI(pg, prob, () => {}, { clave: "dia:" + d }));
  box.append(pd);
  // Progreso por fase
  const prog = h("div", { cls: "panel", style: "display:grid;gap:12px" }, [h("h3", { text: "Tu progreso" }),
    h("div", { cls: "scores" }, [kpi("Módulos", `${Object.keys(S.hechos).length}/${MODULOS.length}`), kpi("Problemas resueltos", S.resueltos), kpi("Tiempo de estudio", horas(S.minutos)), kpi("Mejor racha", (S.mejorRacha || 0) + " días")])]);
  for (const f of FASES) {
    const ms = MODULOS.filter((m) => m.fase === f.n), k = ms.filter((m) => S.hechos[m.id]).length;
    prog.append(h("div", { cls: "barrow" }, [h("span", { text: `F${f.n} · ${f.nombre}` }), h("div", { cls: "progress" }, [h("i", { style: `width:${(100 * k) / ms.length}%` })]), h("small", { text: `${k}/${ms.length}` })]));
  }
  prog.append(actividadSemana());
  box.append(prog);
}
const kpi = (k, v) => h("div", { cls: "kpi" }, [h("span", { cls: "label", text: k }), h("b", { text: String(v) })]);
const horas = (min) => (min < 60 ? min + " min" : Math.floor(min / 60) + " h " + (min % 60) + " min");
function actividadSemana() {
  const d = E.hoy(), dias = Array.from({ length: 14 }, (_, i) => d - 13 + i), max = Math.max(20, ...dias.map((x) => S.actividad[x] || 0));
  return h("div", {}, [h("span", { cls: "label", text: "XP de los últimos 14 días" }), h("div", { cls: "spark" }, dias.map((x) => h("i", { title: `${S.actividad[x] || 0} XP`, style: `height:${Math.max(4, (100 * (S.actividad[x] || 0)) / max)}%`, cls: x === d ? "today" : "" })))]);
}

/* ===================== Ruta ===================== */
function vRuta() {
  const box = $("v-ruta"); box.innerHTML = "";
  box.append(h("div", { cls: "intro-block" }, [h("h2", { text: "Ruta de aprendizaje" }), h("p", { cls: "intro", text: `${MODULOS.length} módulos en ${FASES.length} fases, de los fundamentos a las redes empresariales y la ciberseguridad. Cada módulo tiene teoría, fórmulas, un ejemplo resuelto, el error típico, un laboratorio y un test. Apruébalo con un 80 % para marcarlo como completado.` })]));
  if (S.diag?.flojos?.length) box.append(h("div", { cls: "panel tip" }, [h("b", { text: "Recomendado según tu diagnóstico: " }), ...S.diag.flojos.slice(0, 6).map((id) => h("a", { cls: "chip", href: "#modulo/" + id, text: modById(id).icono + " " + modById(id).titulo }))]));
  for (const f of FASES) {
    const ms = MODULOS.filter((m) => m.fase === f.n);
    box.append(h("div", { cls: "fase" }, [
      h("div", { cls: "fase-head" }, [h("span", { cls: "label", text: "Fase " + f.n }), h("h3", { text: f.nombre }), h("p", { cls: "note", text: f.desc }), f.n === 7 ? h("p", { cls: "note aviso", text: AVISO_MARCAS }) : null]),
      h("div", { cls: "mods" }, ms.map((m) => {
        const q = S.quiz[m.id];
        return h("a", { cls: "mod" + (S.hechos[m.id] ? " done" : ""), href: "#modulo/" + m.id }, [
          h("span", { cls: "ico", text: m.icono }),
          h("div", {}, [h("b", { text: `${m.num}. ${m.titulo}` }), h("small", { text: m.resumen })]),
          h("span", { cls: "state", text: S.hechos[m.id] ? "✓" : q ? Math.round(q.best * 100) + "%" : "" }),
        ]);
      })),
    ]));
  }
}

/* ===================== Módulo ===================== */
function vModulo(id) {
  const m = modById(id) || MODULOS[0], box = $("v-modulo"), i = MODULOS.indexOf(m);
  box.innerHTML = "";
  const lab = labById(m.lab);
  box.append(
    h("a", { cls: "back", href: "#ruta", text: "← Ruta" }),
    h("div", { cls: "mod-head" }, [h("span", { cls: "ico big", text: m.icono }), h("div", {}, [h("span", { cls: "label", text: `Fase ${m.fase} · ${FASES[m.fase - 1].nombre} · Módulo ${i + 1}` }), h("h2", { text: m.titulo }), h("p", { cls: "intro", text: m.resumen })])]),
    h("div", { cls: "panel lesson", html: m.teoria }),
    h("div", { cls: "panel" }, [h("h3", { text: "Fórmulas clave" }), h("dl", { cls: "formulas" }, m.formulas.flatMap(([k, f]) => [h("dt", { text: k }), h("dd", { cls: "f", html: f })]))]),
    h("div", { cls: "panel ejemplo" }, [h("h3", { text: "Ejemplo resuelto" }), h("div", { html: m.ejemplo })]),
    h("div", { cls: "panel trap" }, [h("h3", { text: "⚠️ Error típico" }), h("p", { text: m.error })]),
    lab ? h("a", { cls: "panel labcta", href: "#lab/" + lab.id }, [h("span", { cls: "ico", text: lab.icono }), h("div", {}, [h("span", { cls: "label", text: "Laboratorio interactivo" }), h("b", { text: lab.titulo }), h("small", { text: lab.desc })]), h("span", { cls: "go", text: "→" })]) : null,
    ...(m.labsExtra || []).map(labById).filter(Boolean).map((l2) => h("a", { cls: "panel labcta", href: "#lab/" + l2.id }, [h("span", { cls: "ico", text: l2.icono }), h("div", {}, [h("span", { cls: "label", text: "Otro laboratorio" }), h("b", { text: l2.titulo }), h("small", { text: l2.desc })]), h("span", { cls: "go", text: "→" })])),
  );
  // Problemas del módulo
  const gens = PROBLEMAS.filter((p) => p.mod === m.id);
  if (gens.length) {
    const pb = h("div", { cls: "panel" }, [h("h3", { text: "Problemas para practicar" }), h("p", { cls: "note", text: "Se generan con datos nuevos cada vez. Usa coma o punto decimal." })]);
    const cont = h("div"); pb.append(cont);
    const nuevo = () => { cont.innerHTML = ""; const g = gens[Math.floor(Math.random() * gens.length)]; cont.append(h("b", { text: g.titulo }), problemaUI(g, g.gen(Math.random), nuevo)); };
    nuevo(); box.append(pb);
  }
  box.append(quizUI(m), h("div", { cls: "row navmods" }, [
    i > 0 ? h("a", { cls: "btn ghost", href: "#modulo/" + MODULOS[i - 1].id, text: "← " + MODULOS[i - 1].titulo }) : h("span"),
    h("a", { cls: "btn ghost", href: "#tutor/" + m.id, text: "💬 Preguntar al tutor" }),
    i < MODULOS.length - 1 ? h("a", { cls: "btn", href: "#modulo/" + MODULOS[i + 1].id, text: MODULOS[i + 1].titulo + " →" }) : h("span"),
  ]));
}

function quizUI(m) {
  const box = h("div", { cls: "panel quiz" }, [h("h3", { text: "Test del módulo" }), h("p", { cls: "note", text: "Responde todas y pulsa «Corregir». Con un 80 % o más el módulo queda completado. Las preguntas que falles volverán en tu repaso." })]);
  // Si el módulo tiene más de N_QUIZ preguntas, cada intento usa una muestra distinta (de más fácil a más difícil).
  const idx = shuffle(m.quiz.map((_, i) => i)).slice(0, N_QUIZ).sort((a, b) => m.quiz[a].d - m.quiz[b].d || a - b);
  const sel = {}, ord = m.quiz.map((q) => shuffle(q.o.map((_, k) => k)));
  idx.forEach((i, pos) => { const q = m.quiz[i];
    box.append(h("fieldset", { cls: "q", "data-i": i }, [h("legend", { html: `${pos + 1}. ${q.q} <span class="dif d${q.d}" title="Dificultad">${"●".repeat(q.d)}</span>` }),
      ...ord[i].map((k) => h("label", { cls: "opt" }, [h("input", { type: "radio", name: m.id + "q" + i, value: k, onchange: () => (sel[i] = k) }), h("span", { text: q.o[k] })]))]));
  });
  const res = h("div", { cls: "quizres" });
  const btn = h("button", { cls: "btn", type: "button", text: "Corregir", onclick: () => {
    let ok = 0;
    idx.forEach((i) => { const q = m.quiz[i];
      const fs = box.querySelector(`fieldset[data-i="${i}"]`), bien = sel[i] === q.a;
      fs.classList.toggle("ok", bien); fs.classList.toggle("ko", !bien);
      fs.querySelectorAll("label").forEach((l) => { l.classList.toggle("right", +l.querySelector("input").value === q.a); l.querySelector("input").disabled = true; });
      if (!fs.querySelector(".exp")) fs.append(h("p", { cls: "exp", html: (bien ? "✅ " : "❌ ") + q.e }));
      const k = `q:${m.id}:${i}`;
      if (!bien) S.srs[k] = E.repasar(S.srs[k], false); else if (S.srs[k]) S.srs[k] = E.repasar(S.srs[k], true);
      if (bien) ok++;
    });
    const nota = ok / idx.length, prev = S.quiz[m.id]?.best || 0;
    S.quiz[m.id] = { best: Math.max(prev, nota), intentos: (S.quiz[m.id]?.intentos || 0) + 1 };
    let xp = ok * 5;
    if (nota >= 0.8 && !S.hechos[m.id]) { S.hechos[m.id] = { fecha: Date.now(), nota }; xp += 50; }
    ganar(xp);
    res.innerHTML = "";
    res.append(h("p", { html: `<b>${ok} de ${idx.length}</b> (${Math.round(nota * 100)} %). ` + (nota >= 0.8 ? "🎉 ¡Módulo completado!" : "Repasa la teoría y vuelve a intentarlo: necesitas un 80 %.") }),
      h("button", { cls: "btn ghost", type: "button", text: m.quiz.length > N_QUIZ ? "Otro intento con preguntas nuevas" : "Repetir el test", onclick: () => { const n = quizUI(m); box.replaceWith(n); n.scrollIntoView({ behavior: "smooth" }); } }));
    btn.remove();
  } });
  box.append(btn, res);
  return box;
}

/* Interfaz común para un problema numérico */
function problemaUI(gen, p, siguiente, o = {}) {
  const wrap = h("div", { cls: "prob" });
  const inp = h("input", { type: "text", enterkeyhint: "done", placeholder: p.tipo === "texto" ? "p. ej. 192.168.1.0" : "Tu respuesta", "aria-label": "Respuesta", autocomplete: "off" });
  const fb = h("div", { cls: "fb" });
  let hecho = false;
  const corregir = (ev) => {
    ev?.preventDefault();
    if (hecho) { siguiente(); return; }
    const ok = comprobar(p, inp.value);
    if (!inp.value.trim()) return;
    hecho = true;
    fb.innerHTML = "";
    fb.append(h("p", { cls: ok ? "good" : "bad", html: ok ? "✅ ¡Correcto!" : `❌ La respuesta es <b>${p.tipo === "texto" ? p.ans : (+p.ans.toPrecision(4)).toLocaleString("es")} ${p.unidad}</b>.` }), h("p", { cls: "sol", html: p.sol }));
    const k = "p:" + gen.id;
    S.srs[k] = E.repasar(S.srs[k], ok);
    if (ok) S.resueltos++;
    ganar(ok ? 10 : 2);
    btn.textContent = "Siguiente →";
    o.onResult && o.onResult(ok);
  };
  const btn = h("button", { cls: "btn", text: "Comprobar" });
  wrap.append(h("p", { cls: "pq", html: p.q }), h("form", { cls: "answer", onsubmit: corregir }, [inp, p.unidad ? h("span", { cls: "unit", text: p.unidad }) : null, btn]), fb);
  return wrap;
}

/* ===================== Diagnóstico ===================== */
let DG = null;
function vDiag() {
  const box = $("v-diagnostico"); box.innerHTML = "";
  if (!DG) {
    box.append(h("div", { cls: "panel welcome" }, [
      h("span", { cls: "label", text: "Diagnóstico adaptativo" }), h("h2", { text: "¿Cuánto sabes de telecomunicaciones?" }),
      h("p", { cls: "intro", text: "Entre 10 y 18 preguntas de todo el temario. Si aciertas, la siguiente es más difícil; si fallas, más fácil. Usa «No lo sé» en lugar de adivinar: la estimación será más precisa." }),
      h("ul", { cls: "facts" }, [h("li", {}, [h("b", { text: "Adaptativo" }), h("span", { text: "Cada pregunta se elige según tus respuestas (teoría de respuesta al ítem)." })]), h("li", {}, [h("b", { text: "4 niveles" }), h("span", { text: "Básico, intermedio, avanzado y experto." })]), h("li", {}, [h("b", { text: "Con plan" }), h("span", { text: "Al final verás qué fases dominas y qué módulos repasar." })])]),
      h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "¿Cómo te ves ahora?" }), h("select", { id: "autoev" }, [["-1.5", "Estoy empezando"], ["-0.5", "Llevo algunos cursos"], ["0.5", "Estoy terminando la carrera"], ["1.5", "Trabajo en el sector"]].map(([v, t]) => h("option", { value: v, text: t })))]),
      h("div", { cls: "row" }, [h("button", { cls: "btn", type: "button", text: S.diag ? "Repetir el diagnóstico" : "Empezar", onclick: () => { DG = { st: E.nuevoDiagnostico(+$("autoev").value), q: null }; vDiag(); } })]),
    ]));
    if (S.diag) box.append(resultadoUI(S.diag));
    return;
  }
  if (!E.terminado(DG.st)) DG.q = DG.q || E.siguiente(DG.st, BANCO_DIAG);
  if (E.terminado(DG.st) || !DG.q) {
    const r = E.resultado(DG.st, MODULOS);
    S.diag = { ...r, fecha: Date.now() }; DG = null; ganar(30);
    box.append(resultadoUI(S.diag));
    return;
  }
  const q = DG.q;
  const n = DG.st.resp.length + 1, ord = shuffle(q.o.map((_, k) => k)), m = modById(q.mod);
  const responder = (res) => { E.responder(DG.st, q, res); DG.q = null; vDiag(); };
  box.append(h("div", { cls: "panel" }, [
    h("div", { cls: "row", style: "justify-content:space-between" }, [h("span", { cls: "label", text: `Pregunta ${n} · ${m.icono} ${m.titulo}` }), h("span", { cls: "label", text: `máx. ${E.MAX_PREG}` })]),
    h("div", { cls: "progress" }, [h("i", { style: `width:${(100 * (n - 1)) / E.MAX_PREG}%` })]),
    h("h3", { cls: "dq", text: q.q }),
    h("div", { cls: "opts" }, [...ord.map((k) => h("button", { cls: "opt-btn", type: "button", text: q.o[k], onclick: () => responder(k === q.a) })), h("button", { cls: "opt-btn nose", type: "button", text: "No lo sé", onclick: () => responder("nose") })]),
    h("button", { cls: "btn ghost", type: "button", text: "Cancelar", onclick: () => { DG = null; vDiag(); } }),
  ]));
}
function resultadoUI(r) {
  const nv = E.NIVELES[r.nivel - 1];
  const box = h("div", { cls: "panel result" }, [
    h("span", { cls: "label", text: "Tu resultado" + (r.fecha ? " · " + new Date(r.fecha).toLocaleDateString("es") : "") }),
    h("div", { cls: "levels" }, E.NIVELES.map((n) => h("div", { cls: n.id === r.nivel ? "now" : "", text: n.nombre }))),
    h("h2", { text: `Nivel ${nv.nombre.toLowerCase()}` }), h("p", { text: nv.desc }),
    h("p", { cls: "note", text: `${r.aciertos} aciertos de ${r.total} preguntas · seguridad de la estimación: ${r.confianza}.` }),
  ]);
  const fases = h("div", { cls: "fasebars" });
  for (const f of FASES) { const x = r.porFase[f.n]; if (x) fases.append(h("div", { cls: "barrow" }, [h("span", { text: `F${f.n} · ${f.nombre}` }), h("div", { cls: "progress" }, [h("i", { style: `width:${(100 * x.ok) / x.n}%` })]), h("small", { text: `${x.ok}/${x.n}` })])); }
  box.append(fases);
  if (r.flojos.length) box.append(h("p", { html: "<b>Te conviene repasar:</b>" }), h("div", { cls: "row" }, r.flojos.map((id) => h("a", { cls: "chip", href: "#modulo/" + id, text: modById(id).icono + " " + modById(id).titulo }))));
  const desde = r.nivel <= 1 ? "m01" : r.nivel === 2 ? (r.flojos[0] || "m05") : r.flojos[0] || "m14";
  box.append(h("div", { cls: "row" }, [h("a", { cls: "btn", href: "#modulo/" + desde, text: "Empezar por " + modById(desde).titulo }), h("a", { cls: "btn ghost", href: "#ruta", text: "Ver la ruta completa" })]),
    h("p", { cls: "note", text: "Las dificultades están asignadas por criterio docente, no calibradas con datos de estudiantes: el resultado orienta, no certifica." }));
  return box;
}

/* ===================== Laboratorio ===================== */
function vLab(id) {
  const box = $("v-lab"); box.innerHTML = "";
  if (!id || !labById(id)) {
    box.append(h("div", { cls: "intro-block" }, [h("h2", { text: "Laboratorio" }), h("p", { cls: "intro", text: "Simuladores para experimentar con los conceptos: mueve los controles y observa. Aprender tocando fija lo que la teoría explica." })]));
    const grupos = [["Señales y modulación", ["espectro", "db", "ruido", "am", "fm", "modtiempo", "receptor"]], ["Comunicaciones digitales", ["muestreo", "linea", "constelacion", "shannon", "hamming", "ofdm"]], ["RF, antenas y medios", ["tlinea", "antena", "enlace", "fibra"]], ["Routers, switches y redes", ["cli", "switch", "encapsulado", "subred", "dijkstra", "tcp"]], ["Sistemas", ["erlang", "celular", "satelite", "dh", "disponibilidad"]], ["Ciberseguridad", ["ctf", "web"]]];
    for (const [g, ids] of grupos) box.append(h("h3", { text: g }), h("div", { cls: "labgrid" }, ids.map(labById).map((l) => h("a", { cls: "labcard" + (S.labs.includes(l.id) ? " seen" : ""), href: "#lab/" + l.id }, [h("span", { cls: "ico", text: l.icono }), h("b", { text: l.titulo }), h("small", { text: l.desc })]))));
    return;
  }
  const l = labById(id), mods = MODULOS.filter((m) => m.lab === id || (m.labsExtra || []).includes(id));
  const cont = h("div", { cls: "panel labbox" });
  box.append(h("a", { cls: "back", href: "#lab", text: "← Laboratorio" }), h("div", { cls: "mod-head" }, [h("span", { cls: "ico big", text: l.icono }), h("div", {}, [h("h2", { text: l.titulo }), h("p", { cls: "intro", text: l.desc })])]), cont,
    mods.length ? h("p", { cls: "note" }, ["Relacionado con: ", ...mods.flatMap((m, i) => [i ? " · " : "", h("a", { href: "#modulo/" + m.id, text: m.titulo })])]) : "");
  const draw = l.montar(cont);
  requestAnimationFrame(() => draw && draw());
  if (draw) limpiar.push(alRedimensionar(cont, draw));
  const mq = matchMedia("(prefers-color-scheme: dark)"), re = () => draw && draw();
  mq.addEventListener("change", re); limpiar.push(() => mq.removeEventListener("change", re));
  if (!S.labs.includes(id)) { S.labs.push(id); ganar(15); }
}

/* ===================== Práctica ===================== */
let modoP = "mixta", modP = "todos";
function pendientes() { return Object.entries(S.srs).filter(([, v]) => E.vencida(v)).map(([k]) => k); }
function vPractica() {
  const box = $("v-practica"); box.innerHTML = "";
  box.append(h("div", { cls: "intro-block" }, [h("h2", { text: "Práctica activa" }), h("p", { cls: "intro", text: "Problemas numéricos con datos nuevos cada vez y repaso espaciado de lo que fallaste (vuelve a los 1, 2, 4, 8, 16 y 35 días)." })]));
  const due = pendientes();
  const seg = h("div", { cls: "seg", role: "group" }, [["mixta", "Problemas variados"], ["modulo", "Por módulo"], ["repaso", `Repaso (${due.length})`]].map(([v, t]) => h("button", { type: "button", "aria-pressed": String(modoP === v), text: t, onclick: () => { modoP = v; vPractica(); } })));
  box.append(seg);
  const area = h("div", { cls: "panel" }); box.append(area);
  if (modoP === "repaso") { repasoUI(area); return; }
  if (modoP === "modulo") {
    const ops = MODULOS.filter((m) => PROBLEMAS.some((p) => p.mod === m.id));
    const s = h("select", { "aria-label": "Módulo", onchange: (e) => { modP = e.target.value; vPractica(); } }, [h("option", { value: "todos", text: "Elige un módulo…" }), ...ops.map((m) => h("option", { value: m.id, text: `${m.num}. ${m.titulo}` }))]);
    s.value = modP; area.append(h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Módulo" }), s]));
  }
  const pool = PROBLEMAS.filter((p) => modoP === "mixta" ? (Object.keys(S.hechos).length >= 3 ? S.hechos[p.mod] || Math.random() < 0.3 : true) : p.mod === modP);
  if (!pool.length) { area.append(h("p", { cls: "note", text: "Elige un módulo para empezar." })); return; }
  const cont = h("div"); area.append(cont);
  let racha = 0; const marcador = h("p", { cls: "note" });
  const nuevo = () => {
    cont.innerHTML = "";
    const g = pool[Math.floor(Math.random() * pool.length)], m = modById(g.mod);
    cont.append(h("span", { cls: "label", text: `${m.icono} ${m.titulo}` }), h("h3", { text: g.titulo }), problemaUI(g, g.gen(Math.random), nuevo, { onResult: (ok) => { racha = ok ? racha + 1 : 0; marcador.textContent = racha > 1 ? `🔥 ${racha} seguidos` : ""; } }), marcador);
    cont.querySelector("input")?.focus({ preventScroll: true });
  };
  nuevo();
}
function repasoUI(area) {
  const due = shuffle(pendientes());
  if (!due.length) { area.append(h("p", { text: "✨ No tienes repasos pendientes hoy. Las preguntas que falles en los tests y los problemas volverán aquí en el momento justo." }), h("a", { cls: "btn", href: "#tarjetas", text: "Repasar tarjetas del glosario" })); return; }
  const k = due[0], cont = h("div");
  area.append(h("p", { cls: "note", text: `${due.length} elemento(s) para hoy.` }), cont);
  if (k.startsWith("p:")) {
    const g = PROBLEMAS.find((p) => p.id === k.slice(2));
    if (!g) { delete S.srs[k]; save(); vPractica(); return; }
    cont.append(h("span", { cls: "label", text: "Problema · " + modById(g.mod).titulo }), h("h3", { text: g.titulo }), problemaUI(g, g.gen(Math.random), () => { stats(); vPractica(); }));
  } else if (k.startsWith("q:")) {
    const q = BANCO.find((x) => x.key === k);
    if (!q) { delete S.srs[k]; save(); vPractica(); return; }
    const ord = shuffle(q.o.map((_, i) => i)), fb = h("div");
    cont.append(h("span", { cls: "label", text: "Pregunta · " + modById(q.mod).titulo }), h("h3", { cls: "dq", text: q.q }),
      h("div", { cls: "opts" }, ord.map((i) => h("button", { cls: "opt-btn", type: "button", text: q.o[i], onclick: (ev) => {
        const ok = i === q.a; cont.querySelectorAll(".opt-btn").forEach((b) => (b.disabled = true));
        ev.target.classList.add(ok ? "right" : "wrong");
        S.srs[k] = E.repasar(S.srs[k], ok); ganar(ok ? 8 : 1);
        fb.append(h("p", { html: (ok ? "✅ " : `❌ Era: <b>${q.o[q.a]}</b>. `) + q.e }), h("button", { cls: "btn", type: "button", text: "Siguiente →", onclick: () => vPractica() }));
      } }))), fb);
  } else { delete S.srs[k]; save(); vPractica(); }
}

/* ===================== Tarjetas ===================== */
let carta = null, girada = false;
function mazo() { return GLOSARIO.filter((c) => S.cat === "Todas" || c[2] === S.cat); }
function elegirCarta() {
  const m = mazo(), venc = m.filter((c) => E.vencida(S.srs["c:" + c[0]])), nuevas = m.filter((c) => !S.srs["c:" + c[0]]);
  const pool = venc.length ? venc : nuevas.length ? nuevas : m;
  carta = pool[Math.floor(Math.random() * pool.length)]; girada = false;
}
function vTarjetas() {
  const box = $("v-tarjetas"); box.innerHTML = "";
  if (!carta || !mazo().includes(carta)) elegirCarta();
  box.append(h("div", { cls: "intro-block" }, [h("h2", { text: "Tarjetas del glosario" }), h("p", { cls: "intro", text: `${GLOSARIO.length} términos con el sistema Leitner: si la sabes, sube de caja y vuelve más tarde; si no, vuelve mañana.` })]),
    h("div", { cls: "seg", role: "group" }, [["termino", "Término → definición"], ["def", "Definición → término"]].map(([v, t]) => h("button", { type: "button", "aria-pressed": String(S.dir === v), text: t, onclick: () => { S.dir = v; save(); girada = false; vTarjetas(); } }))),
    h("div", { cls: "filters" }, ["Todas", ...CATEGORIAS].map((c) => h("button", { type: "button", "aria-pressed": String(S.cat === c), text: c, onclick: () => { S.cat = c; save(); elegirCarta(); vTarjetas(); } }))));
  const [t, d, cat] = carta, frente = S.dir === "termino" ? t : d, dorso = S.dir === "termino" ? d : t;
  const card = h("button", { cls: "card" + (girada ? " flip" : ""), type: "button", "aria-label": "Girar tarjeta", onclick: () => { girada = true; vTarjetas(); } }, [h("span", { cls: "label", text: cat }), h("span", { cls: "front", text: frente }), girada ? h("span", { cls: "back", text: dorso }) : h("small", { cls: "note", text: "Toca para ver la respuesta" })]);
  const marcar = (ok) => { S.srs["c:" + t] = E.repasar(S.srs["c:" + t], ok); ganar(ok ? 3 : 1); elegirCarta(); vTarjetas(); };
  box.append(h("div", { cls: "deck" }, [card, girada ? h("div", { cls: "row" }, [h("button", { cls: "btn ghost", type: "button", text: "😕 No la sabía", onclick: () => marcar(false) }), h("button", { cls: "btn", type: "button", text: "😎 La sabía", onclick: () => marcar(true) })]) : null]));
  const cnt = [0, 0, 0, 0, 0, 0]; let nuevas = 0, hoyN = 0;
  for (const c of mazo()) { const s = S.srs["c:" + c[0]]; if (!s) nuevas++; else { cnt[s.caja - 1]++; if (E.vencida(s)) hoyN++; } }
  box.append(h("div", { cls: "boxes" }, [h("div", {}, [h("b", { text: nuevas }), h("span", { cls: "label", text: "Nuevas" })]), ...cnt.map((n, i) => h("div", {}, [h("b", { text: n }), h("span", { cls: "label", text: `Caja ${i + 1}` })]))]), h("p", { cls: "note", text: `Para repasar hoy: ${hoyN}.` }));
}

/* ===================== Fórmulas ===================== */
function vFormulas() {
  const box = $("v-formulas"); box.innerHTML = "";
  const q = h("input", { type: "search", placeholder: "Buscar (p. ej. Shannon, ROE, Erlang…)", "aria-label": "Buscar fórmula" });
  const lista = h("div", { cls: "flist" });
  const pintar = () => {
    const s = q.value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    lista.innerHTML = "";
    for (const m of MODULOS) {
      const fs = m.formulas.filter(([k, f]) => !s || (k + " " + f.replace(/<[^>]+>/g, "") + " " + m.titulo).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(s));
      if (fs.length) lista.append(h("div", { cls: "panel" }, [h("a", { href: "#modulo/" + m.id, cls: "label", text: `${m.icono} ${m.num}. ${m.titulo}` }), h("dl", { cls: "formulas" }, fs.flatMap(([k, f]) => [h("dt", { text: k }), h("dd", { cls: "f", html: f })]))]));
    }
    if (!lista.children.length) lista.append(h("p", { cls: "note", text: "Nada coincide con tu búsqueda." }));
  };
  q.addEventListener("input", pintar);
  box.append(h("div", { cls: "intro-block" }, [h("h2", { text: "Formulario" }), h("p", { cls: "intro", text: "Todas las fórmulas del temario en un solo lugar. Ideal para repasar antes de un examen." })]), q, lista);
  pintar();
}

/* ===================== Temario visual (fichas de consulta) ===================== */
// El temario completo en tarjetas, en el orden de la ruta. Cada tema se estudia a su ritmo.
const COLORES = [["#f9c9d4", "#3a1d28"], ["#bcdcf5", "#13293d"], ["#c6ebcf", "#16301e"], ["#fbd9a5", "#3b2708"], ["#9fb8d6", "#10213a"],
  ["#b98c74", "#fff"], ["#3f9e93", "#fff"], ["#5b8de0", "#fff"], ["#d9d2f3", "#241c45"], ["#f7e48a", "#3a3207"], ["#3d6f7d", "#fff"], ["#262a3a", "#fff"], ["#5fae6b", "#fff"], ["#ef8a5b", "#fff"]];
const FICHAS = (() => {
  const out = [];
  for (const f of FASES) {
    for (const m of MODULOS.filter((x) => x.fase === f.n)) out.push({ key: "tc:" + m.id, fase: f.n, icono: m.icono, titulo: m.titulo, resumen: m.resumen,
      teoria: [["Lo esencial", m.teoria]], formulas: m.formulas.map(([n, fx]) => [fx, n]), ejemplo: m.ejemplo, error: m.error,
      lab: m.lab ? "#lab/" + m.lab : null, abrir: "#modulo/" + m.id, tutor: "#tutor/" + m.id });
  }
  return out.map((x, i) => ({ ...x, num: i + 1, color: COLORES[i % COLORES.length] }));
})();
let qTemario = "";
function vTemario() {
  const box = $("v-temario"); box.innerHTML = "";
  const hechos = Object.keys(S.dias).length;
  const grid = h("div");
  const pintar = () => {
    grid.innerHTML = "";
    const q = qTemario.toLowerCase();
    const vis = FICHAS.filter((x) => (!q || (x.titulo + " " + x.resumen).toLowerCase().includes(q)));
    if (!vis.length) grid.append(h("p", { cls: "note", text: `No hay temas con «${qTemario}».` }));
    for (const f of FASES) {
      const xs = vis.filter((x) => x.fase === f.n); if (!xs.length) continue;
      grid.append(h("h3", { cls: "fase-tit", text: `Fase ${f.n} · ${f.nombre}` }),
        h("div", { cls: "tiles" }, xs.map((x) => h("a", { cls: "tile-wrap", href: "#ficha/" + x.key }, [
          h("div", { cls: "tile" + (S.dias[x.key] ? " visto" : ""), style: `background:${x.color[0]};color:${x.color[1]}` }, [
            h("span", { cls: "tile-ico", text: x.icono, "aria-hidden": "true" }), h("b", { cls: "tile-t", text: x.titulo }),
            h("small", { cls: "tile-app", text: "Tema " + x.num }), S.dias[x.key] ? h("span", { cls: "tile-ok", text: "✓", title: "Estudiado" }) : null])]))));
    }
  };
  const buscar = h("input", { type: "search", placeholder: "Buscar un tema: fibra, subredes, 5G, antenas…", "aria-label": "Buscar tema", value: qTemario, oninput: (e) => { qTemario = e.target.value; pintar(); } });
  const sigTema = FICHAS.find((x) => !S.dias[x.key]);
  box.append(h("div", { cls: "portada" }, [
      h("div", {}, [h("span", { cls: "label", text: "Temario" }), h("h2", { text: "Aprende redes paso a paso" }),
        h("p", { cls: "intro", text: `${FICHAS.length} temas en ${FASES.length} fases, desde las señales hasta las redes empresariales y la ciberseguridad. Ve a tu ritmo: cada tema tiene su lectura con preguntas para pensar, un laboratorio para practicar y un test.` })]),
      h("div", { cls: "row" }, [
        sigTema ? h("a", { cls: "btn", href: "#ficha/" + sigTema.key, text: (hechos ? "▶ Seguir con: " : "▶ Empezar por: ") + sigTema.titulo }) : h("span", { cls: "tag-ok", text: "🏆 Estudiaste todo el temario" }),
        h("a", { cls: "btn ghost", href: "#lab/switch", text: "🔀 Laboratorio de switches" }),
        h("a", { cls: "btn ghost", href: "#lab/cli", text: "🖧 Laboratorio de routers" })])]),
    h("div", { cls: "panel", style: "display:grid;gap:10px" }, [
      h("div", { cls: "barrow" }, [h("span", { text: "Temas estudiados" }), h("div", { cls: "progress" }, [h("i", { style: `width:${(100 * hechos) / FICHAS.length}%` })]), h("small", { text: `${hechos}/${FICHAS.length}` })]),
      buscar]),
    grid);
  pintar();
}
function vFicha(key) {
  const box = $("v-ficha"); box.innerHTML = "";
  const i = FICHAS.findIndex((x) => x.key === key);
  if (i < 0) { location.hash = "#temario"; return; }
  const x = FICHAS[i], ant = FICHAS[i - 1], sig = FICHAS[i + 1], f = FASES[x.fase - 1];
  const nav = h("div", { cls: "row ficha-nav" }, [
    ant ? h("a", { cls: "btn ghost", href: "#ficha/" + ant.key, text: "← Anterior" }) : null,
    h("a", { cls: "btn ghost", href: "#temario", text: "Todas las tarjetas" }),
    sig ? h("a", { cls: "btn ghost", href: "#ficha/" + sig.key, text: "Siguiente →" }) : null]);
  box.append(
    h("div", { cls: "ficha-hero", style: `background:${x.color[0]};color:${x.color[1]}` }, [
      h("span", { cls: "tile-ico", text: x.icono, "aria-hidden": "true" }),
      h("div", {}, [h("span", { cls: "label", style: "color:inherit;opacity:.8", text: `Tema ${x.num} · Fase ${f.n} · ${f.nombre}` }), h("h2", { text: x.titulo }), h("p", { text: x.resumen })])]),
    h("div", { cls: "panel lesson ficha", style: "display:grid;gap:14px" }, [
      ...x.teoria.map(([t, html]) => h("section", {}, [h("h3", { text: t }), h("div", { cls: "theory", html: /^\s*</.test(html) ? html : `<p>${html}</p>` })])),
      x.formulas.length ? h("section", {}, [h("h3", { text: "📐 Fórmulas clave" }), h("div", { cls: "fx-list" }, x.formulas.map(([fx, d]) => h("div", { cls: "fx" }, [h("code", { html: fx }), h("span", { html: d })])))]) : null,
      x.ejemplo ? h("div", { cls: "callout ejemplo" }, [h("b", { text: "✏️ Ejemplo resuelto" }), h("div", { html: x.ejemplo })]) : null,
      x.error ? h("div", { cls: "callout trap" }, [h("b", { text: "⚠️ Error típico" }), h("div", { html: x.error })]) : null,
      h("div", { cls: "row no-print" }, [
        h("button", { cls: "btn", type: "button", text: S.dias[x.key] ? "✓ Tema estudiado" : "Marcar el tema como estudiado (+10 XP)", onclick: () => { if (S.dias[x.key]) delete S.dias[x.key]; else { S.dias[x.key] = Date.now(); ganar(10); } save(); vFicha(key); } }),
        h("a", { cls: "btn ghost", href: x.abrir, text: "📘 Módulo completo con test" }),
        x.lab ? h("a", { cls: "btn ghost", href: x.lab, text: "🧪 Laboratorio" }) : null,
        h("a", { cls: "btn ghost", href: x.tutor, text: "💬 Preguntar al tutor" }),
        h("button", { cls: "btn ghost", type: "button", text: "🖨️ Imprimir o guardar en PDF", onclick: () => print() })])]),
    nav);
}

/* ===================== Examen (simulacro) ===================== */
const N_EXAMEN = 20;
let EX = null;
function nuevoExamen(fase) {
  const pool = (f) => shuffle(BANCO.filter((q) => modById(q.mod).fase === f));
  let qs;
  if (fase === "ccna") { // simulacro del CCNA 200-301 v2.0: preguntas repartidas según el peso de cada dominio
    const porDominio = (d) => shuffle(BANCO.filter((q) => CCNA_MODULOS[q.mod] === d));
    qs = cupoCCNA(N_EXAMEN).flatMap(([d, n]) => porDominio(d).slice(0, n));
  } else if (fase) qs = pool(fase).slice(0, N_EXAMEN);
  else { // reparto equilibrado entre las fases y por dificultad dentro de cada fase
    const cupo = FASES.map((f, i) => [f.n, Math.floor(N_EXAMEN / FASES.length) + (i < N_EXAMEN % FASES.length ? 1 : 0)]);
    qs = cupo.flatMap(([f, n]) => pool(f).sort((a, b) => a.d - b.d).filter((_, i, arr) => arr.length <= n || i % Math.floor(arr.length / n) === 0).slice(0, n));
  }
  return { fase: fase || 0, qs: shuffle(qs).map((q) => ({ ...q, ord: shuffle(q.o.map((_, k) => k)) })), i: 0, resp: [], t0: Date.now() };
}
function vExamen(modo) {
  const box = $("v-examen"); box.innerHTML = "";
  box.append(h("div", { cls: "intro-block" }, [h("h2", { text: "Simulacro de examen" }), h("p", { cls: "intro", text: `${N_EXAMEN} preguntas sin ayudas ni correcciones hasta el final, como en un examen real. Al terminar ves tu nota sobre 10, el desglose por fase y las preguntas falladas, que pasan a tu repaso.` })]));
  if (!EX) {
    const fase = h("select", { "aria-label": "Fases" }, [h("option", { value: "ccna", text: "Redes por dominios (temas del examen CCNA 200-301 v2.0)" }), h("option", { value: "", text: `Todo el temario (mezcla de las ${FASES.length} fases)` }), ...FASES.map((f) => h("option", { value: f.n, text: `Solo fase ${f.n} · ${f.nombre}` }))]);
    fase.value = modo === "ccna" ? "ccna" : "";
    const nota = h("p", { cls: "note" });
    const explicar = () => { nota.textContent = fase.value === "ccna" ? `Reparte las preguntas según el peso de cada dominio en los temas del examen CCNA 200-301 v2.0: ${CCNA_DOMINIOS.map((d) => `${d.nombre} ${d.peso} %`).join(", ")}. ${AVISO_MARCAS}` : ""; nota.hidden = !nota.textContent; };
    fase.onchange = explicar; explicar();
    box.append(h("div", { cls: "panel", style: "display:grid;gap:12px" }, [h("label", { cls: "ctl" }, [h("span", { cls: "ctl-l", text: "Contenido" }), fase]), nota,
      h("div", { cls: "row" }, [h("button", { cls: "btn", type: "button", text: "Empezar el simulacro", onclick: () => { EX = nuevoExamen(fase.value === "ccna" ? "ccna" : +fase.value || 0); vExamen(); } })])]));
    const hist = S.examenes || [];
    if (hist.length) box.append(h("div", { cls: "panel", style: "display:grid;gap:10px" }, [h("h3", { text: "Historial" }),
      h("ul", { cls: "res" }, hist.slice().reverse().slice(0, 10).map((x) => h("li", {}, [h("b", { text: `${x.nota.toFixed(1)} / 10` }), h("span", { text: ` — ${x.fase === "ccna" ? "Redes por dominios" : x.fase ? "Fase " + x.fase : "Todo el temario"} · ${new Date(x.fecha).toLocaleDateString("es", { day: "numeric", month: "short" })} · ${horas(Math.max(1, Math.round(x.min)))}` })])))]));
    return;
  }
  if (EX.i >= EX.qs.length) return box.append(resultadoExamen());
  const q = EX.qs[EX.i], m = modById(q.mod);
  const prog = h("div", { cls: "progress" }, [h("i", { style: `width:${(100 * EX.i) / EX.qs.length}%` })]);
  const pnl = h("div", { cls: "panel", style: "display:grid;gap:12px" }, [
    h("span", { cls: "label", text: `Pregunta ${EX.i + 1} de ${EX.qs.length} · ${EX.fase === "ccna" ? CCNA_DOMINIOS[CCNA_MODULOS[q.mod] - 1].nombre : "Fase " + m.fase}` }), prog,
    h("h3", { html: q.q }),
    h("div", { cls: "opts" }, [...q.ord.map((k) => h("button", { cls: "opt-btn", type: "button", html: q.o[k], onclick: () => responder(k) })),
      h("button", { cls: "opt-btn nose", type: "button", text: "No lo sé", onclick: () => responder(-1) })]),
    h("div", { cls: "row" }, [h("button", { cls: "btn ghost", type: "button", text: "Abandonar", onclick: () => { EX = null; vExamen(); } })]),
  ]);
  function responder(k) { EX.resp[EX.i] = k; EX.i++; vExamen(); }
  box.append(pnl);
}
function resultadoExamen() {
  const ok = EX.qs.map((q, i) => EX.resp[i] === q.a), n = ok.filter(Boolean).length, nota = (10 * n) / EX.qs.length;
  if (!EX.guardado) {
    EX.qs.forEach((q, i) => { if (!ok[i]) S.srs[q.key] = E.repasar(S.srs[q.key], false); });
    (S.examenes ||= []).push({ fecha: Date.now(), fase: EX.fase, nota, min: (Date.now() - EX.t0) / 60000 });
    if (S.examenes.length > 50) S.examenes.shift();
    EX.guardado = true; ganar(n * 4 + (nota >= 8 ? 40 : 0));
  }
  const grupos = EX.fase === "ccna" ? CCNA_DOMINIOS.map((d) => [`D${d.n} · ${d.nombre}`, (q) => CCNA_MODULOS[q.mod] === d.n]) : FASES.map((f) => [`F${f.n} · ${f.nombre}`, (q) => modById(q.mod).fase === f.n]);
  const porFase = grupos.map(([t, es]) => { const idx = EX.qs.map((q, i) => i).filter((i) => es(EX.qs[i])); return [t, idx.length, idx.filter((i) => ok[i]).length]; }).filter(([, t]) => t);
  const veredicto = nota >= 9 ? "Sobresaliente 🏆" : nota >= 7 ? "Notable 🎉" : nota >= 6 ? "Aprobado ✅" : "Aún no: repasa los temas señalados 📚";
  const pnl = h("div", { cls: "panel", style: "display:grid;gap:12px" }, [
    h("span", { cls: "label", text: "Resultado" }), h("h3", { text: `${nota.toFixed(1)} / 10 · ${veredicto}` }),
    h("p", { cls: "note", text: `${n} de ${EX.qs.length} correctas. Las falladas ya están en tu repaso espaciado.` }),
    ...porFase.map(([nombre, t, k]) => h("div", { cls: "barrow" }, [h("span", { text: nombre }), h("div", { cls: "progress" }, [h("i", { style: `width:${(100 * k) / t}%` })]), h("small", { text: `${k}/${t}` })])),
  ]);
  const fall = EX.qs.map((q, i) => [q, i]).filter(([, i]) => !ok[i]);
  if (fall.length) pnl.append(h("h3", { text: "Revisa tus errores" }), ...fall.map(([q, i]) => h("div", { cls: "q ko" }, [h("p", { html: `<b>${q.q}</b>` }),
    h("p", { html: `Tu respuesta: ${EX.resp[i] >= 0 ? q.o[EX.resp[i]] : "<i>No lo sé</i>"}<br>Correcta: <b>${q.o[q.a]}</b>` }), h("p", { cls: "exp", html: q.e }),
    h("a", { href: "#modulo/" + q.mod, text: "Repasar: " + modById(q.mod).titulo })])));
  pnl.append(h("div", { cls: "row" }, [h("button", { cls: "btn", type: "button", text: "Otro simulacro", onclick: () => { EX = null; vExamen(); } })]));
  return pnl;
}

/* ===================== Tutor (Claude) ===================== */
const SISTEMA = `Eres un profesor de ingeniería en telecomunicaciones, paciente y claro, que enseña en español a estudiantes universitarios de Latinoamérica (Honduras). 
- Explica con intuición primero, luego con fórmulas (usa notación de texto legible, p. ej. C = B·log2(1+S/N)) y un ejemplo numérico.
- Si el estudiante comete un error conceptual o de cálculo, señálalo con amabilidad y explica por qué.
- Si pide un ejercicio, plantéalo sin dar la solución hasta que responda.
- Respuestas breves (máximo ~250 palabras salvo que pida más). Usa listas cuando ayuden.
- Si no estás seguro de un dato (por ejemplo, una norma local o una cifra reciente), dilo.`;
const MODOS = [
  ["profe", "Profesor: explícame un tema", "Explica con analogías cotidianas y un ejemplo numérico, y termina cada respuesta con una pregunta corta para comprobar que el estudiante lo entendió.", ["Explícame la carta de Smith con una analogía", "¿Qué diferencia hay entre baudio y bit/s?", "Resúmeme 5G en 10 líneas"]],
  ["examen", "Examinador: hazme preguntas", "Actúa como examinador: haz una sola pregunta cada vez (conceptual o con un cálculo sencillo), espera la respuesta, corrígela explicando el porqué con una nota sobre 10 y luego haz la siguiente ajustando la dificultad.", ["Examíname de modulación digital", "Hazme preguntas de subredes", "Pregúntame de todo el temario"]],
  ["problemas", "Problemas paso a paso", "Guía la resolución de problemas con el método socrático: no des la solución completa de golpe; plantea el primer paso, pide al estudiante que lo calcule, corrige y continúa. Usa unidades y comprueba órdenes de magnitud.", ["Ponme un ejercicio de presupuesto de enlace", "Quiero resolver un problema de Erlang B", "Ayúdame con un balance de potencia de fibra"]],
  ["entrevista", "Entrevista técnica de trabajo", "Eres un entrevistador técnico de un operador de telecomunicaciones. Haz preguntas de entrevista reales (redes IP, radio, fibra, móviles, averías), una cada vez, y tras cada respuesta da una breve valoración y un consejo para mejorarla.", ["Empecemos la entrevista", "Entrevístame para un puesto de ingeniero de RF", "Entrevístame para un puesto de redes (NOC)"]],
  ["averias", "Resolver una avería (caso práctico)", "Eres supervisor de un centro de operaciones de red. Plantea casos prácticos de averías (fibra, Wi-Fi, IP, DNS, móvil) y deja que el estudiante diagnostique paso a paso; da los resultados de las pruebas que pida como si fueran reales y al final evalúa su metodología.", ["Un cliente de fibra no tiene Internet y la ONT marca LOS en rojo", "El Wi-Fi de una oficina va lentísimo", "Las páginas no cargan pero el ping a 8.8.8.8 funciona"]],
];
let tutorMod = null, tutorCtl = null;
function vTutor() {
  const box = $("v-tutor"); box.innerHTML = "";
  const arg = location.hash.split("/")[1]; if (arg && modById(arg)) tutorMod = arg;
  const has = !!getKey();
  const chat = h("div", { cls: "chat", "aria-live": "polite" });
  const sel = h("select", { "aria-label": "Tema", onchange: (e) => (tutorMod = e.target.value || null) }, [h("option", { value: "", text: "Tema libre" }), ...MODULOS.map((m) => h("option", { value: m.id, text: `${m.num}. ${m.titulo}` }))]);
  sel.value = tutorMod || "";
  const modo = MODOS.find((x) => x[0] === S.modoTutor) || MODOS[0];
  const selModo = h("select", { "aria-label": "Modo", onchange: (e) => { S.modoTutor = e.target.value; S.tutor = []; save(); vTutor(); } }, MODOS.map(([v, t]) => h("option", { value: v, text: t })));
  selModo.value = modo[0];
  const say = h("textarea", { rows: 2, placeholder: "Escribe tu duda… (p. ej. ¿por qué FM resiste mejor el ruido que AM?)", "aria-label": "Mensaje" });
  const pintar = () => {
    chat.innerHTML = "";
    if (!S.tutor.length) chat.append(h("p", { cls: "note", text: `Modo «${modo[1]}». Algunas ideas para empezar:` }), h("div", { cls: "row" }, modo[3].map((t) => h("button", { cls: "chip", type: "button", text: t, onclick: () => { say.value = t; enviar(); } }))));
    for (const m of S.tutor) chat.append(h("div", { cls: "msg " + (m.role === "user" ? "me" : "ai") }, [h("div", { cls: "bubble", html: m.role === "user" ? esc(m.content) : md(m.content) })]));
    chat.scrollTop = chat.scrollHeight;
  };
  async function enviar(ev) {
    ev?.preventDefault();
    const txt = say.value.trim(); if (!txt || tutorCtl) return;
    say.value = "";
    S.tutor.push({ role: "user", content: txt }); save(); pintar();
    const burb = h("div", { cls: "bubble", html: "<span class='typing'>…</span>" }); chat.append(h("div", { cls: "msg ai" }, [burb])); chat.scrollTop = chat.scrollHeight;
    tutorCtl = new AbortController();
    const m = tutorMod && modById(tutorMod);
    const sys = SISTEMA + "\n\nModo de la sesión: " + modo[2] + (m ? `\n\nEl estudiante está estudiando el módulo «${m.titulo}»: ${m.resumen}` : "") + (S.diag ? `\nSu nivel estimado es ${E.NIVELES[S.diag.nivel - 1].nombre.toLowerCase()}.` : "");
    try {
      const resp = await ask({ system: sys, messages: S.tutor.slice(-16).map(({ role, content }) => ({ role, content })), effort: "low", signal: tutorCtl.signal, onText: (t) => { burb.innerHTML = md(t); chat.scrollTop = chat.scrollHeight; } });
      S.tutor.push({ role: "assistant", content: resp }); ganar(5);
    } catch (e) {
      S.tutor.pop(); say.value = txt;
      burb.innerHTML = `<span class="bad">${errorText(e.code)}</span>`;
    } finally { tutorCtl = null; save(); }
  }
  box.append(h("div", { cls: "intro-block" }, [h("h2", { text: "Tutor con Claude" }), h("p", { cls: "intro", text: "Un profesor disponible a cualquier hora: explica, pone ejercicios y corrige tu razonamiento." })]),
    !has ? h("p", { cls: "panel tip", html: "Para usar el tutor, añade tu clave de API de Claude en <a href='#ajustes'>Ajustes</a>. El resto de la app funciona sin clave." }) : null,
    h("div", { cls: "row" }, [h("label", { cls: "ctl", style: "flex:1;min-width:220px" }, [h("span", { cls: "ctl-l", text: "Modo" }), selModo]), h("label", { cls: "ctl", style: "flex:1;min-width:220px" }, [h("span", { cls: "ctl-l", text: "Contexto" }), sel]), h("button", { cls: "btn ghost", type: "button", text: "Nueva conversación", onclick: () => { tutorCtl?.abort(); S.tutor = []; save(); pintar(); } })]),
    h("div", { cls: "panel", style: "display:grid;gap:12px" }, [chat, h("form", { cls: "composer", onsubmit: enviar }, [say, h("button", { cls: "btn", text: "Enviar", disabled: !has })])]));
  say.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); enviar(); } });
  pintar();
}
function md(s) {
  let t = esc(s);
  t = t.replace(/```([\s\S]*?)```/g, (_, c) => `<pre>${c.trim()}</pre>`).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|\W)\*([^*\n]+)\*/g, "$1<i>$2</i>");
  t = t.replace(/^#{1,4} (.+)$/gm, "<b>$1</b>").replace(/^\s*[-•] (.+)$/gm, "<li>$1</li>").replace(/^\s*\d+\. (.+)$/gm, "<li>$1</li>");
  t = t.replace(/(<li>[\s\S]*?<\/li>)(?!\s*<li>)/g, "<ul>$1</ul>").replace(/<\/ul>\s*<ul>/g, "");
  return t.split(/\n{2,}/).map((p) => (/^<(ul|pre)/.test(p) ? p : `<p>${p.replace(/\n/g, "<br>")}</p>`)).join("");
}

/* ===================== Recursos ===================== */
function vRecursos() {
  const box = $("v-recursos"); box.innerHTML = "";
  box.append(h("div", { cls: "intro-block" }, [h("h2", { text: "Recursos" }), h("p", { cls: "intro", text: "Cursos gratuitos, herramientas para practicar, normas oficiales y los libros de referencia de la carrera." })]));
  box.append(h("p", { cls: "note aviso", text: AVISO_MARCAS }));
  for (const g of RECURSOS) box.append(h("div", { cls: "panel" }, [h("h3", { text: g.cat }), h("ul", { cls: "res" }, g.items.map(([t, u, d]) => h("li", {}, [u ? h("a", { href: u, target: "_blank", rel: "noopener", text: t }) : h("b", { text: t }), h("span", { text: " — " + d })])))]));
}

/* ===================== Ajustes ===================== */
function vAjustes() {
  const box = $("v-ajustes"); box.innerHTML = "";
  const key = h("input", { type: "password", placeholder: "sk-ant-…", autocomplete: "off", "aria-label": "Clave de API" });
  const estado = h("p", { cls: "note", text: getKey() ? `Clave guardada en este navegador. Modelo: ${MODEL}.` : "Sin clave: el tutor está desactivado." });
  const file = h("input", { type: "file", accept: "application/json", hidden: true, onchange: async (e) => {
    try { const d = JSON.parse(await e.target.files[0].text()); if (typeof d.xp !== "number") throw 0; S = { ...BASE, ...d }; save(); aplicarTema(); stats(); toast("Progreso importado"); vAjustes(); } catch { alert("El archivo no es un progreso válido de NetLab2.0."); }
  } });
  box.append(h("div", { cls: "intro-block" }, [h("h2", { text: "Ajustes" })]),
    h("div", { cls: "panel", style: "display:grid;gap:10px" }, [h("h3", { text: "Apariencia" }), h("div", { cls: "seg", role: "group" }, [["auto", "Automático"], ["light", "Claro"], ["dark", "Oscuro"]].map(([v, t]) => h("button", { type: "button", "aria-pressed": String(S.tema === v), text: t, onclick: () => { S.tema = v; save(); aplicarTema(); vAjustes(); } }))),
      h("span", { cls: "label", text: "Tamaño de la letra" }), h("div", { cls: "seg", role: "group", "aria-label": "Tamaño de la letra" }, [["s", "Normal"], ["m", "Grande"], ["l", "Muy grande"]].map(([v, t]) => h("button", { type: "button", "aria-pressed": String((S.letra || "m") === v), text: t, onclick: () => { S.letra = v; save(); aplicarTema(); vAjustes(); } })))]),
    h("div", { cls: "panel", style: "display:grid;gap:10px" }, [h("h3", { text: "Tutor con Claude (opcional)" }),
      h("p", { cls: "note", html: "Crea una clave en <a href='https://platform.claude.com/' target='_blank' rel='noopener'>platform.claude.com</a> (el uso se cobra en esa cuenta). La clave se guarda solo en este navegador y se envía únicamente a la API de Claude. No la uses en computadoras compartidas." }),
      h("form", { cls: "row", onsubmit: (e) => { e.preventDefault(); if (key.value.trim()) { setKey(key.value.trim()); key.value = ""; toast("Clave guardada"); vAjustes(); } } }, [key, h("button", { cls: "btn", text: "Guardar" }), getKey() ? h("button", { cls: "btn ghost", type: "button", text: "Olvidar clave", onclick: () => { setKey(""); vAjustes(); } }) : null]), estado]),
    h("div", { cls: "panel", style: "display:grid;gap:10px" }, [h("h3", { text: "Tu progreso" }), h("p", { cls: "note", text: "Se guarda en este navegador. Exporta una copia para pasarla a otro dispositivo." }),
      h("div", { cls: "row" }, [h("button", { cls: "btn ghost", type: "button", text: "Exportar", onclick: () => { const { tutor, ...rest } = S; const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(rest, null, 1)], { type: "application/json" })), download: "teleclau-progreso.json" }); a.click(); } }),
        h("button", { cls: "btn ghost", type: "button", text: "Importar", onclick: () => file.click() }), file,
        h("button", { cls: "btn danger", type: "button", text: "Borrar todo el progreso", onclick: () => { if (confirm("¿Seguro? Se borrará tu XP, módulos completados y repasos.")) { S = { ...BASE, tema: S.tema }; save(); stats(); vAjustes(); } } })])]),
    h("p", { cls: "note", text: "NetLab2.0 · contenido educativo. Revisa siempre las normas vigentes y la bibliografía de tu curso." }));
}

/* ===================== Arranque ===================== */
aplicarTema();
stats();
ruta();
if (S.migradoXP && !S.avisoTA) { S.avisoTA = true; save(); setTimeout(() => toast(`Telecomall ahora es parte de NetLab2.0: sumamos tus ${S.migradoXP} XP`), 600); }
if ("serviceWorker" in navigator && location.protocol === "https:" && !window.Capacitor) {
  navigator.serviceWorker.register("sw.js").then((reg) => {
    const urls = [location.href.split("#")[0], ...performance.getEntriesByType("resource").map((e) => e.name)];
    (reg.active || reg.installing || reg.waiting)?.postMessage({ cache: urls });
  }).catch(() => {});
}
