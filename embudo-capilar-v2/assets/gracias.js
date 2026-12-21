/*
 * Página de confirmación del prototipo (v2). Lee el pedido SIMULADO de sessionStorage.
 * No envía nada a ningún servidor; no cobra. 
 */
(function () {
  "use strict";
  var root = document.getElementById("gracias-root");
  var fmt = function (n) { return "$" + Math.round(n).toLocaleString("es-CO").replace(/,/g, "."); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var CHECK = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7.2 5.8 10 11 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var state; try { state = JSON.parse(sessionStorage.getItem("rogans-embudo-capilar-v2")); } catch (e) { state = null; }
  var qs = window.RogansAttr ? window.RogansAttr.qs() : "";
  document.title = "¡Recibimos tu pedido! · Rogans";

  if (!state || !state.order) {
    root.innerHTML = '<section class="py-12 text-center"><h1 class="text-2xl font-bold">Aún no hay un pedido de prueba en esta sesión</h1><p class="mt-2 text-muted">Esta página se muestra al terminar el recorrido simulado. Empieza la evaluación para llegar hasta aquí.</p><a class="btn-accent mt-6" href="../evaluacion/' + qs + '#q/sexo">Empieza tu evaluación</a></section>';
    return;
  }
  var o = state.order, first = esc((o.nombre || "").split(" ")[0]);

  var steps = [
    ["Pago", "Tu pago se procesó al comprar. Si tras la revisión médica asincrónica (24–48 horas hábiles) el médico determina que no eres apto o no formula el tratamiento, Rogans realiza el reembolso del 100 %."],
    ["Revisión médica asincrónica", "Un médico de Rogans evalúa tus respuestas sin necesidad de una cita en vivo. Plazo de revisión: 24–48 horas hábiles. Teleconsulta asincrónica prevista en la Resolución 1644 de 2026 del Ministerio de Salud y Protección Social (arts. 18.2 y 20); puede pedirte fotos o una videollamada."],
    ["Fórmula médica", "Si el tratamiento es adecuado para ti, el médico emite tu fórmula magistral. Si el médico no formula tu tratamiento, te devolvemos el 100 %."],
    ["Envío gratis y discreto", "Envío gratis a todo Colombia, con empaque discreto y entrega estimada de 1 a 3 días. También puedes recogerla en nuestro punto físico."]
  ];
  var timeline = '<ol class="relative mt-4 space-y-5 border-l-2 border-primary-200 pl-6">' + steps.map(function (x, i) {
    var done = i < 1, cur = i === 1;
    return '<li class="relative"><span class="absolute -left-[35px] flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ' + (done ? "bg-primary-500 text-primary-950" : cur ? "bg-primary-950 text-white ring-4 ring-primary-100" : "bg-white text-muted border-2 border-primary-200") + '">' + (done ? CHECK : i + 1) + '</span><p class="font-semibold">' + x[0] + (cur ? ' <span class="ml-1 rounded-full bg-primary-100 px-2 py-0.5 text-xs text-primary-800">En curso</span>' : "") + '</p><p class="text-sm text-muted">' + x[1] + "</p></li>";
  }).join("") + "</ol>";

  var isSub = o.modalidad === "suscripcion_anual";
  var mod = isSub ? "Suscripción anual (−10 %), año completo, 12 meses" : "Compra única" + (o.kit !== "Kit Capilar Básico" ? ", " + o.meses + " meses" : "");
  var total = isSub ? fmt(1278000) + "/año · año completo en un solo pago · equivale a " + fmt(106500) + "/mes · ahorras " + fmt(142000) + " · envío gratis" : fmt(o.total_conocido) + " · envío gratis";
  var payload = JSON.stringify({ orden_simulada: { id: o.id, plan: o.plan_id, modalidad: o.modalidad, meses: o.meses, complementos: o.complementos, kit: o.kit, total_conocido: o.total_conocido, suscripcion: o.suscripcion || null, cobro: o.cobro || null, medio_pago: o.medio_pago, consentimientos: o.consentimientos, ubicacion_bogota: o.ubicacion_bogota || null, fotos_evaluacion: o.fotos_evaluacion || null }, atribucion: o.attribution, odoo_lead_simulado: o.odoo_lead_simulado, eventos_simulados: (state.events || []).map(function (e) { return e.event; }) }, null, 2);

  root.innerHTML =
    '<section class="text-center"><div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-500 text-primary-950"><svg width="28" height="28" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7.2 5.8 10 11 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
    '<h1 class="mt-4 text-3xl font-bold">¡Listo, ' + first + '! Recibimos tu pedido</h1><p class="mt-2 text-muted">Pedido de prueba <strong id="order-id">' + esc(o.id) + "</strong> · " + esc(o.plan) + "</p></section>" +
    '<section class="card mt-6" aria-labelledby="g-resumen"><h2 id="g-resumen" class="font-semibold">Resumen</h2><dl class="mt-3 grid gap-2 text-sm"><div class="flex justify-between gap-3"><dt class="text-muted">Plan</dt><dd class="font-medium">' + esc(o.plan) + '</dd></div><div class="flex justify-between gap-3"><dt class="text-muted">Modalidad</dt><dd class="font-medium">' + mod + '</dd></div><div class="flex justify-between gap-3"><dt class="text-muted">Total</dt><dd class="text-right font-medium">' + total + '</dd></div>' + (o.ubicacion_bogota ? '<div class="flex justify-between gap-3" data-gracias-bogota><dt class="text-muted">¿Estás en Bogotá?</dt><dd class="text-right font-medium">' + esc(o.ubicacion_bogota.etiqueta) + '</dd></div>' : "") + '<div class="flex justify-between gap-3"><dt class="text-muted">Envío</dt><dd class="font-medium">' + "Gratis a todo Colombia · empaque discreto (entrega estimada 1 a 3 días)</dd></div></dl></section>" +
    '<section class="card mt-4" aria-labelledby="g-tl"><h2 id="g-tl" class="font-semibold">Un médico revisa tu caso de forma asincrónica en 24–48 horas hábiles</h2><p class="text-sm text-muted">Te escribimos por WhatsApp y correo apenas tengamos novedades.</p>' + timeline + "</section>" +
    '<section class="card mt-4" aria-labelledby="g-next"><h2 id="g-next" class="font-semibold">Qué sigue</h2><ol class="mt-3 space-y-3 text-sm text-muted">' +
    '<li class="flex gap-3"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-800">1</span><span><strong>Revisa tu WhatsApp y tu correo.</strong> Te confirmamos que recibimos tu pedido y te avisamos cuando el médico termine.</span></li>' +
    '<li class="flex gap-3"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-800">2</span><span><strong>Adelanta tu revisión (opcional).</strong> Sube 3 fotos de tu cabello: frente, coronilla y lados, con buena luz.<br><button type="button" class="btn-ghost mt-2 !py-2 !text-sm" data-photos>Subir fotos (simulado)</button><span id="photos-msg" class="mt-2 hidden text-primary-700">En la versión final aquí se abre la carga de fotos. Las fotos se piden después del pago.</span></span></li>' +
    '<li class="flex gap-3"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-800">3</span><span><strong>Si el médico necesita más información,</strong> te pedirá fotos o una videollamada corta. Si el tratamiento es adecuado, recibes tu fórmula y la enviamos a tu casa.</span></li>' +
    '<li class="flex gap-3"><span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-800">4</span><span><strong>Seguimiento.</strong> Tu equipo Rogans te acompaña por WhatsApp durante el tratamiento.</span></li></ol></section>' +
    '<section class="card mt-4 text-sm text-muted" aria-labelledby="g-gar"><h2 id="g-gar" class="font-semibold text-ink">Garantía</h2><p class="mt-1"><strong>¿Y si el médico no formula tu tratamiento?</strong> Te devolvemos el 100 %.</p><p class="mt-2">A los productos les aplican la garantía legal y el derecho de retracto: <a class="underline" href="https://rogansya.com/politica-de-devoluciones-y-reembolsos/" rel="noopener">política de reembolsos y devoluciones</a>.</p><p class="mt-2"><strong>Garantía de mejor precio:</strong> ofrecemos las fórmulas magistrales más económicas de Colombia con aval de la Secretaría de Salud o el INVIMA. Si nos muestras un precio más bajo de una fórmula magistral legítima con aval sanitario, te igualamos el precio (price match).</p></section>' +
    '<section class="card mt-4 text-sm" aria-labelledby="g-ayuda"><h2 id="g-ayuda" class="font-semibold">¿Necesitas ayuda?</h2><p class="mt-1 text-muted">Escríbenos por WhatsApp al +57 320 923 4629 (24/7), al correo salud@rogansya.com o visítanos en Autopista Norte # 106-71, Of. 401, Bogotá (lunes a viernes 8:00 am – 6:00 pm, sábados 9:00 am – 4:00 pm).</p><a class="btn-ghost mt-3 !py-2 !text-sm" href="https://wa.me/573209234629?text=Hola%2C%20vengo%20de%20la%20p%C3%A1gina%20de%20tratamiento%20capilar" rel="noopener">Abrir WhatsApp</a></section>' +
    '<details class="mt-4 rounded-2xl border border-line p-4 text-sm"><summary class="cursor-pointer font-semibold">Datos simulados de este pedido (para el equipo)</summary><p class="mt-2 text-xs text-muted">Esto es lo que en la versión final se enviaría a Odoo y a la pasarela de pago. En este prototipo no sale del navegador.</p><pre id="payload-json" class="mt-3 max-h-80 overflow-auto rounded-xl bg-ink p-3 text-xs text-mist">' + esc(payload) + "</pre></details>" +
    '<div class="mt-6 flex flex-col items-center gap-2 sm:flex-row sm:justify-center"><button type="button" class="btn-ghost" data-restart>Volver a empezar el prototipo</button><a class="text-sm font-semibold text-primary-800 underline" href="../' + qs + '">Ir a la página de inicio</a></div>';

  root.addEventListener("click", function (e) {
    var el = e.target.closest("[data-photos],[data-restart]"); if (!el) return;
    if (el.hasAttribute("data-photos")) { document.getElementById("photos-msg").classList.remove("hidden"); return; }
    try { sessionStorage.removeItem("rogans-embudo-capilar-v2"); } catch (x) {}
    location.href = "../evaluacion/" + qs + "#q/sexo";
  });
})();
