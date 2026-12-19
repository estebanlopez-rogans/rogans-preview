/* Embudo interactivo de Salud Sexual (Disfunción Eréctil y Eyaculación Precoz) · Rogans IPS */
(function () {
  "use strict";

  const STORAGE_KEY = "rogans_salud_sexual_v1";
  const WA_BASE = "https://wa.me/573209234629?text=";

  const STEPS = [
    {
      id: "motivo",
      type: "single",
      eyebrow: "Paso 1 · Motivo de consulta",
      title: "¿En qué te gustaría que te ayudemos hoy?",
      help: "Elige la opción que mejor describe tu situación. Todo es 100 % confidencial.",
      options: [
        { value: "de", label: "Disfunción eréctil", desc: "Dificultad para lograr o mantener una erección firme." },
        { value: "ep", label: "Eyaculación precoz", desc: "Eyaculación antes de lo deseado o dificultad para controlar el tiempo." },
        { value: "ambos", label: "Ambas: erección y control", desc: "Presento dificultad tanto en la firmeza como en el control de la eyaculación." },
        { value: "chequeo", label: "Chequeo o prevención en salud sexual", desc: "Quiero revisar mi salud sexual y despejar dudas con un médico." }
      ]
    },
    {
      id: "edad",
      type: "single",
      eyebrow: "Paso 2 · Perfil",
      title: "¿Cuál es tu rango de edad?",
      help: "La edad nos ayuda a orientar mejor los estudios preventivos y la valoración médica.",
      options: [
        { value: "menor_18", label: "Menor de 18 años", desc: "" },
        { value: "18_34", label: "18 a 34 años", desc: "" },
        { value: "35_44", label: "35 a 44 años", desc: "" },
        { value: "45_59", label: "45 a 59 años", desc: "" },
        { value: "60_mas", label: "60 años o más", desc: "" }
      ]
    },
    {
      id: "frecuencia",
      type: "single",
      eyebrow: "Paso 3 · Frecuencia",
      title: function (st) {
        if (st.motivo === "ep") return "¿Con qué frecuencia eyaculas antes de lo que deseas?";
        if (st.motivo === "ambos") return "¿Con qué frecuencia notas dificultad en la erección o el control?";
        return "¿Con qué frecuencia tienes dificultad para lograr o mantener una erección firme?";
      },
      help: "Piensa en tus relaciones sexuales de los últimos 3 a 6 meses.",
      showIf: function (st) { return st.motivo !== "chequeo"; },
      options: [
        { value: "ocasional", label: "Pocas veces / ocasionalmente", desc: "Menos de la mitad de las veces." },
        { value: "mitad", label: "Aproximadamente la mitad de las veces", desc: "Ya empieza a notarse con regularidad." },
        { value: "mayoria", label: "La mayoría de las veces", desc: "Más de la mitad de las veces." },
        { value: "siempre", label: "Casi siempre o siempre", desc: "Ocurre de forma persistente." }
      ]
    },
    {
      id: "evolucion",
      type: "single",
      eyebrow: "Paso 4 · Tiempo de evolución",
      title: "¿Hace cuánto tiempo lo notas?",
      help: "Muchos pacientes esperan meses o años para consultar. Saber desde cuándo empezó orienta la causa.",
      showIf: function (st) { return st.motivo !== "chequeo"; },
      options: [
        { value: "menos_3m", label: "Menos de 3 meses", desc: "Inicio reciente." },
        { value: "3_12m", label: "Entre 3 y 12 meses", desc: "" },
        { value: "1_3a", label: "Entre 1 y 3 años", desc: "" },
        { value: "mas_3a", label: "Más de 3 años", desc: "" },
        { value: "siempre", label: "Desde siempre", desc: "Desde mis primeras relaciones sexuales." }
      ]
    },
    {
      id: "contexto",
      type: "single",
      eyebrow: "Paso 5 · Contexto",
      title: "¿En qué situaciones ocurre principalmente?",
      help: "Esto ayuda al médico a diferenciar factores físicos, vasculares y emocionales.",
      showIf: function (st) { return st.motivo !== "chequeo"; },
      options: [
        { value: "todas", label: "En casi todas las relaciones", desc: "Ocurre de forma constante, sin importar la situación." },
        { value: "estres", label: "Sobre todo con estrés, cansancio o nueva pareja", desc: "En otros momentos funciona mejor." },
        { value: "nervios", label: "Principalmente por nervios o presión por rendir", desc: "Siento ansiedad anticipatoria antes o durante la relación." },
        { value: "sin_matutinas", label: "También noto disminución de erecciones matutinas", desc: "Menos firmeza incluso al despertar o al estar solo." }
      ]
    },
    {
      id: "previos",
      type: "multi",
      exclusive: "nada",
      eyebrow: "Paso 6 · Experiencia previa",
      title: "¿Has probado algo antes? Puedes marcar varias.",
      help: "Nadie te juzga. Si te automedicaste o algo no funcionó, el médico necesita saberlo para elegir bien.",
      options: [
        { value: "nada", label: "Nada todavía" },
        { value: "formula_medica", label: "Medicamentos con fórmula médica" },
        { value: "sin_formula", label: "Pastillas sin fórmula (farmacia, internet o naturistas)" },
        { value: "sprays", label: "Sprays o cremas retardantes" },
        { value: "suplementos", label: "Suplementos o productos naturales" },
        { value: "psicologia", label: "Terapia psicológica o sexológica" }
      ]
    },
    {
      id: "salud",
      type: "multi",
      exclusive: "ninguna",
      eyebrow: "Paso 7 · Antecedentes generales",
      title: "¿Tienes alguna de estas condiciones o tomas estos medicamentos?",
      help: "La salud sexual está conectada con la circulación, las hormonas y algunos medicamentos de uso frecuente.",
      options: [
        { value: "diabetes", label: "Diabetes o azúcar elevada" },
        { value: "presion", label: "Presión arterial alta (controlada)" },
        { value: "colesterol", label: "Colesterol o triglicéridos altos" },
        { value: "ansiedad", label: "Ansiedad, estrés alto o depresión" },
        { value: "medicamentos", label: "Tomo antidepresivos, finasterida o dutasterida" },
        { value: "ninguna", label: "Ninguna de las anteriores" }
      ]
    },
    {
      id: "seguridad",
      type: "multi",
      exclusive: "ninguna",
      eyebrow: "Paso 8 · Tamizaje obligatorio de seguridad",
      title: "Por seguridad médica, ¿te aplica alguna de estas situaciones?",
      help: "Si marcas alguna de las primeras opciones, priorizamos una valoración médica directa antes de cualquier medicamento.",
      options: [
        { value: "nitratos", label: "Tomo nitratos o medicamentos para el pecho/corazón (ej. nitroglicerina, isosorbida)" },
        { value: "cardio", label: "He tenido infarto, arritmia grave, ACV o enfermedad cardíaca reciente" },
        { value: "presion_no_controlada", label: "Hipertensión no controlada o presión muy baja frecuente" },
        { value: "dolor_pecho", label: "Dolor en el pecho o falta de aire al hacer esfuerzo físico" },
        { value: "priapismo_curvatura", label: "Curvatura dolorosa del pene o antecedente de erección prolongada (priapismo)" },
        { value: "ninguna", label: "Ninguna de las anteriores" }
      ]
    },
    {
      id: "modalidad",
      type: "single",
      eyebrow: "Paso 9 · Preferencia de atención",
      title: "¿Cómo prefieres recibir tu atención en Rogans?",
      help: "Atendemos en toda Colombia por videollamada y de forma presencial en nuestra sede de Bogotá.",
      options: [
        { value: "telemedicina", label: "Videollamada médica desde casa (telemedicina)", desc: "Privada, cómoda y desde cualquier ciudad." },
        { value: "presencial", label: "Consulta presencial en Bogotá", desc: "Autopista Norte # 106-71, Of. 401." },
        { value: "orientacion", label: "Primero ver mi orientación y opciones recomendadas", desc: "Quiero revisar la recomendación y precios antes de decidir." }
      ]
    }
  ];

  const RED_FLAGS = ["nitratos", "cardio", "presion_no_controlada", "dolor_pecho", "priapismo_curvatura"];

  let state = loadState();
  const app = document.getElementById("app");

  function loadState() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {};
  }

  function saveState() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function getVisibleSteps() {
    return STEPS.filter(function (s) {
      return !s.showIf || s.showIf(state);
    });
  }

  function parseRoute() {
    const hash = window.location.hash || "#q/motivo";
    const parts = hash.split("?");
    const path = parts[0];
    const query = new URLSearchParams(parts[1] || window.location.search);
    const pre = query.get("pre");
    if (pre && ["de", "ep", "ambos", "chequeo"].includes(pre) && !state.motivo) {
      state.motivo = pre;
      saveState();
    }
    if (path === "#resultado") return { view: "resultado" };
    if (path === "#menor") return { view: "menor" };
    const m = path.match(new RegExp("^#q/([a-z_]+)$"));
    return { view: "step", stepId: m ? m[1] : "motivo" };
  }

  function goTo(hash) {
    if (window.location.hash === hash) {
      render();
    } else {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function nextFrom(stepId) {
    if (stepId === "edad" && state.edad === "menor_18") {
      goTo("#menor");
      return;
    }
    const vis = getVisibleSteps();
    const idx = vis.findIndex(function (s) { return s.id === stepId; });
    if (idx >= 0 && idx < vis.length - 1) {
      goTo("#q/" + vis[idx + 1].id);
    } else {
      goTo("#resultado");
    }
  }

  function prevFrom(stepId) {
    const vis = getVisibleSteps();
    const idx = vis.findIndex(function (s) { return s.id === stepId; });
    if (idx > 0) {
      goTo("#q/" + vis[idx - 1].id);
    } else {
      window.location.href = "../";
    }
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderStep(stepId) {
    const vis = getVisibleSteps();
    let idx = vis.findIndex(function (s) { return s.id === stepId; });
    if (idx === -1) idx = 0;
    const step = vis[idx];
    const pct = Math.round(((idx + 1) / vis.length) * 100);
    const title = typeof step.title === "function" ? step.title(state) : step.title;
    const current = state[step.id];

    let optionsHtml = "";
    if (step.type === "single") {
      optionsHtml = step.options.map(function (o) {
        const selected = current === o.value;
        return (
          '<button type="button" data-opt="' + esc(o.value) + '" class="opt w-full text-left flex items-start justify-between gap-3 min-h-[56px]' +
          (selected ? " border-primary-500 bg-primary-50 ring-2 ring-primary-200" : "") + '">' +
          '<span><span class="block font-semibold text-ink text-sm sm:text-base">' + esc(o.label) + "</span>" +
          (o.desc ? '<span class="block mt-0.5 text-xs sm:text-sm text-muted">' + esc(o.desc) + "</span>" : "") +
          "</span>" +
          '<span class="mt-1 h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center ' +
          (selected ? "border-primary-600 bg-primary-600" : "border-line") + '">' +
          (selected ? '<span class="h-2 w-2 rounded-full bg-white"></span>' : "") +
          "</span></button>"
        );
      }).join("");
    } else {
      const arr = Array.isArray(current) ? current : [];
      optionsHtml = step.options.map(function (o) {
        const checked = arr.includes(o.value);
        return (
          '<button type="button" data-multi="' + esc(o.value) + '" aria-pressed="' + (checked ? "true" : "false") + '" class="opt w-full text-left flex items-center justify-between gap-3 min-h-[52px]' +
          (checked ? " border-primary-500 bg-primary-50 ring-2 ring-primary-200" : "") + '">' +
          '<span class="font-medium text-ink text-sm sm:text-base">' + esc(o.label) + "</span>" +
          '<span class="h-5 w-5 shrink-0 rounded-md border-2 flex items-center justify-center text-xs font-bold ' +
          (checked ? "border-primary-600 bg-primary-600 text-white" : "border-line text-transparent") + '">✓</span>' +
          "</button>"
        );
      }).join("");
    }

    const canContinue = step.type === "multi"
      ? (Array.isArray(current) && current.length > 0)
      : Boolean(current);

    app.innerHTML =
      '<div class="mb-6">' +
        '<div class="flex items-center justify-between text-xs font-medium text-muted mb-2">' +
          '<span>' + esc(step.eyebrow) + '</span>' +
          '<span>' + (idx + 1) + ' de ' + vis.length + '</span>' +
        '</div>' +
        '<div class="h-2 w-full rounded-full bg-surface overflow-hidden">' +
          '<div class="h-full rounded-full bg-primary-500 transition-all" style="width:' + pct + '%"></div>' +
        '</div>' +
      '</div>' +
      '<div class="card bg-white">' +
        '<h1 class="text-2xl font-bold text-ink leading-snug sm:text-3xl">' + esc(title) + '</h1>' +
        (step.help ? '<p class="mt-2 text-sm text-muted">' + esc(step.help) + '</p>' : '') +
        '<div class="mt-6 grid gap-3" role="group" aria-label="' + esc(title) + '">' + optionsHtml + '</div>' +
        '<div class="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-line">' +
          '<button type="button" id="btn-back" class="btn-ghost !px-4 !py-2.5 !text-sm min-h-[44px]">← Atrás</button>' +
          (step.type === "multi" || current
            ? '<button type="button" id="btn-next" class="btn-accent !px-6 !py-2.5 !text-sm min-h-[44px]' + (!canContinue ? " opacity-50 cursor-not-allowed" : "") + '"' + (!canContinue ? " disabled" : "") + '>Continuar →</button>'
            : '<span class="text-xs text-muted">Selecciona una opción</span>') +
        '</div>' +
      '</div>';

    document.getElementById("btn-back").addEventListener("click", function () {
      prevFrom(step.id);
    });

    const nextBtn = document.getElementById("btn-next");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (canContinue) nextFrom(step.id);
      });
    }

    if (step.type === "single") {
      app.querySelectorAll("[data-opt]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state[step.id] = btn.getAttribute("data-opt");
          saveState();
          nextFrom(step.id);
        });
      });
    } else {
      app.querySelectorAll("[data-multi]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const val = btn.getAttribute("data-multi");
          let arr = Array.isArray(state[step.id]) ? state[step.id].slice() : [];
          if (val === step.exclusive) {
            arr = arr.includes(val) ? [] : [val];
          } else {
            arr = arr.filter(function (x) { return x !== step.exclusive; });
            if (arr.includes(val)) arr = arr.filter(function (x) { return x !== val; });
            else arr.push(val);
          }
          state[step.id] = arr;
          saveState();
          renderStep(step.id);
        });
      });
    }
  }

  function renderMenor() {
    app.innerHTML =
      '<div class="card bg-white">' +
        '<span class="inline-flex rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink">Aviso de edad</span>' +
        '<h1 class="mt-3 text-2xl font-bold text-ink sm:text-3xl">Esta evaluación está dirigida a mayores de 18 años</h1>' +
        '<p class="mt-3 text-sm text-muted sm:text-base">Por seguridad y normativa médica en Colombia, no mostramos recomendaciones de tratamiento en línea para menores de edad. Si tienes una inquietud sobre tu salud sexual, te recomendamos conversarlo con tus padres o acudir directamente a un médico de confianza.</p>' +
        '<div class="mt-6 flex flex-wrap gap-3">' +
          '<button type="button" id="btn-menor-back" class="btn-ghost min-h-[44px]">← Corregir respuesta</button>' +
          '<a href="../" class="btn-primary min-h-[44px]">Volver al inicio</a>' +
        '</div>' +
      '</div>';
    document.getElementById("btn-menor-back").addEventListener("click", function () {
      goTo("#q/edad");
    });
  }

  function buildWhatsAppSummary(flags) {
    const motivoMap = {
      de: "Disfunción eréctil",
      ep: "Eyaculación precoz",
      ambos: "Disfunción eréctil y eyaculación precoz",
      chequeo: "Chequeo de salud sexual"
    };
    const modMap = {
      telemedicina: "Videollamada (telemedicina)",
      presencial: "Presencial en Bogotá",
      orientacion: "Orientación inicial"
    };
    const parts = [
      "Hola, completé la evaluación confidencial de salud sexual en Rogans.",
      "• Motivo: " + (motivoMap[state.motivo] || "Salud sexual"),
      state.edad ? "• Edad: " + state.edad.replace("_", "–") : "",
      state.modalidad ? "• Modalidad preferida: " + (modMap[state.modalidad] || state.modalidad) : "",
      flags.length ? "• Nota: Marqué antecedentes en el tamizaje de seguridad y necesito valoración médica." : "",
      "Quisiera agendar o recibir información sobre el siguiente paso."
    ].filter(Boolean);
    return WA_BASE + encodeURIComponent(parts.join("\n"));
  }

  function renderResultado() {
    if (!state.motivo) {
      goTo("#q/motivo");
      return;
    }
    if (state.edad === "menor_18") {
      renderMenor();
      return;
    }

    const seg = Array.isArray(state.seguridad) ? state.seguridad : [];
    const flags = seg.filter(function (x) { return RED_FLAGS.includes(x); });
    const salud = Array.isArray(state.salud) ? state.salud : [];
    const hasEmotional = state.contexto === "nervios" || state.contexto === "estres" || salud.includes("ansiedad");
    const hasMetabolicOr45 = state.edad === "45_59" || state.edad === "60_mas" || salud.includes("diabetes") || salud.includes("presion") || salud.includes("colesterol");
    const waUrl = buildWhatsAppSummary(flags);

    let html = "";

    // RUTA A: BANDERA ROJA MÉDICA
    if (flags.length > 0) {
      const hasNitratos = flags.includes("nitratos");
      html =
        '<div class="card border-2 border-red-500 bg-white">' +
          '<span class="inline-flex rounded-full bg-surface px-3 py-1 text-xs font-semibold text-red-600 ring-1 ring-red-500/30">Revisión médica prioritaria</span>' +
          '<h1 class="mt-3 text-2xl font-bold text-ink sm:text-3xl">Tu caso requiere valoración médica directa antes de cualquier tratamiento</h1>' +
          '<p class="mt-3 text-sm text-muted sm:text-base">Marcaste uno o más antecedentes en el tamizaje de seguridad. Esto <strong>no significa que no haya solución</strong>, sino que un médico debe revisar tu historia clínica y tu salud cardiovascular antes de formular cualquier medicamento.</p>' +
          (hasNitratos
            ? '<div class="mt-4 rounded-2xl border border-red-500/30 bg-surface p-4 text-sm text-ink"><strong>Aviso importante sobre nitratos:</strong> No tomes pastillas para la erección por tu cuenta si usas nitratos para el corazón. Combinados pueden bajar la presión arterial de forma peligrosa. El médico te indicará alternativas seguras.</div>'
            : '') +
          '<div class="mt-6 rounded-2xl border border-primary-200 bg-primary-50 p-5">' +
            '<p class="text-xs font-semibold uppercase tracking-wide text-primary-800">Siguiente paso recomendado</p>' +
            '<p class="mt-1 text-lg font-bold text-ink">Valoración Médica en Salud Sexual · $60.000 COP</p>' +
            '<p class="mt-1 text-sm text-muted">Videollamada desde casa o presencial en nuestra sede de Bogotá. Cubre la consulta médica completa (no redimible en productos ni exámenes).</p>' +
            '<div class="mt-4 flex flex-col gap-3 sm:flex-row">' +
              '<a href="https://rogansya.com/rendimiento-sexual-masculino/" target="_blank" rel="noopener" class="btn-accent text-center min-h-[48px]">Agendar valoración ($60.000)</a>' +
              '<a href="' + esc(waUrl) + '" target="_blank" rel="noopener" class="btn-primary text-center min-h-[48px]">Enviar resumen por WhatsApp</a>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else {
      // SIN BANDERA ROJA: RUTA POR MOTIVO (DE, EP, AMBOS, CHEQUEO)
      let badge = "Orientación personalizada";
      let headline = "";
      let intro = "";
      let cardsHtml = "";

      if (state.motivo === "de") {
        badge = "Ruta sugerida · Disfunción eréctil";
        headline = "Tienes una ruta médica clara para recuperar la firmeza con seguridad";
        intro = "Tus respuestas orientan hacia una dificultad eréctil que conviene abordar identificando la causa de fondo (vascular, hormonal o emocional) y ajustando la dosis correcta bajo criterio médico.";
        cardsHtml =
          '<div class="grid gap-4 sm:grid-cols-2 mt-6">' +
            '<article class="card bg-primary-50 border-primary-200 flex flex-col justify-between">' +
              '<div>' +
                '<span class="text-xs font-semibold text-primary-800">Paso 1 recomendado</span>' +
                '<h2 class="mt-1 text-lg font-bold text-ink">Valoración Médica en Salud Sexual</h2>' +
                '<p class="mt-1 text-2xl font-bold text-ink">$60.000 <span class="text-xs font-normal text-muted">COP</span></p>' +
                '<p class="mt-2 text-sm text-muted">Videollamada o presencial en Bogotá. El médico revisa tu caso, descarta riesgos y define la fórmula y dosis exacta para ti.</p>' +
              '</div>' +
              '<a href="https://rogansya.com/rendimiento-sexual-masculino/" target="_blank" rel="noopener" class="btn-accent mt-4 w-full text-center min-h-[44px]">Agendar valoración</a>' +
            '</article>' +
            '<article class="card bg-white flex flex-col justify-between">' +
              '<div>' +
                '<div class="flex items-center gap-3">' +
                  '<img src="../assets/img/productos/rogans-102.webp" alt="Fórmula magistral Rogans 101–104" width="64" height="64" class="h-14 w-14 rounded-xl bg-surface object-contain p-1 ring-1 ring-line">' +
                  '<div><span class="text-xs font-semibold text-muted">Bajo criterio médico</span><h2 class="text-base font-bold text-ink">Fórmulas Rogans 101–104</h2></div>' +
                '</div>' +
                '<p class="mt-3 text-2xl font-bold text-ink">$350.000 <span class="text-xs font-normal text-muted">COP</span></p>' +
                '<p class="mt-2 text-sm text-muted">Cápsulas de fórmula magistral (tadalafil 5, 8, 16 o 20 mg + vitamina D3) preparadas tras tu valoración médica, con envío discreto.</p>' +
              '</div>' +
              '<a href="' + esc(waUrl) + '" target="_blank" rel="noopener" class="btn-primary mt-4 w-full text-center min-h-[44px]">Consultar por WhatsApp</a>' +
            '</article>' +
          '</div>';
      } else if (state.motivo === "ep") {
        badge = "Ruta sugerida · Eyaculación precoz";
        headline = "Puedes mejorar tu control y duración con manejo médico y tópico";
        intro = "Tus respuestas encajan con dificultad para controlar el tiempo de eyaculación. Es una condición muy frecuente que responde bien cuando se combina manejo tópico de fórmula magistral y, si aplica, valoración médica o apoyo psicológico.";
        cardsHtml =
          '<div class="grid gap-4 sm:grid-cols-2 mt-6">' +
            '<article class="card bg-primary-50 border-primary-200 flex flex-col justify-between">' +
              '<div>' +
                '<div class="flex items-center gap-3">' +
                  '<img src="../assets/img/productos/kit-eyaculacion-precoz.jpg" alt="Kit Eyaculación Precoz Rogans" width="64" height="64" class="h-14 w-14 rounded-xl bg-white object-cover ring-1 ring-line">' +
                  '<div><span class="text-xs font-semibold text-primary-800">Opción destacada</span><h2 class="text-base font-bold text-ink">Kit Eyaculación Precoz</h2></div>' +
                '</div>' +
                '<p class="mt-3 text-2xl font-bold text-ink">$180.000 <span class="text-xs font-normal text-muted line-through">$250.000</span></p>' +
                '<p class="mt-2 text-sm text-muted">También disponibles por separado: <strong>Rogans 120</strong> (lidocaína 2,5 %, $80.000) y <strong>Rogans 121</strong> (lidocaína 6 %, $130.000), frasco 60 ml de aplicación 5–10 min antes.</p>' +
              '</div>' +
              '<a href="https://rogansya.com/producto/eyaculacion-precoz/" target="_blank" rel="noopener" class="btn-accent mt-4 w-full text-center min-h-[44px]">Ver Kit en rogansya.com</a>' +
            '</article>' +
            '<article class="card bg-white flex flex-col justify-between">' +
              '<div>' +
                '<span class="text-xs font-semibold text-muted">Acompañamiento clínico</span>' +
                '<h2 class="mt-1 text-lg font-bold text-ink">Valoración Médica + Plan 3 o 6 meses</h2>' +
                '<p class="mt-1 text-2xl font-bold text-ink">$60.000 <span class="text-xs font-normal text-muted">COP consulta</span></p>' +
                '<p class="mt-2 text-sm text-muted">Ideal si quieres estudiar la causa de raíz, acceder a un plan de seguimiento con controles médicos y sumar psicología opcional.</p>' +
              '</div>' +
              '<a href="' + esc(waUrl) + '" target="_blank" rel="noopener" class="btn-primary mt-4 w-full text-center min-h-[44px]">Enviar resumen por WhatsApp</a>' +
            '</article>' +
          '</div>';
      } else if (state.motivo === "ambos") {
        badge = "Ruta sugerida · Manejo combinado (DE + EP)";
        headline = "Abordar erección y control al mismo tiempo da mejores resultados";
        intro = "Es muy habitual que la preocupación por la erección acelere la eyaculación, o viceversa. En tu caso conviene iniciar con valoración médica para estructurar un plan combinado seguro.";
        cardsHtml =
          '<div class="grid gap-4 sm:grid-cols-2 mt-6">' +
            '<article class="card bg-primary-50 border-primary-200 flex flex-col justify-between">' +
              '<div>' +
                '<span class="text-xs font-semibold text-primary-800">Paso 1 recomendado</span>' +
                '<h2 class="mt-1 text-lg font-bold text-ink">Valoración Médica Combinada</h2>' +
                '<p class="mt-1 text-2xl font-bold text-ink">$60.000 <span class="text-xs font-normal text-muted">COP</span></p>' +
                '<p class="mt-2 text-sm text-muted">Define tu plan integral a 3 o 6 meses para ambas condiciones (tratamiento oral + manejo tópico + controles + psicología opcional).</p>' +
              '</div>' +
              '<a href="https://rogansya.com/rendimiento-sexual-masculino/" target="_blank" rel="noopener" class="btn-accent mt-4 w-full text-center min-h-[44px]">Agendar valoración ($60.000)</a>' +
            '</article>' +
            '<article class="card bg-white flex flex-col justify-between">' +
              '<div>' +
                '<span class="text-xs font-semibold text-muted">Referencias vigentes</span>' +
                '<h2 class="mt-1 text-lg font-bold text-ink">Opciones que el médico puede combinar</h2>' +
                '<ul class="mt-2 space-y-1.5 text-sm text-muted">' +
                  '<li>• Fórmulas magistrales DE (Rogans 101–104): <strong>$350.000</strong></li>' +
                  '<li>• Sprays retardantes (Rogans 120 / 121): <strong>$80.000 – $130.000</strong></li>' +
                  '<li>• Kit Eyaculación Precoz: <strong>$180.000</strong></li>' +
                '</ul>' +
              '</div>' +
              '<a href="' + esc(waUrl) + '" target="_blank" rel="noopener" class="btn-primary mt-4 w-full text-center min-h-[44px]">Hablar por WhatsApp</a>' +
            '</article>' +
          '</div>';
      } else {
        badge = "Ruta sugerida · Chequeo preventivo";
        headline = "Una valoración preventiva te da tranquilidad y claridad clínica";
        intro = "Consultar de forma preventiva permite revisar tu salud vascular, hormonal y resolver dudas con total privacidad.";
        cardsHtml =
          '<div class="mt-6 rounded-2xl border border-primary-200 bg-primary-50 p-5">' +
            '<p class="text-lg font-bold text-ink">Valoración Médica en Salud Sexual · $60.000 COP</p>' +
            '<p class="mt-1 text-sm text-muted">Videollamada o presencial en Bogotá. Si deseas complementar con laboratorio, contamos con paneles desde $76.300 COP.</p>' +
            '<div class="mt-4 flex flex-col gap-3 sm:flex-row">' +
              '<a href="https://rogansya.com/rendimiento-sexual-masculino/" target="_blank" rel="noopener" class="btn-accent text-center min-h-[48px]">Agendar valoración ($60.000)</a>' +
              '<a href="' + esc(waUrl) + '" target="_blank" rel="noopener" class="btn-primary text-center min-h-[48px]">Consultar por WhatsApp</a>' +
            '</div>' +
          '</div>';
      }

      const notes = [];
      if (hasEmotional) {
        notes.push("<strong>Componente emocional:</strong> Tus respuestas sugieren que el estrés, los nervios o la presión por rendir pueden estar influyendo. Nuestros planes incluyen citas de psicología opcionales (2 en 3 meses / 4 en 6 meses).");
      }
      if (hasMetabolicOr45) {
        const panelTxt = (state.edad === "45_59" || state.edad === "60_mas")
          ? "Panel Disfunción Eréctil Iniciales 45+ ($107.800 COP)"
          : "Panel Disfunción Eréctil Iniciales ($79.800 COP)";
        notes.push("<strong>Exámenes sugeridos para revisar con tu médico:</strong> Por tu edad o antecedentes, el médico puede considerar el " + panelTxt + " para evaluar tu perfil hormonal y metabólico.");
      }
      if (salud.includes("medicamentos")) {
        notes.push("<strong>Medicamentos actuales:</strong> Algunos antidepresivos, finasterida o dutasterida pueden influir en la función sexual. No los suspendas por tu cuenta; cuéntaselo al médico en tu valoración.");
      }

      html =
        '<div class="card bg-white">' +
          '<span class="inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-800">' + esc(badge) + '</span>' +
          '<h1 class="mt-3 text-2xl font-bold text-ink sm:text-3xl">' + esc(headline) + '</h1>' +
          '<p class="mt-2 text-sm text-muted sm:text-base">' + esc(intro) + '</p>' +
          (notes.length
            ? '<div class="mt-4 space-y-2 rounded-2xl bg-surface p-4 text-sm text-ink">' +
                notes.map(function (n) { return "<p>" + n + "</p>"; }).join("") +
              '</div>'
            : '') +
          cardsHtml +
        '</div>';
    }

    app.innerHTML =
      html +
      '<div class="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">' +
        '<p class="max-w-lg">Este resultado es orientativo y no constituye un diagnóstico médico ni una prescripción. Todo tratamiento farmacológico requiere validación de un médico de Rogans IPS.</p>' +
        '<button type="button" id="btn-reset" class="underline text-ink font-medium min-h-[44px]">Volver a hacer la evaluación</button>' +
      '</div>';

    document.getElementById("btn-reset").addEventListener("click", function () {
      state = {};
      saveState();
      goTo("#q/motivo");
    });
  }

  function render() {
    if (!app) return;
    const route = parseRoute();
    if (route.view === "resultado") renderResultado();
    else if (route.view === "menor") renderMenor();
    else renderStep(route.stepId);
  }

  window.addEventListener("hashchange", render);
  render();
})();
