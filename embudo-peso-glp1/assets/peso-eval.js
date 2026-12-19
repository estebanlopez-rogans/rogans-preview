(() => {
  "use strict";

  const WA_BASE = "https://wa.me/573209234629?text=";

  function calcBmi(weightKg, heightCm) {
    const h = Number(heightCm) / 100;
    const w = Number(weightKg);
    if (!h || !w || h < 1.2 || h > 2.3 || w < 35 || w > 250) return null;
    return Math.round((w / (h * h)) * 10) / 10;
  }

  function bmiCategory(bmi) {
    if (bmi < 18.5) {
      return {
        label: "Bajo peso (IMC menor a 18,5)",
        tone: "muted",
        note: "Un tratamiento farmacológico para pérdida de peso no está indicado en este rango. Podemos orientarte en nutrición clínica."
      };
    }
    if (bmi < 25) {
      return {
        label: "Rango normopeso (IMC 18,5 – 24,9)",
        tone: "muted",
        note: "En este rango el criterio habitual no incluye medicación GLP-1. Si buscas recomposición corporal o salud metabólica, nuestro equipo de nutrición te puede orientar."
      };
    }
    if (bmi < 27) {
      return {
        label: "Sobrepeso inicial (IMC 25,0 – 26,9)",
        tone: "muted",
        note: "El manejo suele empezar con nutrición personalizada, hábitos y valoración médica general; el médico define si requieres estudios metabólicos."
      };
    }
    if (bmi < 30) {
      return {
        label: "Sobrepeso clínico (IMC 27,0 – 29,9)",
        tone: "eligible",
        note: "Podrías ser candidato a valoración médica para terapias GLP-1 (semaglutida o tirzepatida) si existen factores metabólicos asociados, siempre bajo criterio médico."
      };
    }
    return {
      label: "Obesidad (IMC igual o mayor a 30)",
      tone: "eligible",
      note: "Tu IMC cumple el umbral orientativo habitual para valoración médica de manejo integral de peso, incluyendo evaluación de terapias GLP-1 según tu historia clínica y exámenes."
    };
  }

  function bmiMarkerPercent(bmi) {
    const clamped = Math.max(16, Math.min(42, bmi));
    return ((clamped - 16) / (42 - 16)) * 100;
  }

  // --- 1) Calculadora interactiva de IMC en la landing ---
  const calcRoot = document.querySelector("[data-bmi-calculator]");
  if (calcRoot) {
    const hRange = calcRoot.querySelector("#calc-height-range");
    const wRange = calcRoot.querySelector("#calc-weight-range");
    const hVal = calcRoot.querySelector("#calc-height-val");
    const wVal = calcRoot.querySelector("#calc-weight-val");
    const bmiOut = calcRoot.querySelector("#calc-bmi-value");
    const catOut = calcRoot.querySelector("#calc-bmi-category");
    const noteOut = calcRoot.querySelector("#calc-bmi-note");
    const marker = calcRoot.querySelector("#calc-bmi-marker");
    const ctaLink = calcRoot.querySelector("#calc-cta-link");

    function updateLandingBmi() {
      const h = Number(hRange.value);
      const w = Number(wRange.value);
      hVal.textContent = h + " cm";
      wVal.textContent = w + " kg";
      const bmi = calcBmi(w, h);
      if (bmi === null) return;
      const info = bmiCategory(bmi);
      bmiOut.textContent = bmi.toFixed(1).replace(".", ",");
      catOut.textContent = info.label;
      noteOut.textContent = info.note;
      marker.style.left = bmiMarkerPercent(bmi).toFixed(1) + "%";
      if (ctaLink) {
        ctaLink.href = "evaluacion/?estatura=" + encodeURIComponent(h) + "&peso=" + encodeURIComponent(w);
      }
    }

    hRange.addEventListener("input", updateLandingBmi);
    wRange.addEventListener("input", updateLandingBmi);
    updateLandingBmi();
  }

  // --- 2) Embudo interactivo de elegibilidad (/evaluacion/) ---
  const evalRoot = document.querySelector("[data-peso-eval]");
  if (!evalRoot) return;

  const params = new URLSearchParams(window.location.search);
  const initH = Math.min(210, Math.max(140, Number(params.get("estatura")) || 170));
  const initW = Math.min(180, Math.max(45, Number(params.get("peso")) || 88));

  const state = {
    step: 1,
    totalSteps: 7,
    objetivo: "",
    estatura: initH,
    peso: initW,
    intentos: "",
    condiciones: [],
    seguridad: [],
    examenes: "",
    modalidad: ""
  };

  const progressFill = evalRoot.querySelector("#eval-progress-fill");
  const stepLabel = evalRoot.querySelector("#eval-step-label");
  const btnPrev = evalRoot.querySelector("#eval-prev");
  const btnNext = evalRoot.querySelector("#eval-next");
  const errorBox = evalRoot.querySelector("#eval-error");
  const navBar = evalRoot.querySelector("#eval-nav");
  const resultPanel = evalRoot.querySelector("#eval-result");
  const steps = Array.from(evalRoot.querySelectorAll("[data-step]"));

  // Sync step 2 inputs
  const eHeight = evalRoot.querySelector("#eval-height");
  const eWeight = evalRoot.querySelector("#eval-weight");
  const eBmiOut = evalRoot.querySelector("#eval-bmi-live");
  const eBmiCat = evalRoot.querySelector("#eval-bmi-cat");
  const eBmiMarker = evalRoot.querySelector("#eval-bmi-marker");

  if (eHeight && eWeight) {
    eHeight.value = String(state.estatura);
    eWeight.value = String(state.peso);

    const refreshStep2 = () => {
      state.estatura = Number(eHeight.value);
      state.peso = Number(eWeight.value);
      const bmi = calcBmi(state.peso, state.estatura);
      if (bmi !== null) {
        const info = bmiCategory(bmi);
        eBmiOut.textContent = bmi.toFixed(1).replace(".", ",");
        eBmiCat.textContent = info.label;
        eBmiMarker.style.left = bmiMarkerPercent(bmi).toFixed(1) + "%";
      } else {
        eBmiOut.textContent = "—";
        eBmiCat.textContent = "Ingresa una estatura entre 120 y 230 cm y un peso entre 35 y 250 kg.";
      }
    };

    eHeight.addEventListener("input", refreshStep2);
    eWeight.addEventListener("input", refreshStep2);
    refreshStep2();
  }

  // Single-select handlers
  evalRoot.querySelectorAll("[data-single]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.getAttribute("data-single");
      const val = btn.getAttribute("data-value");
      state[group] = val;
      evalRoot.querySelectorAll('[data-single="' + group + '"]').forEach((b) => {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      hideError();
    });
  });

  // Multi-select handlers (with "ninguna" mutual exclusivity)
  evalRoot.querySelectorAll("[data-multi]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.getAttribute("data-multi");
      const val = btn.getAttribute("data-value");
      const isNone = val === "ninguna";
      const allBtns = Array.from(evalRoot.querySelectorAll('[data-multi="' + group + '"]'));
      let list = state[group];

      if (isNone) {
        list = list.includes("ninguna") ? [] : ["ninguna"];
      } else {
        list = list.filter((v) => v !== "ninguna");
        if (list.includes(val)) {
          list = list.filter((v) => v !== val);
        } else {
          list.push(val);
        }
      }
      state[group] = list;
      allBtns.forEach((b) => {
        const v = b.getAttribute("data-value");
        b.setAttribute("aria-checked", list.includes(v) ? "true" : "false");
      });
      hideError();
    });
  });

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.classList.remove("step-hidden");
  }
  function hideError() {
    errorBox.textContent = "";
    errorBox.classList.add("step-hidden");
  }

  function validateStep(n) {
    if (n === 1 && !state.objetivo) return "Selecciona tu objetivo principal para continuar.";
    if (n === 2) {
      const bmi = calcBmi(state.peso, state.estatura);
      if (bmi === null) return "Verifica tu estatura (120–230 cm) y tu peso (35–250 kg).";
    }
    if (n === 3 && !state.intentos) return "Selecciona una opción sobre tus intentos previos.";
    if (n === 4 && state.condiciones.length === 0) return "Selecciona al menos una opción (o 'Ninguna de las anteriores').";
    if (n === 5 && state.seguridad.length === 0) return "Confirma este paso de seguridad seleccionando lo que aplique o 'Ninguna de las anteriores'.";
    if (n === 6 && !state.examenes) return "Indícanos si cuentas con exámenes de laboratorio recientes.";
    if (n === 7 && !state.modalidad) return "Elige si prefieres atención por telemedicina o presencial en Bogotá.";
    return null;
  }

  function renderStep() {
    hideError();
    if (state.step <= state.totalSteps) {
      resultPanel.classList.add("step-hidden");
      navBar.classList.remove("step-hidden");
      steps.forEach((el) => {
        const s = Number(el.getAttribute("data-step"));
        el.classList.toggle("step-hidden", s !== state.step);
      });
      const pct = Math.round((state.step / state.totalSteps) * 100);
      progressFill.style.width = pct + "%";
      stepLabel.textContent = "Paso " + state.step + " de " + state.totalSteps;
      btnPrev.disabled = state.step === 1;
      btnNext.textContent = state.step === state.totalSteps ? "Ver mi orientación médica" : "Continuar";
    } else {
      steps.forEach((el) => el.classList.add("step-hidden"));
      navBar.classList.add("step-hidden");
      progressFill.style.width = "100%";
      stepLabel.textContent = "Orientación completada";
      renderResult();
      resultPanel.classList.remove("step-hidden");
      resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderResult() {
    const bmi = calcBmi(state.peso, state.estatura) || 0;
    const redFlags = state.seguridad.filter((v) => v !== "ninguna");
    const comorbidities = state.condiciones.filter((v) => v !== "ninguna");
    const hasRedFlag = redFlags.length > 0;
    const isStandardCandidate = !hasRedFlag && (bmi >= 30 || (bmi >= 27 && comorbidities.length > 0));
    const isBorderline = !hasRedFlag && bmi >= 27 && bmi < 30 && comorbidities.length === 0;

    const badge = evalRoot.querySelector("#res-badge");
    const title = evalRoot.querySelector("#res-title");
    const summary = evalRoot.querySelector("#res-summary");
    const bmiVal = evalRoot.querySelector("#res-bmi-val");
    const bmiLabel = evalRoot.querySelector("#res-bmi-label");
    const planBox = evalRoot.querySelector("#res-plan-box");
    const waCta = evalRoot.querySelector("#res-wa-cta");
    const secondaryCta = evalRoot.querySelector("#res-secondary-cta");

    bmiVal.textContent = bmi.toFixed(1).replace(".", ",");
    bmiLabel.textContent = bmiCategory(bmi).label;

    const modText = state.modalidad === "presencial" ? "presencial en Bogotá" : "telemedicina";
    const examText =
      state.examenes === "si"
        ? "tengo exámenes recientes"
        : state.examenes === "panel"
        ? "me interesa el panel de exámenes previo"
        : "quiero que el médico me indique qué exámenes necesito";

    if (hasRedFlag) {
      badge.textContent = "Seguridad clínica prioritaria";
      title.textContent = "Te recomendamos una valoración médica directa antes de considerar terapias GLP-1";
      summary.textContent =
        "Reportaste uno o más antecedentes que requieren evaluación médica cuidadosa (" +
        redFlags.join(", ") +
        "). Por tu seguridad, en Rogans no habilitamos protocolos automáticos en línea cuando existe una posible contraindicación para semaglutida o tirzepatida.";
      planBox.innerHTML =
        '<h3 class="text-base font-bold text-ink">Siguiente paso recomendado</h3>' +
        '<ul class="mt-3 space-y-2 text-sm text-muted">' +
        '<li>• <strong>Valoración médica personalizada ($79.000 COP</strong>, tarifa regular $110.000 COP) para revisar tu historia clínica completa y explorar alternativas seguras.</li>' +
        '<li>• <strong>Acompañamiento nutricional y psicológico</strong> adaptado a tus antecedentes, sin exponer tu salud.</li>' +
        '<li>• Si estás en embarazo, lactancia o tienes antecedente de tiroides/pancreatitis, nuestro equipo te orientará hacia la especialidad adecuada.</li>' +
        '</ul>';
      const msg =
        "Hola, completé la evaluación orientativa de control de peso en Rogans (IMC " +
        bmi.toFixed(1) +
        ", modalidad " +
        modText +
        "). Me indicaron valoración médica directa por antecedentes de seguridad clínica y quiero agendar consulta.";
      waCta.href = WA_BASE + encodeURIComponent(msg);
      waCta.textContent = "Hablar con el equipo médico por WhatsApp";
      secondaryCta.href = "https://rogansya.com/medicina-general/";
      secondaryCta.textContent = "Ver consulta de Medicina General";
    } else if (isStandardCandidate || isBorderline) {
      badge.textContent = isStandardCandidate
        ? "Candidato orientativo a valoración médica GLP-1"
        : "Candidato a valoración médica integral de peso";
      title.textContent = isStandardCandidate
        ? "Tu perfil califica para valoración médica de control de peso con semaglutida o tirzepatida"
        : "Tu IMC está entre 27 y 29,9: un médico evaluará el plan más adecuado para ti";
      summary.textContent = isStandardCandidate
        ? "Con un IMC de " +
          bmi.toFixed(1).replace(".", ",") +
          " y sin banderas rojas reportadas en este tamizaje, el siguiente paso es una valoración médica en Rogans (" +
          modText +
          ") para confirmar elegibilidad clínica, revisar exámenes de laboratorio y definir si semaglutida, tirzepatida u otro plan médico-nutricional es la opción indicada."
        : "Con un IMC de " +
          bmi.toFixed(1).replace(".", ",") +
          " sin comorbilidades reportadas, el médico revisará tu composición corporal, exámenes metabólicos e historia clínica para definir si conviene iniciar con plan nutricional médico o si aplica apoyo farmacológico.";

      const labNote =
        state.examenes === "si"
          ? "Puedes llevar o enviar tus resultados recientes a la consulta para que el médico los revise."
          : "Si no tienes exámenes recientes, en Rogans contamos con paneles previos en laboratorio en 22 ciudades o a domicilio (panel GLP-1 Tirzepatida $135.800 COP · panel Semaglutida $250.000 COP, resultados en máximo 72 h hábiles).";

      planBox.innerHTML =
        '<h3 class="text-base font-bold text-ink">Tu ruta sugerida en Rogans</h3>' +
        '<ol class="mt-3 space-y-2.5 text-sm text-muted">' +
        '<li><strong>1. Valoración médica inicial ($79.000 COP</strong> · valor regular $110.000 COP): 20 minutos por ' +
        modText +
        ' para revisar historia clínica, IMC y metas realistas.</li>' +
        '<li><strong>2. Exámenes de laboratorio de seguridad:</strong> ' +
        labNote +
        '</li>' +
        '<li><strong>3. Definición del plan y seguimiento:</strong> solo tras la consulta el médico prescribe la molécula, dosis y duración si es clínicamente seguro. El valor del tratamiento con medicación se informa según la formulación prescrita.</li>' +
        '</ol>';

      const msg =
        "Hola, completé la evaluación de control de peso en Rogans. Mi IMC orientativo es " +
        bmi.toFixed(1) +
        ", prefiero " +
        modText +
        " y " +
        examText +
        ". Quiero agendar mi valoración médica inicial.";
      waCta.href = WA_BASE + encodeURIComponent(msg);
      waCta.textContent = "Agendar valoración médica por WhatsApp";
      secondaryCta.href = "https://rogansya.com/examenes-medicos/tirzepatida/";
      secondaryCta.textContent = "Ver panel de exámenes GLP-1";
    } else {
      badge.textContent = "Orientación nutricional y metabólica";
      title.textContent = "Para tu IMC actual, recomendamos iniciar con plan nutricional y chequeo médico";
      summary.textContent =
        "Con un IMC de " +
        bmi.toFixed(1).replace(".", ",") +
        ", los protocolos farmacológicos con semaglutida o tirzepatida generalmente no son la primera línea clínica. En Rogans priorizamos tu seguridad y resultados sostenibles: nuestro equipo de nutrición, medicina general y psicología puede diseñar un plan a tu medida.";
      planBox.innerHTML =
        '<h3 class="text-base font-bold text-ink">Alternativas recomendadas en Rogans</h3>' +
        '<ul class="mt-3 space-y-2 text-sm text-muted">' +
        '<li>• <strong>Plan de Nutrición Rogans:</strong> acompañamiento por médica general, nutricionista y psicóloga en telemedicina o sede Bogotá.</li>' +
        '<li>• <strong>Consulta médica general ($79.000 COP</strong>, valor regular $110.000 COP) para evaluar metabolismo, tiroides o resistencia a la insulina si sospechas causas hormonales.</li>' +
        '</ul>';
      const msg =
        "Hola, completé la evaluación de control de peso en Rogans (IMC " +
        bmi.toFixed(1) +
        ", modalidad " +
        modText +
        "). Me gustaría conocer el programa de nutrición y valoración médica general.";
      waCta.href = WA_BASE + encodeURIComponent(msg);
      waCta.textContent = "Consultar programa de Nutrición por WhatsApp";
      secondaryCta.href = "https://rogansya.com/nutricion/";
      secondaryCta.textContent = "Conocer Nutrición en Rogans";
    }
  }

  btnPrev.addEventListener("click", () => {
    if (state.step > 1) {
      state.step -= 1;
      renderStep();
    }
  });

  btnNext.addEventListener("click", () => {
    const err = validateStep(state.step);
    if (err) {
      showError(err);
      return;
    }
    state.step += 1;
    renderStep();
  });

  const restartBtn = evalRoot.querySelector("#eval-restart");
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      state.step = 1;
      renderStep();
    });
  }

  renderStep();
})();
