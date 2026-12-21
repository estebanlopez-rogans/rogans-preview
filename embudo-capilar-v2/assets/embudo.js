/*
 * Prototipo embudo capilar Rogans v2 (estilo Choiz) — JS sin dependencias.
 * Pasos: cuestionario (14 preguntas) → no apto / resultado → plan → checkout simulado → /gracias/.
 * v2: UTM/ttclid en todo el recorrido, payload simulado para Odoo, pago simulado (nada se envía ni se cobra).
 * PROTOTIPO DE PRUEBA. Preguntas, criterios de "no apto" y lógica de recomendación:
 * PENDIENTE VALIDACIÓN DEL ÁREA MÉDICA. Garantía, consentimientos y promesas: PENDIENTE LEGAL.
 * Precios: rogansya.com (API pública de WooCommerce), verificados el 11-dic-2026. Datos reales de la empresa, equipo, envíos y consulta: ver /validacion/ (parte A).
 * El checkout es simulado: no cobra, no guarda ni envía datos fuera del navegador.
 */
(function () {
  "use strict";

  // ---------- utilidades ----------
  var $app = document.getElementById("app");
  var fmt = function (n) { return "$" + Math.round(n).toLocaleString("es-CO").replace(/,/g, "."); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  // Áreas de validación: med = área médica, legal = Legal, com = Comercial.
  var URL_TYC = "https://rogansya.com/terminos-y-condiciones-generales/", URL_PRIV = "https://rogansya.com/politica-privacidad/", URL_FIN = "https://rogansya.com/financiamiento/", URL_DEV = "https://rogansya.com/politica-de-devoluciones-y-reembolsos/";
  var CHECK = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7.2 5.8 10 11 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var KEY = "rogans-embudo-capilar-v2";
  var state = load() || { answers: {}, cart: null, order: null, events: [] };
  if (state.recMode !== "suscripcion") state.recMode = "unica";
  // fotos: si se recarga la página, las vistas previas en memoria se pierden; se reinicia el conteo.
  if (!state.events) state.events = [];
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }

  // ---------- catálogo (precios reales de rogansya.com, 17-nov-2026) ----------
  var P = {
    r74: { name: "Rogans 74+ con Dutasteride y Minoxidil", short: "Cápsulas magistrales · dutasterida + minoxidil", img: "rogans-74", rx: true, caps: true, p90: 250000, p180: 340000 },
    r72: { name: "Rogans 72M con Minoxidil", short: "Cápsulas magistrales · minoxidil", img: "rogans-72m", rx: true, caps: true, p90: 250000, p180: 340000 },
    r71: { name: "Rogans 71+ con Dutasteride", short: "Cápsulas magistrales · dutasterida", img: "rogans-71", rx: true, caps: true, p90: 250000, p180: 340000 },
    t56: { name: "Tónico Capilar Rogans 56", short: "Tónico tópico 120 ml", img: "tonico-56", rx: true, price: 204000 },
    ton: { name: "Tónico Capilar Rogans", short: "Tónico diario con Kopyrrol y Kopexil", img: "tonico-rogans", rx: false, price: 98000 },
    vit: { name: "Vitapel Rogans", short: "Multivitamínico para cabello, piel y uñas", img: "vitapel", rx: false, price: 189900 },
    ren: { name: "Shampoo Anticaída Renew", short: "Shampoo para canas y anticaída", img: "shampoo-renew", rx: false, price: 98000, out: true }
  };
  function unitPrice(id, months) { var p = P[id]; if (p.caps) return months === 6 ? p.p180 : p.p90; return p.price * (months === 6 ? 2 : 1); }
  function unitLabel(id, months) { var p = P[id]; if (p.caps) return (months === 6 ? "180" : "90") + " cápsulas"; return (months === 6 ? "2 unidades" : "1 unidad"); }

  var PLANS = {
    doble: { name: "Plan Doble Acción", tag: "Oral + tópico", items: ["r74", "t56"],
      why: ["Indicaste una caída marcada o de varios años, o que quieres recuperar densidad.", "Combina una cápsula magistral con un tónico tópico para actuar por dos vías.", "No reportaste contraindicaciones para dutasterida ni minoxidil."] },
    oral: { name: "Plan Esencial Oral", tag: "1 cápsula al día", items: ["r74"],
      why: ["Tu caída es leve o moderada y quieres frenarla.", "Una sola cápsula diaria facilita la constancia, que es lo que más pesa en el resultado.", "No reportaste contraindicaciones para dutasterida ni minoxidil."] },
    minox: { name: "Plan Minoxidil", tag: "Sin inhibidor de 5-alfa reductasa", items: ["r72"],
      why: ["Por tus respuestas, preferimos evitar la dutasterida de entrada.", "El minoxidil estimula la fase de crecimiento del cabello.", "El médico define la dosis al revisar tu caso."] },
    dut: { name: "Plan Dutasterida", tag: "Sin minoxidil", items: ["r71"],
      why: ["Reportaste alergia o mala tolerancia al minoxidil.", "La dutasterida actúa sobre el componente hormonal de la caída.", "El médico confirma si es adecuado para ti."] },
    mujer: { name: "Plan Mujer", tag: "Minoxidil + nutrición capilar", items: ["r72", "vit"],
      why: ["Es una opción frecuente para la caída difusa en mujeres.", "Suma un multivitamínico para cabello, piel y uñas.", "Si el médico lo considera, puede pedir exámenes (por ejemplo, hierro o tiroides) antes de formular."] },
    prev: { name: "Plan Prevención", tag: "Sin fórmula médica", items: ["ton", "vit"],
      why: ["No notas una caída importante y quieres cuidarte a tiempo.", "Tónico diario y multivitamínico, sin medicamentos de fórmula.", "Si con el tiempo notas más caída, puedes pasar a un plan con fórmula."] }
  };

  // ---------- ilustraciones ----------
  var NORWOOD = ["<svg viewBox=\"0 0 90 104\" width=\"92\" height=\"104\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><ellipse cx=\"14\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"76\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><rect x=\"36\" y=\"90\" width=\"18\" height=\"8\" rx=\"3\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"45\" cy=\"52\" rx=\"29\" ry=\"36\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1.25\"/><ellipse cx=\"45\" cy=\"52\" rx=\"28\" ry=\"35\" fill=\"#2c221d\"/><path d=\"M30 20 Q45 16 60 20 Q52 18 45 18 Q38 18 30 20Z\" fill=\"#2c221d\"/><path d=\"M42 8 L45 5 L48 8\" fill=\"none\" stroke=\"#9a7b68\" stroke-width=\"1\" stroke-linecap=\"round\"/></svg>", "<svg viewBox=\"0 0 90 104\" width=\"92\" height=\"104\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><ellipse cx=\"14\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"76\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><rect x=\"36\" y=\"90\" width=\"18\" height=\"8\" rx=\"3\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"45\" cy=\"52\" rx=\"29\" ry=\"36\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1.25\"/><ellipse cx=\"45\" cy=\"52\" rx=\"28\" ry=\"35\" fill=\"#2c221d\"/><path d=\"M17 28 C22 22, 28 26, 29 36 C24 40, 16 40, 17 28Z\" fill=\"#e9c6ab\"/><path d=\"M73 28 C68 22, 62 26, 61 36 C66 40, 74 40, 73 28Z\" fill=\"#e9c6ab\"/><path d=\"M42 8 L45 5 L48 8\" fill=\"none\" stroke=\"#9a7b68\" stroke-width=\"1\" stroke-linecap=\"round\"/></svg>", "<svg viewBox=\"0 0 90 104\" width=\"92\" height=\"104\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><ellipse cx=\"14\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"76\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><rect x=\"36\" y=\"90\" width=\"18\" height=\"8\" rx=\"3\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"45\" cy=\"52\" rx=\"29\" ry=\"36\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1.25\"/><ellipse cx=\"45\" cy=\"52\" rx=\"28\" ry=\"35\" fill=\"#2c221d\"/><path d=\"M16 26 C24 18, 32 28, 32 44 C26 48, 15 46, 16 26Z\" fill=\"#e9c6ab\"/><path d=\"M74 26 C66 18, 58 28, 58 44 C64 48, 75 46, 74 26Z\" fill=\"#e9c6ab\"/><path d=\"M42 8 L45 5 L48 8\" fill=\"none\" stroke=\"#9a7b68\" stroke-width=\"1\" stroke-linecap=\"round\"/></svg>", "<svg viewBox=\"0 0 90 104\" width=\"92\" height=\"104\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><ellipse cx=\"14\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"76\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><rect x=\"36\" y=\"90\" width=\"18\" height=\"8\" rx=\"3\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"45\" cy=\"52\" rx=\"29\" ry=\"36\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1.25\"/><ellipse cx=\"45\" cy=\"52\" rx=\"28\" ry=\"35\" fill=\"#2c221d\"/><path d=\"M16 24 C25 16, 33 28, 33 46 C26 52, 14 48, 16 24Z\" fill=\"#e9c6ab\"/><path d=\"M74 24 C65 16, 57 28, 57 46 C64 52, 76 48, 74 24Z\" fill=\"#e9c6ab\"/><ellipse cx=\"45\" cy=\"50\" rx=\"9\" ry=\"9\" fill=\"#e9c6ab\"/><path d=\"M42 8 L45 5 L48 8\" fill=\"none\" stroke=\"#9a7b68\" stroke-width=\"1\" stroke-linecap=\"round\"/></svg>", "<svg viewBox=\"0 0 90 104\" width=\"92\" height=\"104\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><ellipse cx=\"14\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"76\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><rect x=\"36\" y=\"90\" width=\"18\" height=\"8\" rx=\"3\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"45\" cy=\"52\" rx=\"29\" ry=\"36\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1.25\"/><ellipse cx=\"45\" cy=\"52\" rx=\"28\" ry=\"35\" fill=\"#2c221d\"/><path d=\"M16 22 C28 14, 35 28, 35 48 C28 56, 14 50, 16 22Z\" fill=\"#e9c6ab\"/><path d=\"M74 22 C62 14, 55 28, 55 48 C62 56, 76 50, 74 22Z\" fill=\"#e9c6ab\"/><ellipse cx=\"45\" cy=\"50\" rx=\"13\" ry=\"12\" fill=\"#e9c6ab\"/><path d=\"M42 8 L45 5 L48 8\" fill=\"none\" stroke=\"#9a7b68\" stroke-width=\"1\" stroke-linecap=\"round\"/></svg>", "<svg viewBox=\"0 0 90 104\" width=\"92\" height=\"104\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><ellipse cx=\"14\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"76\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><rect x=\"36\" y=\"90\" width=\"18\" height=\"8\" rx=\"3\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"45\" cy=\"52\" rx=\"29\" ry=\"36\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1.25\"/><ellipse cx=\"45\" cy=\"52\" rx=\"28\" ry=\"35\" fill=\"#2c221d\"/><path d=\"M22 22 C36 10, 54 10, 68 22 C74 32, 70 58, 62 66 C54 70, 36 70, 28 66 C20 58, 16 32, 22 22Z\" fill=\"#e9c6ab\"/><path d=\"M42 8 L45 5 L48 8\" fill=\"none\" stroke=\"#9a7b68\" stroke-width=\"1\" stroke-linecap=\"round\"/></svg>", "<svg viewBox=\"0 0 90 104\" width=\"92\" height=\"104\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><ellipse cx=\"14\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"76\" cy=\"56\" rx=\"5.5\" ry=\"8\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><rect x=\"36\" y=\"90\" width=\"18\" height=\"8\" rx=\"3\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1\"/><ellipse cx=\"45\" cy=\"52\" rx=\"29\" ry=\"36\" fill=\"#e9c6ab\" stroke=\"#6a4e3c\" stroke-width=\"1.25\"/><ellipse cx=\"45\" cy=\"52\" rx=\"28\" ry=\"35\" fill=\"#2c221d\"/><path d=\"M20 20 C36 8, 54 8, 70 20 C78 32, 74 70, 58 80 C50 84, 40 84, 32 80 C16 70, 12 32, 20 20Z\" fill=\"#e9c6ab\"/><path d=\"M42 8 L45 5 L48 8\" fill=\"none\" stroke=\"#9a7b68\" stroke-width=\"1\" stroke-linecap=\"round\"/></svg>"];
  function ludwig(n) {
    var r = [0, 6, 11, 16][n];
    return '<svg viewBox="0 0 90 104" width="92" height="104" aria-hidden="true"><ellipse cx="14" cy="56" rx="5.5" ry="8" fill="#e9c6ab" stroke="#6a4e3c"/><ellipse cx="76" cy="56" rx="5.5" ry="8" fill="#e9c6ab" stroke="#6a4e3c"/><rect x="36" y="90" width="18" height="8" rx="3" fill="#e9c6ab" stroke="#6a4e3c"/><ellipse cx="45" cy="52" rx="29" ry="36" fill="#e9c6ab" stroke="#6a4e3c" stroke-width="1.25"/><ellipse cx="45" cy="52" rx="28" ry="35" fill="#2c221d"/><path d="M45 18 L45 ' + (46 + r) + '" stroke="#e9c6ab" stroke-width="' + (2 + r * 0.6) + '" stroke-linecap="round"/>' + (r ? '<ellipse cx="45" cy="44" rx="' + r + '" ry="' + (r * 1.5) + '" fill="#e9c6ab" opacity=".85"/>' : "") + '<path d="M42 8 L45 5 L48 8" fill="none" stroke="#9a7b68" stroke-linecap="round"/></svg>';
  }

  // ---------- cuestionario ----------
  // PENDIENTE VALIDACIÓN DEL ÁREA MÉDICA: textos, opciones, "stop" (no apto) y condiciones.
  var STOP = {
    menor: { t: "Por ahora este tratamiento en línea es solo para mayores de 18 años", d: "La caída de cabello en menores de edad necesita una valoración médica con un acudiente." },
    mayor: { t: "En tu caso es mejor una valoración médica directa", d: "Después de los 65 años preferimos que un médico revise tu historia completa antes de proponer un tratamiento." },
    embarazo: { t: "Durante el embarazo o la lactancia no ofrecemos este tratamiento en línea", d: "Varios activos para la caída del cabello no se recomiendan en esta etapa. Un médico puede orientarte con opciones seguras." },
    parches: { t: "Tu tipo de caída necesita que un médico te vea", d: "La caída en parches, repentina o de todo el cuerpo puede tener otras causas que se revisan en consulta." },
    cuero: { t: "Primero hay que revisar tu cuero cabelludo", d: "Dolor, heridas, placas o enrojecimiento intenso se valoran en consulta antes de iniciar un tratamiento para la caída." },
    condicion: { t: "Por tu historia médica, un médico debe revisar tu caso en consulta", d: "Algunas condiciones o tratamientos requieren una valoración más completa antes de formular." },
    alergia: { t: "Necesitamos revisar tus alergias con un médico", d: "Reportaste alergia a los dos activos principales de nuestros planes. En consulta buscamos alternativas." }
  };

  var Q = [
    { id: "sexo", title: "¿Cuál es tu sexo biológico?", why: "Los patrones de caída y las opciones de tratamiento cambian entre hombres y mujeres.", type: "single",
      options: [{ v: "hombre", l: "Hombre" }, { v: "mujer", l: "Mujer" }] },
    { id: "edad", title: "¿Qué edad tienes?", why: "La edad influye en qué activos son seguros y en la vía (oral o tópica).", type: "single",
      options: [{ v: "<18", l: "Menos de 18 años", stop: "menor" }, { v: "18-25", l: "18 a 25 años" }, { v: "26-40", l: "26 a 40 años" }, { v: "41-55", l: "41 a 55 años" }, { v: "56-65", l: "56 a 65 años" }, { v: ">65", l: "Más de 65 años", stop: "mayor" }] },
    { id: "embarazo", title: "¿Estás embarazada, en lactancia o planeas un embarazo en los próximos meses?", why: "Algunos activos no se recomiendan en estas etapas.", type: "single", cond: function (a) { return a.sexo === "mujer"; },
      options: [{ v: "no", l: "No" }, { v: "embarazo", l: "Sí, estoy embarazada", stop: "embarazo" }, { v: "lactancia", l: "Sí, estoy en lactancia", stop: "embarazo" }, { v: "planeo", l: "Planeo un embarazo pronto", stop: "embarazo" }] },
    { id: "patron", title: "¿Cuál imagen se parece más a tu cabello hoy?", why: "Vista desde arriba: la parte superior del dibujo es la frente. Son esquemas de referencia, no un diagnóstico.", type: "pattern" },
    { id: "tiempo", title: "¿Hace cuánto notas la caída?", type: "single",
      options: [{ v: "<6m", l: "Menos de 6 meses" }, { v: "6-12m", l: "Entre 6 meses y 1 año" }, { v: "1-3a", l: "Entre 1 y 3 años" }, { v: ">3a", l: "Más de 3 años" }, { v: "no", l: "No noto caída, quiero prevenir" }] },
    { id: "cantidad", title: "¿Cuánto cabello sientes que has perdido?", why: "Nos ayuda a definir la intensidad del plan.", type: "single",
      options: [{ v: "poco", l: "Muy poco" }, { v: "algo", l: "Algo, se nota de cerca" }, { v: "mucho", l: "Bastante, se nota a simple vista" }] },
    { id: "cuero", title: "¿Tienes alguno de estos síntomas en el cuero cabelludo?", sub: "Puedes elegir varios.", type: "multi",
      options: [{ v: "caspa", l: "Caspa o descamación leve" }, { v: "picazon", l: "Picazón" }, { v: "dolor", l: "Dolor, ardor o enrojecimiento intenso", stop: "cuero" }, { v: "placas", l: "Placas, heridas o costras (por ejemplo, psoriasis)", stop: "cuero" }, { v: "ninguno", l: "Ninguno", none: true }] },
    { id: "desencadenantes", title: "En los últimos 6 meses, ¿has vivido algo de esto?", why: "El estrés, un parto o una dieta fuerte pueden causar caída temporal, que se maneja distinto.", sub: "Puedes elegir varios.", type: "multi",
      options: [{ v: "estres", l: "Estrés alto" }, { v: "parto", l: "Un parto" }, { v: "dieta", l: "Dieta fuerte o pérdida de peso rápida" }, { v: "enfermedad", l: "Una enfermedad o fiebre alta" }, { v: "ninguno", l: "Nada de esto", none: true }] },
    { id: "familia", title: "¿Hay antecedentes de caída del cabello en tu familia?", why: "La caída hereditaria es la causa más frecuente.", type: "single",
      options: [{ v: "si", l: "Sí" }, { v: "no", l: "No" }, { v: "nose", l: "No lo sé" }] },
    { id: "objetivo", title: "¿Qué quieres lograr?", type: "single",
      options: [{ v: "detener", l: "Detener la caída" }, { v: "repoblar", l: "Recuperar densidad" }, { v: "prevenir", l: "Prevenir, todavía no se me cae" }] },
    { id: "previos", title: "¿Has usado alguno de estos tratamientos?", sub: "Puedes elegir varios.", type: "multi",
      options: [{ v: "minoxidil", l: "Minoxidil" }, { v: "finasterida", l: "Finasterida" }, { v: "dutasterida", l: "Dutasterida" }, { v: "meso", l: "Mesoterapia o PRP" }, { v: "implante", l: "Implante capilar" }, { v: "ninguno", l: "Ninguno", none: true }] },
    { id: "alergias", title: "¿Eres alérgico o tuviste mala reacción a alguno de estos activos?", type: "multi",
      options: [{ v: "minoxidil", l: "Minoxidil" }, { v: "dutfin", l: "Dutasterida o finasterida" }, { v: "otra", l: "Otra alergia a medicamentos" }, { v: "ninguna", l: "Ninguna", none: true }] },
    { id: "condiciones", title: "¿Tienes o has tenido alguna de estas condiciones?", sub: "Puedes elegir varias.", type: "multi",
      options: [{ v: "cancer", l: "Cáncer de mama o de próstata", stop: "condicion" }, { v: "corazon", l: "Enfermedad del corazón o presión alta no controlada", stop: "condicion" }, { v: "higado", l: "Enfermedad del hígado o del riñón", stop: "condicion" }, { v: "autoinmune", l: "Lupus u otra enfermedad autoinmune", stop: "condicion" }, { v: "tiroides", l: "Problemas de tiroides" }, { v: "ninguna", l: "Ninguna", none: true }] },
    { id: "medicamentos", title: "¿Tomas alguno de estos medicamentos?", sub: "Puedes elegir varios.", type: "multi", text: "¿Algo más que el médico deba saber? (medicamentos, cirugías, hospitalizaciones) — opcional",
      options: [{ v: "quimio", l: "Quimioterapia o inmunosupresores", stop: "condicion" }, { v: "anticoagulantes", l: "Anticoagulantes" }, { v: "presion", l: "Medicamentos para la presión" }, { v: "hormonas", l: "Hormonas o anabólicos" }, { v: "ninguno", l: "Ninguno", none: true }] },
    { id: "sexual", title: "¿Has tenido alguno de estos síntomas?", why: "Algunos activos pueden influir en la libido o el ánimo. Preguntamos para elegir la opción más segura para ti.", type: "multi", cond: function (a) { return a.sexo === "hombre"; },
      options: [{ v: "libido", l: "Baja libido o problemas de erección" }, { v: "animo", l: "Depresión o ansiedad diagnosticadas" }, { v: "ninguno", l: "Ninguno", none: true }] }
  ];

  var PATTERN_M = [
    { v: "n1", l: "I", d: "Sin caída notable" }, { v: "n2", l: "II", d: "Entradas leves" }, { v: "n3", l: "III", d: "Entradas marcadas" },
    { v: "n4", l: "IV", d: "Entradas y coronilla" }, { v: "n5", l: "V", d: "Zonas que se unen" }, { v: "n6", l: "VI", d: "Área superior amplia" }, { v: "n7", l: "VII", d: "Herradura" }
  ];
  var PATTERN_F = [{ v: "l0", l: "0", d: "Sin caída notable" }, { v: "l1", l: "I", d: "Raya más ancha" }, { v: "l2", l: "II", d: "Menos densidad arriba" }, { v: "l3", l: "III", d: "Caída difusa marcada" }];
  var PATTERN_STOP = [{ v: "parches", l: "Caída en parches o zonas redondas", stop: "parches" }, { v: "total", l: "Caída repentina de casi todo el cabello o del vello del cuerpo", stop: "parches" }];

  function visibleQ() { return Q.filter(function (q) { return !q.cond || q.cond(state.answers); }); }

  // ---------- recomendación (PENDIENTE VALIDACIÓN MÉDICA) ----------
  function has(id, v) { var a = state.answers[id]; return Array.isArray(a) ? a.indexOf(v) >= 0 : a === v; }
  function recommend() {
    var a = state.answers;
    if (a.objetivo === "prevenir" || a.patron === "n1" || a.patron === "l0" || a.tiempo === "no") return { main: "prev", alts: a.sexo === "mujer" ? ["mujer"] : ["oral", "minox"] };
    if (a.sexo === "mujer") return { main: "mujer", alts: ["prev"] };
    var noMinox = has("alergias", "minoxidil");
    var no5ari = has("alergias", "dutfin") || has("sexual", "libido") || has("sexual", "animo");
    if (noMinox && no5ari) return { stop: "alergia" };
    if (noMinox) return { main: "dut", alts: ["prev"] };
    if (no5ari) return { main: "minox", alts: ["prev"] };
    var adv = ["n4", "n5", "n6", "n7"].indexOf(a.patron) >= 0 || a.cantidad === "mucho" || a.objetivo === "repoblar" || a.tiempo === ">3a";
    return adv ? { main: "doble", alts: ["oral", "minox"] } : { main: "oral", alts: ["doble", "minox"] };
  }
  // ---------- Kits publicados en rogansya.com/alopecia-rogans/ (confirmados por Esteban, 19-dic-2026) ----------
  var KITS = {
    basico: { name: "Kit Capilar Básico", price: 190000, months: 0, monthly: 0, img: "kit-basico-completo",
      items: ["Tónico Capilar Rogans Tonic", "Shampoo Anticaída o Anticanas", "Dermaroller", "Valoración médica", "Seguimiento médico"] },
    casa3: { name: "Kit en Casa 3 Meses", price: 520000, months: 3, monthly: 173333, img: "kit-en-casa-3-completo",
      items: ["Tópico Rogans 56 o 55", "Cápsulas", "Shampoo Anticaída o Anticanas", "Dermaroller", "Valoración médica", "Seguimiento médico"] },
    casa6: { name: "Kit en Casa 6 Meses", price: 710000, months: 6, monthly: 118333, img: "kit-en-casa-completo",
      items: ["Tópico Rogans 56 o 55", "Cápsulas", "Shampoo Anticaída o Anticanas", "Dermaroller", "2UN Tónico Capilar", "Valoración médica", "Seguimiento médico"] }
  };
  // Suscripción anual (−10 %): año completo (12 meses) en un solo pago. Definida por Esteban, 19-dic-2026.
  var ANUAL = { name: "Kit en Casa (12 meses)", price: 1278000, ref: 1420000, monthly: 106500, save: 142000, months: 12, anual: true, img: "kit-en-casa-completo",
    items: ["Tópico Rogans 56 o 55", "Cápsulas", "Shampoo Anticaída o Anticanas", "Dermaroller", "2UN Tónico Capilar", "Valoración médica", "Seguimiento médico"],
    note: "Tratamiento para 12 meses: equivale a dos Kit en Casa 6 Meses." };
  function kitOf(planId, months) { if (planId === "prev") return KITS.basico; return months === 3 ? KITS.casa3 : KITS.casa6; }
  function defMonths(planId) { return planId === "prev" ? 3 : 6; }
  function cartKit() { var c = state.cart; if (c.mode === "suscripcion") return ANUAL; return kitOf(c.plan, c.months); }
  function kitSub(k) { return k.months ? k.months + " meses · " + fmt(k.monthly) + "/mes" : "Kit de uso diario"; }
  function planTotal(id, months) { return kitOf(id, months).price; }
  function planRx(id) { return PLANS[id].items.some(function (i) { return P[i].rx; }); }

  // ---------- piezas comunes ----------
  function trust(compact) {
    var items = [
      ["🏥", "IPS habilitada en Bogotá", "Sede física: Autopista Norte #106-71, Of. 401"],
      ["👩‍⚕️", "Equipo médico de Rogans", "Médicas tricólogas y dermatólogas, y un médico esteticista"],
      ["⚗️", "Medicamentos magistrales", "Fórmulas preparadas para ti, con certificación INVIMA en BPE"],
      ["🛡️", "Vigilada por Supersalud", "Habilitada por la Secretaría Distrital de Salud de Bogotá"]
    ];
    return '<section aria-label="Por qué confiar en Rogans" class="mt-8 rounded-3xl bg-primary-50 p-5"><ul class="grid gap-4 ' + (compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4") + '">' +
      items.map(function (i) { return '<li class="flex gap-3"><span class="text-xl" aria-hidden="true">' + i[0] + '</span><div><p class="text-sm font-semibold text-primary-950">' + i[1] + '</p><p class="text-xs text-muted">' + i[2] + "</p></div></li>"; }).join("") +
      "</ul></section>";
  }
  function testimonials(n) {
    var t = [["David Vera", "david-vera"], ["Irma Cortez", "irma-cortez"], ["Edgar Muñoz", "edgar-munoz"]].slice(0, n || 3);
    return '<section class="mt-8"><h2 class="text-lg font-semibold">Lo que dicen nuestros pacientes</h2><p class="text-xs text-muted">Testimonios de tratamiento capilar publicados en <a class="underline" href="https://rogansya.com/testimonios/" target="_blank" rel="noopener">rogansya.com/testimonios</a>. Los resultados son individuales y pueden variar. ' + '</p><div class="mt-3 grid gap-3 sm:grid-cols-' + Math.min(t.length, 3) + '">' +
      t.map(function (x) { return '<figure class="card !p-0 overflow-hidden"><img src="../assets/img/testimonios/' + x[1] + '.webp" alt="Testimonio de ' + x[0] + ' en tratamiento capilar de Rogans" width="800" height="536" loading="lazy" class="aspect-[800/536] w-full object-cover"><figcaption class="p-3 text-xs"><strong class="text-sm">' + x[0] + '</strong><span class="block text-muted">Testimonio · tratamiento capilar</span></figcaption></figure>'; }).join("") + "</div></section>";
  }
  function timeline(active) {
    var s = [
      ["Pago", "El pago se procesa al comprar. Si tras la revisión médica asincrónica (24–48 horas hábiles) el médico determina que no eres apto o no formula el tratamiento, Rogans realiza el reembolso del 100 %."],
      ["Revisión médica asincrónica", "Un médico de Rogans evalúa tus respuestas sin necesidad de una cita en vivo; puede pedirte fotos. Plazo de revisión: 24–48 horas hábiles."],
      ["Fórmula médica", "Si el tratamiento es adecuado para ti, el médico emite tu fórmula magistral. Si el médico no formula tu tratamiento, te devolvemos el 100 %."],
      ["Envío gratis y discreto", "Envío gratis a todo Colombia, con empaque discreto y entrega estimada de 1 a 3 días. También puedes recogerla en nuestro punto físico."]
    ];
    return '<ol class="relative mt-4 space-y-5 border-l-2 border-primary-200 pl-6">' + s.map(function (x, i) {
      var done = active != null && i < active, cur = active != null && i === active;
      return '<li class="relative"><span class="absolute -left-[35px] flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ' + (done ? "bg-primary-500 text-primary-950" : cur ? "bg-primary-950 text-white ring-4 ring-primary-100" : "bg-white text-muted border-2 border-primary-200") + '">' + (done ? CHECK : i + 1) + '</span><p class="font-semibold">' + x[0] + (cur ? ' <span class="ml-1 rounded-full bg-primary-100 px-2 py-0.5 text-xs text-primary-800">En curso</span>' : "") + '</p><p class="text-sm text-muted">' + x[1] + "</p></li>";
    }).join("") + "</ol>";
  }
  function productThumb(id) { return '<img src="../assets/img/' + P[id].img + '.webp" alt="' + esc(P[id].name) + '" width="96" height="64" loading="lazy" class="h-16 w-24 shrink-0 rounded-xl bg-white object-contain ring-1 ring-line">'; }

  function setProgress(pct) {
    var w = document.getElementById("progress-wrap"), b = document.getElementById("progress");
    if (pct == null) { w.classList.add("hidden"); return; }
    w.classList.remove("hidden"); b.style.width = pct + "%";
  }
  function updateCartCount() { document.getElementById("cart-count").textContent = state.cart ? "1" : "0"; }
  // ---------- atribución y eventos simulados (nada sale del navegador) ----------
  function attr() { return window.RogansAttr ? window.RogansAttr.get() : {}; }
  function track(name, data) {
    var ev = { event: name, at: new Date().toISOString(), mock: true, attribution: attr(), data: data || {} };
    state.events.push(ev); save();
    try { console.info("[prototipo] evento simulado (no se envía):", name); } catch (e) {}
    return ev;
  }
  function go(h) { if (location.hash === "#" + h) render(); else location.hash = h; }

  // ---------- vistas ----------
  function viewQuestion(id) {
    var qs = visibleQ(), idx = qs.findIndex(function (q) { return q.id === id; });
    if (idx < 0) { go("q/" + qs[0].id); return ""; }
    var q = qs[idx], val = state.answers[q.id];
    setProgress(Math.round((idx / qs.length) * 100));
    var body = "";
    if (q.type === "single") {
      body = '<div class="mt-6 grid gap-3" role="radiogroup" aria-label="' + esc(q.title) + '">' + q.options.map(function (o) {
        return '<button type="button" role="radio" class="opt" data-single="' + esc(o.v) + '" aria-checked="' + (val === o.v) + '"><span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-line text-white ' + (val === o.v ? "bg-primary-600 border-primary-600" : "") + '">' + (val === o.v ? CHECK : "") + "</span>" + esc(o.l) + "</button>";
      }).join("") + "</div>";
    } else if (q.type === "multi") {
      var arr = Array.isArray(val) ? val : [];
      body = '<div class="mt-6 grid gap-3">' + q.options.map(function (o) {
        var on = arr.indexOf(o.v) >= 0;
        return '<button type="button" role="checkbox" class="opt" data-multi="' + esc(o.v) + '" aria-checked="' + on + '"><span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-line text-white ' + (on ? "bg-primary-600 border-primary-600" : "") + '">' + (on ? CHECK : "") + "</span>" + esc(o.l) + "</button>";
      }).join("") + "</div>" +
        (q.text ? '<label class="mt-5 block"><span class="label">' + esc(q.text) + '</span><textarea id="qtext" rows="3" class="field" placeholder="Escribe aquí (opcional)">' + esc(state.answers[q.id + "_texto"] || "") + "</textarea></label>" : "") +
        '<button type="button" class="btn-primary mt-6 w-full sm:w-auto" data-next ' + (arr.length ? "" : "disabled") + ">Continuar</button>";
    } else if (q.type === "pattern") {
      var fem = state.answers.sexo === "mujer", list = fem ? PATTERN_F : PATTERN_M;
      body = '<p class="mt-2 text-xs text-muted">Escala de referencia tipo ' + (fem ? "Ludwig (mujeres)" : "Norwood (hombres)") + '</p><div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4" role="radiogroup" aria-label="Patrón de caída">' + list.map(function (o, i) {
        var on = val === o.v;
        return '<button type="button" role="radio" data-single="' + o.v + '" aria-checked="' + on + '" class="opt flex-col !items-center !gap-1 text-center">' + (fem ? ludwig(i) : NORWOOD[i]) + '<span class="font-semibold">' + o.l + '</span><span class="text-xs text-muted">' + o.d + "</span></button>";
      }).join("") + '</div><p class="mt-5 text-sm font-medium">¿Ninguna se parece?</p><div class="mt-2 grid gap-3">' + PATTERN_STOP.map(function (o) {
        return '<button type="button" role="radio" class="opt" data-single="' + o.v + '" aria-checked="' + (val === o.v) + '">' + esc(o.l) + "</button>";
      }).join("") + "</div>";
    }
    return '<section class="mx-auto max-w-xl pt-6">' +
      '<div class="flex items-center justify-between text-sm text-muted"><button type="button" class="font-medium text-primary-800 hover:underline" data-back>← Atrás</button><span>Pregunta ' + (idx + 1) + " de " + qs.length + "</span></div>" +
      '<h2 class="mt-5 text-2xl font-bold leading-snug text-primary-950">' + esc(q.title) + "</h2>" +
      (q.sub ? '<p class="mt-1 text-sm text-muted">' + esc(q.sub) + "</p>" : "") +
      (q.why ? '<details class="mt-3 rounded-2xl bg-surface px-4 py-3 text-sm"><summary class="cursor-pointer font-medium text-primary-800">¿Por qué lo preguntamos?</summary><p class="mt-1 text-muted">' + esc(q.why) + "</p></details>" : "") +
      body +
      '<p class="mt-8 flex items-center gap-2 text-xs text-muted"><span aria-hidden="true">🔒</span> Tus respuestas se usan solo para orientarte. Evaluación orientativa: no es un diagnóstico; el médico confirma.</p>' +
      "</section>" + '<div class="mx-auto max-w-xl">' + trust(true) + "</div>";
  }

  function findStop(q, v) {
    var opts = q.type === "pattern" ? PATTERN_STOP : q.options || [];
    var o = opts.find(function (x) { return x.v === v; });
    return o && o.stop;
  }
  function nextFrom(id) {
    var qs = visibleQ(), idx = qs.findIndex(function (q) { return q.id === id; });
    if (idx < qs.length - 1) go("q/" + qs[idx + 1].id);
    else {
      var r = recommend();
      if (r.stop) { state.stopFrom = id; track("quiz_no_apto", { motivo: r.stop }); save(); go("no-apto/" + r.stop); } else { track("quiz_complete", { plan_recomendado: r.main }); save(); go("fotos"); }
    }
  }

  // ---------- piezas del flujo de compra (v2, 19-dic-2026) ----------
  var RES1644 = "Resolución 1644 de 2026 del Ministerio de Salud y Protección Social";
  function buyLabel(id) { return "Comprar mi tratamiento ahora — " + fmt(planTotal(id, 3)); }
  function kitItemsHtml(k) { return '<ul class="mt-3 grid gap-1.5 text-sm text-muted sm:grid-cols-2">' + k.items.map(function (x) { return '<li class="flex gap-2"><span class="text-primary-700">' + CHECK + "</span>" + esc(x) + "</li>"; }).join("") + "</ul>"; }
  function asyncNote() {
    return '<div class="mt-4 rounded-2xl border border-primary-200 bg-primary-50 p-4 text-sm text-muted"><p class="font-semibold text-primary-950">No necesitas esperar una cita en vivo</p>' +
      '<p class="mt-1">Al comprar, un médico de Rogans evalúa tus respuestas de forma asincrónica y valida o prescribe tu fórmula antes del despacho, sin interacción en tiempo real. La ' + RES1644 + ' permite la teleconsulta asincrónica interactiva (art. 18.2) y la prescripción de medicamentos en teleconsulta (art. 20). ' + "</p></div>";
  }
  function secondaryCita(extra) {
    return '<aside class="mt-5 rounded-2xl border border-line bg-surface p-4 text-sm text-muted" aria-label="Otra opción: cita médica en vivo" data-secondary-cita>' +
      '<p class="font-medium text-muted">¿Prefieres hablar con un médico por videollamada antes de comprar?</p>' +
      '<p class="mt-1">Puedes agendar una cita médica por videollamada por <strong>$50.000</strong>, redimibles en tu primer tratamiento. Es una opción aparte: si compras ahora, un médico revisa tus respuestas de forma asincrónica antes del despacho.</p>' +
      '<button type="button" class="mt-2 text-sm font-medium text-muted underline underline-offset-2 hover:text-ink" data-go="consulta"' + (extra || "") + '>Agendar cita por videollamada ($50.000)</button></aside>';
  }
  function teamStrip() {
    var d = [["Ana Milena Cáceres", "Médica tricóloga", "ana-milena-caceres"], ["Anamaria Romero", "Médica tricóloga", "anamaria-romero"], ["Camilo Mateus", "Médico esteticista", "camilo-mateus"], ["Jennifer Prada", "Dermatología", "jennifer-prada"], ["María Farias", "Dermatología", "maria-farias"]];
    return '<ul class="mt-3 flex flex-wrap justify-center gap-3">' + d.map(function (x) { return '<li class="w-[30%] text-center sm:w-[17%]"><img src="../assets/img/medicos/' + x[2] + '.webp" alt="' + x[0] + ", " + x[1] + '" width="320" height="400" loading="lazy" class="mx-auto aspect-[4/5] w-full rounded-xl object-cover"><p class="mt-1 text-xs font-semibold leading-tight">' + x[0] + '</p><p class="text-[11px] leading-tight text-muted">' + x[1] + "</p></li>"; }).join("") + "</ul>";
  }
  function socialCompact() {
    var t = [["David Vera", "david-vera"], ["Irma Cortez", "irma-cortez"], ["Edgar Muñoz", "edgar-munoz"]];
    return '<section class="card mt-6" aria-labelledby="ck-social" data-checkout-social><h2 id="ck-social" class="font-semibold">Te acompaña el equipo médico de Rogans</h2>' + teamStrip() +
      '<p class="mt-4 text-sm font-semibold">Casos de pacientes publicados por Rogans</p><div class="mt-2 grid grid-cols-3 gap-2">' + t.map(function (x) { return '<figure class="overflow-hidden rounded-xl border border-line"><img src="../assets/img/testimonios/' + x[1] + '.webp" alt="Testimonio de ' + x[0] + ' en tratamiento capilar de Rogans" width="800" height="536" loading="lazy" class="aspect-[800/536] w-full object-cover"><figcaption class="p-1.5 text-[11px] leading-tight"><strong>' + x[0] + '</strong><span class="block text-muted">Tratamiento capilar</span></figcaption></figure>'; }).join("") + "</div>" +
      '<p class="mt-2 text-xs text-muted">Testimonios publicados en <a class="underline" href="https://rogansya.com/testimonios/" target="_blank" rel="noopener">rogansya.com/testimonios</a>. Los resultados son individuales y pueden variar. ' + "</p></section>";
  }
  function stepsAfterPay() {
    var st = [
      ["Revisión médica asincrónica", "Un médico de Rogans revisa tus respuestas sin necesidad de una cita en vivo y puede pedirte fotos, en un plazo de 24–48 horas hábiles. Teleconsulta asincrónica prevista en la " + RES1644 + " (arts. 18.2 y 20). "],
      ["Fórmula validada", "Si el tratamiento es adecuado para ti, el médico valida o prescribe tu fórmula. Si el médico no formula tu tratamiento, te devolvemos el 100 %."],
      ["Envío o recogida", "Enviamos tu pedido a todo el país, con entrega estimada de 1 a 3 días, o lo recoges en nuestra sede de Bogotá (Autopista Norte #106-71, Of. 401)."]
    ];
    return '<section class="card mt-6" aria-labelledby="ck-pasos" data-checkout-pasos><h2 id="ck-pasos" class="font-semibold">Qué pasa después de pagar</h2><ol class="mt-4 space-y-4">' + st.map(function (x, i) {
      return '<li class="flex gap-3"><span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-500 text-sm font-bold text-ink">' + (i + 1) + '</span><div><p class="text-sm font-semibold text-primary-950">' + x[0] + '</p><p class="mt-0.5 text-xs text-muted">' + x[1] + "</p></div></li>"; }).join("") + "</ol></section>";
  }
  function respaldo() {
    var it = [
      ["IPS habilitada y vigilada", "Habilitada por la Secretaría Distrital de Salud de Bogotá y vigilada por Supersalud."],
      ["Medicamentos magistrales", "Certificación INVIMA en Buenas Prácticas de Elaboración (BPE)."],
      ["Sede física en Bogotá", "Autopista Norte # 106-71, Piso 4, Of. 401. Rogans S.A.S., NIT 901502763-4."],
      ["Devolución antes del despacho", "Si el médico ajusta el precio y no estás de acuerdo, te devolvemos el 100 % antes del despacho."],
      ["Garantía legal y retracto", 'Ley 1480 de 2011, salvo las excepciones legales. <a class="underline" href="' + URL_DEV + '" target="_blank" rel="noopener">Ver política</a>.']
    ];
    return '<section class="card mt-6" aria-labelledby="ck-respaldo" data-checkout-respaldo><h2 id="ck-respaldo" class="font-semibold">Respaldo de Rogans</h2><ul class="mt-3 space-y-3">' + it.map(function (x) {
      return '<li class="flex gap-2 text-sm"><span class="mt-0.5 text-primary-700">' + CHECK + '</span><span><strong>' + x[0] + '.</strong> <span class="text-muted">' + x[1] + "</span></span></li>"; }).join("") + "</ul></section>";
  }
  function faqCheckout() {
    var q = [
      ["¿Por qué no necesito cita en video?", "Porque al comprar, un médico de Rogans evalúa tus respuestas de forma asincrónica y valida o prescribe la fórmula antes del despacho, sin interacción en tiempo real. La " + RES1644 + " permite la teleconsulta asincrónica interactiva (art. 18.2) y la prescripción en teleconsulta (art. 20). Si prefieres hablar por video primero, puedes agendar una cita por videollamada por $50.000, redimibles en tu primer tratamiento. "],
      ["¿Qué pasa si el médico no formula o ajusta mi tratamiento?", "Antes del envío, el médico de Rogans confirma tu caso y emite la receta. Si el médico no formula tu tratamiento, te devolvemos el 100 %. Si sugiere un ajuste que cambia el precio y no estás de acuerdo, también te devolvemos el 100 % antes del despacho."],
      ["¿Cuándo veo resultados?", "Es probable que a partir del tercer mes empieces a notar algunos cambios, y después del quinto mes los resultados serán más evidentes. Cada persona es diferente. Los medicamentos pueden tener efectos secundarios, pero menos del 3 % de los pacientes los presenta y, si ocurren, son reversibles al suspender el tratamiento o bajar la dosis."],
      ["¿El envío es discreto?", "Sí. El envío es gratis a todo Colombia y llega en empaque discreto, con entrega estimada de 1 a 3 días. También puedes recoger tu pedido en nuestra sede de Bogotá."]
    ];
    return '<section class="card mt-6" aria-labelledby="ck-faq" data-checkout-faq><h2 id="ck-faq" class="font-semibold">Preguntas rápidas</h2><div class="mt-2 divide-y divide-line">' + q.map(function (x) {
      return '<details class="group py-3"><summary class="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium">' + x[0] + '<span class="text-primary-700 transition group-open:rotate-45" aria-hidden="true">+</span></summary><p class="mt-2 text-sm text-muted">' + x[1] + "</p></details>"; }).join("") + "</div></section>";
  }

  function googleReviews(cls) { return '<div class="google-reviews " data-google-reviews><div class="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-3xl border border-line bg-white p-4 sm:p-5"><span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface ring-1 ring-line"><svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2.1 5.1-4.4 6.7v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.2z"/><path fill="#34A853" d="M24 46c6 0 11-2 14.6-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.5 2.1-5.8 0-10.7-3.9-12.4-9.1H4.3v5.7C7.9 41.1 15.4 46 24 46z"/><path fill="#FBBC05" d="M11.6 28.2c-.4-1.3-.7-2.7-.7-4.2s.2-2.9.7-4.2v-5.7H4.3C2.8 17 2 20.4 2 24s.8 7 2.3 9.9l7.3-5.7z"/><path fill="#EA4335" d="M24 10.7c3.3 0 6.2 1.1 8.5 3.3l6.3-6.3C35 4.1 30 2 24 2 15.4 2 7.9 6.9 4.3 14.1l7.3 5.7c1.7-5.2 6.6-9.1 12.4-9.1z"/></svg></span><div class="min-w-0 flex-1 basis-56"><p class="text-sm font-semibold text-ink">Reseñas de Google</p><p class="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted"><span class="text-xl font-bold text-ink">4,8</span><span class="flex" role="img" aria-label="4,8 de 5 estrellas"><svg width="18" height="18" viewBox="0 0 24 24" fill="#F5B400" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg><svg width="18" height="18" viewBox="0 0 24 24" fill="#F5B400" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg><svg width="18" height="18" viewBox="0 0 24 24" fill="#F5B400" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg><svg width="18" height="18" viewBox="0 0 24 24" fill="#F5B400" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg><span class="relative inline-flex"><span class="opacity-30"><svg width="18" height="18" viewBox="0 0 24 24" fill="#F5B400" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg></span><span class="absolute inset-0 overflow-hidden" style="width:80%"><svg width="18" height="18" viewBox="0 0 24 24" fill="#F5B400" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg></span></span></span><span>· 331 reseñas verificadas en Google</span></p><p class="mt-0.5 text-xs text-muted">Clínica Rogans | Salud e innovación · Bogotá</p></div><a class="ml-[60px] text-sm font-medium text-primary-800 underline underline-offset-2 sm:ml-0" href="https://www.google.com/maps/place/Rogans/@4.6948275,-74.0591296,17z/data=!3m1!4b1!4m6!3m5!1s0x8e683fd71ddaaaab:0xc4882f7075cdc5c5!8m2!3d4.6948222!4d-74.0565547!16s%2Fg%2F11sx6xrl5y" target="_blank" rel="noopener">Ver en Google Maps</a></div></div>'.replace('google-reviews ', 'google-reviews ' + (cls || '') + ' '); }
  function acreditaciones(cls) { return '<div class="acreditaciones " data-acreditaciones><p class="text-sm font-semibold text-ink">Acreditaciones y respaldo</p><ul class="mt-3 grid gap-3 sm:grid-cols-3"><li class="rounded-2xl border border-line bg-white p-4"><p class="flex items-center gap-2 text-sm font-semibold text-ink"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg></span>Ministerio de Salud</p><p class="mt-2 text-xs text-muted">IPS habilitada bajo la normatividad del Ministerio de Salud y de la Secretaría Distrital de Salud de Bogotá (Resolución 3100), vigilada por Supersalud.</p></li><li class="rounded-2xl border border-line bg-white p-4"><p class="flex items-center gap-2 text-sm font-semibold text-ink"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg></span>INVIMA</p><p class="mt-2 text-xs text-muted">Registro sanitario y certificación INVIMA en Buenas Prácticas de Elaboración (BPE) de medicamentos magistrales.</p></li><li class="rounded-2xl border border-line bg-white p-4"><p class="flex items-center gap-2 text-sm font-semibold text-ink"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg></span>Cámara de Comercio</p><p class="mt-2 text-xs text-muted">Rogans S.A.S., NIT 901502763-4, sociedad registrada en la Cámara de Comercio de Bogotá.</p></li></ul><p class="mt-3 text-sm font-medium text-primary-800" data-trayectoria>Hemos tratado a miles de pacientes en más de 5 años.</p></div>'.replace('acreditaciones ', 'acreditaciones ' + (cls || '') + ' '); }

  // ---------- price match y fórmula magistral (pedido de Esteban, 19-dic-2026) ----------
  function priceMatch(cls) {
    return '<section class="' + (cls || "") + ' rounded-3xl border border-primary-200 bg-white p-4 sm:p-5" data-price-match aria-label="Garantía de mejor precio">' +
      '<p class="flex items-center gap-2 text-sm font-bold text-ink"><span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-500 text-ink" aria-hidden="true">$</span>Garantía de mejor precio</p>' +
      '<p class="mt-2 text-sm text-muted">Ofrecemos las fórmulas magistrales más económicas de Colombia con aval de la Secretaría de Salud o el INVIMA. Si nos muestras un precio más bajo de una fórmula magistral legítima con aval sanitario, te igualamos el precio (price match). ' + "</p></section>";
  }
  function magistralInfo(cls) {
    return '<section class="' + (cls || "") + ' rounded-3xl bg-ink p-5 text-white sm:p-6" data-magistral aria-label="Qué es una fórmula magistral">' +
      '<p class="text-xs font-semibold uppercase tracking-wide text-primary-400">Fórmula magistral</p>' +
      '<h2 class="mt-1 text-lg font-bold sm:text-xl">Un tratamiento médico hecho a tu medida</h2>' +
      '<p class="mt-2 text-sm text-mist">Una fórmula magistral es un tratamiento médico personalizado: tu médico la dosifica específicamente para tu caso y se elabora bajo certificación INVIMA en Buenas Prácticas de Elaboración (BPE), con principios activos de grado farmacéutico. No es un producto genérico masivo de estantería.</p></section>';
  }

  function viewNoApto(reason) {
    setProgress(null);
    var s = STOP[reason] || STOP.condicion;
    return '<section class="mx-auto max-w-xl pt-10 text-center">' +
      '<div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-3xl" aria-hidden="true">🩺</div>' +
      '<h2 class="mt-5 text-2xl font-bold text-primary-950">' + esc(s.t) + "</h2>" +
      '<p class="mt-3 text-muted">' + esc(s.d) + " Lo mejor es que hables con uno de nuestros médicos: te escucha, revisa tu caso y te dice qué opciones tienes.</p>" +
      '<div class="card mt-6 text-left"><p class="font-semibold">Consulta médica capilar</p><p class="text-sm text-muted">Teleconsulta (consultas virtuales en toda Colombia) o presencial en Autopista Norte #106-71, Of. 401, Bogotá.</p><p class="mt-2 text-sm">Presencial en Bogotá: <strong>gratis</strong>. Teleconsulta: <strong>$50.000</strong>, redimibles en tu primer tratamiento.</p>' +
      '<button class="btn-accent mt-4 w-full" data-go="consulta">Agendar consulta médica</button></div>' +
      '<div class="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center"><button class="btn-ghost" data-back-stop>Cometí un error en mis respuestas</button><button class="btn-ghost" data-go="inicio">Salir</button></div>' +
      "</section>";
  }

  function viewConsulta() {
    setProgress(null);
    return '<section class="mx-auto max-w-xl pt-10"><h2 class="text-2xl font-bold text-primary-950">Agenda tu consulta médica</h2><p class="mt-2 text-muted">En la versión final, aquí se conecta la agenda actual de Rogans (presencial o teleconsulta en vivo).</p>' +
      '<div class="card mt-5"><p class="text-sm">Consulta presencial en Bogotá: <strong>gratis</strong>. Teleconsulta: <strong>$50.000</strong>, redimibles en tu primer tratamiento (se paga para confirmar la cita).</p><p class="mt-2 text-xs text-muted">Valores publicados en <a class="underline" href="https://rogansya.com/diagnostico-capilar/" target="_blank" rel="noopener">rogansya.com/diagnostico-capilar</a>.</p></div>' +
      '<div class="mt-5 flex gap-3"><button class="btn-ghost" data-back>← Volver</button><button class="btn-primary" data-go="inicio">Ir al inicio</button></div></section>';
  }

  function annualPriceBlock() {
    return '<div class="text-right" data-price-sub><p class="text-2xl font-bold text-primary-950 sm:text-3xl">' + fmt(ANUAL.price) + '<span class="text-base font-semibold">/año</span></p>' +
      '<p class="text-xs text-muted"><span class="line-through">' + fmt(ANUAL.ref) + '</span> · <span class="whitespace-nowrap">Suscripción anual −10 %</span></p>' +
      '<p class="text-xs text-muted">Equivale a ' + fmt(ANUAL.monthly) + '/mes · Ahorras ' + fmt(ANUAL.save) + '</p></div>';
  }
  function annualIncludes() {
    return '<ul class="mt-3 grid gap-1.5 text-sm sm:grid-cols-2"><li>✓ Año completo: 12 meses de tratamiento</li><li>✓ Un solo pago anual de ' + fmt(ANUAL.price) + '</li><li>✓ Envío gratis incluido</li><li>✓ Renovación anual, cancelable cuando quieras</li></ul>';
  }
  function planCard(id, main) {
    var pl = PLANS[id], basico = id === "prev";
    var m = basico ? 3 : (main ? (state.recMonths === 3 ? 3 : 6) : 6);
    var k = kitOf(id, m), total = k.price;
    var sub = main && !basico && state.recMode === "suscripcion";
    var modeToggle = (main && !basico) ? '<div class="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-surface p-1" role="group" aria-label="Elige cómo pagar" data-mode-toggle>' +
      [["unica", "Compra única", fmt(k.price) + " · pago único"], ["suscripcion", "Suscripción anual (−10 %)", fmt(ANUAL.price) + "/año"]].map(function (o) {
        var on = (o[0] === "suscripcion") === sub;
        return '<button type="button" class="min-h-[48px] rounded-xl px-2 py-2 text-center ' + (on ? "bg-white shadow-sm ring-2 ring-primary-500" : "") + '" data-rec-mode="' + o[0] + '" aria-pressed="' + on + '"><span class="block text-sm font-semibold">' + o[1] + '</span><span class="block text-xs text-muted">' + o[2] + "</span></button>";
      }).join("") + "</div>" : "";
    var toggle = (main && !basico && !sub) ? '<div class="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Elige la duración" data-duration-toggle>' + [6, 3].map(function (mm) {
        var kk = kitOf(id, mm), on = m === mm;
        return '<button type="button" class="rounded-2xl border-2 p-3 text-left ' + (on ? "border-primary-600 bg-primary-50" : "border-line bg-white") + '" data-rec-months="' + mm + '" aria-pressed="' + on + '">' +
          '<span class="flex items-center justify-between gap-1"><span class="text-sm font-semibold">' + mm + ' meses</span>' + (mm === 6 ? '<span class="shrink-0 whitespace-nowrap rounded-full bg-primary-500 px-2 py-0.5 text-[10px] font-bold text-ink">Mejor valor</span>' : "") + "</span>" +
          '<span class="mt-1 block text-base font-bold text-primary-950">' + fmt(kk.monthly) + '<span class="text-xs font-normal text-muted">/mes</span></span>' +
          '<span class="block text-xs text-muted">Total ' + fmt(kk.price) + "</span></button>";
      }).join("") + "</div>" : "";
    var priceBlock = sub ? annualPriceBlock() : (basico
      ? '<div class="text-right"><p class="text-2xl font-bold text-primary-950">' + fmt(total) + '</p><p class="text-xs text-muted">Kit de uso diario · solo compra única</p></div>'
      : (main ? '<div class="text-right"><p class="text-3xl font-bold text-primary-950">' + fmt(k.monthly) + '<span class="text-base font-semibold">/mes</span></p><p class="text-xs text-muted">Total ' + fmt(total) + " por " + k.months + " meses</p></div>"
              : '<div class="text-right"><p class="text-2xl font-bold text-primary-950">' + fmt(k.monthly) + '<span class="text-sm font-semibold">/mes</span></p><p class="text-xs text-muted">Total ' + fmt(total) + " por " + k.months + " meses</p></div>"));
    var kitShown = sub ? ANUAL : k;
    var altSub = (!main && !basico) ? '<p class="mt-2 text-sm text-muted" data-alt-sub>Suscripción anual (−10 %): <strong class="text-primary-900">' + fmt(ANUAL.price) + '/año</strong> · equivale a ' + fmt(ANUAL.monthly) + '/mes</p>' : "";
    var buyText = sub ? "Comprar suscripción anual — " + fmt(ANUAL.price) : "Comprar mi tratamiento ahora — " + fmt(total);
    var buySub = sub ? "Suscripción anual (−10 %) · año completo, 12 meses · un solo pago · Envío gratis a todo Colombia" : "Compra única" + (basico ? "" : ", " + k.months + " meses") + " · Envío gratis a todo Colombia";
    var basicoAnnual = (main && basico) ? '<div class="mt-4 rounded-2xl border border-primary-200 bg-primary-50 p-4 text-sm" data-basico-anual><p class="font-semibold text-primary-950">¿Prefieres el Kit en Casa con suscripción anual?</p>' +
      '<p class="mt-1 text-muted">Suscripción anual (−10 %): <strong>' + fmt(ANUAL.price) + '/año</strong> (año completo, 12 meses, un solo pago) · equivale a ' + fmt(ANUAL.monthly) + '/mes · <span class="line-through">' + fmt(ANUAL.ref) + '</span> · Ahorras ' + fmt(ANUAL.save) + '. El Kit Capilar Básico es solo compra única.</p>' +
      '<button type="button" class="btn-ghost mt-3 w-full" data-anual-switch>Cambiar a Kit en Casa anual — ' + fmt(ANUAL.price) + '/año</button></div>' : "";
    return '<article class="' + (main ? "card ring-2 ring-primary-500" : "card") + '" data-kit="' + (sub ? "anual" : (basico ? "basico" : (m === 6 ? "casa6" : "casa3"))) + '" data-mode="' + (sub ? "suscripcion" : "unica") + '">' +
      (main ? '<div class="flex flex-wrap gap-2"><p class="inline-flex rounded-full bg-primary-500 px-3 py-1 text-xs font-bold text-primary-950">Recomendado para ti</p>' + (!basico && !sub && m === 6 ? '<p class="inline-flex rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">Mejor valor · 6 meses</p>' : "") + (sub ? '<p class="inline-flex rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">Año completo · 12 meses</p>' : "") + "</div>" : "") +
      '<div class="mt-3 flex items-start justify-between gap-4"><div><h2 class="text-xl font-bold text-primary-950">' + kitShown.name + '</h2><p class="text-sm text-muted">' + pl.name + " · " + pl.tag + '</p></div>' + priceBlock + "</div>" +
      modeToggle + toggle +
      '<div class="mt-4" data-kit-incluye><img src="../assets/img/' + kitShown.img + '.webp" alt="' + esc(kitShown.name) + ': todo lo que incluye" width="1200" height="800" loading="lazy" decoding="async" class="aspect-[3/2] w-full rounded-2xl bg-surface object-contain ring-1 ring-line" data-kit-foto><div class="mt-3"><p class="text-xs font-semibold uppercase tracking-wide text-muted">Incluye</p>' + kitItemsHtml(kitShown) + (sub ? '<p class="mt-2 text-xs text-muted">' + ANUAL.note + "</p>" : "") + "</div></div>" + (sub ? annualIncludes() : "") + altSub +
      (main ? '<div class="mt-5 rounded-2xl bg-surface p-4"><p class="text-sm font-semibold">¿Por qué este plan?</p><ul class="mt-2 space-y-1 text-sm text-muted">' + pl.why.map(function (w) { return '<li class="flex gap-2"><span class="text-primary-600">' + CHECK + "</span>" + esc(w) + "</li>"; }).join("") + '</ul><p class="mt-2 text-xs text-muted">Recomendación basada en tus respuestas y en criterios del equipo médico.</p></div>' +
        '<ul class="mt-4 grid gap-2 text-sm sm:grid-cols-2"><li>✓ Revisión médica asincrónica incluida, sin costo adicional</li><li>✓ Fórmula magistral preparada para ti</li><li>✓ Seguimiento por WhatsApp</li><li>✓ Envío gratis a todo Colombia con empaque discreto</li><li>✓ Reembolso del 100 % si el médico no formula tu tratamiento</li></ul>' : "") +
      (main ? '<button type="button" class="btn-accent mt-5 w-full !py-4 text-lg" data-buy="' + id + '" data-track="begin_checkout">' + buyText + '</button>' +
        '<p class="mt-2 text-center text-xs text-muted">' + buySub + '</p>' + basicoAnnual + asyncNote() +
        '<p class="mt-3 text-center text-sm"><button type="button" class="inline-flex min-h-[44px] items-center font-medium text-primary-800 underline underline-offset-2" data-plan="' + id + '">Personalizar mi plan</button></p>'
      : '<button class="btn-ghost mt-5 w-full" data-plan="' + id + '">Elegir este kit</button>') + "</article>";
  }

  function viewResultado() {
    var r = recommend();
    if (r.stop) { go("no-apto/" + r.stop); return ""; }
    if (!state.answers.sexo) { go("inicio"); return ""; }
    setProgress(100);
    var a = state.answers, temporal = Array.isArray(a.desencadenantes) && a.desencadenantes.some(function (x) { return x !== "ninguno"; });
    var perfil = r.main === "prev" ? "Por ahora no describes una caída importante. Un plan de prevención te ayuda a cuidar tu cabello." :
      (a.sexo === "mujer" ? "Tu perfil sugiere una caída difusa, frecuente en mujeres." : "Tu perfil sugiere una caída con patrón hereditario u hormonal, la más frecuente en hombres.");
    return '<section class="mx-auto max-w-3xl pt-6">' +
      '<button type="button" class="text-sm font-medium text-primary-800 hover:underline" data-go="fotos">← Revisar respuestas</button>' +
      '<p class="mt-4 text-sm font-semibold text-primary-700">Tu resultado</p><h2 class="mt-1 text-3xl font-bold text-primary-950">Este es tu plan recomendado</h2>' +
      '<p class="mt-2 text-muted">' + perfil + " Es una orientación, no un diagnóstico: un médico de Rogans confirma tu caso después del pago.</p>" +
      (temporal ? '<p class="mt-3 rounded-2xl bg-primary-50 p-3 text-sm text-primary-900">Mencionaste un evento reciente (estrés, parto, dieta o enfermedad). El médico lo tendrá en cuenta, porque a veces la caída es temporal.</p>' : "") +
      '<div class="mt-6">' + planCard(r.main, true) + "</div>" +
      secondaryCita() +
      '<section class="mt-8"><h2 class="text-lg font-semibold">Qué pasa después de pagar</h2>' + timeline(null) + "</section>" +
      '<section class="mt-8"><h2 class="text-lg font-semibold">Otras opciones</h2><div class="mt-3 grid gap-4 sm:grid-cols-2">' + r.alts.map(function (id) { return planCard(id, false); }).join("") + "</div>" +
      '<div class="card mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div class="flex items-center gap-3"><span class="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-2xl" aria-hidden="true">🏥</span><div><p class="font-semibold">Tratamiento en sede o implante capilar</p><p class="text-xs text-muted">Mesoterapia, PRP, fototerapia e implante capilar (desde ' + fmt(9000000) + '). Financiamos tu tratamiento médico con 0 % de interés: <a class="underline" href="' + URL_FIN + '" target="_blank" rel="noopener">solicita tu crédito</a>.</p></div></div><button class="btn-ghost" data-go="consulta">Agendar valoración</button></div></section>' +
      magistralInfo('mt-8') + priceMatch('mt-4') + googleReviews('mt-4') + acreditaciones('mt-4 rounded-3xl bg-surface p-4 sm:p-5') + trust() + testimonials(2) + "</section>";
  }

  function viewPlan() {
    if (!state.cart) { go(state.answers.sexo ? "resultado" : "inicio"); return ""; }
    setProgress(null);
    var c = state.cart, pl = PLANS[c.plan], basico = c.plan === "prev";
    if (basico) { c.months = 3; c.mode = "unica"; }
    if (c.mode === "suscripcion") c.months = 12;
    var kk = cartKit(), sub = c.mode === "suscripcion";
    var one = kitOf(c.plan, basico ? 3 : (c.months === 3 ? 3 : 6));
    var t = totals();
    return '<section class="pt-6"><button type="button" class="text-sm font-medium text-primary-800 hover:underline" data-go="resultado">← Volver al resultado</button>' +
      '<h2 class="mt-4 text-2xl font-bold text-primary-950">Configura tu ' + kk.name + '</h2><p class="mt-1 text-sm text-muted">' + pl.name + " · " + pl.tag + "</p>" +
      '<div class="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]"><div class="space-y-6">' +
      '<fieldset class="card"><legend class="px-1 text-sm font-semibold">1. ¿Cómo quieres pagarlo?</legend><div class="mt-3 grid gap-3">' +
      '<button type="button" class="opt !items-start" data-mode="unica" aria-pressed="' + (!sub) + '"><span class="mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 ' + (!sub ? "border-primary-600 bg-primary-600" : "border-line") + '"></span><span><span class="block font-semibold">Compra única</span><span class="block text-sm text-muted">Pagas una vez el kit completo: ' + fmt(one.price) + (one.months ? " (" + one.name + ", " + fmt(one.monthly) + "/mes)" : "") + '.</span></span></button>' +
      (basico
        ? '<div class="rounded-2xl border border-line bg-surface p-4 text-sm" data-basico-anual><p class="font-semibold">El Kit Capilar Básico es solo compra única.</p><p class="mt-1 text-muted">Si prefieres el Kit en Casa, puedes elegir la suscripción anual (−10 %): <strong>' + fmt(ANUAL.price) + '/año</strong> (año completo, 12 meses, un solo pago) · equivale a ' + fmt(ANUAL.monthly) + '/mes · Ahorras ' + fmt(ANUAL.save) + '.</p><button type="button" class="btn-ghost mt-3 w-full" data-anual-switch>Cambiar a Kit en Casa anual — ' + fmt(ANUAL.price) + '/año</button></div>'
        : '<button type="button" class="opt !items-start" data-mode="suscripcion" aria-pressed="' + sub + '"><span class="mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 ' + (sub ? "border-primary-600 bg-primary-600" : "border-line") + '"></span><span><span class="block font-semibold">Suscripción anual (−10 %)</span><span class="block text-sm text-muted">Pagas el año completo (12 meses) en un solo pago, con 10 % de descuento. Envío gratis incluido y renovación anual cancelable cuando quieras.</span><span class="mt-1 block text-sm" data-sub-price><strong>' + fmt(ANUAL.price) + '/año</strong> · equivale a ' + fmt(ANUAL.monthly) + '/mes · <span class="line-through">' + fmt(ANUAL.ref) + '</span> · Ahorras ' + fmt(ANUAL.save) + "</span></span></button>") +
      "</div></fieldset>" +
      (!basico && !sub ? '<fieldset class="card"><legend class="px-1 text-sm font-semibold">2. Duración</legend><div class="mt-3 grid gap-3 sm:grid-cols-2">' + [6, 3].map(function (m) {
        var k = kitOf(c.plan, m);
        return '<button type="button" class="opt flex-col !items-start" data-months="' + m + '" aria-pressed="' + (c.months === m) + '"><span class="flex w-full items-center justify-between gap-1"><span class="font-semibold">' + k.name + '</span>' + (m === 6 ? '<span class="shrink-0 whitespace-nowrap rounded-full bg-primary-500 px-2 py-0.5 text-[10px] font-bold text-ink">Mejor valor</span>' : "") + '</span>' +
          '<span class="text-lg font-bold text-primary-950">' + fmt(k.monthly) + '<span class="text-xs font-normal text-muted">/mes</span></span><span class="text-xs text-muted">Total ' + fmt(k.price) + " por " + m + " meses</span></button>";
      }).join("") + '</div><p class="mt-2 text-xs text-muted">Kits y precios publicados en <a class="underline" href="https://rogansya.com/alopecia-rogans/" target="_blank" rel="noopener">rogansya.com/alopecia-rogans</a>.</p></fieldset>' : "") +
      (sub ? '<div class="card" data-anual-detalle><p class="text-sm font-semibold">Suscripción anual: año completo, 12 meses</p>' + annualIncludes() + '<p class="mt-2 text-xs text-muted">' + ANUAL.note + "</p></div>" : "") +
      '<fieldset class="card"><legend class="px-1 text-sm font-semibold">Tu kit incluye</legend>' + kitItemsHtml(kk) + "</fieldset>" +
      "</div>" + summary(t, true) + "</div>" + trust(true) + "</section>";
  }

  function totals() {
    var c = state.cart; if (!c) return null;
    var unica = c.mode === "unica", k = cartKit();
    var lines = [{ name: k.name, detail: k.items.join(" · "), amount: k.price }];
    return { lines: lines, known: k.price, sub: !unica, kit: k };
  }
  function summary(t, cta) {
    var c = state.cart, k = t.kit;
    var head = k.name + " · " + (t.sub ? "Suscripción anual (−10 %) · año completo, 12 meses · equivale a " + fmt(ANUAL.monthly) + "/mes" : "Compra única" + (k.months ? " · equivale a " + fmt(k.monthly) + "/mes" : ""));
    return '<aside class="card h-fit' + (cta ? " lg:sticky lg:top-6" : "") + '" aria-label="Resumen del pedido"><div class="flex items-start justify-between gap-3"><h2 class="font-semibold">Resumen del pedido</h2>' + (cta ? "" : '<button type="button" class="text-xs font-medium text-primary-800 underline underline-offset-2" data-go="plan">Cambiar plan</button>') + '</div><p class="text-xs text-muted">' + head + "</p>" +
      '<ul class="mt-3 space-y-2 text-sm">' + t.lines.map(function (l) { return '<li class="flex justify-between gap-3"><span>' + esc(l.name) + '<span class="block text-xs text-muted">' + esc(l.detail) + '</span></span><span class="shrink-0 font-medium">' + (t.sub ? '<span class="mr-1 text-xs font-normal text-muted line-through">' + fmt(ANUAL.ref) + "</span>" : "") + fmt(l.amount) + (t.sub ? "/año" : "") + "</span></li>"; }).join("") +
      (t.sub ? '<li class="flex justify-between text-primary-800"><span>Descuento por suscripción anual (−10 %)<span class="block text-xs text-muted">Cobro anual único del año completo</span></span><span class="shrink-0 font-medium">Ahorras ' + fmt(ANUAL.save) + "</span></li>" : "") +
      '<li class="flex justify-between border-t border-line pt-2"><span>Revisión médica asincrónica</span><span class="font-medium text-primary-700">Incluida, sin costo adicional</span></li>' +
      '<li class="flex justify-between"><span>Envío</span><span class="font-medium text-primary-700">Gratis a todo Colombia</span></li>' +
      '<li class="flex justify-between"><span>Empaque</span><span class="font-medium">Discreto</span></li>' + (cta ? "" : bogotaSummaryLine()) + "</ul>" +
      '<div class="mt-3 flex items-end justify-between border-t border-line pt-3"><span class="font-semibold">' + (t.sub ? "Total hoy" : "Total") + '</span><span class="text-right"><span class="block text-2xl font-bold text-primary-950" data-summary-total>' + fmt(t.known) + (t.sub ? '<span class="text-sm font-semibold">/año</span>' : "") + '</span><span class="text-xs text-muted">' + (t.sub ? "Año completo, 12 meses · cobro anual único · envío gratis incluido" : "Envío gratis incluido") + "</span></span></div>" +
      '<p class="mt-3 rounded-xl bg-primary-50 p-3 text-xs text-primary-900">El pago se procesa al comprar. Si tras la revisión médica asincrónica (24–48 horas hábiles) el médico determina que no eres apto o no formula el tratamiento, Rogans realiza el reembolso del 100 %.</p>' +
      (cta ? '<button class="btn-accent mt-4 w-full !py-4 text-lg" data-go="checkout" data-track="begin_checkout">Continuar al pago</button><p class="mt-2 text-center text-xs text-muted">Financiación con 0 % de interés para tratamientos médicos: <a class="underline" href="' + URL_FIN + '" target="_blank" rel="noopener">solicítala aquí</a></p>' : "") + "</aside>";
  }

  function viewCheckout() {
    if (!state.cart) { go("inicio"); return ""; }
    setProgress(null);
    var t = totals(), d = state.form || {};
    var f = function (id, label, type, ph, extra) { return '<label class="block"><span class="label">' + label + '</span><input id="' + id + '" name="' + id + '" type="' + (type || "text") + '" class="field" placeholder="' + (ph || "") + '" value="' + esc(d[id] || "") + '" ' + (extra || "") + " required></label>"; };
    var pay = [["tarjeta", "Tarjeta débito o crédito", "Visa, Mastercard, American Express, Diners Club o Discover"], ["pse", "PSE", "Débito desde tu cuenta bancaria"], ["nequi", "Nequi", "Paga desde tu app Nequi"], ["addi", "Addi", "Paga a cuotas, sujeto a aprobación de Addi"], ["sistecredito", "Sistecrédito", "Paga a cuotas, sujeto a aprobación"]];
    return '<section class="pt-6"><button type="button" class="text-sm font-medium text-primary-800 hover:underline" data-go="plan">← Volver a tu plan</button>' +
      '<h2 class="mt-4 text-2xl font-bold text-primary-950 sm:text-3xl">Finaliza tu compra</h2><p class="mt-1 text-sm text-muted">No necesitas una cita en vivo: al pagar, un médico de Rogans revisa tus respuestas de forma asincrónica antes del despacho. El pago se procesa al comprar; si el médico determina que no eres apto o no formula el tratamiento, te reembolsamos el 100 %.</p><p class="mt-1 text-sm text-muted">Pago simulado: este prototipo no cobra ni guarda tus datos. <button type="button" class="font-semibold text-primary-800 underline" data-fill>Llenar con datos de ejemplo</button></p>' +
      '<form id="checkout" class="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]" novalidate><div class="space-y-6 lg:col-start-1 lg:row-start-1">' +
      '<fieldset class="card space-y-4"><legend class="px-1 font-semibold">1. Tus datos de contacto</legend><div class="grid gap-4 sm:grid-cols-2">' + f("nombre", "Nombre y apellidos", "text", "Como aparece en tu documento", 'autocomplete="name"') + f("celular", "Celular (WhatsApp)", "tel", "300 000 0000", 'autocomplete="tel" inputmode="tel"') + "</div>" + f("correo", "Correo electrónico", "email", "tu@correo.com", 'autocomplete="email"') + "</fieldset>" +
      '<fieldset class="card space-y-4"><legend class="px-1 font-semibold">2. Datos para tu fórmula y factura</legend><p class="text-sm text-muted">Los pedimos solo aquí porque el médico los necesita para tu historia clínica y tu fórmula, y son obligatorios en la factura.</p><div class="grid gap-4 sm:grid-cols-3"><label class="block"><span class="label">Tipo de documento</span><select id="tipodoc" class="field"><option>Cédula de ciudadanía</option><option>Cédula de extranjería</option><option>Pasaporte</option></select></label>' + f("cedula", "Número de documento", "text", "", 'inputmode="numeric"') + f("nacimiento", "Fecha de nacimiento", "date", "") + "</div></fieldset>" +
      '<fieldset class="card space-y-4"><legend class="px-1 font-semibold">3. Envío</legend><div class="grid gap-4 sm:grid-cols-2">' + f("ciudad", "Ciudad", "text", "Bogotá", 'autocomplete="address-level2"') + f("direccion", "Dirección", "text", "Calle, número, apto", 'autocomplete="street-address"') + '</div><p class="flex justify-between rounded-xl bg-surface p-3 text-sm"><span>Costo de envío</span><span class="font-semibold text-primary-700">Gratis</span></p><p class="text-xs text-muted">Envío gratis a todo Colombia, con empaque discreto y entrega estimada de 1 a 3 días. También puedes recoger tu pedido en nuestro punto físico (Autopista Norte #106-71, Of. 401, Bogotá). El envío se despacha cuando el médico confirma tu caso y emite tu fórmula. ' + "</p></fieldset>" +
      '<fieldset class="card"><legend class="px-1 font-semibold">4. Medio de pago</legend><p class="mt-1 text-sm text-muted">Elige cómo quieres pagar.</p><div class="mt-3 grid gap-3" role="radiogroup" aria-label="Medio de pago">' + pay.map(function (p) {
        return '<label class="opt"><input type="radio" name="pago" value="' + p[0] + '" class="h-5 w-5 accent-primary-600" ' + (d.pago === p[0] ? "checked" : "") + '><span><span class="block font-semibold">' + p[1] + '</span><span class="block text-xs text-muted">' + p[2] + "</span></span></label>";
      }).join("") + '</div><p id="pago-err" class="mt-2 hidden text-sm text-red-600">Elige un medio de pago.</p><p class="mt-3 rounded-xl bg-surface p-3 text-xs text-muted">Financiación de tu tratamiento médico con 0 % de interés; solo necesitas tu cédula y tu número de celular. <a class="underline" href="' + URL_FIN + '" target="_blank" rel="noopener">Solicítala en rogansya.com/financiamiento</a>.</p></fieldset>' +
      '<fieldset class="card space-y-3 text-sm"><legend class="px-1 font-semibold">5. Autorizaciones</legend>' +
      '<label class="flex gap-3"><input type="checkbox" id="c1581" class="mt-1 h-5 w-5 shrink-0 accent-primary-600" required><span>Autorizo a Rogans el tratamiento de mis datos personales y de salud (datos sensibles) para prestarme la atención médica, emitir mi fórmula, facturar y enviarme mi pedido, conforme a la Ley 1581 de 2012 y a la <a class="underline" href="' + URL_PRIV + '" target="_blank" rel="noopener">política de privacidad</a> de Rogans S.A.S. (NIT 901502763-4). Acepto también los <a class="underline" href="' + URL_TYC + '" target="_blank" rel="noopener">términos y condiciones</a>. Entiendo que el pago se procesa al comprar y que, si tras la revisión médica asincrónica (24–48 horas hábiles) el médico determina que no soy apto o no formula el tratamiento, Rogans realiza el reembolso del 100 %. ' + "</span></label>" +
      '<label class="flex gap-3"><input type="checkbox" id="ctele" class="mt-1 h-5 w-5 shrink-0 accent-primary-600" required><span>Acepto la teleconsulta asíncrona: un médico revisará mis respuestas y podrá pedirme fotos o una videollamada antes de formular. Entiendo que el cuestionario es orientativo y no es un diagnóstico. ' + "</span></label>" +
      '<label class="flex gap-3"><input type="checkbox" id="cwa" class="mt-1 h-5 w-5 shrink-0 accent-primary-600"><span>Quiero recibir el seguimiento de mi tratamiento por WhatsApp. (Opcional)</span></label>' +
      '<p id="form-err" class="hidden text-sm text-red-600">Revisa los campos obligatorios y las autorizaciones.</p></fieldset>' +
      '<div class="lg:hidden" data-pay-mobile><button type="submit" class="btn-accent w-full !py-4 text-lg">Pagar ' + fmt(t.known) + (t.sub ? "/año" : "") + " " + '<span class="text-xs font-normal">(simulado)</span></button><p class="mt-2 text-center text-xs text-muted">🔒 Pago simulado · No se realiza ningún cobro en este prototipo</p></div>' +
      "</div><div class=\"h-fit lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 max-lg:order-first\">" + summary(t, false) + '<button type="submit" class="btn-accent mt-4 hidden w-full !py-4 text-lg lg:inline-flex">Pagar ' + fmt(t.known) + (t.sub ? "/año" : "") + " " + '<span class="text-xs font-normal">(simulado)</span></button><p class="mt-2 text-center text-xs text-muted">🔒 Pago simulado · No se realiza ningún cobro en este prototipo</p>' +
        '<ul class="mt-3 space-y-1 text-xs text-muted"><li>✓ Revisión médica asincrónica antes del despacho</li><li>✓ Devolución del 100 % si el médico no formula tu tratamiento</li><li>✓ Envío gratis a todo Colombia con empaque discreto</li></ul></div></form>' +
      '<div class="mt-6 grid gap-6 lg:grid-cols-2"><div>' + stepsAfterPay() + respaldo() + '</div><div>' + socialCompact() + magistralInfo('mt-6') + priceMatch('mt-6') + googleReviews('mt-6') + acreditaciones('mt-6 rounded-3xl bg-surface p-4 sm:p-5') + faqCheckout() + "</div></div>" +
      secondaryCita() + "</section>";
  }

  // ---------- paso opcional: fotos de la zona capilar (21-dic-2026) ----------
  // Las fotos son OPCIONALES y no requeridas; nunca bloquean el avance ni la compra.
  // Prototipo: las imágenes solo se previsualizan en el navegador (memoria de la pestaña); no se suben ni se envían.
  var photoFiles = [];
  var MAX_PHOTOS = 6, MAX_PHOTO_BYTES = 15 * 1024 * 1024;
  function photoMeta() { return photoFiles.map(function (f) { return { nombre: f.name, tipo: f.type || "image", tamano_kb: Math.round(f.size / 1024) }; }); }
  function syncPhotos() {
    state.fotos = state.fotos || {};
    state.fotos.cantidad = photoFiles.length;
    state.fotos.archivos = photoMeta();
    if (photoFiles.length) state.fotos.estado = "subidas_en_evaluacion";
    else if (state.fotos.estado === "subidas_en_evaluacion") state.fotos.estado = "pendiente_para_despues";
    save();
  }
  function fmtSize(b) { return b >= 1024 * 1024 ? (b / 1024 / 1024).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
  function savedMeta() { var f = state.fotos || {}; return (!photoFiles.length && Array.isArray(f.archivos)) ? f.archivos : []; }
  function photoListHtml() {
    var saved = savedMeta();
    if (saved.length) return '<ul class="mt-4 grid gap-2" data-fotos-lista aria-label="Fotos agregadas">' + saved.map(function (f) {
        return '<li class="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-sm" data-foto-item><span aria-hidden="true">🖼️</span><span class="truncate font-medium text-ink">' + esc(f.nombre) + "</span></li>";
      }).join("") + '</ul><p class="mt-2 text-xs text-muted">Recargaste la página: conservamos los nombres de tus fotos en esta sesión. Si quieres, puedes elegirlas de nuevo.</p>' +
      '<button type="button" class="mt-2 min-h-[44px] rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-primary-600" data-fotos-limpiar>Quitar estas fotos</button>';
    if (!photoFiles.length) return '<p class="mt-4 text-sm text-muted" data-fotos-vacio>Todavía no has agregado fotos.</p>';
    return '<ul class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3" data-fotos-lista aria-label="Fotos agregadas">' + photoFiles.map(function (f, i) {
      var prev = f.url ? '<img src="' + f.url + '" alt="Vista previa de ' + esc(f.name) + '" class="aspect-square w-full rounded-xl bg-white object-cover ring-1 ring-line">'
        : '<div class="flex aspect-square w-full items-center justify-center rounded-xl bg-white text-3xl ring-1 ring-line" aria-hidden="true">🖼️</div>';
      return '<li class="rounded-2xl border border-line bg-surface p-2" data-foto-item>' + prev +
        '<p class="mt-2 truncate text-xs font-medium text-ink" title="' + esc(f.name) + '">' + esc(f.name) + '</p><p class="text-xs text-muted">' + fmtSize(f.size) + "</p>" +
        '<button type="button" class="mt-2 min-h-[44px] w-full rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink hover:border-primary-600" data-foto-quitar="' + i + '" aria-label="Quitar ' + esc(f.name) + '">Quitar</button></li>';
    }).join("") + "</ul>";
  }
  function viewFotos() {
    if (!state.answers.sexo) { go("q/sexo"); return ""; }
    var r = recommend();
    if (r.stop) { go("no-apto/" + r.stop); return ""; }
    setProgress(100);
    var n = photoFiles.length || savedMeta().length;
    return '<section class="mx-auto max-w-xl pt-6" data-fotos-step>' +
      '<div class="flex items-center justify-between text-sm text-muted"><button type="button" class="font-medium text-primary-800 hover:underline" data-fotos-atras>← Atrás</button><span>Paso opcional</span></div>' +
      '<p class="mt-5"><span class="inline-flex rounded-full bg-primary-100 px-3 py-1 text-xs font-bold text-primary-900" data-fotos-opcional>Opcional · no es requerido</span></p>' +
      '<h2 class="mt-3 text-2xl font-bold leading-snug text-primary-950">¿Quieres subir fotos de tu zona capilar?</h2>' +
      '<p class="mt-2 text-muted">Puedes subir fotos de la parte frontal, la coronilla o la zona afectada, con buena luz. Ayudan al médico a conocer mejor tu caso.</p>' +
      '<p class="mt-3 rounded-2xl bg-primary-50 p-3 text-sm text-primary-900"><strong>Subir fotos es opcional y no es requerido.</strong> También puedes hacerlo después: si el médico las necesita, te las pedirá luego del pago. Puedes continuar sin subir ninguna foto.</p>' +
      '<div class="mt-5 rounded-3xl border-2 border-dashed border-line bg-surface p-5 text-center">' +
      '<input type="file" id="fotos-input" class="sr-only" accept="image/*" multiple data-fotos-input>' +
      '<label for="fotos-input" class="btn-primary w-full cursor-pointer sm:w-auto" data-fotos-label>📷 ' + (n ? "Agregar más fotos" : "Elegir fotos") + "</label>" +
      '<p class="mt-2 text-xs text-muted">Puedes elegir varias fotos a la vez (hasta ' + MAX_PHOTOS + '). En este prototipo las fotos no se envían ni se guardan fuera de tu navegador.</p></div>' +
      '<p id="fotos-msg" class="mt-3 hidden text-sm text-red-600" role="alert" data-fotos-msg></p>' +
      photoListHtml() +
      '<div class="mt-6 grid gap-3">' +
      (n ? '<button type="button" class="btn-accent w-full !py-4" data-fotos-continuar>Continuar con ' + n + (n === 1 ? " foto" : " fotos") + "</button>" : '<button type="button" class="btn-accent w-full !py-4" data-fotos-continuar>Continuar sin fotos</button>') +
      '<button type="button" class="btn-ghost w-full" data-fotos-omitir>Omitir por ahora, subir después</button></div>' +
      '<p class="mt-3 text-center text-xs text-muted">Ninguna de estas opciones afecta tu resultado ni tu compra.</p>' +
      "</section>" + '<div class="mx-auto max-w-xl">' + trust(true) + "</div>";
  }
  function fotosDone(omitir) {
    if (photoFiles.length || !savedMeta().length) syncPhotos();
    var n = (state.fotos && state.fotos.cantidad) || 0;
    state.fotos.estado = n ? "subidas_en_evaluacion" : "pendiente_para_despues";
    state.fotos.omitido = !n;
    track(n ? "fotos_agregadas" : "fotos_omitidas", { cantidad: n, boton: omitir ? "omitir" : "continuar" });
    save(); go("resultado");
  }

  // ---------- pregunta antes de comprar: ¿Estás en Bogotá? (21-dic-2026) ----------
  function bogotaLabel() { return state.bogota === "si" ? "Sí, estoy en Bogotá" : state.bogota === "no" ? "No, estoy en otra ciudad" : "Sin responder"; }
  function bogotaInfo() {
    return { respuesta: state.bogota || null, etiqueta: bogotaLabel(), en_bogota: state.bogota ? state.bogota === "si" : null };
  }
  function fotosInfo() {
    var f = state.fotos || {};
    return { opcional: true, requerido: false, estado: f.estado || "no_respondido", cantidad: f.cantidad || 0, archivos: f.archivos || [], nota: "Las fotos son opcionales; también se pueden subir después del pago." };
  }
  function bogotaSummaryLine() {
    return '<li class="flex justify-between gap-3" data-resumen-bogota><span>¿Estás en Bogotá?</span><span class="text-right font-medium">' + esc(bogotaLabel()) +
      (state.bogota ? ' <button type="button" class="ml-1 text-xs font-medium text-primary-800 underline underline-offset-2" data-go="bogota">Cambiar</button>' : "") + "</span></li>";
  }
  function viewBogota() {
    if (!state.cart) { go(state.answers.sexo ? "resultado" : "inicio"); return ""; }
    setProgress(null);
    var opts = [["si", "Sí, estoy en Bogotá"], ["no", "No, estoy en otra ciudad"]];
    return '<section class="mx-auto max-w-xl pt-6" data-bogota-step>' +
      '<button type="button" class="text-sm font-medium text-primary-800 hover:underline" data-go="plan">← Volver a tu plan</button>' +
      '<p class="mt-5 text-sm font-semibold text-primary-700">Antes de comprar</p>' +
      '<h2 class="mt-1 text-2xl font-bold leading-snug text-primary-950 sm:text-3xl">¿Estás en Bogotá?</h2>' +
      '<p class="mt-2 text-muted">Nos ayuda a coordinar tu envío o, si lo prefieres, la recogida en nuestra sede de Bogotá.</p>' +
      '<div class="mt-6 grid gap-3" role="radiogroup" aria-label="¿Estás en Bogotá?">' + opts.map(function (o) {
        var on = state.bogota === o[0];
        return '<button type="button" role="radio" class="opt" data-bogota="' + o[0] + '" aria-checked="' + on + '"><span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-line text-white ' + (on ? "bg-primary-600 border-primary-600" : "") + '">' + (on ? CHECK : "") + "</span>" + o[1] + "</button>";
      }).join("") + "</div>" +
      '<p class="mt-4 rounded-xl bg-surface p-3 text-xs text-muted">El envío es gratis a todo Colombia. Tu respuesta no cambia el precio ni tu plan.</p>' +
      "</section>";
  }

  // ---------- router ----------
  var TITLES = { q: "Evaluación capilar", fotos: "Fotos de tu zona capilar (opcional)", bogota: "¿Estás en Bogotá?", "no-apto": "Te recomendamos una consulta", resultado: "Tu plan recomendado", plan: "Configura tu plan", checkout: "Finaliza tu pedido", consulta: "Agenda tu consulta" };
  function render() {
    var h = (location.hash || "").slice(1), parts = h.split("/"), html = "";
    if (!h) { location.replace("#q/sexo"); return; }
    if (parts[0] === "inicio" || parts[0] === "como-funciona") { location.href = "../" + (window.RogansAttr ? window.RogansAttr.qs() : "") + (parts[0] === "como-funciona" ? "#como-funciona" : ""); return; }
    if (parts[0] === "q") html = viewQuestion(parts[1]);
    else if (parts[0] === "no-apto") html = viewNoApto(parts[1]);
    else if (parts[0] === "fotos") html = viewFotos();
    else if (parts[0] === "bogota") html = viewBogota();
    else if (parts[0] === "resultado") html = viewResultado();
    else if (parts[0] === "plan") html = viewPlan();
    else if (parts[0] === "checkout") { if (state.cart && !state.bogota) { location.replace("#bogota"); return; } html = viewCheckout(); }
    else if (parts[0] === "consulta") html = viewConsulta();
    else { location.replace("#q/sexo"); return; }
    if (html) { $app.innerHTML = html; window.scrollTo(0, 0); $app.focus({ preventScroll: true }); document.title = (TITLES[parts[0]] || "Evaluación") + " · Rogans"; }
    updateCartCount();
  }
  window.addEventListener("hashchange", render);

  // ---------- eventos ----------
  $app.addEventListener("click", function (e) {
    var el = e.target.closest("[data-go],[data-single],[data-multi],[data-next],[data-back],[data-back-stop],[data-buy],[data-plan],[data-rec-months],[data-rec-mode],[data-anual-switch],[data-mode],[data-months],[data-addon],[data-fill],[data-photos],[data-restart],[data-fotos-continuar],[data-fotos-omitir],[data-fotos-atras],[data-foto-quitar],[data-fotos-limpiar],[data-bogota]");
    if (!el) return;
    var h = (location.hash || "").slice(1).split("/");
    if (el.dataset.go) { if (el.tagName === "A") return; if (el.dataset.track) track(el.dataset.track, { plan: state.cart && state.cart.plan }); var dest = el.dataset.go; if (dest === "checkout" && state.cart && !state.bogota) dest = "bogota"; go(dest); return; }
    if (el.hasAttribute("data-fotos-continuar")) { fotosDone(false); return; }
    if (el.hasAttribute("data-fotos-omitir")) { fotosDone(true); return; }
    if (el.hasAttribute("data-fotos-atras")) { var qsF = visibleQ(); go("q/" + qsF[qsF.length - 1].id); return; }
    if (el.dataset.fotoQuitar != null) { var qi = +el.dataset.fotoQuitar; if (photoFiles[qi]) { if (photoFiles[qi].url) { try { URL.revokeObjectURL(photoFiles[qi].url); } catch (e) {} } photoFiles.splice(qi, 1); } syncPhotos(); render(); return; }
    if (el.hasAttribute("data-fotos-limpiar")) { state.fotos = { cantidad: 0, archivos: [], estado: "pendiente_para_despues" }; save(); render(); return; }
    if (el.dataset.bogota) { state.bogota = el.dataset.bogota === "si" ? "si" : "no"; track("ubicacion_bogota", { respuesta: state.bogota }); save(); go("checkout"); return; }
    if (el.hasAttribute("data-back")) { history.length > 1 ? history.back() : go("inicio"); return; }
    if (el.hasAttribute("data-back-stop")) { go("q/" + (state.stopFrom || "sexo")); return; }
    if (el.dataset.single != null && h[0] === "q") {
      var q = Q.find(function (x) { return x.id === h[1]; }), v = el.dataset.single;
      state.answers[q.id] = v; if (q.id === "sexo" && !state.events.some(function (x) { return x.event === "quiz_start"; })) track("quiz_start"); save();
      var stop = findStop(q, v);
      if (stop) { state.stopFrom = q.id; track("quiz_no_apto", { motivo: stop, pregunta: q.id }); save(); go("no-apto/" + stop); return; }
      render(); setTimeout(function () { nextFrom(q.id); }, 180); return;
    }
    if (el.dataset.multi != null && h[0] === "q") {
      var q2 = Q.find(function (x) { return x.id === h[1]; }), v2 = el.dataset.multi, opt = q2.options.find(function (o) { return o.v === v2; });
      var arr = Array.isArray(state.answers[q2.id]) ? state.answers[q2.id].slice() : [];
      var i = arr.indexOf(v2);
      if (i >= 0) arr.splice(i, 1);
      else if (opt.none) arr = [v2];
      else { arr = arr.filter(function (x) { var o = q2.options.find(function (y) { return y.v === x; }); return !o.none; }); arr.push(v2); }
      state.answers[q2.id] = arr; keepText(q2); save(); render(); return;
    }
    if (el.hasAttribute("data-next")) {
      var q3 = Q.find(function (x) { return x.id === h[1]; }); keepText(q3);
      var stops = (state.answers[q3.id] || []).map(function (v) { return findStop(q3, v); }).filter(Boolean);
      if (stops.length) { state.stopFrom = q3.id; track("quiz_no_apto", { motivo: stops[0], pregunta: q3.id }); save(); go("no-apto/" + stops[0]); return; }
      save(); nextFrom(q3.id); return;
    }
    if (el.dataset.buy) { state.cart = { plan: el.dataset.buy, mode: (state.recMode === "suscripcion" && el.dataset.buy !== "prev") ? "suscripcion" : "unica", months: (el.dataset.buy === "prev" ? 3 : (state.recMode === "suscripcion" ? 12 : (state.recMonths === 3 ? 3 : 6))), addons: [] }; track("plan_selected", { plan: el.dataset.buy, directo: true }); track("begin_checkout", { plan: el.dataset.buy, directo: true }); save(); go("checkout"); return; }
    if (el.hasAttribute("data-anual-switch")) {
      var altPlan = (state.answers.sexo === "mujer") ? "mujer" : "doble";
      if (state.cart && (location.hash || "").indexOf("#plan") === 0) { state.cart.plan = state.cart.plan === "prev" ? altPlan : state.cart.plan; state.cart.mode = "suscripcion"; state.cart.months = 12; }
      else { state.cart = { plan: altPlan, mode: "suscripcion", months: 12, addons: [] }; }
      state.recMode = "suscripcion"; track("plan_selected", { plan: state.cart.plan, anual: true }); save(); go("plan"); return;
    }
    if (el.dataset.recMode) { state.recMode = el.dataset.recMode === "suscripcion" ? "suscripcion" : "unica"; save(); render(); return; }
    if (el.dataset.recMonths) { state.recMonths = +el.dataset.recMonths; save(); render(); return; }
    if (el.dataset.plan) { state.cart = { plan: el.dataset.plan, mode: (state.recMode === "suscripcion" && el.dataset.plan !== "prev") ? "suscripcion" : "unica", months: (el.dataset.plan === "prev" ? 3 : (state.recMode === "suscripcion" ? 12 : (state.recMonths === 3 ? 3 : 6))), addons: [] }; track("plan_selected", { plan: el.dataset.plan }); save(); go("plan"); return; }
    if (el.dataset.mode) { state.cart.mode = (el.dataset.mode === "suscripcion" && state.cart.plan !== "prev") ? "suscripcion" : "unica"; if (state.cart.mode === "suscripcion") state.cart.months = 12; else if (state.cart.months === 12) state.cart.months = 6; save(); render(); return; }
    if (el.dataset.months) { state.cart.months = +el.dataset.months; save(); render(); return; }
    if (el.dataset.addon) { var a = state.cart.addons, k = a.indexOf(el.dataset.addon); k >= 0 ? a.splice(k, 1) : a.push(el.dataset.addon); save(); render(); return; }
    if (el.hasAttribute("data-fill")) {
      var fe = document.getElementById("form-err"); if (fe) fe.classList.add("hidden");
      var ex = { nombre: "Andrés Herrera Gómez", celular: "320 555 0148", correo: "andres.ejemplo@correo.com", cedula: "1000000000", nacimiento: "1991-04-12", ciudad: "Bogotá", direccion: "Calle 100 # 15-20, apto 301" };
      Object.keys(ex).forEach(function (k) { var inp = document.getElementById(k); if (inp) { inp.value = ex[k]; inp.classList.remove("border-red-500"); inp.removeAttribute("aria-invalid"); } });
      return;
    }
    if (el.hasAttribute("data-photos")) { document.getElementById("photos-msg").classList.remove("hidden"); return; }
    if (el.hasAttribute("data-restart")) { state = { answers: {}, cart: null, order: null, events: [] }; save(); go("inicio"); return; }
  });
  $app.addEventListener("input", function (e) {
    if (e.target.matches("input,select,textarea")) { e.target.classList.remove("border-red-500"); e.target.removeAttribute("aria-invalid"); }
    if (e.target.name === "pago") document.getElementById("pago-err").classList.add("hidden");
  });
  $app.addEventListener("change", function (e) {
    if (e.target.name === "pago") document.getElementById("pago-err").classList.add("hidden");
    if (e.target.id === "fotos-input") {
      var files = Array.prototype.slice.call(e.target.files || []), rejected = [];
      files.forEach(function (f) {
        var isImg = /^image\//.test(f.type || "") || /\.(jpe?g|png|gif|webp|heic|heif|bmp)$/i.test(f.name || "");
        if (!isImg || f.size > MAX_PHOTO_BYTES || photoFiles.length >= MAX_PHOTOS) { rejected.push(f.name); return; }
        var url = null; try { if (window.URL && URL.createObjectURL && !/hei[cf]/i.test(f.type + f.name)) url = URL.createObjectURL(f); } catch (x) {}
        photoFiles.push({ name: f.name, size: f.size, type: f.type, url: url });
      });
      syncPhotos(); render();
      if (rejected.length) { var m = document.getElementById("fotos-msg"); if (m) { m.textContent = "No agregamos: " + rejected.join(", ") + ". Solo imágenes de hasta 15 MB, máximo " + MAX_PHOTOS + " fotos."; m.classList.remove("hidden"); } }
    }
  });
  function keepText(q) { var t = document.getElementById("qtext"); if (q && q.text && t) state.answers[q.id + "_texto"] = t.value; }

  $app.addEventListener("submit", function (e) {
    if (e.target.id !== "checkout") return;
    e.preventDefault();
    var form = e.target, ok = true;
    ["nombre", "celular", "correo", "cedula", "nacimiento", "ciudad", "direccion"].forEach(function (id) {
      var inp = document.getElementById(id), bad = !inp.value.trim() || (id === "correo" && !/^\S+@\S+\.\S+$/.test(inp.value));
      inp.classList.toggle("border-red-500", bad); inp.setAttribute("aria-invalid", bad); if (bad) ok = false;
    });
    var pago = form.querySelector('input[name="pago"]:checked');
    document.getElementById("pago-err").classList.toggle("hidden", !!pago); if (!pago) ok = false;
    var cons = document.getElementById("c1581").checked && document.getElementById("ctele").checked;
    if (!cons) ok = false;
    document.getElementById("form-err").classList.toggle("hidden", ok);
    if (!ok) { var first = form.querySelector('[aria-invalid="true"]') || document.getElementById("form-err"); first.scrollIntoView({ block: "center" }); return; }
    // Pedido y lead SIMULADOS: no se envía nada ni se cobra. Solo se guarda en sessionStorage (esta pestaña).
    var c = state.cart, pl = PLANS[c.plan], tt = totals(), g = function (id) { return (document.getElementById(id) || {}).value || ""; };
    var at = attr(), id = "RG-PRUEBA-" + Math.floor(1000 + Math.random() * 9000);
    var resumen = Object.keys(state.answers).map(function (k) { var v = state.answers[k]; return k + ": " + (Array.isArray(v) ? v.join(", ") : v); }).join(" | ");
    var order = {
      id: id, mock: true, created_at: new Date().toISOString(), nombre: g("nombre"), plan: cartKit().name + " · " + pl.name, plan_id: c.plan,
      modalidad: c.mode === "unica" ? "compra_unica" : "suscripcion_anual", meses: c.mode === "unica" ? c.months : 12,
      complementos: [], kit: cartKit().name, total_conocido: tt.known, total_pendiente_precio: false, suscripcion: tt.sub ? { tipo: "anual", cobro: "año completo en un solo pago", total_anual: ANUAL.price, precio_referencia: ANUAL.ref, equivalente_mensual: ANUAL.monthly, descuento: "10 %", ahorro: ANUAL.save, meses: 12, renovacion: "anual, cancelable cuando quieras" } : null, cobro: "el pago se procesa al comprar; reembolso del 100 % si el médico no formula", envio: "gratis a todo Colombia, empaque discreto (entrega estimada 1 a 3 días)",
      medio_pago: (form.querySelector('input[name="pago"]:checked') || {}).value, pago_simulado: true,
      correo: g("correo"), celular: g("celular"), ciudad: g("ciudad"),
      documento: { tipo: g("tipodoc"), ultimos4: g("cedula").slice(-4) },
      consentimientos: { ley1581: true, teleconsulta_asincrona: true, whatsapp_seguimiento: !!document.getElementById("cwa").checked },
      ubicacion_bogota: bogotaInfo(), fotos_evaluacion: fotosInfo(),
      attribution: at,
      odoo_lead_simulado: { model: "crm.lead", values: {
        name: "Embudo capilar v2 · " + pl.name, contact_name: g("nombre"), phone: g("celular"), email_from: g("correo"), city: g("ciudad"),
        description: "Respuestas del cuestionario (orientativo, no es diagnóstico) — " + resumen + " | ¿Estás en Bogotá?: " + bogotaLabel() + " | Fotos en la evaluación (opcional): " + (((state.fotos && state.fotos.cantidad) || 0) ? state.fotos.cantidad + " foto(s)" : "sin fotos, puede subirlas después"),
        utm_source: at.utm_source || null, utm_medium: at.utm_medium || null, utm_campaign: at.utm_campaign || null, utm_term: at.utm_term || null, utm_content: at.utm_content || null,
        x_ttclid: at.ttclid || null, x_gclid: at.gclid || null, x_fbclid: at.fbclid || null, x_fuente_inferida: at.source_inferred || null,
        x_landing_url: at.landing_url || null, x_referrer: at.referrer || null, x_plan: c.plan, x_modalidad: c.mode, x_en_bogota: state.bogota || null, x_fotos_evaluacion: (state.fotos && state.fotos.cantidad) || 0, x_total_conocido: tt.known, tag: "embudo-capilar-v2-prueba"
      } }
    };
    state.order = order; track("purchase_mock", { order_id: id, total_conocido: tt.known });
    var btn = form.querySelector('button[type="submit"]'); btn.disabled = true; btn.textContent = "Procesando pago simulado…";
    state.form = null; save();
    setTimeout(function () { location.href = "../gracias/" + (window.RogansAttr ? window.RogansAttr.qs() : ""); }, 700);
  });

  document.getElementById("cart-btn").addEventListener("click", function () { go(state.cart ? "plan" : (state.answers.sexo ? "resultado" : "inicio")); });

  render();
})();
