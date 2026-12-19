/*
 * Página de confirmación del prototipo (v2). Lee el pedido SIMULADO de sessionStorage.
 * No envía nada a ningún servidor; no cobra. Garantía, plazos y tiempos: pendientes de validación (amarillo).
 */
(function () {
  "use strict";
  var root = document.getElementById("gracias-root");
  var fmt = function (n) { return "$" + Math.round(n).toLocaleString("es-CO").replace(/,/g, "."); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var PH = function (t, a) { return '<span class="ph" data-a="' + a + '">[' + t + "]</span>"; };
  var CHECK = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7.2 5.8 10 11 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var state; try { state = JSON.parse(sessionStorage.getItem("rogans-embudo-capilar-v2")); } catch (e) { state = null; }
  var qs = window.RogansAttr ? window.RogansAttr.qs() : "";
  document.title = "¡Recibimos tu pedido! · Rogans (prototipo de prueba)";

  if (!state || !state.order) {
    root.innerHTML = '<section class="py-12 text-center"><h1 class="text-2xl font-bold">Aún no hay un pedido de prueba en esta sesión</h1><p class="mt-2 text-slate-600">Esta página se muestra al terminar el recorrido simulado. Empieza la evaluación para llegar hasta aquí.</p><a class="btn-accent mt-6" href="../evaluacion/' + qs + '#q/sexo">Empieza tu evaluación</a></section>';
    return;
  }
  var o = state.order, first = esc((o.nombre || "").split(" ")[0]);

  var steps = [
    ["Pago", "Pagaste tu plan. El pago queda como reserva hasta que el médico apruebe " + PH("mecanismo de reserva por confirmar con Bold/Addi", "legal") + "."],
    ["Revisión médica asincrónica", "Un médico de Rogans evalúa tus respuestas sin necesidad de una cita en vivo. Plazo de revisión: 24–48 horas hábiles. " + PH("redacción sobre la Resolución 1644 de 2026: validar con Legal / área médica", "legal") + ". Teleconsulta asincrónica prevista en la Resolución 1644 de 2026 del Ministerio de Salud y Protección Social (arts. 18.2 y 20); puede pedirte fotos o una videollamada."],
    ["Fórmula médica", "Si el tratamiento es adecuado para ti, el médico emite tu fórmula magistral. Si sugiere un ajuste de precio y no estás de acuerdo, te devolvemos el 100 % antes del despacho. " + PH("cobertura si el médico no formula: validar con Legal", "legal") + "."],
    ["Envío", "Preparamos tu fórmula y la enviamos a todo el país desde $10.000, con entrega estimada de 1 a 3 días. También puedes recogerla en nuestro punto físico."]
  ];
  var timeline = '<ol class="relative mt-4 space-y-5 border-l-2 border-primary-200 pl-6">' + steps.map(function (x, i) {
    var done = i < 1, cur = i === 1;
    return '<li class="relative"><span class="absolute -left-[35px] flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ' + (done ? "bg-primary-500 text-primary-950" : cur ? "bg-primary-950 text-white ring-4 ring-primary-100" : "bg-white text-slate-500 border-2 border-primary-200") + '">' + (done ? CHECK : i + 1) + '</span><p class="font-semibold">' + x[0] + (cur ? ' <span class="ml-1 rounded-full bg-primary-100 px-2 py-0.5 text-xs text-primary-800">En curso</span>' : "") + '</p><p class="text-sm text-slate-600">' + x[1] + "</p></li>";
  }).join("") + "</ol>";

  var mod = o.modalidad === "suscripcion_mensual" ? "Suscripción mensual" : "Compra única, " + o.meses + " meses";
  var total = o.total_pendiente_precio ? "Primer mes por confirmar + complementos " + fmt(o.total_conocido) : fmt(o.total_conocido) + " + envío desde $10.000";
  var payload = JSON.stringify({ orden_simulada: { id: o.id, plan: o.plan_id, modalidad: o.modalidad, meses: o.meses, complementos: o.complementos, total_conocido: o.total_conocido, medio_pago: o.medio_pago, consentimientos: o.consentimientos }, atribucion: o.attribution, odoo_lead_simulado: o.odoo_lead_simulado, eventos_simulados: (state.events || []).map(function (e) { return e.event; }) }, null, 2);

  root.innerHTML =
    '<section class="text-center"><div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-500 text-primary-950"><svg width="28" height="28" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7.2 5.8 10 11 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
    '<h1 class="mt-4 text-3xl font-bold">¡Listo, ' + first + '! Recibimos tu pedido</h1><p class="mt-2 text-slate-600">Pedido de prueba <strong id="order-id">' + esc(o.id) + "</strong> · " + esc(o.plan) + "</p></section>" +
    '<section class="card mt-6" aria-labelledby="g-resumen"><h2 id="g-resumen" class="font-semibold">Resumen</h2><dl class="mt-3 grid gap-2 text-sm"><div class="flex justify-between gap-3"><dt class="text-slate-500">Plan</dt><dd class="font-medium">' + esc(o.plan) + '</dd></div><div class="flex justify-between gap-3"><dt class="text-slate-500">Modalidad</dt><dd class="font-medium">' + mod + '</dd></div><div class="flex justify-between gap-3"><dt class="text-slate-500">Total</dt><dd class="text-right font-medium">' + total + '</dd></div><div class="flex justify-between gap-3"><dt class="text-slate-500">Envío</dt><dd class="font-medium">' + "Desde $10.000 (entrega estimada 1 a 3 días)</dd></div></dl></section>" +
    '<section class="card mt-4" aria-labelledby="g-tl"><h2 id="g-tl" class="font-semibold">Un médico revisa tu caso de forma asincrónica en 24–48 horas hábiles</h2><p class="text-sm text-slate-600">Te escribimos por WhatsApp y correo apenas tengamos novedades.</p>' + timeline + "</section>" +
    '<section class="card mt-4" aria-labelledby="g-next"><h2 id="g-next" class="font-semibold">Qué sigue</h2><ol class="mt-3 space-y-3 text-sm text-slate-700">' +
    '<li class="flex gap-3"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-800">1</span><span><strong>Revisa tu WhatsApp y tu correo.</strong> Te confirmamos que recibimos tu pedido y te avisamos cuando el médico termine.</span></li>' +
    '<li class="flex gap-3"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-800">2</span><span><strong>Adelanta tu revisión (opcional).</strong> Sube 3 fotos de tu cabello: frente, coronilla y lados, con buena luz.<br><button type="button" class="btn-ghost mt-2 !py-2 !text-sm" data-photos>Subir fotos (simulado)</button><span id="photos-msg" class="mt-2 hidden text-primary-700">En la versión final aquí se abre la carga de fotos. Las fotos se piden después del pago.</span></span></li>' +
    '<li class="flex gap-3"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-800">3</span><span><strong>Si el médico necesita más información,</strong> te pedirá fotos o una videollamada corta. Si el tratamiento es adecuado, recibes tu fórmula y la enviamos a tu casa.</span></li>' +
    '<li class="flex gap-3"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-800">4</span><span><strong>Seguimiento.</strong> Tu equipo Rogans te acompaña por WhatsApp durante el tratamiento.</span></li></ol></section>' +
    '<section class="card mt-4 text-sm text-slate-600" aria-labelledby="g-gar"><h2 id="g-gar" class="font-semibold text-ink">Garantía</h2><p class="mt-1"><strong>¿Y si el tratamiento no es para mí?</strong> Si el médico sugiere un ajuste de precio y no estás de acuerdo, te devolvemos el 100 % antes del despacho. ' + PH("cobertura si el médico no formula: validar con Legal", "legal") + '</p><p class="mt-2">A los productos les aplican la garantía legal y el derecho de retracto: <a class="underline" href="https://rogansya.com/politica-de-devoluciones-y-reembolsos/" rel="noopener">política de reembolsos y devoluciones</a>. La garantía «Resultados Reales» es solo para implante y mesoterapia capilar. ' + PH("garantía de resultados del plan de cápsulas: no existe en rogansya.com", "legal") + "</p></section>" +
    '<section class="card mt-4 text-sm" aria-labelledby="g-ayuda"><h2 id="g-ayuda" class="font-semibold">¿Necesitas ayuda?</h2><p class="mt-1 text-slate-600">Escríbenos por WhatsApp al +57 320 923 4629 (24/7), al correo salud@rogansya.com o visítanos en Autopista Norte # 106-71, Of. 401, Bogotá (lunes a viernes 8:00 am – 6:00 pm, sábados 9:00 am – 4:00 pm).</p><a class="btn-ghost mt-3 !py-2 !text-sm" href="https://wa.me/573209234629" rel="noopener">Abrir WhatsApp</a></section>' +
    '<details class="mt-4 rounded-2xl border border-slate-200 p-4 text-sm"><summary class="cursor-pointer font-semibold">Datos simulados de este pedido (para el equipo)</summary><p class="mt-2 text-xs text-slate-500">Esto es lo que en la versión final se enviaría a Odoo y a la pasarela de pago. En este prototipo no sale del navegador. ' + PH("campos de Odoo por confirmar con Integraciones y Datos", "com") + '</p><pre id="payload-json" class="mt-3 max-h-80 overflow-auto rounded-xl bg-ink p-3 text-xs text-slate-100">' + esc(payload) + "</pre></details>" +
    '<div class="mt-6 flex flex-col items-center gap-2 sm:flex-row sm:justify-center"><button type="button" class="btn-ghost" data-restart>Volver a empezar el prototipo</button><a class="text-sm font-semibold text-primary-800 underline" href="../' + qs + '">Ir a la página de inicio</a></div>';

  root.addEventListener("click", function (e) {
    var el = e.target.closest("[data-photos],[data-restart]"); if (!el) return;
    if (el.hasAttribute("data-photos")) { document.getElementById("photos-msg").classList.remove("hidden"); return; }
    try { sessionStorage.removeItem("rogans-embudo-capilar-v2"); } catch (x) {}
    location.href = "../evaluacion/" + qs + "#q/sexo";
  });
})();
