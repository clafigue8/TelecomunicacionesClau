// Telecomall · interfaz. Enrutado por hash, vistas renderizadas en <main>.
import { FASES, TEMAS, TEMA, tareasDe, GLOSARIO, RECURSOS, SITUACIONES, INDICE_TEXTO } from "./data/index.js";
import { LABS, LAB } from "./labs.js";
import { GEN, check } from "./problems.js";
import * as S from "./store.js";
import * as D from "./diag.js";
import { ask, getKey, setKey, errorText } from "./claude.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const main = $("#main");
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const st = S.load();
const commit = () => { S.save(); header(); };

// ---------- Tema visual ----------
function applyTheme() {
  const t = localStorage.getItem("telecomall:theme") || "auto";
  if (t === "auto") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", t);
}
applyTheme();

// ---------- Avisos ----------
let toastT = 0;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2600);
}
function xp(n, msg) {
  S.addXp(st, n); commit();
  if (msg) toast(`+${n} XP · ${msg}`);
}

// ---------- Progreso ----------
function temaPct(t) {
  const tasks = tareasDe(t);
  return tasks.filter(([k]) => S.taskDone(st, t.id, k)).length / tasks.length;
}
const fasePct = (F) => F.temas.reduce((a, t) => a + temaPct(t), 0) / F.temas.length;
const planPct = () => TEMAS.reduce((a, t) => a + temaPct(t), 0) / TEMAS.length;
function nextTema() {
  const from = st.diag ? st.diag.empezar : 1;
  return TEMAS.find((t) => t.fase >= from && temaPct(t) < 1) || TEMAS.find((t) => temaPct(t) < 1) || null;
}

function header() {
  $("#xp").textContent = st.xp;
  $("#streak").textContent = S.liveStreak(st);
  $("#planpct").textContent = Math.round(planPct() * 100) + "%";
  const h = S.totalMinutes(st) / 60;
  $("#hours").textContent = (h < 10 ? Math.round(h * 10) / 10 : Math.round(h)) + "h";
  const cur = (nextTema() || TEMAS[TEMAS.length - 1]).fase;
  $("#ruler").innerHTML = FASES.map((F) => `<a href="#ruta" class="${F.n === cur ? "now" : ""}" title="Fase ${F.n}: ${F.nombre}">F${F.n}<span>${F.nombre}</span><i><b style="width:${Math.round(fasePct(F) * 100)}%"></b></i></a>`).join("");
  $("#nowtxt").textContent = st.diag
    ? `Nivel estimado: ${st.diag.nombre} · estás en la fase ${cur} (${FASES[cur - 1].nombre})`
    : "Haz el diagnóstico para saber por dónde empezar";
}

// ---------- Tiempo de estudio ----------
let lastAct = Date.now();
["pointerdown", "keydown", "scroll", "input"].forEach((ev) => addEventListener(ev, () => (lastAct = Date.now()), { passive: true }));
setInterval(() => {
  if (document.visibilityState === "visible" && Date.now() - lastAct < 120000) { S.addMinutes(st, 1); S.touch(st); commit(); }
}, 60000);

// ---------- Enrutado ----------
const ROUTES = { inicio, bienvenida, diagnostico, ruta, temas, tema, lab, practica, tarjetas, tutor, recursos, ajustes };
function route() {
  let [name, arg] = location.hash.slice(1).split("/");
  if (!name) name = st.onboarded ? "inicio" : "bienvenida";
  if (!ROUTES[name]) name = "inicio";
  const tabName = name === "tema" ? "temas" : name === "diagnostico" || name === "bienvenida" ? "" : name;
  $$("#tabs a").forEach((a) => (a.getAttribute("href") === "#" + tabName ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  main.innerHTML = "";
  const view = document.createElement("section");
  view.className = "view";
  main.append(view);
  ROUTES[name](view, arg ? decodeURIComponent(arg) : undefined);
  header();
  if (!location.hash.includes("/") || name !== "tema") window.scrollTo({ top: 0 });
}
addEventListener("hashchange", route);

// ---------- Inicio ----------
const SALUDOS = ["Hola", "¡Bienvenida de nuevo!", "¡A por ello!", "Hoy toca aprender algo nuevo"];
function inicio(v) {
  if (!st.onboarded) { location.hash = "#bienvenida"; return; }
  const nt = nextTema(), due = S.dueReviews(st).length;
  const cardsDue = GLOSARIO.filter(([t]) => st.cards[t] && S.cardDue(st, t)).length;
  const todayMin = st.minutes[S.today()] || 0;
  const tf = pick(TEMAS.filter((t) => t.formulas && t.formulas.length));
  const fm = pick(tf.formulas);
  const fecha = new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
  v.innerHTML = `
    <div class="panel iri" style="display:grid;gap:10px">
      <span class="label">${esc(fecha)}</span>
      <h2>${st.name ? `Hola, ${esc(st.name)}` : pick(SALUDOS)} 👋</h2>
      ${nt ? `<p>Tu siguiente paso: <b>${nt.icono} ${esc(nt.titulo)}</b> <span class="chip">Fase ${nt.fase}</span></p>` : `<p>🎉 ¡Has completado toda la ruta! Sigue practicando con problemas y simulacros.</p>`}
      <div class="row">
        ${nt ? `<a class="btn" href="#tema/${nt.id}">Continuar</a>` : ""}
        <a class="btn ghost" href="#practica">Practicar${due ? ` · ${due} repasos` : ""}</a>
        <a class="btn ghost" href="#lab">Laboratorio</a>
      </div>
    </div>
    <div class="panel" style="display:grid;gap:14px">
      <h3>Tu progreso</h3>
      <div class="scores">
        <div><span>Hoy</span><b>${todayMin} min</b><span>meta: 20 min</span></div>
        <div><span>Temas completos</span><b>${TEMAS.filter((t) => temaPct(t) === 1).length}/${TEMAS.length}</b></div>
        <div><span>Repasos pendientes</span><b>${due}</b></div>
        <div><span>Tarjetas para hoy</span><b>${cardsDue}</b></div>
        <div><span>Laboratorios usados</span><b>${Object.keys(st.labs).length}/${LABS.length}</b></div>
        <div><span>Mejor simulacro</span><b>${st.exams.length ? Math.max(...st.exams.map((e) => e.score)) + "%" : "—"}</b></div>
      </div>
      <div class="progress" title="Meta diaria"><i style="width:${Math.min(100, (todayMin / 20) * 100)}%"></i></div>
    </div>
    <div class="grid2">
      <div class="panel" style="display:grid;gap:8px">
        <span class="label">Fórmula del día · ${esc(tf.titulo)}</span>
        <div class="formula"><code>${esc(fm[0])}</code><span>${esc(fm[1])}</span></div>
        <a href="#tema/${tf.id}" class="note">Ver el tema →</a>
      </div>
      <div class="panel" style="display:grid;gap:8px">
        <span class="label">Reto rápido</span>
        <div id="quick"></div>
      </div>
    </div>`;
  const keys = Object.keys(GEN);
  problemBox($("#quick", v), pick(keys), null);
}

// ---------- Bienvenida y diagnóstico ----------
function bienvenida(v) {
  v.innerHTML = `
    <div class="panel iri" style="display:grid;gap:16px">
      <span class="label">Bienvenida</span>
      <h2>Aprende telecomunicaciones de verdad, practicando 📡</h2>
      <p class="intro" style="color:var(--ink)">${TEMAS.length} temas en 6 fases, desde las señales y los decibelios hasta el 5G, la fibra, los satélites y la seguridad. Con laboratorios interactivos, problemas con valores siempre nuevos, repaso espaciado de tus errores y un tutor de IA opcional.</p>
      <ul class="facts">
        <li><b>Diagnóstico adaptativo</b><span>De 10 a 14 preguntas que se ajustan a tus respuestas para decirte por qué fase empezar.</span></li>
        <li><b>Aprender haciendo</b><span>${LABS.length} laboratorios: modulaciones, constelaciones, fibra, antenas, subredes, órbitas…</span></li>
        <li><b>No olvidar</b><span>Los fallos vuelven a los 1, 3, 7, 16 y 35 días, y el glosario usa tarjetas Leitner.</span></li>
      </ul>
      <label class="ctl" style="max-width:320px"><span>¿Cómo te llamas? (opcional)</span><input type="text" id="nm" value="${esc(st.name)}" autocomplete="given-name"></label>
      <div class="row">
        <button class="btn" id="go">Hacer el diagnóstico</button>
        <button class="btn ghost" id="skip">Empezar desde la fase 1</button>
      </div>
    </div>`;
  const saveName = () => { st.name = $("#nm", v).value.trim().slice(0, 40); };
  $("#go", v).onclick = () => { saveName(); commit(); location.hash = "#diagnostico"; };
  $("#skip", v).onclick = () => { saveName(); st.onboarded = true; commit(); location.hash = "#ruta"; };
}

function diagnostico(v) {
  let ds = null;
  const used = new Set();
  const intro = () => {
    v.innerHTML = `
      <div class="panel" style="display:grid;gap:14px">
        <span class="label">Diagnóstico</span>
        <h2>¿Cuánto sabes ya?</h2>
        <p class="intro">Elige lo que mejor te describe. Solo sirve para elegir la primera pregunta; luego el test se adapta a tus respuestas. Si no sabes una respuesta, pulsa «No lo sé»: es mejor que adivinar.</p>
        <div class="opts" id="self">
          <button class="opt" data-t="1">Nunca he estudiado telecomunicaciones</button>
          <button class="opt" data-t="2">Conozco lo básico (señales, dB)</button>
          <button class="opt" data-t="3">He estudiado transmisión y medios</button>
          <button class="opt" data-t="4">Trabajo o estudio redes</button>
          <button class="opt" data-t="5">Soy ingeniera/o de telecomunicaciones</button>
        </div>
      </div>`;
    $$("#self button", v).forEach((b) => (b.onclick = () => { ds = D.start(Number(b.dataset.t)); ask1(); }));
  };
  const ask1 = () => {
    const fase = D.faseFor(ds.theta);
    const pool = TEMAS.filter((t) => t.fase === fase).flatMap((t) => t.quiz.map((q, i) => ({ t, q, k: `${t.id}#${i}` }))).filter((x) => !used.has(x.k));
    const item = pick(pool);
    used.add(item.k);
    const order = shuffle(item.q.o.map((o, i) => [o, i]));
    v.innerHTML = `
      <div class="panel" style="display:grid;gap:14px">
        <div class="row" style="justify-content:space-between"><span class="label">Pregunta ${ds.n + 1} · ${esc(item.t.titulo)}</span><span class="chip">Fase ${fase}</span></div>
        <div class="progress"><i style="width:${(ds.n / D.MAX_Q) * 100}%"></i></div>
        <p class="qtext" style="font-size:1.1rem">${item.q.q}</p>
        <div class="opts" style="flex-direction:column;align-items:stretch">${order.map(([o, i]) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div>
        <div class="row"><button class="btn ghost small" id="idk">No lo sé</button></div>
      </div>`;
    const done = (ok) => {
      ds = D.answer(ds, fase, ok);
      if (D.finished(ds)) finish(); else ask1();
    };
    $$(".opt", v).forEach((b) => (b.onclick = () => done(Number(b.dataset.i) === item.q.a)));
    $("#idk", v).onclick = () => done(false);
  };
  const finish = () => {
    const r = D.result(ds);
    st.diag = { ...r, date: S.today() };
    st.onboarded = true;
    S.addXp(st, 30); commit();
    v.innerHTML = `
      <div class="panel iri" style="display:grid;gap:14px">
        <span class="label">Resultado del diagnóstico</span>
        <div class="result"><span class="note">Tu nivel</span><b class="big">${r.nombre}</b><span>${r.consejo}</span></div>
        <div class="scores">${FASES.map((F) => { const p = r.porFase[F.n]; return `<div><span>F${F.n} · ${F.nombre}</span><b>${p ? `${p[0]}/${p[1]}` : "—"}</b></div>`; }).join("")}</div>
        <p>Te recomendamos empezar por la <b>fase ${r.empezar}: ${FASES[r.empezar - 1].nombre}</b>. Las fases anteriores quedan disponibles para repasar cuando quieras.</p>
        <div class="row"><a class="btn" href="#ruta">Ver mi ruta</a><a class="btn ghost" href="#tema/${FASES[r.empezar - 1].temas[0].id}">Empezar el primer tema</a><button class="btn ghost" id="again">Repetir el test</button></div>
        <p class="note">${r.aciertos} aciertos de ${r.n} preguntas. +30 XP.</p>
      </div>`;
    $("#again", v).onclick = () => { used.clear(); intro(); };
  };
  intro();
}

// ---------- Ruta ----------
function ruta(v) {
  const from = st.diag ? st.diag.empezar : 1;
  v.innerHTML = `
    <div style="display:grid;gap:8px"><h2>Tu ruta de aprendizaje</h2>
    <p class="intro">6 fases y ${TEMAS.length} temas. En cada tema: lee la teoría, aprueba el cuestionario, resuelve problemas y experimenta en el laboratorio. Las tareas se marcan solas al hacerlas, y también puedes marcarlas a mano.</p></div>
    <div class="panel" style="display:grid;gap:10px">
      <h3>Rutina recomendada (20–30 min al día)</h3>
      <ul class="facts">
        <li><b>5 min · Repaso</b><span>Primero los repasos pendientes y las tarjetas del día.</span></li>
        <li><b>15 min · Tema nuevo</b><span>Teoría, fórmulas y cuestionario.</span></li>
        <li><b>10 min · Práctica</b><span>Problemas numéricos o un laboratorio.</span></li>
      </ul>
      ${st.diag ? `<p class="note">Según tu diagnóstico (${esc(st.diag.nombre)}), empiezas en la fase ${from}. <a href="#diagnostico">Repetir el diagnóstico</a></p>` : `<p class="note"><a href="#diagnostico">Haz el diagnóstico</a> para saber por qué fase empezar.</p>`}
    </div>
    ${FASES.map((F) => `
      <div class="phase">
        <div class="phase-head"><h3>Fase ${F.n} · ${F.nombre} ${F.n < from ? `<span class="chip blue">repaso opcional</span>` : ""}</h3><span class="note">${Math.round(fasePct(F) * 100)} % · ${F.desc}</span></div>
        ${F.temas.map((t) => {
          const tasks = tareasDe(t);
          return `<details class="week" ${nextTema() && nextTema().id === t.id ? "open" : ""}>
            <summary><span class="wk">${t.icono}</span><span class="wtitle">${esc(t.titulo)}</span><span class="meter"><i style="width:${temaPct(t) * 100}%"></i></span></summary>
            <ul>${tasks.map(([k, txt]) => `<li class="${S.taskDone(st, t.id, k) ? "done" : ""}"><label><input type="checkbox" data-t="${t.id}" data-k="${k}" ${S.taskDone(st, t.id, k) ? "checked" : ""}><span>${txt}</span></label></li>`).join("")}</ul>
            <div class="row"><a class="btn small" href="#tema/${t.id}">Abrir tema</a>${t.lab ? `<a class="btn ghost small" href="#lab/${t.lab}">Laboratorio</a>` : ""}</div>
          </details>`;
        }).join("")}
      </div>`).join("")}`;
  $$("input[type=checkbox]", v).forEach((cb) => (cb.onchange = () => {
    S.markTask(st, cb.dataset.t, cb.dataset.k, cb.checked);
    cb.closest("li").classList.toggle("done", cb.checked);
    const t = TEMA[cb.dataset.t];
    cb.closest("details").querySelector(".meter i").style.width = temaPct(t) * 100 + "%";
    commit();
  }));
}

// ---------- Temas ----------
function temas(v) {
  v.innerHTML = `
    <div style="display:grid;gap:8px"><h2>Todos los temas</h2><p class="intro">Teoría clara, fórmulas, ejemplos resueltos, el error típico de cada tema, cuestionario y problemas.</p></div>
    <input type="text" id="find" placeholder="Buscar un tema o concepto (p. ej. «QAM», «subred», «Fresnel»)" aria-label="Buscar">
    <div id="tl" style="display:grid;gap:22px"></div>`;
  const draw = (qq = "") => {
    const q = qq.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/<[^>]+>/g, "");
    $("#tl", v).innerHTML = FASES.map((F) => {
      const ts = F.temas.filter((t) => !q || norm(t.titulo + " " + t.resumen + " " + t.teoria.flat().join(" ")).includes(q));
      if (!ts.length) return "";
      return `<div style="display:grid;gap:10px"><h3>Fase ${F.n} · ${F.nombre}</h3><div class="tlist">${ts.map((t) => `
        <a class="tcard" href="#tema/${t.id}"><span class="ic">${t.icono}</span><b>${esc(t.titulo)}</b><span>${esc(t.resumen)}</span>
        <span class="row" style="gap:6px">${st.quiz[t.id] !== undefined ? `<span class="chip ${st.quiz[t.id] >= 80 ? "good" : "mark"}">Test ${st.quiz[t.id]} %</span>` : ""}${temaPct(t) === 1 ? `<span class="chip good">Completo</span>` : ""}</span>
        <div class="meter" style="width:100%"><i style="width:${temaPct(t) * 100}%"></i></div></a>`).join("")}</div></div>`;
    }).join("") || `<p class="note">No hay temas con «${esc(qq)}». Prueba en el <a href="#tarjetas">glosario</a>.</p>`;
  };
  $("#find", v).oninput = (e) => draw(e.target.value.trim());
  draw();
}

function tema(v, id) {
  const t = TEMA[id];
  if (!t) { location.hash = "#temas"; return; }
  const i = TEMAS.indexOf(t), prev = TEMAS[i - 1], next = TEMAS[i + 1];
  v.innerHTML = `
    <div class="panel lesson">
      <div class="row" style="justify-content:space-between"><span class="label">Fase ${t.fase} · ${FASES[t.fase - 1].nombre}</span><a href="#temas" class="note">← Todos los temas</a></div>
      <h2>${t.icono} ${esc(t.titulo)}</h2>
      <p class="intro">${esc(t.resumen)}</p>
      <div class="theory">${t.teoria.map(([h, p]) => `<section><h4>${h}</h4><p>${p}</p></section>`).join("")}</div>
      ${t.formulas.length ? `<div style="display:grid;gap:8px"><h3>📐 Fórmulas clave</h3><div class="formulas">${t.formulas.map(([fx, d]) => `<div class="formula"><code>${esc(fx)}</code><span>${esc(d)}</span></div>`).join("")}</div></div>` : ""}
      <div class="example"><b>Ejemplo resuelto.</b> ${t.ejemplo}</div>
      <div class="trap"><b>⚠️ Error típico.</b> ${t.error}</div>
      <div class="row">
        <button class="btn ghost" id="read">${S.taskDone(st, t.id, "leer") ? "✔ Leído" : "Marcar como leído (+10 XP)"}</button>
        ${t.lab ? `<a class="btn ghost" href="#lab/${t.lab}">🧪 Abrir el laboratorio</a>` : ""}
        <button class="btn ghost" id="askai">💬 Preguntar al tutor</button>
      </div>
    </div>
    <div class="panel" style="display:grid;gap:10px">
      <div class="row" style="justify-content:space-between"><h3>✅ Cuestionario</h3><span class="note" id="qscore">${st.quiz[t.id] !== undefined ? `Mejor resultado: ${st.quiz[t.id]} %` : "Aprueba con un 80 %"}</span></div>
      <div id="quiz"></div>
    </div>
    ${t.problemas && t.problemas.length ? `<div class="panel" style="display:grid;gap:10px">
      <div class="row" style="justify-content:space-between"><h3>🔢 Problemas</h3><span class="note" id="pcount">Resueltos: ${st.probs[t.id] || 0}</span></div>
      <p class="note">Valores nuevos cada vez. Escribe solo el número (acepta coma decimal y sufijos k, M, G).</p>
      <div id="probs" style="display:grid;gap:14px"></div>
      <div class="row"><button class="btn ghost small" id="moreprob">Otro problema</button></div>
    </div>` : ""}
    <div class="lesson-nav">
      ${prev ? `<a class="btn ghost" href="#tema/${prev.id}">← ${esc(prev.titulo)}</a>` : "<span></span>"}
      ${next ? `<a class="btn" href="#tema/${next.id}">${esc(next.titulo)} →</a>` : ""}
    </div>`;
  $("#read", v).onclick = () => {
    if (!S.taskDone(st, t.id, "leer")) { S.markTask(st, t.id, "leer"); xp(10, "tema leído"); }
    $("#read", v).textContent = "✔ Leído";
  };
  $("#askai", v).onclick = () => { sessionStorage.setItem("telecomall:askabout", t.titulo); location.hash = "#tutor"; };
  quiz($("#quiz", v), t);
  if (t.problemas && t.problemas.length) {
    const box = $("#probs", v);
    const add = () => {
      const d = document.createElement("div");
      box.append(d);
      problemBox(d, pick(t.problemas), t);
    };
    add();
    $("#moreprob", v).onclick = add;
  }
}

/** Cuestionario de un tema: todas las preguntas, corrección inmediata. */
function quiz(root, t) {
  const qs = shuffle(t.quiz.map((q, i) => ({ ...q, i })));
  let answered = 0, right = 0;
  root.innerHTML = qs.map((q, n) => `
    <div class="q" data-n="${n}">
      <p class="qtext">${n + 1}. ${q.q}</p>
      <div class="opts">${shuffle(q.o.map((o, i) => [o, i])).map(([o, i]) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div>
      <p class="why" hidden></p>
    </div>`).join("") + `<div id="qres"></div>`;
  $$(".q", root).forEach((el) => {
    const q = qs[Number(el.dataset.n)];
    $$(".opt", el).forEach((b) => (b.onclick = () => {
      const ok = Number(b.dataset.i) === q.a;
      $$(".opt", el).forEach((x) => { x.disabled = true; if (Number(x.dataset.i) === q.a) x.classList.add("right"); });
      if (!ok) { b.classList.add("wrong"); S.addMistake(st, t.id, q.i); }
      else { right++; S.addXp(st, 5); }
      const why = $(".why", el); why.hidden = false; why.innerHTML = (ok ? "✔ " : "✘ ") + q.why;
      answered++;
      if (answered === qs.length) {
        const pct = Math.round((right / qs.length) * 100);
        const best = Math.max(st.quiz[t.id] ?? 0, pct);
        st.quiz[t.id] = best;
        const passed = pct >= 80;
        if (passed && !S.taskDone(st, t.id, "quiz")) { S.markTask(st, t.id, "quiz"); S.addXp(st, 20); }
        commit();
        $("#qres", root).innerHTML = `<div class="result"><b class="big">${pct} %</b><span>${passed ? "¡Aprobado! 🎉" : "Casi. Las preguntas falladas irán a tu repaso espaciado."}</span>
          <div class="row"><button class="btn small" id="redo">Repetir</button>${!passed ? `<a class="btn ghost small" href="#practica">Ir al repaso</a>` : ""}</div></div>`;
        $("#redo", root).onclick = () => quiz(root, t);
        const sc = document.getElementById("qscore"); if (sc) sc.textContent = `Mejor resultado: ${best} %`;
      } else commit();
    }));
  });
}

/** Caja de problema numérico. */
function problemBox(root, genId, t) {
  const p = GEN[genId]();
  root.innerHTML = `
    <div style="display:grid;gap:8px">
      <p>${p.q}</p>
      <form class="answer">
        ${p.prefix ? `<span class="unit">${p.prefix}</span>` : ""}<input type="text" inputmode="${p.text ? "text" : "decimal"}" placeholder="${p.text ? "p. ej. 192.168.1.0" : "Tu respuesta"}" aria-label="Respuesta" autocomplete="off">
        ${p.unit ? `<span class="unit">${esc(p.unit)}</span>` : ""}
        <button class="btn small">Comprobar</button>
        <button type="button" class="btn ghost small" data-sol>Ver solución</button>
      </form>
      <div class="fb" aria-live="polite"></div>
    </div>`;
  const form = $("form", root), fb = $(".fb", root);
  let tries = 0, solved = false;
  const show = (ok) => {
    fb.innerHTML = `${ok === true ? `<p class="ok">✔ ¡Correcto!</p>` : ok === false ? `<p class="ko">✘ No es correcto.</p>` : ""}<div class="sol">${p.sol}</div>`;
    $$("input, button", form).forEach((x) => (x.disabled = true));
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (solved) return;
    const val = $("input", form).value;
    if (!val.trim()) return;
    if (check(p, val)) {
      solved = true; show(true);
      S.addXp(st, 10);
      if (t) {
        st.probs[t.id] = (st.probs[t.id] || 0) + 1;
        if (st.probs[t.id] >= 3 && !S.taskDone(st, t.id, "problemas")) { S.markTask(st, t.id, "problemas"); S.addXp(st, 15); toast("Tarea de problemas completada"); }
        const pc = document.getElementById("pcount"); if (pc) pc.textContent = `Resueltos: ${st.probs[t.id]}`;
      }
      commit();
    } else if (++tries < 2) {
      fb.innerHTML = `<p class="ko">✘ Revisa el cálculo y prueba otra vez (te queda un intento).</p>`;
    } else { solved = true; show(false); }
  };
  $("[data-sol]", form).onclick = () => { solved = true; show(null); };
}

// ---------- Laboratorio ----------
function lab(v, id) {
  if (id && LAB[id]) {
    const L = LAB[id], t = TEMA[L.tema];
    v.innerHTML = `
      <div class="panel lab-body">
        <div class="row" style="justify-content:space-between"><span class="label">Laboratorio</span><a href="#lab" class="note">← Todos los laboratorios</a></div>
        <h2>${L.icono} ${esc(L.titulo)}</h2>
        <p class="intro">${esc(L.desc)}</p>
        <div id="labroot" class="lab-body"></div>
        ${t ? `<p class="note">Relacionado con el tema <a href="#tema/${t.id}">${esc(t.titulo)}</a>.</p>` : ""}
      </div>`;
    const root = $("#labroot", v);
    L.run(root);
    let touched = false;
    root.addEventListener("input", () => {
      if (touched) return;
      touched = true;
      if (!st.labs[id]) { st.labs[id] = true; S.addXp(st, 15); toast("+15 XP · laboratorio nuevo"); }
      if (t) S.markTask(st, t.id, "lab");
      commit();
    });
    return;
  }
  v.innerHTML = `
    <div style="display:grid;gap:8px"><h2>Laboratorio</h2><p class="intro">Experimenta: mueve los controles y observa qué pasa. Es la forma más rápida de entender de verdad cada concepto.</p></div>
    <div class="tlist">${LABS.map((L) => `<a class="tcard" href="#lab/${L.id}"><span class="ic">${L.icono}</span><b>${esc(L.titulo)}</b><span>${esc(L.desc)}</span>${st.labs[L.id] ? `<span class="chip good">Probado</span>` : ""}</a>`).join("")}</div>`;
}

// ---------- Práctica ----------
let pmode = "repaso";
function practica(v) {
  const due = S.dueReviews(st);
  v.innerHTML = `
    <div style="display:grid;gap:8px"><h2>Práctica</h2><p class="intro">Repasa tus errores justo antes de olvidarlos, entrena el cálculo con problemas siempre nuevos y mide tu nivel con un simulacro de examen.</p></div>
    <div class="seg" role="group" aria-label="Modo de práctica">
      <button data-m="repaso" aria-pressed="${pmode === "repaso"}">Repaso (${due.length})</button>
      <button data-m="problemas" aria-pressed="${pmode === "problemas"}">Problemas</button>
      <button data-m="simulacro" aria-pressed="${pmode === "simulacro"}">Simulacro</button>
    </div>
    <div id="pbox" style="display:grid;gap:16px"></div>`;
  $$(".seg button", v).forEach((b) => (b.onclick = () => { pmode = b.dataset.m; practica(v); }));
  const box = $("#pbox", v);
  if (pmode === "repaso") repaso(box);
  if (pmode === "problemas") problemas(box);
  if (pmode === "simulacro") simulacro(box);
}

function repaso(box) {
  const due = S.dueReviews(st);
  const pending = st.review.length;
  if (!due.length) {
    const next = st.review.map((r) => r.due).sort()[0];
    box.innerHTML = `<div class="panel" style="display:grid;gap:10px"><h3>¡Nada que repasar hoy! ✨</h3>
      <p class="note">${pending ? `Tienes ${pending} pregunta${pending > 1 ? "s" : ""} en el sistema; la próxima vuelve el ${new Date(next + "T12:00:00").toLocaleDateString("es-ES", { day: "numeric", month: "long" })}.` : "Las preguntas que falles en los cuestionarios aparecerán aquí a los 1, 3, 7, 16 y 35 días."}</p>
      <div class="row"><button class="btn ghost" id="mix">Hacer 10 preguntas al azar de temas estudiados</button></div></div>`;
    $("#mix", box).onclick = () => {
      const studied = TEMAS.filter((t) => st.quiz[t.id] !== undefined || S.taskDone(st, t.id, "leer"));
      const pool = (studied.length ? studied : TEMAS.slice(0, 5)).flatMap((t) => t.quiz.map((q, i) => ({ tema: t.id, qi: i, key: null })));
      runReview(box, shuffle(pool).slice(0, 10));
    };
    return;
  }
  runReview(box, shuffle(due));
}

function runReview(box, items) {
  let n = 0, ok = 0;
  const step = () => {
    if (n >= items.length) {
      box.innerHTML = `<div class="panel result"><b class="big">${ok}/${items.length}</b><span>Repaso terminado. Las acertadas vuelven más tarde; las falladas, mañana.</span><div class="row"><a class="btn small" href="#inicio">Volver al inicio</a></div></div>`;
      commit();
      return;
    }
    const it = items[n], t = TEMA[it.tema], q = t && t.quiz[it.qi];
    if (!q) { n++; return step(); }
    box.innerHTML = `<div class="panel" style="display:grid;gap:12px">
      <div class="row" style="justify-content:space-between"><span class="label">${n + 1} de ${items.length} · ${esc(t.titulo)}</span>${it.key ? `<span class="chip mark">repaso ${(st.review.find((r) => r.key === it.key)?.step ?? 0) + 1}/5</span>` : ""}</div>
      <p class="qtext" style="font-size:1.08rem">${q.q}</p>
      <div class="opts" style="flex-direction:column;align-items:stretch">${shuffle(q.o.map((o, i) => [o, i])).map(([o, i]) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div>
      <p class="why" hidden></p><div class="row" hidden id="nx"><button class="btn small">Siguiente</button></div></div>`;
    $$(".opt", box).forEach((b) => (b.onclick = () => {
      const right = Number(b.dataset.i) === q.a;
      $$(".opt", box).forEach((x) => { x.disabled = true; if (Number(x.dataset.i) === q.a) x.classList.add("right"); });
      if (!right) b.classList.add("wrong");
      if (it.key) S.reviewResult(st, it.key, right); else if (!right) S.addMistake(st, it.tema, it.qi);
      if (right) { ok++; S.addXp(st, 5); }
      commit();
      const why = $(".why", box); why.hidden = false; why.innerHTML = (right ? "✔ " : "✘ ") + q.why + ` <a href="#tema/${t.id}">Repasar el tema</a>`;
      const nx = $("#nx", box); nx.hidden = false; $("button", nx).onclick = () => { n++; step(); }; $("button", nx).focus();
    }));
  };
  step();
}

let pfase = 0;
function problemas(box) {
  const temasCon = TEMAS.filter((t) => t.problemas && t.problemas.length && (!pfase || t.fase === pfase));
  box.innerHTML = `
    <div class="filters" role="group" aria-label="Fase">${[0, ...FASES.map((F) => F.n)].map((n) => `<button data-f="${n}" aria-pressed="${pfase === n}">${n ? `F${n} · ${FASES[n - 1].nombre}` : "Todas"}</button>`).join("")}</div>
    <div class="panel" style="display:grid;gap:12px"><div class="row" style="justify-content:space-between"><span class="label" id="ptema"></span><button class="btn ghost small" id="skipp">Otro</button></div><div id="pp"></div></div>`;
  $$(".filters button", box).forEach((b) => (b.onclick = () => { pfase = Number(b.dataset.f); problemas(box); }));
  const next = () => {
    const t = pick(temasCon);
    $("#ptema", box).innerHTML = `${t.icono} <a href="#tema/${t.id}">${esc(t.titulo)}</a>`;
    problemBox($("#pp", box), pick(t.problemas), t);
    const f = $("#pp form", box);
    f.addEventListener("submit", () => setTimeout(() => { if ($("#pp .sol", box)) addNext(); }, 0));
    $("#pp [data-sol]", box).addEventListener("click", () => setTimeout(addNext, 0));
  };
  const addNext = () => {
    if ($("#pp .nextp", box)) return;
    const b = document.createElement("button"); b.className = "btn small nextp"; b.textContent = "Siguiente problema →"; b.onclick = next;
    $("#pp", box).append(b); b.focus();
  };
  $("#skipp", box).onclick = next;
  next();
}

function simulacro(box) {
  const N = 20;
  box.innerHTML = `<div class="panel" style="display:grid;gap:12px">
    <h3>Simulacro de examen</h3>
    <p class="note">${N} preguntas de todas las fases (o de las que elijas), sin ver la corrección hasta el final. Calcula tu nota por fase y guarda tu evolución.</p>
    <div class="filters" id="sf">${FASES.map((F) => `<button data-f="${F.n}" aria-pressed="true">F${F.n} · ${F.nombre}</button>`).join("")}</div>
    <div class="row"><button class="btn" id="startx">Empezar</button></div>
    ${st.exams.length ? `<div><span class="label">Historial</span><canvas class="plot" id="hist" style="height:150px;margin-top:6px"></canvas></div>` : ""}
  </div>`;
  $$("#sf button", box).forEach((b) => (b.onclick = () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true")));
  if (st.exams.length) drawHist($("#hist", box));
  $("#startx", box).onclick = () => {
    const fs = $$("#sf button", box).filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => Number(b.dataset.f));
    if (!fs.length) return toast("Elige al menos una fase");
    const pool = shuffle(TEMAS.filter((t) => fs.includes(t.fase)).flatMap((t) => t.quiz.map((q, i) => ({ t, q, i }))));
    const items = pool.slice(0, N), ans = [];
    let n = 0;
    const step = () => {
      if (n >= items.length) return end();
      const it = items[n];
      box.innerHTML = `<div class="panel" style="display:grid;gap:12px">
        <div class="row" style="justify-content:space-between"><span class="label">Pregunta ${n + 1} de ${items.length}</span><span class="chip">F${it.t.fase}</span></div>
        <div class="progress"><i style="width:${(n / items.length) * 100}%"></i></div>
        <p class="qtext" style="font-size:1.08rem">${it.q.q}</p>
        <div class="opts" style="flex-direction:column;align-items:stretch">${shuffle(it.q.o.map((o, i) => [o, i])).map(([o, i]) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div></div>`;
      $$(".opt", box).forEach((b) => (b.onclick = () => { ans.push(Number(b.dataset.i)); n++; step(); }));
    };
    const end = () => {
      let ok = 0; const per = {};
      items.forEach((it, k) => {
        const r = ans[k] === it.q.a; if (r) ok++; else S.addMistake(st, it.t.id, it.i);
        per[it.t.fase] = per[it.t.fase] || [0, 0]; per[it.t.fase][1]++; if (r) per[it.t.fase][0]++;
      });
      const score = Math.round((ok / items.length) * 100);
      st.exams.push({ date: S.today(), score, n: items.length });
      S.addXp(st, ok * 3); commit();
      box.innerHTML = `<div class="panel" style="display:grid;gap:14px">
        <div class="result"><span class="note">Nota del simulacro</span><b class="big">${score} % · ${(score / 10).toFixed(1).replace(".", ",")}/10</b><span>${score >= 80 ? "¡Excelente!" : score >= 50 ? "Aprobado. Revisa los fallos abajo." : "Hay que reforzar. Los fallos ya están en tu repaso."}</span></div>
        <div class="scores">${Object.entries(per).map(([f, [a, b]]) => `<div><span>F${f} · ${FASES[f - 1].nombre}</span><b>${a}/${b}</b></div>`).join("")}</div>
        <div>${items.map((it, k) => `<div class="q"><p class="qtext">${k + 1}. ${it.q.q}</p><p class="${ans[k] === it.q.a ? "ok" : "ko"}">${ans[k] === it.q.a ? "✔" : "✘"} ${it.q.o[ans[k]]}${ans[k] !== it.q.a ? ` → <span class="ok">${it.q.o[it.q.a]}</span>` : ""}</p><p class="why">${it.q.why}</p></div>`).join("")}</div>
        <div class="row"><button class="btn" id="againx">Otro simulacro</button></div></div>`;
      $("#againx", box).onclick = () => simulacro(box);
    };
    step();
  };
}
function drawHist(cv) {
  const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  cv.width = w * dpr; cv.height = h * dpr;
  const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const ex = st.exams.slice(-20), pad = 28;
  ctx.strokeStyle = css("--line"); ctx.fillStyle = css("--muted"); ctx.font = "11px Nunito, sans-serif";
  [0, 50, 100].forEach((y) => { const Y = h - pad / 2 - (y / 100) * (h - pad); ctx.beginPath(); ctx.moveTo(pad, Y); ctx.lineTo(w - 8, Y); ctx.stroke(); ctx.fillText(y + "%", 2, Y + 4); });
  ctx.strokeStyle = css("--accent"); ctx.fillStyle = css("--accent"); ctx.lineWidth = 2; ctx.beginPath();
  ex.forEach((e, i) => { const X = pad + (ex.length === 1 ? (w - pad) / 2 : (i / (ex.length - 1)) * (w - pad - 12)), Y = h - pad / 2 - (e.score / 100) * (h - pad); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
  ctx.stroke();
  ex.forEach((e, i) => { const X = pad + (ex.length === 1 ? (w - pad) / 2 : (i / (ex.length - 1)) * (w - pad - 12)), Y = h - pad / 2 - (e.score / 100) * (h - pad); ctx.beginPath(); ctx.arc(X, Y, 3.5, 0, 7); ctx.fill(); });
}

// ---------- Tarjetas ----------
let cfase = 0, cdir = "term";
function tarjetas(v) {
  const deck = GLOSARIO.filter(([, , f]) => !cfase || f === cfase);
  const due = deck.filter(([t]) => S.cardDue(st, t));
  const boxes = [1, 2, 3, 4, 5].map((b) => deck.filter(([t]) => (st.cards[t]?.box || 0) === b).length);
  v.innerHTML = `
    <div style="display:grid;gap:8px"><h2>Tarjetas del glosario</h2><p class="intro">${GLOSARIO.length} conceptos y siglas con el sistema Leitner: si aciertas, la tarjeta sube de caja y aparece menos; si fallas, vuelve a la caja 1.</p></div>
    <div class="row" style="justify-content:space-between">
      <div class="seg" role="group" aria-label="Qué se muestra primero"><button data-d="term" aria-pressed="${cdir === "term"}">Término → definición</button><button data-d="def" aria-pressed="${cdir === "def"}">Definición → término</button></div>
    </div>
    <div class="filters">${[0, ...FASES.map((F) => F.n)].map((n) => `<button data-f="${n}" aria-pressed="${cfase === n}">${n ? `F${n}` : "Todas"}</button>`).join("")}</div>
    <div class="deck">
      <div class="card" id="card" tabindex="0" role="button" aria-label="Girar la tarjeta"></div>
      <div class="row" id="cbtns"></div>
      <div class="boxes"><span>Nuevas: ${deck.filter(([t]) => !st.cards[t]).length}</span>${boxes.map((n, i) => `<span>Caja ${i + 1}: ${n}</span>`).join("")}<span>Para hoy: ${due.length}</span></div>
    </div>`;
  $$(".seg button", v).forEach((b) => (b.onclick = () => { cdir = b.dataset.d; tarjetas(v); }));
  $$(".filters button", v).forEach((b) => (b.onclick = () => { cfase = Number(b.dataset.f); tarjetas(v); }));
  const queue = shuffle(due.filter(([t]) => st.cards[t])).concat(shuffle(due.filter(([t]) => !st.cards[t])).slice(0, 15));
  let k = 0, flipped = false;
  const card = $("#card", v), btns = $("#cbtns", v);
  const show = () => {
    if (k >= queue.length) {
      card.innerHTML = `<div class="def">🎉 ¡Tarjetas del día completadas!</div><div class="note">Vuelve mañana o elige otra fase.</div>`;
      btns.innerHTML = ""; return;
    }
    const [term, def] = queue[k];
    const front = cdir === "term" ? `<div class="term">${esc(term)}</div>` : `<div class="def">${esc(def)}</div>`;
    const back = cdir === "term" ? `<div class="def">${esc(def)}</div>` : `<div class="term">${esc(term)}</div>`;
    card.innerHTML = flipped ? front + back : front + `<div class="note">Toca para girar</div>`;
    btns.innerHTML = flipped ? `<button class="btn ghost" data-r="0">No lo sabía</button><button class="btn" data-r="1">Lo sabía</button>` : `<button class="btn ghost" data-flip>Girar</button>`;
    $$("[data-r]", btns).forEach((b) => (b.onclick = () => {
      const ok = b.dataset.r === "1";
      S.cardResult(st, term, ok); if (ok) S.addXp(st, 2); commit();
      k++; flipped = false; show();
    }));
    const fb = $("[data-flip]", btns); if (fb) fb.onclick = flip;
  };
  const flip = () => { if (k < queue.length && !flipped) { flipped = true; show(); } };
  card.onclick = flip;
  card.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } };
  show();
}

// ---------- Tutor ----------
let chat = { sit: SITUACIONES[0].id, msgs: [] };
function tutor(v) {
  const about = sessionStorage.getItem("telecomall:askabout");
  sessionStorage.removeItem("telecomall:askabout");
  if (about) chat = { sit: "profe", msgs: [] };
  const sit = SITUACIONES.find((s) => s.id === chat.sit);
  const hasKey = !!getKey();
  v.innerHTML = `
    <div style="display:grid;gap:8px"><h2>Tutor con Claude</h2><p class="intro">Elige un modo y conversa: te explica, te examina, te guía en un problema, simula una entrevista técnica o un caso de avería.</p></div>
    <div class="row"><label class="label" for="sit">Modo</label><select id="sit" style="width:auto;flex:1;min-width:220px">${SITUACIONES.map((s) => `<option value="${s.id}" ${s.id === chat.sit ? "selected" : ""}>${s.nombre}</option>`).join("")}</select><button class="btn ghost small" id="restart">Empezar de nuevo</button></div>
    <div class="panel" style="display:grid;gap:12px">
      <div class="chat" id="chat"></div>
      <form class="composer" id="composer"><input type="text" id="say" placeholder="Escribe tu pregunta o respuesta…" autocomplete="off"><button class="btn" id="send">Enviar</button></form>
      ${hasKey ? "" : `<p class="note">Para usar el tutor, añade tu clave de API de Claude en <a href="#ajustes">Ajustes</a>. Se guarda solo en este navegador.</p>`}
    </div>`;
  const box = $("#chat", v);
  const render = () => {
    box.innerHTML = `<div class="msg bot">${esc(sit.intro)}</div>` + chat.msgs.map((m) => `<div class="msg ${m.role === "user" ? "me" : "bot"}">${esc(m.content)}</div>`).join("");
    box.scrollTop = box.scrollHeight;
  };
  render();
  $("#sit", v).onchange = (e) => { chat = { sit: e.target.value, msgs: [] }; tutor(v); };
  $("#restart", v).onclick = () => { chat.msgs = []; tutor(v); };
  let busy = false;
  const send = async (text) => {
    if (busy || !text) return;
    if (!getKey()) { toast("Añade tu clave de API en Ajustes"); return; }
    busy = true; $("#send", v).disabled = true;
    chat.msgs.push({ role: "user", content: text });
    render();
    const bubble = document.createElement("div"); bubble.className = "msg bot"; bubble.textContent = "…"; box.append(bubble);
    try {
      const nivel = st.diag ? `Nivel estimado del estudiante: ${st.diag.nombre}.` : "Nivel del estudiante desconocido.";
      const system = `${sit.sys}\n\nResponde siempre en español, de forma breve (máximo unos 200 palabras salvo que pidan más), sin Markdown complejo (usa texto plano y guiones). ${nivel}\nTemario de la app:\n${INDICE_TEXTO}`;
      const messages = [{ role: "user", content: `(Contexto: el tutor empezó diciendo: «${sit.intro}»)` }, { role: "assistant", content: sit.intro }, ...chat.msgs];
      const txt = await ask({ system, messages, effort: "low", onText: (t) => { bubble.textContent = t; box.scrollTop = box.scrollHeight; } });
      chat.msgs.push({ role: "assistant", content: txt });
      S.addXp(st, 3); commit();
    } catch (e) {
      bubble.textContent = errorText(e.code);
      chat.msgs.pop();
    }
    busy = false; $("#send", v).disabled = false;
  };
  $("#composer", v).onsubmit = (e) => { e.preventDefault(); const t = $("#say", v).value.trim(); $("#say", v).value = ""; send(t); };
  if (about) send(`Explícame el tema «${about}» empezando por lo esencial.`);
}

// ---------- Recursos ----------
function recursos(v) {
  v.innerHTML = `<div style="display:grid;gap:8px"><h2>Recursos gratuitos</h2><p class="intro">Para ampliar, practicar con herramientas reales y preparar certificaciones.</p></div>` +
    RECURSOS.map(([h, items]) => `<div style="display:grid;gap:10px"><h3>${h}</h3><div class="res">${items.map(([u, t, d]) => `<a href="${u}" target="_blank" rel="noopener"><b>${esc(t)} ↗</b><span>${esc(d)}</span></a>`).join("")}</div></div>`).join("");
}

// ---------- Ajustes ----------
function ajustes(v) {
  const theme = localStorage.getItem("telecomall:theme") || "auto";
  v.innerHTML = `
    <div style="display:grid;gap:8px"><h2>Ajustes</h2></div>
    <div class="panel" style="display:grid;gap:12px">
      <h3>Perfil</h3>
      <label class="ctl" style="max-width:360px"><span>Tu nombre</span><input type="text" id="nm" value="${esc(st.name)}"></label>
      <div><span class="label">Tema</span><div class="seg" id="th" style="margin-top:6px">${[["auto", "Automático"], ["light", "Claro"], ["dark", "Oscuro"]].map(([k, t]) => `<button data-t="${k}" aria-pressed="${theme === k}">${t}</button>`).join("")}</div></div>
    </div>
    <div class="panel" style="display:grid;gap:12px">
      <h3>Clave de API de Claude</h3>
      <p class="note">Necesaria solo para el tutor. Consíguela en console.anthropic.com. Se guarda únicamente en este navegador y se envía solo a la API de Anthropic.</p>
      <div class="row"><input type="password" id="key" placeholder="sk-ant-…" value="${getKey() ? "••••••••••••" : ""}" style="flex:1;min-width:220px" autocomplete="off"><button class="btn small" id="savek">Guardar</button><button class="btn ghost small" id="delk">Borrar</button></div>
    </div>
    <div class="panel" style="display:grid;gap:12px">
      <h3>Tu progreso</h3>
      <p class="note">Todo se guarda en este navegador. Exporta una copia para pasarla a otro dispositivo.</p>
      <div class="row"><button class="btn ghost small" id="exp">Exportar progreso</button><label class="btn ghost small">Importar<input type="file" id="imp" accept="application/json" hidden></label><button class="btn ghost small" id="rst">Borrar todo el progreso</button></div>
    </div>`;
  $("#nm", v).onchange = (e) => { st.name = e.target.value.trim().slice(0, 40); commit(); toast("Nombre guardado"); };
  $$("#th button", v).forEach((b) => (b.onclick = () => { localStorage.setItem("telecomall:theme", b.dataset.t); applyTheme(); ajustes(v); }));
  $("#savek", v).onclick = () => { const k = $("#key", v).value.trim(); if (k && !k.startsWith("•")) { setKey(k); toast("Clave guardada"); ajustes(v); } };
  $("#delk", v).onclick = () => { setKey(""); toast("Clave borrada"); ajustes(v); };
  $("#exp", v).onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(st, null, 2)], { type: "application/json" }));
    a.download = `telecomall-progreso-${S.today()}.json`; a.click();
  };
  $("#imp", v).onchange = async (e) => {
    try { const data = JSON.parse(await e.target.files[0].text()); if (data.v !== 1) throw 0; S.replace(data); commit(); toast("Progreso importado"); route(); }
    catch { toast("El archivo no es un progreso válido"); }
  };
  $("#rst", v).onclick = () => {
    if (!confirm("¿Seguro? Se borrará todo tu progreso de este navegador.")) return;
    S.reset(); commit(); location.hash = "#bienvenida";
  };
}

// ---------- Arranque ----------
route();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
