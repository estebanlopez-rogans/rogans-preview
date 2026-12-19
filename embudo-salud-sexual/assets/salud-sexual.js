/*
 * Embudo Salud Sexual · Rogans Care IPS (vista previa privada, noindex).
 * Test médico asincrónico con el formato de embudo-capilar-v2:
 *   una pregunta por pantalla → datos básicos → resultado con fórmula sugerida → compra web en rogansya.com.
 * Preguntas, banderas rojas y reglas de recomendación: PENDIENTE VALIDACIÓN DEL ÁREA MÉDICA / UROLOGÍA.
 * Textos de revisión asincrónica, garantías y credenciales: PENDIENTE LEGAL.
 * Precios y enlaces: WooCommerce público de rogansya.com (Store API), verificados el 19-dic-2026.
 * Nada se envía ni se cobra desde esta vista previa: los datos quedan solo en sessionStorage del navegador.
 */
(function () {
  "use strict";

  var KEY = "rogans-embudo-salud-sexual-v2";
  var $app = document.getElementById("app");
  var CHECK = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7.2 5.8 10 11 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SHOP = "https://rogansya.com/producto/";
  var URL_CITA = "https://rogansya.com/producto/citas-medicas/?attribute_tipo-de-cita=Valoraci%C3%B3n+Salud+Sexual";
  var URL_AGENDA = "https://rogansya.com/rendimiento-sexual-masculino/";

  // ---------- catálogo real (WooCommerce rogansya.com) ----------
  var P = {
    r101: { id: 14556, name: "Rogans 101", short: "Cápsulas de fórmula magistral · tadalafil 5 mg + vitamina D3", price: 350000, url: SHOP + "rogans-101/", img: "rogans-101.webp", kind: "oral" },
    r102: { id: 14560, name: "Rogans 102", short: "Cápsulas de fórmula magistral · tadalafil 8 mg + vitamina D3", price: 350000, url: SHOP + "rogans-102/", img: "rogans-102.webp", kind: "oral" },
    r103: { id: 14554, name: "Rogans 103", short: "Cápsulas de fórmula magistral · tadalafil 16 mg + vitamina D3", price: 350000, url: SHOP + "rogans-103/", img: "rogans-103.webp", kind: "oral" },
    r104: { id: 14551, name: "Rogans 104", short: "Cápsulas de fórmula magistral · tadalafil 20 mg + vitamina D3", price: 350000, url: SHOP + "rogans-104/", img: "rogans-104.webp", kind: "oral" },
    r120: { id: 14537, name: "Rogans 120", short: "Spray retardante de fórmula magistral · lidocaína 2,5 % · 60 ml", price: 80000, url: SHOP + "rogans-120/", img: "rogans-120.webp", kind: "topico" },
    r121: { id: 14542, name: "Rogans 121", short: "Spray retardante de fórmula magistral · lidocaína 6 % · 60 ml", price: 130000, url: SHOP + "rogans-121/", img: "rogans-121.webp", kind: "topico" },
    kit:  { id: 213, name: "Kit Eyaculación Precoz", short: "Kit de tratamiento para eyaculación precoz", price: 180000, before: 250000, url: SHOP + "eyaculacion-precoz/", img: "kit-eyaculacion-precoz.jpg", kind: "kit" },
    labIni: { id: 13251, name: "Panel Disfunción Eréctil Iniciales", short: "Exámenes de laboratorio", price: 79800, url: SHOP + "disfuncion-erectil-iniciales/", kind: "lab" },
    lab45:  { id: 13249, name: "Panel Disfunción Eréctil Iniciales 45+", short: "Exámenes de laboratorio", price: 107800, url: SHOP + "disfuncion-erectil-iniciales-45/", kind: "lab" },
    labComp:{ id: 13253, name: "Panel Disfunción Eréctil Complementarios", short: "Exámenes de laboratorio", price: 76300, url: SHOP + "disfuncion-erectil-complementarios/", kind: "lab" }
  };
  var ORAL_ORDER = ["r101", "r102", "r103", "r104"];

  function fmt(n) { return "$" + Math.round(n).toLocaleString("es-CO").replace(/,/g, "."); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // ---------- estado ----------
  var state = load() || { a: {}, datos: {} };
  if (!state.a) state.a = {};
  if (!state.datos) state.datos = {};
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }
  function A(id) { return state.a[id]; }
  function has(id, v) { var x = A(id); return Array.isArray(x) ? x.indexOf(v) >= 0 : x === v; }
  function objetivo() { return A("objetivo"); }
  function wantsDE() { return objetivo() === "de" || objetivo() === "ambos"; }
  function wantsEP() { return objetivo() === "ep" || objetivo() === "ambos"; }
  function is45() { return A("edad") === "45_59" || A("edad") === "60_mas"; }

  // ---------- cuestionario (PENDIENTE VALIDACIÓN MÉDICA) ----------
  var Q = [
    { id: "edad", title: "¿Qué edad tienes?", why: "La edad influye en qué fórmula es segura y en qué exámenes conviene revisar.", type: "single",
      options: [{ v: "menor_18", l: "Menos de 18 años" }, { v: "18_34", l: "18 a 34 años" }, { v: "35_44", l: "35 a 44 años" }, { v: "45_59", l: "45 a 59 años" }, { v: "60_mas", l: "60 años o más" }] },
    { id: "objetivo", title: "¿Cuál es tu objetivo principal?", why: "La disfunción eréctil y la eyaculación precoz tienen manejos distintos, y pueden presentarse juntas.", type: "single",
      options: [
        { v: "de", l: "Disfunción eréctil", d: "Dificultad para lograr o mantener una erección firme." },
        { v: "ep", l: "Eyaculación precoz", d: "Eyaculo antes de lo que deseo o me cuesta controlar el tiempo." },
        { v: "ambos", l: "Ambas", d: "Tengo dificultad con la erección y con el control de la eyaculación." }
      ] },
    { id: "duracion", title: "¿Hace cuánto lo notas?", type: "single",
      options: [{ v: "menos_3m", l: "Menos de 3 meses" }, { v: "3_12m", l: "Entre 3 y 12 meses" }, { v: "1_3a", l: "Entre 1 y 3 años" }, { v: "mas_3a", l: "Más de 3 años" }, { v: "siempre", l: "Desde siempre", d: "Desde mis primeras relaciones sexuales." }] },
    { id: "frecuencia", title: function () { return wantsEP() && !wantsDE() ? "¿Con qué frecuencia eyaculas antes de lo que deseas?" : "¿Con qué frecuencia te ocurre?"; },
      sub: "Piensa en tus relaciones de los últimos meses.", type: "single",
      options: [{ v: "ocasional", l: "Pocas veces", d: "Menos de la mitad de las veces." }, { v: "mitad", l: "Más o menos la mitad de las veces" }, { v: "mayoria", l: "La mayoría de las veces" }, { v: "siempre", l: "Casi siempre o siempre" }] },
    { id: "de_patron", title: "Cuando tienes dificultad con la erección, ¿cómo ocurre?", why: "Si ocurre solo en algunas situaciones, lo emocional suele pesar más. Si ocurre siempre, incluso al despertar, conviene revisar también causas físicas.", type: "single",
      cond: wantsDE,
      options: [
        { v: "situacional", l: "Solo en algunas situaciones", d: "Por ejemplo con estrés, cansancio o una pareja nueva." },
        { v: "constante", l: "En casi todas las relaciones" },
        { v: "matutinas", l: "Siempre, y también tengo menos erecciones al despertar" }
      ] },
    { id: "de_intensidad", title: "¿Qué tan difícil es mantener la erección hasta terminar la relación?", type: "single", cond: wantsDE,
      options: [{ v: "leve", l: "Poco difícil", d: "Casi siempre lo logro." }, { v: "moderada", l: "Moderadamente difícil" }, { v: "alta", l: "Muy difícil" }, { v: "extrema", l: "Extremadamente difícil o no lo logro" }] },
    { id: "ep_tiempo", title: "¿Cuánto tiempo pasa, aproximadamente, desde la penetración hasta la eyaculación?", type: "single", cond: wantsEP,
      options: [{ v: "antes", l: "Eyaculo antes de la penetración" }, { v: "menos_1", l: "Menos de 1 minuto" }, { v: "1_2", l: "Entre 1 y 2 minutos" }, { v: "mas_2", l: "Más de 2 minutos, pero antes de lo que deseo" }] },
    { id: "ep_control", title: "¿Qué tan difícil te resulta retrasar la eyaculación?", type: "single", cond: wantsEP,
      options: [{ v: "nada", l: "Nada o un poco difícil" }, { v: "moderado", l: "Moderadamente difícil" }, { v: "mucho", l: "Muy difícil" }, { v: "muchisimo", l: "Extremadamente difícil" }] },
    { id: "antecedentes", title: "¿Tienes alguna de estas condiciones?", sub: "Puedes elegir varias.", why: "La erección depende de la circulación. La presión alta, la diabetes o el colesterol alto pueden influir.", type: "multi", none: "ninguna",
      options: [{ v: "hipertension", l: "Presión arterial alta" }, { v: "diabetes", l: "Diabetes" }, { v: "colesterol", l: "Colesterol alto" }, { v: "ninguna", l: "Ninguna de estas" }, { v: "no_se", l: "No lo sé" }] },
    { id: "actividad", title: "¿Puedes hacer actividad física moderada sin dolor en el pecho ni falta de aire?", why: "La actividad sexual es un esfuerzo físico. Si el esfuerzo te causa síntomas, un médico debe revisar tu corazón antes de cualquier tratamiento.", type: "single",
      options: [{ v: "si", l: "Sí, sin problema" }, { v: "no", l: "No, me da dolor en el pecho o falta de aire" }, { v: "no_se", l: "No lo sé" }] },
    { id: "seguridad", title: "Por tu seguridad, ¿te aplica alguna de estas situaciones?", sub: "Puedes elegir varias.", why: "Algunas de estas situaciones contraindican las fórmulas orales para la erección. Si marcas alguna, te orientamos a la valoración médica.", type: "multi", none: "ninguna",
      options: [
        { v: "nitratos", l: "Uso nitratos para el corazón o poppers", d: "Por ejemplo nitroglicerina, isosorbida o nitrito de amilo." },
        { v: "hipotension", l: "Presión arterial muy baja (hipotensión severa)" },
        { v: "cardio", l: "Infarto, ACV o problema cardíaco reciente, o mi cardiólogo me dijo que evite la actividad sexual" },
        { v: "higado_rinon", l: "Enfermedad grave del hígado o del riñón" },
        { v: "priapismo", l: "He tenido una erección que duró más de 4 horas (priapismo)" },
        { v: "peyronie", l: "Curvatura o dolor en el pene (enfermedad de Peyronie)" },
        { v: "ninguna", l: "Ninguna de estas" }
      ] },
    { id: "medicamentos", title: "¿Tomas alguno de estos medicamentos?", sub: "Puedes elegir varios.", why: "Algunos medicamentos pueden afectar la función sexual o interactuar con el tratamiento. No suspendas nada por tu cuenta.", type: "multi", none: "ninguno", text: "Otros medicamentos o alergias (opcional)",
      options: [
        { v: "presion", l: "Medicamentos para la presión arterial" },
        { v: "prostata", l: "Medicamentos para la próstata (alfabloqueadores)" },
        { v: "antidepresivos", l: "Antidepresivos o ansiolíticos" },
        { v: "finasterida", l: "Finasterida o dutasterida", d: "Para la caída del cabello o la próstata." },
        { v: "ninguno", l: "Ninguno" }
      ] },
    { id: "previos", title: "¿Has usado antes alguno de estos tratamientos?", sub: "Puedes elegir varios.", type: "multi", none: "ninguno",
      options: [{ v: "sildenafil", l: "Sildenafil" }, { v: "tadalafil", l: "Tadalafil" }, { v: "spray", l: "Sprays o cremas retardantes" }, { v: "otros", l: "Suplementos u otros productos" }, { v: "ninguno", l: "Ninguno" }] },
    { id: "previos_resultado", title: "¿Cómo te fue con ese tratamiento?", type: "single",
      cond: function () { var p = A("previos"); return Array.isArray(p) && p.some(function (x) { return x !== "ninguno"; }); },
      options: [{ v: "bien", l: "Me funcionó bien" }, { v: "parcial", l: "Me funcionó poco o dejó de funcionar" }, { v: "nada", l: "No me funcionó" }, { v: "mal", l: "Me cayó mal o tuve efectos secundarios" }] },
    { id: "examenes", title: "¿Tienes exámenes de laboratorio recientes o quieres sumar un panel?", why: "Los exámenes ayudan al médico a revisar causas hormonales, metabólicas o vasculares.", type: "single",
      options: [{ v: "recientes", l: "Tengo exámenes recientes", d: "De los últimos 12 meses." }, { v: "sumar", l: "No tengo, quiero sumar el panel de exámenes" }, { v: "no", l: "No por ahora" }] },
    { id: "datos", title: "Tus datos para asociar el resumen médico a tu pedido", sub: "Un médico de Rogans revisa tus respuestas antes del despacho y te contacta si tiene preguntas.", type: "datos" }
  ];

  function visibleQ() { return Q.filter(function (q) { return !q.cond || q.cond(); }); }
  function titleOf(q) { return typeof q.title === "function" ? q.title() : q.title; }

  // ---------- banderas rojas (PENDIENTE VALIDACIÓN MÉDICA) ----------
  var FLAG_LABEL = {
    nitratos: "uso de nitratos o poppers",
    hipotension: "presión arterial muy baja",
    cardio: "problema cardíaco o ACV reciente",
    higado_rinon: "enfermedad grave del hígado o del riñón",
    priapismo: "antecedente de priapismo",
    peyronie: "curvatura o dolor en el pene",
    esfuerzo: "dolor en el pecho o falta de aire con actividad física moderada"
  };
  function flags() {
    var f = [];
    var s = A("seguridad");
    if (Array.isArray(s)) s.forEach(function (x) { if (x !== "ninguna") f.push(x); });
    if (A("actividad") === "no") f.push("esfuerzo");
    return f;
  }

  // ---------- recomendación (PENDIENTE VALIDACIÓN MÉDICA) ----------
  function scoreDE() {
    var s = 0, f = A("frecuencia"), i = A("de_intensidad"), p = A("de_patron"), pr = A("previos_resultado");
    s += { ocasional: 0, mitad: 1, mayoria: 2, siempre: 3 }[f] || 0;
    s += { leve: 0, moderada: 1, alta: 2, extrema: 3 }[i] || 0;
    if (p === "matutinas") s += 1;
    if (pr === "parcial" || pr === "nada") s += 1;
    return s;
  }
  function oralFor(score) { return score <= 1 ? "r101" : score <= 3 ? "r102" : score <= 5 ? "r103" : "r104"; }
  function prevOral() {
    var t = (state.a.medicamentos_texto || "").toLowerCase();
    var m = t.match(/rogans\s*10([1-4])/);
    if (m) return "r10" + m[1];
    return null;
  }
  function recommendDE() {
    var score = scoreDE(), id = oralFor(score), why = [];
    var pr = A("previos_resultado");
    var usedOral = has("previos", "sildenafil") || has("previos", "tadalafil");
    why.push(score <= 1 ? "Describes una dificultad leve u ocasional con la erección." : score <= 3 ? "Describes una dificultad moderada con la erección." : "Describes una dificultad frecuente o marcada con la erección.");
    if (usedOral && (pr === "parcial" || pr === "nada")) why.push("Contaste que un tratamiento oral anterior te funcionó poco o no te funcionó; el médico revisa si conviene ajustar la concentración.");
    if (pr === "mal") why.push("Contaste que un tratamiento anterior te cayó mal: el médico revisa la tolerancia antes de confirmar la fórmula.");
    if (A("de_patron") === "matutinas") why.push("También notas menos erecciones al despertar, por eso sugerimos revisar exámenes.");
    // Alternativa: un paso más abajo si la dificultad es leve, un paso más arriba en los demás casos.
    var idx = ORAL_ORDER.indexOf(id);
    var alt = score <= 1 ? ORAL_ORDER[Math.min(idx + 1, 3)] : ORAL_ORDER[Math.max(idx - 1, 0)];
    if (alt === id) alt = ORAL_ORDER[idx + 1] || ORAL_ORDER[idx - 1];
    return { id: id, alt: alt, why: why, score: score };
  }
  function recommendEP() {
    var t = A("ep_tiempo"), c = A("ep_control"), f = A("frecuencia"), why = [];
    var severe = t === "antes" || t === "menos_1" || c === "mucho" || c === "muchisimo" || f === "siempre";
    var mild = (t === "mas_2") && (c === "nada") && (f === "ocasional" || f === "mitad");
    var id = severe ? "kit" : mild ? "r120" : "r121";
    if (severe) why.push("Describes poco tiempo hasta la eyaculación, poco control o que ocurre casi siempre; el kit es la opción más completa de Rogans para eyaculación precoz.");
    else if (mild) why.push("Describes una dificultad leve u ocasional; sugerimos el spray retardante de menor concentración.");
    else why.push("Describes una dificultad moderada con el control; sugerimos el spray retardante de mayor concentración.");
    if (has("previos", "spray")) why.push("Ya usaste sprays o cremas retardantes: el médico revisa cómo te fue para confirmar la opción.");
    var alts = ["kit", "r121", "r120"].filter(function (x) { return x !== id; });
    return { id: id, alts: alts, why: why };
  }
  function labFor() {
    if (is45()) return "lab45";
    return "labIni";
  }
  function labSuggested() {
    var ant = A("antecedentes");
    var metabolic = Array.isArray(ant) && ant.some(function (x) { return x === "hipertension" || x === "diabetes" || x === "colesterol" || x === "no_se"; });
    return A("examenes") === "sumar" || is45() || metabolic || A("de_patron") === "matutinas";
  }

  // ---------- navegación ----------
  function go(h) { if (location.hash === "#" + h) render(); else location.hash = h; window.scrollTo({ top: 0, behavior: "smooth" }); }
  function route() {
    var raw = location.hash || "";
    var parts = raw.split("?");
    var q = new URLSearchParams(parts[1] || "");
    var pre = q.get("pre");
    if (pre && ["de", "ep", "ambos"].indexOf(pre) >= 0 && !state.a.objetivo) { state.a.objetivo = pre; save(); }
    var path = parts[0];
    if (path === "#resultado") return { view: "resultado" };
    if (path === "#menor") return { view: "menor" };
    var m = path.match(new RegExp("^#q/([a-z_]+)$"));
    return { view: "q", id: m ? m[1] : "edad" };
  }

  function nextAfter(id) {
    if (id === "edad" && A("edad") === "menor_18") { go("menor"); return; }
    var qs = visibleQ(), i = qs.findIndex(function (q) { return q.id === id; });
    if (i >= 0 && i < qs.length - 1) go("q/" + qs[i + 1].id);
    else go("resultado");
  }
  function backFrom(id) {
    var qs = visibleQ(), i = qs.findIndex(function (q) { return q.id === id; });
    if (i > 0) go("q/" + qs[i - 1].id);
    else location.href = "../";
  }

  // ---------- piezas comunes ----------
  function trust() {
    var items = [
      ["IPS habilitada en Bogotá", "Sede física: Autopista Norte # 106-71, Of. 401"],
      ["Revisión médica antes del despacho", "Un médico de Rogans revisa tu cuestionario"],
      ["Fórmulas magistrales", "Certificación INVIMA en Buenas Prácticas de Elaboración (BPE)"],
      ["Envío discreto", "Empaque neutro, sin referencias al contenido"]
    ];
    return '<section aria-label="Por qué confiar en Rogans" class="mt-8 rounded-3xl bg-primary-50 p-5"><ul class="grid gap-4 sm:grid-cols-2">' +
      items.map(function (i) { return '<li class="flex gap-3"><span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-primary-700">' + CHECK + '</span><div><p class="text-sm font-semibold text-primary-950">' + i[0] + '</p><p class="text-xs text-muted">' + i[1] + "</p></div></li>"; }).join("") +
      "</ul></section>";
  }
  function asyncNote() {
    return '<div class="mt-4 rounded-2xl border border-primary-200 bg-primary-50 p-4 text-sm" data-async-note>' +
      '<p class="font-semibold text-primary-950">Revisión médica asincrónica antes del despacho</p>' +
      '<p class="mt-1 text-ink">Un médico de Rogans revisa tu cuestionario de forma asincrónica antes del despacho, puede ajustar la fórmula o la dosis si clínicamente conviene, y te contactará directamente si tiene alguna pregunta sobre tus respuestas.</p></div>';
  }
  function secondaryCita() {
    return '<aside class="mt-5 rounded-2xl border border-line bg-surface p-4 text-sm text-muted" aria-label="Segunda opción: consulta médica primero" data-secondary-cita>' +
      '<p class="font-medium text-ink">¿Prefieres pagar y agendar primero la consulta médica?</p>' +
      '<p class="mt-1">Puedes pagar y agendar por la web la valoración médica en salud sexual por <strong>' + fmt(60000) + '</strong> (videollamada o presencial en Bogotá) antes de llevar el tratamiento o los exámenes. Cubre solo la consulta; no es redimible en productos, exámenes ni tratamientos.</p>' +
      '<a href="' + URL_CITA + '" target="_blank" rel="noopener" class="btn-ghost mt-3 w-full sm:w-auto !text-sm" data-cta="secundario-consulta">Pagar y agendar la consulta médica (' + fmt(60000) + ')</a></aside>';
  }
  function timeline() {
    var s = [
      ["Compras por la web", "Eliges tu fórmula sugerida o el panel de exámenes y completas la compra en rogansya.com."],
      ["Revisión médica asincrónica", "Un médico de Rogans revisa tu cuestionario antes del despacho, sin necesidad de una cita en vivo."],
      ["Fórmula confirmada o ajustada", "El médico confirma la fórmula o la ajusta si clínicamente conviene, y te contacta si tiene preguntas sobre tus respuestas."],
      ["Envío discreto", "Tu pedido llega en empaque neutro, sin logos ni referencias al contenido."]
    ];
    return '<ol class="relative mt-4 space-y-5 border-l-2 border-primary-200 pl-6">' + s.map(function (x, i) {
      return '<li class="relative"><span class="absolute -left-[35px] flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-muted border-2 border-primary-200">' + (i + 1) + '</span><p class="font-semibold">' + x[0] + '</p><p class="text-sm text-muted">' + x[1] + "</p></li>";
    }).join("") + "</ol>";
  }
  function productImg(p, cls) {
    if (!p.img) return '<span class="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.5L4.7 20.6A1 1 0 0 0 5.6 22h12.8a1 1 0 0 0 .9-1.4L14 9.5V2"/><path d="M8.5 2h7"/></svg></span>';
    return '<img src="../assets/img/productos/' + p.img + '" alt="' + esc(p.name) + '" width="96" height="96" loading="lazy" class="' + (cls || "h-16 w-16") + ' shrink-0 rounded-xl bg-surface object-contain p-1 ring-1 ring-line">';
  }
  function priceHtml(p) { return '<strong>' + fmt(p.price) + '</strong>' + (p.before ? ' <span class="text-xs text-muted line-through">' + fmt(p.before) + "</span>" : "") + ' <span class="text-xs text-muted">COP</span>'; }

  function mainCard(p, label, cta) {
    return '<article class="card border-2 border-primary-500" data-recomendado="' + p.id + '">' +
      '<p class="text-sm font-semibold text-primary-700">' + esc(label) + '</p>' +
      '<div class="mt-3 flex items-start gap-4">' + productImg(p, "h-20 w-20") +
      '<div class="min-w-0"><h3 class="text-xl font-bold text-primary-950">' + esc(p.name) + '</h3><p class="text-sm text-muted">' + esc(p.short) + '</p><p class="mt-1 text-lg">' + priceHtml(p) + "</p></div></div>" +
      '<a href="' + p.url + '" target="_blank" rel="noopener" class="btn-accent mt-4 w-full" data-cta="' + cta + '" data-producto="' + p.id + '">' + esc("Comprar " + p.name + " por la web — " + fmt(p.price)) + "</a>" +
      '<p class="mt-2 text-center text-xs text-muted">Te lleva a la página del producto en rogansya.com.</p></article>';
  }
  function altCard(p, label) {
    return '<article class="card flex flex-col justify-between" data-alternativa="' + p.id + '"><div class="flex items-start gap-3">' + productImg(p) +
      '<div class="min-w-0"><p class="text-xs font-semibold text-primary-700">' + esc(label || "Otra opción") + '</p><h3 class="font-semibold">' + esc(p.name) + '</h3><p class="text-xs text-muted">' + esc(p.short) + '</p><p class="mt-1 text-sm">' + priceHtml(p) + "</p></div></div>" +
      '<a href="' + p.url + '" target="_blank" rel="noopener" class="btn-primary mt-4 w-full !text-sm" data-cta="alternativa" data-producto="' + p.id + '">Comprar ' + esc(p.name) + " por la web</a></article>";
  }
  function labBlock(highlight) {
    var main = labFor();
    var list = [main, "labComp"].concat(main === "lab45" ? ["labIni"] : ["lab45"]);
    var seen = {};
    list = list.filter(function (x) { if (seen[x]) return false; seen[x] = true; return true; });
    var note = A("examenes") === "recientes" ? "Indicaste que tienes exámenes recientes: tenlos a mano, el médico puede pedírtelos." :
      (is45() ? "Por tu edad, el panel sugerido es el de Iniciales 45+." : "El panel sugerido es el de Iniciales.");
    return '<section class="mt-8" aria-labelledby="h-labs" data-labs><h2 id="h-labs" class="text-lg font-semibold">' + (highlight ? "También puedes empezar por los exámenes médicos" : "Exámenes médicos complementarios") + '</h2>' +
      '<p class="mt-1 text-sm text-muted">' + note + " Comprar los exámenes por la web es otra forma de empezar tu proceso.</p>" +
      '<div class="mt-3 grid gap-4 sm:grid-cols-2">' + list.map(function (k, i) { return altCard(P[k], i === 0 ? "Panel sugerido" : "Panel disponible"); }).join("") + "</div></section>";
  }

  // ---------- vistas ----------
  function viewQuestion(id) {
    var qs = visibleQ(), idx = qs.findIndex(function (q) { return q.id === id; });
    if (idx < 0) { go("q/" + qs[0].id); return ""; }
    var q = qs[idx], val = A(q.id), title = titleOf(q), body = "";
    if (q.type === "single") {
      body = '<div class="mt-6 grid gap-3" role="radiogroup" aria-label="' + esc(title) + '">' + q.options.map(function (o) {
        var on = val === o.v;
        return '<button type="button" role="radio" class="opt !items-start" data-single="' + esc(o.v) + '" aria-checked="' + on + '"><span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-white ' + (on ? "bg-primary-600 border-primary-600" : "border-line") + '">' + (on ? CHECK : "") + '</span><span class="text-left"><span class="block">' + esc(o.l) + "</span>" + (o.d ? '<span class="block text-xs text-muted">' + esc(o.d) + "</span>" : "") + "</span></button>";
      }).join("") + "</div>";
    } else if (q.type === "multi") {
      var arr = Array.isArray(val) ? val : [];
      body = '<div class="mt-6 grid gap-3">' + q.options.map(function (o) {
        var on = arr.indexOf(o.v) >= 0;
        return '<button type="button" role="checkbox" class="opt !items-start" data-multi="' + esc(o.v) + '" aria-checked="' + on + '"><span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 text-white ' + (on ? "bg-primary-600 border-primary-600" : "border-line") + '">' + (on ? CHECK : "") + '</span><span class="text-left"><span class="block">' + esc(o.l) + "</span>" + (o.d ? '<span class="block text-xs text-muted">' + esc(o.d) + "</span>" : "") + "</span></button>";
      }).join("") + "</div>" +
        (q.text ? '<label class="mt-5 block"><span class="label">' + esc(q.text) + '</span><textarea id="qtext" rows="3" class="field" placeholder="Escribe aquí (opcional)">' + esc(state.a[q.id + "_texto"] || "") + "</textarea></label>" : "") +
        '<button type="button" class="btn-primary mt-6 w-full sm:w-auto" data-next ' + (arr.length ? "" : "disabled") + ">Continuar</button>";
    } else if (q.type === "datos") {
      var d = state.datos;
      body = '<form class="mt-6 grid gap-4" id="datos-form" novalidate>' +
        '<label class="block"><span class="label">Nombre completo</span><input class="field" id="d-nombre" name="nombre" autocomplete="name" value="' + esc(d.nombre || "") + '" required></label>' +
        '<div class="grid gap-4 sm:grid-cols-2"><label class="block"><span class="label">Correo electrónico</span><input class="field" id="d-correo" name="correo" type="email" autocomplete="email" inputmode="email" value="' + esc(d.correo || "") + '"></label>' +
        '<label class="block"><span class="label">Teléfono</span><input class="field" id="d-telefono" name="telefono" type="tel" autocomplete="tel" inputmode="tel" value="' + esc(d.telefono || "") + '"></label></div>' +
        '<label class="block"><span class="label">Ciudad</span><input class="field" id="d-ciudad" name="ciudad" autocomplete="address-level2" value="' + esc(d.ciudad || "") + '" required></label>' +
        '<label class="opt !items-start cursor-pointer"><input type="checkbox" id="d-autoriza" class="mt-1 h-5 w-5 shrink-0"' + (d.autoriza ? " checked" : "") + '><span class="text-sm">Autorizo a Rogans S.A.S. a tratar mis datos, incluidos datos sensibles de salud, para la revisión médica de mi caso, según la <a class="underline" href="https://rogansya.com/politica-privacidad/" target="_blank" rel="noopener">política de privacidad</a>.</span></label>' +
        '<p id="datos-error" class="hidden text-sm text-red-600" role="alert"></p>' +
        '<button type="submit" class="btn-accent w-full sm:w-auto">Ver mi fórmula sugerida</button>' +
        '<p class="text-xs text-muted">Vista previa: tus datos se guardan solo en este navegador y no se envían a ningún servidor.</p>' +
        "</form>";
    }
    return '<section class="mx-auto max-w-xl pt-2">' +
      '<div class="h-2 w-full overflow-hidden rounded-full bg-surface" aria-hidden="true"><div class="h-full rounded-full bg-primary-500" style="width:' + Math.round((idx / qs.length) * 100) + '%"></div></div>' +
      '<div class="mt-3 flex items-center justify-between text-sm text-muted"><button type="button" class="inline-flex min-h-[44px] items-center font-medium text-primary-800 hover:underline" data-back>← Atrás</button><span>Pregunta ' + (idx + 1) + " de " + qs.length + "</span></div>" +
      '<h1 class="mt-4 text-2xl font-bold leading-snug text-primary-950">' + esc(title) + "</h1>" +
      (q.sub ? '<p class="mt-1 text-sm text-muted">' + esc(q.sub) + "</p>" : "") +
      (q.why ? '<details class="mt-3 rounded-2xl bg-surface px-4 py-3 text-sm"><summary class="flex min-h-[44px] cursor-pointer items-center font-medium text-primary-800">¿Por qué lo preguntamos?</summary><p class="mt-1 text-muted">' + esc(q.why) + "</p></details>" : "") +
      body +
      '<p class="mt-8 flex items-center gap-2 text-xs text-muted"><span aria-hidden="true">🔒</span> Tus respuestas son confidenciales. Es una evaluación orientativa: no es un diagnóstico; el médico confirma.</p>' +
      "</section>" + '<div class="mx-auto max-w-xl">' + trust() + "</div>";
  }

  function viewMenor() {
    return '<section class="mx-auto max-w-xl pt-6 text-center" data-salida="menor">' +
      '<div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-primary-700" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/></svg></div>' +
      '<h1 class="mt-5 text-2xl font-bold text-primary-950">Este test médico es solo para mayores de 18 años</h1>' +
      '<p class="mt-3 text-muted">No mostramos fórmulas ni opciones de compra a menores de edad. Si algo te preocupa, habla con tus padres o acude con un acudiente a un médico de confianza.</p>' +
      '<div class="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center"><button type="button" class="btn-ghost" data-go="q/edad">Cometí un error en mi respuesta</button><a href="../" class="btn-primary">Salir</a></div></section>';
  }

  function summaryHtml() {
    var rows = visibleQ().filter(function (q) { return q.type !== "datos"; }).map(function (q) {
      var v = A(q.id); if (v == null || (Array.isArray(v) && !v.length)) return "";
      var labels = (Array.isArray(v) ? v : [v]).map(function (x) { var o = (q.options || []).find(function (y) { return y.v === x; }); return o ? o.l : x; });
      var extra = state.a[q.id + "_texto"] ? " · " + state.a[q.id + "_texto"] : "";
      return '<li class="py-2"><span class="block text-xs text-muted">' + esc(titleOf(q)) + '</span><span class="text-sm">' + esc(labels.join(", ") + extra) + "</span></li>";
    }).join("");
    var d = state.datos;
    return '<details class="mt-8 rounded-2xl border border-line p-4" data-resumen><summary class="flex min-h-[44px] cursor-pointer items-center font-semibold">Resumen de tu cuestionario médico</summary>' +
      (d.nombre ? '<p class="mt-2 text-sm"><span class="text-muted">Paciente:</span> ' + esc(d.nombre) + (d.ciudad ? " · " + esc(d.ciudad) : "") + "</p>" : "") +
      '<ul class="mt-2 divide-y divide-line">' + rows + "</ul></details>";
  }

  function viewRedFlag(f) {
    var oral = wantsDE();
    return '<section class="mx-auto max-w-2xl pt-2" data-resultado="bandera-roja">' +
      '<button type="button" class="inline-flex min-h-[44px] items-center text-sm font-medium text-primary-800 hover:underline" data-go="q/datos">← Revisar mis datos</button>' +
      '<p class="mt-2 text-sm font-semibold text-red-600">Revisión médica obligatoria antes de cualquier fórmula</p>' +
      '<h1 class="mt-1 text-2xl font-bold text-primary-950 sm:text-3xl">Por tu seguridad, primero necesitas una valoración médica</h1>' +
      '<p class="mt-3 text-muted">Marcaste: <strong>' + esc(f.map(function (x) { return FLAG_LABEL[x] || x; }).join(", ")) + '</strong>. Esto no significa que no haya solución: significa que un médico debe revisar tu historia clínica antes de indicar cualquier tratamiento.</p>' +
      (f.indexOf("nitratos") >= 0 ? '<div class="mt-4 rounded-2xl border border-red-500 bg-surface p-4 text-sm"><strong>Importante:</strong> si usas nitratos o poppers, no tomes medicamentos para la erección por tu cuenta. Juntos pueden bajar la presión arterial de forma peligrosa.</div>' : "") +
      (oral ? '<p class="mt-3 text-sm text-muted" data-bloqueo-oral>Por eso no te mostramos compra directa de fórmulas orales.</p>' : '<p class="mt-3 text-sm text-muted" data-bloqueo-oral>Por eso no te mostramos compra directa de fórmulas: el médico define qué es seguro para ti.</p>') +
      '<div class="card mt-6 border-2 border-primary-500" data-cta-valoracion>' +
        '<p class="text-sm font-semibold text-primary-700">Siguiente paso</p>' +
        '<h2 class="mt-1 text-xl font-bold text-primary-950">Valoración médica en salud sexual</h2>' +
        '<p class="mt-1 text-sm text-muted">Videollamada desde casa o presencial en nuestra sede de Bogotá. El médico revisa tu historia, tus medicamentos y define el manejo seguro para tu caso.</p>' +
        '<p class="mt-2 text-2xl font-bold">' + fmt(60000) + ' <span class="text-sm font-normal text-muted">COP</span></p>' +
        '<a href="' + URL_CITA + '" target="_blank" rel="noopener" class="btn-accent mt-4 w-full" data-cta="valoracion-web">Pagar y agendar la valoración médica por la web — ' + fmt(60000) + '</a>' +
        '<a href="' + URL_AGENDA + '" target="_blank" rel="noopener" class="mt-3 inline-flex min-h-[44px] items-center text-sm font-medium text-primary-800 underline underline-offset-2">Ver la página de salud sexual de Rogans</a>' +
      "</div>" +
      summaryHtml() + trust() + "</section>";
  }

  function viewResultado() {
    if (A("edad") === "menor_18") { go("menor"); return ""; }
    if (!objetivo() || !A("edad")) { go("q/edad"); return ""; }
    if (!state.datos.nombre) { go("q/datos"); return ""; }
    var f = flags();
    if (f.length) return viewRedFlag(f);

    var nombre = state.datos.nombre ? esc(state.datos.nombre.split(" ")[0]) + ", e" : "E";
    var html = '<section class="mx-auto max-w-3xl pt-2" data-resultado="' + esc(objetivo()) + '">' +
      '<button type="button" class="inline-flex min-h-[44px] items-center text-sm font-medium text-primary-800 hover:underline" data-go="q/datos">← Revisar mis datos</button>' +
      '<p class="mt-2 text-sm font-semibold text-primary-700">Tu resultado</p>';
    var why = [], alts = [];

    if (objetivo() === "de") {
      var r = recommendDE(), p = P[r.id];
      html += '<h1 class="mt-1 text-2xl font-bold text-primary-950 sm:text-3xl">' + nombre + 'sta es tu fórmula sugerida</h1>' +
        '<p class="mt-2 text-muted">Según tus respuestas, la fórmula sugerida para disfunción eréctil es <strong>' + esc(p.name) + '</strong>. Es una orientación: el médico confirma o ajusta la fórmula.</p>' +
        '<div class="mt-6">' + mainCard(p, "Fórmula sugerida · Disfunción eréctil", "principal-tratamiento") + "</div>";
      why = r.why; alts = [[r.alt, "Alternativa que el médico puede considerar"]];
    } else if (objetivo() === "ep") {
      var e = recommendEP(), pe = P[e.id];
      html += '<h1 class="mt-1 text-2xl font-bold text-primary-950 sm:text-3xl">' + nombre + 'ste es tu tratamiento sugerido</h1>' +
        '<p class="mt-2 text-muted">Según tus respuestas, el tratamiento sugerido para eyaculación precoz es <strong>' + esc(pe.name) + '</strong>. Es una orientación: el médico confirma o ajusta el tratamiento.</p>' +
        '<div class="mt-6">' + mainCard(pe, "Tratamiento sugerido · Eyaculación precoz", "principal-tratamiento") + "</div>";
      why = e.why; alts = e.alts.map(function (x) { return [x, "Otra opción para eyaculación precoz"]; });
    } else {
      var rd = recommendDE(), re = recommendEP(), pd = P[rd.id], pp = P[re.id];
      html += '<h1 class="mt-1 text-2xl font-bold text-primary-950 sm:text-3xl">' + nombre + 'ste es tu tratamiento sugerido para ambas condiciones</h1>' +
        '<p class="mt-2 text-muted">Según tus respuestas, sugerimos <strong>' + esc(pd.name) + '</strong> para la erección y <strong>' + esc(pp.name) + '</strong> para el control de la eyaculación. Es una orientación: el médico confirma o ajusta el tratamiento.</p>' +
        '<div class="mt-6 grid gap-4 sm:grid-cols-2">' + mainCard(pd, "Fórmula sugerida · Disfunción eréctil", "principal-tratamiento") + mainCard(pp, "Tratamiento sugerido · Eyaculación precoz", "principal-tratamiento") + "</div>";
      why = rd.why.concat(re.why); alts = [[rd.alt, "Alternativa para la erección"]];
    }

    html += asyncNote();
    html += '<div class="mt-4 rounded-2xl bg-surface p-4 text-sm"><p class="font-semibold">Por qué te sugerimos esto</p><ul class="mt-2 space-y-1 text-muted">' + why.map(function (w) { return '<li class="flex gap-2"><span class="text-primary-700">' + CHECK + "</span><span>" + esc(w) + "</span></li>"; }).join("") + "</ul></div>";
    html += secondaryCita();
    html += labBlock(labSuggested());
    if (alts.length) html += '<section class="mt-8" aria-labelledby="h-otras"><h2 id="h-otras" class="text-lg font-semibold">Otras opciones</h2><div class="mt-3 grid gap-4 sm:grid-cols-2">' + alts.map(function (x) { return altCard(P[x[0]], x[1]); }).join("") + "</div></section>";
    html += '<section class="mt-8"><h2 class="text-lg font-semibold">Qué pasa después de comprar</h2>' + timeline() + "</section>";
    html += summaryHtml();
    html += '<p class="mt-6 text-xs text-muted">Este resultado es orientativo y no reemplaza la valoración médica. Ningún tratamiento garantiza resultados.</p>';
    html += trust() + "</section>";
    return html;
  }

  // ---------- render ----------
  function render() {
    if (!$app) return;
    var r = route(), html = "";
    if (r.view === "resultado") html = viewResultado();
    else if (r.view === "menor") html = viewMenor();
    else html = viewQuestion(r.id);
    if (html) $app.innerHTML = html;
    bind();
  }

  function keepText(q) { var t = document.getElementById("qtext"); if (q && q.text && t) state.a[q.id + "_texto"] = t.value.trim(); }

  function bind() {
    var r = route();
    var qs = visibleQ();
    var q = qs.find(function (x) { return x.id === r.id; });

    $app.querySelectorAll("[data-go]").forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-go")); }); });
    var back = $app.querySelector("[data-back]");
    if (back && q) back.addEventListener("click", function () { keepText(q); save(); backFrom(q.id); });

    if (!q || r.view !== "q") return;

    if (q.type === "single") {
      $app.querySelectorAll("[data-single]").forEach(function (b) {
        b.addEventListener("click", function () { state.a[q.id] = b.getAttribute("data-single"); save(); nextAfter(q.id); });
      });
    } else if (q.type === "multi") {
      $app.querySelectorAll("[data-multi]").forEach(function (b) {
        b.addEventListener("click", function () {
          keepText(q);
          var v = b.getAttribute("data-multi");
          var arr = Array.isArray(state.a[q.id]) ? state.a[q.id].slice() : [];
          if (v === q.none) arr = arr.indexOf(v) >= 0 ? [] : [v];
          else { arr = arr.filter(function (x) { return x !== q.none; }); arr = arr.indexOf(v) >= 0 ? arr.filter(function (x) { return x !== v; }) : arr.concat([v]); }
          state.a[q.id] = arr; save(); render();
        });
      });
      var nx = $app.querySelector("[data-next]");
      if (nx) nx.addEventListener("click", function () { keepText(q); save(); if (Array.isArray(state.a[q.id]) && state.a[q.id].length) nextAfter(q.id); });
    } else if (q.type === "datos") {
      var form = document.getElementById("datos-form");
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var d = {
          nombre: document.getElementById("d-nombre").value.trim(),
          correo: document.getElementById("d-correo").value.trim(),
          telefono: document.getElementById("d-telefono").value.trim(),
          ciudad: document.getElementById("d-ciudad").value.trim(),
          autoriza: document.getElementById("d-autoriza").checked
        };
        var err = "";
        if (!d.nombre) err = "Escribe tu nombre completo.";
        else if (!d.correo && !d.telefono) err = "Escribe un correo o un teléfono para que el médico pueda contactarte.";
        else if (d.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) err = "Revisa el correo electrónico.";
        else if (!d.ciudad) err = "Escribe tu ciudad.";
        else if (!d.autoriza) err = "Necesitamos tu autorización para el tratamiento de datos de salud.";
        var box = document.getElementById("datos-error");
        if (err) { box.textContent = err; box.classList.remove("hidden"); return; }
        state.datos = d; save(); go("resultado");
      });
    }
  }

  window.addEventListener("hashchange", render);
  if (!location.hash) history.replaceState(null, "", "#q/edad");
  render();
})();
