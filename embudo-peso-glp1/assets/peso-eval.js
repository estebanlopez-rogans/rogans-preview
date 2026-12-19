(() => {
  "use strict";
  // CTAs por la web (sin WhatsApp): páginas reales de rogansya.com verificadas con HTTP 200.
  const WEB_CITA = "https://rogansya.com/medicina-general/";
  const WEB_NUTRICION = "https://rogansya.com/nutricion/";
  const PLANS = {
    base: { name: "Plan Control de Peso (primer mes)", price: "$990.000" },
    examenes: { name: "Plan Control de Peso + Exámenes Médicos incluidos (primer mes)", price: "$1.090.000" }
  };

  function calcBmi(w, h) {
    h = Number(h) / 100; w = Number(w);
    if (!h || !w || h < 1.2 || h > 2.3 || w < 35 || w > 250) return null;
    return Math.round((w / (h * h)) * 10) / 10;
  }
  function bmiLabel(b) {
    if (b < 18.5) return "Bajo peso (IMC menor a 18,5)";
    if (b < 25) return "Rango normopeso (IMC 18,5 – 24,9)";
    if (b < 27) return "Sobrepeso inicial (IMC 25,0 – 26,9)";
    if (b < 30) return "Sobrepeso clínico (IMC 27,0 – 29,9)";
    return "Obesidad (IMC igual o mayor a 30)";
  }
  function markerPct(b) { return ((Math.max(16, Math.min(42, b)) - 16) / 26) * 100; }
  const fmt = (b) => b.toFixed(1).replace(".", ",");

  const calc = document.querySelector("[data-bmi-calculator]");
  if (calc) {
    const hr = calc.querySelector("#calc-height-range"), wr = calc.querySelector("#calc-weight-range");
    const upd = () => {
      const h = Number(hr.value), w = Number(wr.value);
      calc.querySelector("#calc-height-val").textContent = h + " cm";
      calc.querySelector("#calc-weight-val").textContent = w + " kg";
      const b = calcBmi(w, h); if (b === null) return;
      calc.querySelector("#calc-bmi-value").textContent = fmt(b);
      calc.querySelector("#calc-bmi-category").textContent = bmiLabel(b);
      calc.querySelector("#calc-bmi-note").textContent = b >= 30
        ? "Tu IMC cumple el umbral orientativo habitual para el test médico del programa. El médico confirma la elegibilidad."
        : b >= 27
        ? "Con IMC entre 27 y 29,9 el médico evalúa si hay condiciones asociadas que justifiquen semaglutida o tirzepatida."
        : "Con este IMC normalmente no se indican medicamentos para pérdida de peso; el médico o nutrición pueden orientarte.";
      calc.querySelector("#calc-bmi-marker").style.left = markerPct(b).toFixed(1) + "%";
      const cta = calc.querySelector("#calc-cta-link");
      if (cta) cta.href = "evaluacion/?estatura=" + h + "&peso=" + w;
    };
    hr.addEventListener("input", upd); wr.addEventListener("input", upd); upd();
  }

  const root = document.querySelector("[data-peso-eval]");
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const state = {
    objetivo: "",
    estatura: Math.min(210, Math.max(140, Number(params.get("estatura")) || 170)),
    peso: Math.min(180, Math.max(45, Number(params.get("peso")) || 88)),
    edad: "", sexo: "", embarazo: "",
    glp1: "", tolerancia: "",
    condiciones: [], seguridad: [],
    medicamentos: [], alergias: "",
    examenes: "",
    nombre: "", whatsapp: "", ciudad: "",
    plan: params.get("plan") === "examenes" ? "examenes" : "base"
  };

  const STEPS = [
    { id: "objetivo", type: "single", key: "objetivo" },
    { id: "medidas", type: "medidas" },
    { id: "edad", type: "single", key: "edad" },
    { id: "sexo", type: "sexo" },
    { id: "glp1", type: "glp1" },
    { id: "condiciones", type: "multi", key: "condiciones" },
    { id: "seguridad", type: "multi", key: "seguridad" },
    { id: "medicamentos", type: "medicamentos" },
    { id: "examenes", type: "single", key: "examenes" },
    { id: "contacto", type: "contacto" }
  ];
  let idx = 0;
  let finished = false;

  const $ = (s) => root.querySelector(s);
  const fill = $("#eval-progress-fill"), label = $("#eval-step-label");
  const prev = $("#eval-prev"), next = $("#eval-next"), err = $("#eval-error"), nav = $("#eval-nav");
  const result = $("#eval-result");
  const sections = Array.from(root.querySelectorAll("[data-step]"));

  const showErr = (m) => { err.textContent = m; err.classList.remove("step-hidden"); };
  const hideErr = () => { err.textContent = ""; err.classList.add("step-hidden"); };

  $("#eval-height").value = state.estatura;
  $("#eval-weight").value = state.peso;
  function refreshBmi() {
    state.estatura = Number($("#eval-height").value);
    state.peso = Number($("#eval-weight").value);
    const b = calcBmi(state.peso, state.estatura);
    $("#eval-bmi-live").textContent = b === null ? "—" : fmt(b);
    $("#eval-bmi-cat").textContent = b === null ? "Ingresa una estatura entre 120 y 230 cm y un peso entre 35 y 250 kg." : bmiLabel(b);
    if (b !== null) $("#eval-bmi-marker").style.left = markerPct(b).toFixed(1) + "%";
  }
  $("#eval-height").addEventListener("input", refreshBmi);
  $("#eval-weight").addEventListener("input", refreshBmi);
  refreshBmi();

  root.querySelectorAll("[data-single]").forEach((btn) => btn.addEventListener("click", () => {
    const g = btn.dataset.single;
    state[g] = btn.dataset.value;
    root.querySelectorAll('[data-single="' + g + '"]').forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
    if (g === "sexo") $("#embarazo-block").classList.toggle("step-hidden", !embarazoVisible());
    if (g === "glp1") $("#tolerancia-block").classList.toggle("step-hidden", state.glp1 === "nunca");
    hideErr();
  }));

  root.querySelectorAll("[data-multi]").forEach((btn) => btn.addEventListener("click", () => {
    const g = btn.dataset.multi, v = btn.dataset.value;
    let list = state[g];
    if (v === "ninguna") list = list.includes("ninguna") ? [] : ["ninguna"];
    else {
      list = list.filter((x) => x !== "ninguna");
      list = list.includes(v) ? list.filter((x) => x !== v) : list.concat(v);
    }
    state[g] = list;
    root.querySelectorAll('[data-multi="' + g + '"]').forEach((b) => b.setAttribute("aria-checked", list.includes(b.dataset.value) ? "true" : "false"));
    hideErr();
  }));

  const embarazoVisible = () => state.sexo === "mujer";

  function validate(step) {
    switch (step.type) {
      case "single": return state[step.key] ? null : "Selecciona una opción para continuar.";
      case "medidas": return calcBmi(state.peso, state.estatura) === null ? "Verifica tu estatura (120–230 cm) y tu peso (35–250 kg)." : null;
      case "sexo":
        if (!state.sexo) return "Selecciona tu sexo biológico.";
        if (embarazoVisible() && !state.embarazo) return "Indica si estás en embarazo, lactancia o planeas un embarazo.";
        return null;
      case "glp1":
        if (!state.glp1) return "Indica tu experiencia previa con semaglutida o tirzepatida.";
        if (state.glp1 !== "nunca" && !state.tolerancia) return "Cuéntanos cómo toleraste el tratamiento previo.";
        return null;
      case "multi": return state[step.key].length ? null : "Selecciona al menos una opción (o «Ninguna de las anteriores»).";
      case "medicamentos":
        if (!state.medicamentos.length) return "Selecciona los medicamentos que tomas o «Ninguno».";
        if (!state.alergias) return "Indica si tienes alguna alergia a medicamentos.";
        return null;
      case "contacto": {
        state.nombre = $("#eval-nombre").value.trim();
        state.whatsapp = $("#eval-whatsapp").value.trim();
        state.ciudad = $("#eval-ciudad").value.trim();
        if (state.nombre.length < 2) return "Escribe tu nombre.";
        if (state.whatsapp.replace(/\D/g, "").length < 7) return "Escribe un número de WhatsApp válido.";
        if (state.ciudad.length < 2) return "Escribe tu ciudad.";
        if (!$("#eval-datos").checked) return "Autoriza el tratamiento de tus datos para continuar.";
        return null;
      }
    }
    return null;
  }

  function render() {
    hideErr();
    if (!finished) {
      result.classList.add("step-hidden");
      nav.classList.remove("step-hidden");
      const cur = STEPS[idx];
      sections.forEach((el) => el.classList.toggle("step-hidden", el.dataset.step !== cur.id));
      $("#embarazo-block").classList.toggle("step-hidden", !embarazoVisible());
      $("#tolerancia-block").classList.toggle("step-hidden", !state.glp1 || state.glp1 === "nunca");
      fill.style.width = Math.round(((idx + 1) / STEPS.length) * 100) + "%";
      label.textContent = "Pregunta " + (idx + 1) + " de " + STEPS.length;
      prev.disabled = idx === 0;
      next.textContent = idx === STEPS.length - 1 ? "Ver mi fórmula sugerida" : "Continuar";
      const h = sections.find((el) => el.dataset.step === cur.id)?.querySelector("h2");
      if (h && idx > 0) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    } else {
      sections.forEach((el) => el.classList.add("step-hidden"));
      nav.classList.add("step-hidden");
      fill.style.width = "100%";
      label.textContent = "Test completado";
      renderResult();
      result.classList.remove("step-hidden");
      result.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  next.addEventListener("click", () => {
    const m = validate(STEPS[idx]);
    if (m) { showErr(m); return; }
    if (idx < STEPS.length - 1) idx++; else finished = true;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  prev.addEventListener("click", () => { if (idx > 0) { idx--; render(); } });
  $("#eval-restart").addEventListener("click", () => { idx = 0; finished = false; render(); });

  function analysis() {
    const bmi = calcBmi(state.peso, state.estatura) || 0;
    const comorb = state.condiciones.filter((x) => x !== "ninguna");
    const flags = state.seguridad.filter((x) => x !== "ninguna");
    if (state.edad === "menor") flags.push("menor de 18 años");
    if (embarazoVisible() && state.embarazo === "si") flags.push("embarazo, lactancia o planes de embarazo");
    const critical = flags.length > 0;
    const eligibleBmi = bmi >= 30 || (bmi >= 27 && comorb.length > 0);
    const review = !critical && !eligibleBmi && bmi >= 27;
    const lowBmi = !critical && !eligibleBmi && !review;

    let formula = "semaglutida";
    const reasons = [];
    if (state.glp1 === "tirzepatida" && state.tolerancia !== "efectos") { formula = "tirzepatida"; reasons.push("ya usaste tirzepatida y la toleraste"); }
    else if (state.glp1 === "semaglutida" && state.tolerancia === "efectos") { formula = "tirzepatida"; reasons.push("tuviste efectos secundarios con semaglutida"); }
    else if (state.glp1 === "tirzepatida" && state.tolerancia === "efectos") { formula = "semaglutida"; reasons.push("tuviste efectos secundarios con tirzepatida"); }
    else if (state.glp1 === "semaglutida") { formula = "semaglutida"; reasons.push("ya usaste semaglutida y la toleraste"); }
    else if (bmi >= 35 || state.objetivo === "bajar-mas" || comorb.some((c) => /diabetes tipo 2|resistencia/.test(c))) {
      formula = "tirzepatida";
      if (bmi >= 35) reasons.push("tu IMC es igual o mayor a 35");
      if (state.objetivo === "bajar-mas") reasons.push("tu meta es una reducción de peso más amplia");
      if (comorb.some((c) => /diabetes tipo 2|resistencia/.test(c))) reasons.push("reportaste diabetes tipo 2 o resistencia a la insulina");
    } else reasons.push("no tienes experiencia previa con GLP-1 y tu perfil encaja con un inicio con semaglutida");

    const medsReview = state.medicamentos.some((m) => m !== "ninguna");
    return { bmi, comorb, flags, critical, eligibleBmi, review, lowBmi, formula, reasons, medsReview };
  }

  function summaryText(a, extra) {
    const exp = { nunca: "nunca ha usado", semaglutida: "usó semaglutida", tirzepatida: "usó tirzepatida", ambos: "usó ambas" }[state.glp1] || "";
    const parts = [
      "Nombre: " + state.nombre,
      "Ciudad: " + state.ciudad,
      "IMC: " + fmt(a.bmi),
      "Condiciones: " + (a.comorb.length ? a.comorb.join(", ") : "ninguna"),
      "Experiencia GLP-1: " + exp
    ];
    if (extra) parts.push(extra);
    return parts.join(" | ");
  }

  function planOption(id, title, note, badge) {
    return '<label class="opt-choice !items-start" data-plan-option="' + id + '">' +
      '<input type="radio" name="plan" value="' + id + '" class="mt-1 h-5 w-5 accent-[#00a49b]"' + (state.plan === id ? " checked" : "") + ">" +
      '<span class="flex-1">' +
      (badge ? '<span class="mb-1 inline-flex rounded-full bg-primary-500 px-2.5 py-0.5 text-[11px] font-bold text-ink">' + badge + "</span>" : "") +
      '<span class="block text-sm font-semibold text-ink">' + title + "</span>" +
      '<span class="block text-lg font-bold text-ink">' + PLANS[id].price + ' <span class="text-xs font-medium text-muted">COP · primer mes</span></span>' +
      '<span class="block text-xs text-muted">' + note + "</span>" +
      "</span></label>";
  }

  function planSelectorHtml() {
    return '<fieldset class="mt-5" data-plan-selector><legend class="text-base font-bold text-ink">Elige tu plan</legend><div class="mt-3 grid gap-3">' +
      planOption("base", "Plan Control de Peso", "Incluye medicamento (semaglutida o tirzepatida según validación médica), pre-evaluación clínica, validación médica asincrónica y seguimiento.", "") +
      planOption("examenes", "Plan Control de Peso + Exámenes Médicos incluidos", "Incluye el panel de exámenes previos por solo $100.000 adicionales. Mejor opción si no tienes laboratorios recientes.", "Con exámenes incluidos") +
      "</div></fieldset>";
  }

  function updateBuyLinks(a) {
    const p = PLANS[state.plan];
    const formula = a.formula === "tirzepatida" ? "Tirzepatida" : "Semaglutida";
    const buy = $("#res-buy");
    buy.dataset.plan = state.plan;
    buy.dataset.formula = formula;
    buy.textContent = "Comprar el plan · " + p.price;
    root.querySelectorAll("[data-plan-option]").forEach((l) => {
      const on = l.dataset.planOption === state.plan;
      l.classList.toggle("border-primary-600", on);
      l.classList.toggle("bg-primary-50", on);
    });
  }

  function renderResult() {
    const a = analysis();
    $("#res-bmi-val").textContent = fmt(a.bmi);
    $("#res-bmi-label").textContent = bmiLabel(a.bmi);
    const badge = $("#res-badge"), title = $("#res-title"), summary = $("#res-summary"), body = $("#res-body");
    const waCta = $("#res-web-cta"), secCta = $("#res-secondary-cta");

    if (!a.critical && a.eligibleBmi) {
      const isTirz = a.formula === "tirzepatida";
      badge.textContent = "Fórmula sugerida por la pre-evaluación con IA";
      title.textContent = isTirz ? "Plan con Tirzepatida" : "Plan con Semaglutida";
      summary.textContent = "Según tus respuestas (" + a.reasons.join("; ") + "), nuestra pre-evaluación propone " + (isTirz ? "tirzepatida (agonista dual GIP/GLP-1)" : "semaglutida (agonista GLP-1)") + ". Los medicamentos del programa son semaglutida y tirzepatida; el médico confirma cuál es adecuado para ti.";
      body.innerHTML =
        '<div class="mt-4 rounded-2xl border border-primary-200 bg-primary-50 p-4 text-sm text-muted" data-async-note>' +
        '<p class="font-semibold text-primary-950">Un médico revisa y valida tu caso</p>' +
        '<p class="mt-1">Nuestra pre-evaluación con IA propone esta opción según tus respuestas; un médico de Rogans revisa y valida tus datos de manera asincrónica y puede ajustar el medicamento o la dosis antes de despachar tu tratamiento.</p></div>' +
        (a.medsReview ? '<p class="mt-3 text-xs text-muted">Reportaste medicamentos actuales: el médico revisará posibles interacciones antes de confirmar la fórmula.</p>' : "") +
        '<ul class="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2"><li>✓ Medicamento incluido según validación médica</li><li>✓ Validación médica asincrónica incluida</li><li>✓ Seguimiento médico por WhatsApp</li><li>✓ Sin necesidad de cita en vivo</li></ul>' +
        planSelectorHtml() +
        '<button type="button" id="res-buy" class="btn-primary mt-5 w-full" data-cta="resultado-comprar" aria-haspopup="dialog">Comprar el plan</button>' +
        '<p class="mt-2 text-center text-xs text-muted">Compras por la web: confirmas tu plan y tus datos de envío aquí mismo, y un médico valida tu fórmula de forma asincrónica.</p>' +
        '<aside class="mt-6 rounded-2xl border border-line bg-surface p-4 text-sm text-muted" data-secondary-options aria-label="Otras opciones">' +
        '<p class="font-medium text-muted">Otras opciones</p><div class="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">' +
        '<a href="' + WEB_CITA + '" rel="noopener" class="inline-flex min-h-[44px] items-center text-sm font-medium text-muted underline underline-offset-2 hover:text-ink" data-cta="resultado-cita">Agendar cita con el médico ($79.000)</a>' +
        '<a href="https://rogansya.com/examenes-medicos/tirzepatida/" rel="noopener" class="inline-flex min-h-[44px] items-center text-sm font-medium text-muted underline underline-offset-2 hover:text-ink" data-cta="resultado-examenes">Comprar solo los exámenes médicos</a>' +
        "</div></aside>" +
        '<p class="mt-4 flex items-center gap-2 text-xs text-muted"><span class="font-bold text-ink">4,8 ★</span> · 331 reseñas verificadas en Google de pacientes de Rogans IPS · IPS habilitada en Bogotá</p>';
      body.querySelectorAll('input[name="plan"]').forEach((r) => r.addEventListener("change", () => { state.plan = r.value; updateBuyLinks(a); }));
      if (state.examenes === "panel" && !params.get("plan")) state.plan = "examenes";
      const radio = body.querySelector('input[name="plan"][value="' + state.plan + '"]');
      if (radio) radio.checked = true;
      updateBuyLinks(a);
      waCta.classList.add("step-hidden");
      secCta.classList.add("step-hidden");
      return;
    }

    waCta.classList.remove("step-hidden");
    secCta.classList.remove("step-hidden");
    if (a.critical) {
      badge.textContent = "Seguridad clínica prioritaria";
      title.textContent = "Por tus respuestas no podemos habilitar la compra directa del plan";
      summary.textContent = "Reportaste: " + a.flags.join(", ") + ". Por tu seguridad, semaglutida y tirzepatida no se ofrecen en línea cuando hay una posible contraindicación. Un médico de Rogans debe valorar tu caso en una cita.";
      body.innerHTML = '<div class="mt-5 rounded-2xl bg-primary-50 p-5" data-blocked="bandera-roja"><h3 class="text-base font-bold text-ink">Siguiente paso recomendado</h3><ul class="mt-3 space-y-2 text-sm text-muted"><li>• Cita con el médico por <strong>$79.000 COP</strong> (valor regular $110.000), por telemedicina o presencial en Bogotá, para revisar tu historia clínica y alternativas seguras.</li><li>• Acompañamiento de Nutrición Rogans si buscas apoyo en hábitos y alimentación.</li></ul></div>';
      waCta.href = WEB_CITA;
      waCta.textContent = "Agendar cita con el médico por la web · $79.000";
      secCta.href = WEB_NUTRICION;
      secCta.textContent = "Conocer Nutrición en Rogans";
    } else if (a.review) {
      badge.textContent = "Revisión médica necesaria";
      title.textContent = "Tu caso requiere valoración médica antes de definir un plan con medicamento";
      summary.textContent = "Con un IMC de " + fmt(a.bmi) + " sin condiciones asociadas reportadas, el criterio habitual para semaglutida o tirzepatida no se cumple de forma clara. Por eso no habilitamos la compra directa: un médico revisará tu composición corporal, exámenes e historia clínica.";
      body.innerHTML = '<div class="mt-5 rounded-2xl bg-primary-50 p-5" data-blocked="revision"><h3 class="text-base font-bold text-ink">Opciones para ti</h3><ul class="mt-3 space-y-2 text-sm text-muted"><li>• Cita con el médico por <strong>$79.000 COP</strong>, por telemedicina o presencial en Bogotá.</li><li>• Plan de Nutrición Rogans con médica general, nutricionista y psicóloga.</li></ul></div>';
      waCta.href = WEB_CITA;
      waCta.textContent = "Agendar cita con el médico por la web · $79.000";
      secCta.href = WEB_NUTRICION;
      secCta.textContent = "Conocer Nutrición en Rogans";
    } else {
      badge.textContent = "Orientación nutricional y metabólica";
      title.textContent = "Para tu IMC actual no recomendamos iniciar con semaglutida o tirzepatida";
      summary.textContent = "Con un IMC de " + fmt(a.bmi) + ", los medicamentos para pérdida de peso generalmente no están indicados. Por seguridad no habilitamos la compra del plan; te recomendamos acompañamiento nutricional y, si lo necesitas, una consulta médica.";
      body.innerHTML = '<div class="mt-5 rounded-2xl bg-primary-50 p-5" data-blocked="imc-bajo"><h3 class="text-base font-bold text-ink">Alternativas recomendadas en Rogans</h3><ul class="mt-3 space-y-2 text-sm text-muted"><li>• Plan de Nutrición Rogans: médica general, nutricionista y psicóloga, en telemedicina o sede Bogotá.</li><li>• Cita con el médico por <strong>$79.000 COP</strong> para evaluar tu metabolismo si lo necesitas.</li></ul></div>';
      waCta.href = WEB_NUTRICION;
      waCta.textContent = "Agendar valoración de Nutrición por la web";
      secCta.href = WEB_CITA;
      secCta.textContent = "Agendar cita con el médico por la web · $79.000";
    }
  }


  // ---------- Checkout web del plan (prototipo, sin cobro ni envío de datos) ----------
  const modal = document.getElementById("checkout-modal");
  if (modal) {
    const form = modal.querySelector("#ck-form"), done = modal.querySelector("#ck-done");
    const ckErr = modal.querySelector("#ck-error");
    let lastFocus = null;
    let formulaActual = "Semaglutida";
    const planName = (id) => id === "examenes" ? "Plan Control de Peso + Exámenes Médicos incluidos" : "Plan Control de Peso";

    function syncPlan() {
      modal.querySelectorAll('input[name="ck-plan"]').forEach((r) => { r.checked = r.value === state.plan; });
      modal.querySelectorAll("[data-ck-plan-option]").forEach((l) => {
        const on = l.dataset.ckPlanOption === state.plan;
        l.classList.toggle("border-primary-600", on);
        l.classList.toggle("bg-primary-50", on);
      });
      modal.querySelector("#ck-submit").textContent = "Confirmar solicitud de compra · " + PLANS[state.plan].price;
    }

    function openCheckout(trigger) {
      lastFocus = trigger || document.activeElement;
      formulaActual = analysis().formula === "tirzepatida" ? "Tirzepatida" : "Semaglutida";
      modal.querySelector("#ck-formula").textContent = formulaActual;
      if (!modal.querySelector("#ck-nombre").value) modal.querySelector("#ck-nombre").value = state.nombre;
      if (!modal.querySelector("#ck-telefono").value) modal.querySelector("#ck-telefono").value = state.whatsapp;
      if (!modal.querySelector("#ck-ciudad").value) modal.querySelector("#ck-ciudad").value = state.ciudad;
      form.classList.remove("step-hidden");
      done.classList.add("step-hidden");
      ckErr.classList.add("step-hidden");
      syncPlan();
      modal.classList.remove("step-hidden");
      document.body.style.overflow = "hidden";
      modal.querySelector("#ck-title").setAttribute("tabindex", "-1");
      modal.querySelector("#ck-title").focus({ preventScroll: true });
    }

    function closeCheckout() {
      modal.classList.add("step-hidden");
      document.body.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    root.addEventListener("click", (e) => {
      const b = e.target.closest("#res-buy");
      if (b) { e.preventDefault(); openCheckout(b); }
    });
    modal.querySelectorAll("[data-ck-close]").forEach((el) => el.addEventListener("click", closeCheckout));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.classList.contains("step-hidden")) closeCheckout(); });
    modal.querySelectorAll('input[name="ck-plan"]').forEach((r) => r.addEventListener("change", () => {
      state.plan = r.value;
      syncPlan();
      updateBuyLinks(analysis());
      const radio = root.querySelector('input[name="plan"][value="' + state.plan + '"]');
      if (radio) radio.checked = true;
    }));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = (id) => modal.querySelector(id).value.trim();
      const nombre = v("#ck-nombre"), correo = v("#ck-correo"), tel = v("#ck-telefono"), ciudad = v("#ck-ciudad"), dir = v("#ck-direccion");
      let msg = "";
      if (nombre.length < 2) msg = "Escribe tu nombre y apellidos.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) msg = "Escribe un correo electrónico válido.";
      else if (tel.replace(/\D/g, "").length < 7) msg = "Escribe un teléfono válido.";
      else if (ciudad.length < 2) msg = "Escribe tu ciudad.";
      else if (dir.length < 4) msg = "Escribe tu dirección de envío.";
      else if (!modal.querySelector("#ck-datos").checked) msg = "Autoriza el tratamiento de tus datos para continuar.";
      if (msg) { ckErr.textContent = msg; ckErr.classList.remove("step-hidden"); return; }
      ckErr.classList.add("step-hidden");
      const ref = "RCP-" + String(Date.now()).slice(-6);
      modal.querySelector("#ck-ref").textContent = ref;
      modal.querySelector("#ck-done-plan").textContent = planName(state.plan);
      modal.querySelector("#ck-done-price").textContent = PLANS[state.plan].price + " COP · primer mes";
      modal.querySelector("#ck-done-formula").textContent = formulaActual;
      modal.querySelector("#ck-done-envio").textContent = dir + ", " + ciudad;
      form.classList.add("step-hidden");
      done.classList.remove("step-hidden");
      done.focus({ preventScroll: true });
      modal.querySelector(".ck-scroll").scrollTop = 0;
    });
  }

  render();
})();
