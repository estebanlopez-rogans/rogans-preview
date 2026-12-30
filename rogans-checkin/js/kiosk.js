/* Check-in tipo kiosco (iPad horizontal) — prototipo, sin Odoo */
(function () {
  const S = window.odooService, D = window.RogansData, $ = s => document.querySelector(s);
  const body = $('#kbody');
  let st, timer;

  function reset() {
    clearInterval(timer);
    st = { tipoDoc: 'CC', numero: '', paciente: null, nuevo: false, cita: null, pendientes: [], servicio: null, motivo: D.MOTIVOS[0], motivoTxt: '', compra: null, checkin: null, agenda: null, horaHoy: null, valorHoy: 0 };
  }
  /* Dentro de .k-main, todo menos la navegación va en .k-content > .k-fit, que es lo que se
     escala para caber. De la barra .k-actions, "volver" (#back) y "seguir" (#next) pasan a
     ser los botones circulares de arriba (diseño de Figma › frame "3"); lo que quede (p. ej.
     "Ahora no, lo hablo con mi médico") va centrado al final del contenido. El texto del
     botón se conserva como etiqueta accesible: la flecha la pone el CSS. */
  function render(html, step) {
    body.innerHTML = html; body.scrollTop = 0;
    const sc = body.querySelector('.screen');
    const main = document.createElement('div'), content = document.createElement('div'), inner = document.createElement('div');
    main.className = 'k-main'; content.className = 'k-content'; inner.className = 'k-fit';
    content.appendChild(inner); main.appendChild(content);
    content.addEventListener('scroll', () => { if (!tecleando()) { content.scrollTop = 0; content.scrollLeft = 0; } }); // con el teclado abierto sí se desliza
    const actions = sc.querySelector(':scope > .k-actions');
    [...sc.children].forEach(el => { if (el !== actions) inner.appendChild(el); });
    sc.appendChild(main);
    if (actions) {
      const nav = document.createElement('nav'); nav.className = 'k-nav'; nav.setAttribute('aria-label', 'Navegación');
      ['#back', '#next'].forEach(sel => {
        const b = actions.querySelector(sel); if (!b) return;
        b.className = 'k-circ' + (sel === '#next' ? ' sig' : '');
        b.setAttribute('aria-label', b.textContent.trim()); b.title = b.textContent.trim();
        nav.appendChild(b);
      });
      sc.appendChild(nav);
      if (actions.children.length) { actions.className = 'k-extra'; inner.appendChild(actions); }
    }
    if (step) { clearTimeout(ayudaT); $('#kayuda').classList.add('mini'); } // fuera del inicio, solo el icono
    fit();
  }

  /* El kiosco no hace scroll: si el contenido de una pantalla no cabe en el alto
     disponible (depende del paciente: cuántas deudas, cuántos paquetes, si es nuevo),
     se reduce con transform lo justo para que entre completo. El ancho se compensa
     (100 / escala) para que el texto reacomode en vez de quedar angosto. */
  function fit() {
    const c = body.querySelector('.k-content'), f = c && c.firstElementChild; if (!f) return;
    // alto del encabezado: el inicio lo usa como padding inferior para centrarse en la tarjeta
    document.documentElement.style.setProperty('--k-top-h', $('.k-top').offsetHeight + 'px');
    const disp = c.getBoundingClientRect().height;
    const prueba = s => { f.style.width = s < 1 ? (100 / s) + '%' : ''; f.style.transform = s < 1 ? `scale(${s})` : ''; return f.getBoundingClientRect().height <= disp; };
    c.classList.remove('scaled');
    if (prueba(1)) return;
    c.classList.add('scaled');
    // Al ensanchar, el texto reacomoda y el alto baja: se busca la mayor escala que cabe.
    let lo = 0.6, hi = 1;
    for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; if (prueba(m)) lo = m; else hi = m; }
    prueba(lo);
  }
  const enCampo = () => { const el = document.activeElement; return !!el && el.matches('input:not([type=checkbox]):not([type=date]):not([readonly]), textarea') && body.contains(el); };
  // Con el teclado de iOS abierto el alto visible cambia a cada rato (la barra de sugerencias
  // aparece y se va): reescalar ahí hace saltar el formulario mientras se escribe.
  window.addEventListener('resize', () => { if (!enCampo()) fit(); });
  /* Bloqueo de scroll en el iPad: la página es fija (CSS: html/body position:fixed sin
     desborde) y no hay pellizco para hacer zoom. Si algo desplaza la vista, vuelve a su sitio,
     salvo mientras el teclado está abierto (ver teclado()). No se cancela touchmove: en iOS un
     toque con un mínimo deslizamiento dispara touchmove y cancelarlo anula el clic, así que
     los botones del teclado numérico dejaban de responder. */
  const tecleando = () => document.documentElement.classList.contains('tecleando');
  const fijo = el => () => { if (!tecleando() && (el.scrollTop || el.scrollLeft)) { el.scrollTop = 0; el.scrollLeft = 0; } };
  [body, $('.kiosk'), $('.k-card')].forEach(el => el.addEventListener('scroll', fijo(el)));
  window.addEventListener('scroll', () => { if (!tecleando() && (window.scrollY || window.scrollX)) window.scrollTo(0, 0); });
  if (document.fonts) document.fonts.ready.then(fit);
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));

  /* Teclado de iOS: mientras se escribe, el área de contenido se puede deslizar con el dedo
     (para pasar de un campo a otro con el teclado abierto) y tiene abajo un espacio del alto
     del teclado, para que hasta el último campo pueda quedar encima de él. Al enfocar un campo
     tapado se desplaza lo justo para mostrarlo; si ya se ve, no se mueve. Al cerrar el teclado
     todo vuelve arriba y queda fijo otra vez. */
  const VISIBLE_CON_TECLADO = () => window.innerHeight * (window.innerWidth > window.innerHeight ? 0.42 : 0.6);
  const bordeTeclado = () => { const vv = window.visualViewport; return vv && vv.height < window.innerHeight - 80 ? vv.offsetTop + vv.height : VISIBLE_CON_TECLADO(); };
  function teclado() {
    const c = body.querySelector('.k-content'); if (!c) return;
    const on = enCampo();
    document.documentElement.classList.toggle('tecleando', on);
    if (on) { c.style.setProperty('--kb', Math.max(0, Math.round(window.innerHeight - bordeTeclado())) + 'px'); return; }
    c.style.removeProperty('--kb');
    c.scrollTop = 0; body.scrollTop = 0; window.scrollTo(0, 0);
  }
  function mostrarCampo() {
    const c = body.querySelector('.k-content'); if (!c || !enCampo()) return;
    const r = document.activeElement.getBoundingClientRect(), cr = c.getBoundingClientRect();
    const abajo = Math.min(cr.bottom, bordeTeclado()) - 24, arriba = cr.top + 12;
    if (r.bottom > abajo) c.scrollTop += r.bottom - abajo;
    else if (r.top < arriba) c.scrollTop -= arriba - r.top;
  }
  // Al salir de un campo, la pantalla vuelve arriba solo cuando el toque terminó: si se hace
  // en medio (dedo todavía abajo), el contenido se corre y el toque cae en otro sitio (p. ej.
  // la casilla de autorización con el teclado abierto no se marcaba).
  let dedo = false;
  const cerrarTeclado = () => { if (!dedo && !enCampo() && tecleando()) { teclado(); fit(); } };
  document.addEventListener('pointerdown', () => { dedo = true; }, true);
  ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => { dedo = false; setTimeout(cerrarTeclado, 60); }, true));
  document.addEventListener('focusin', () => { if (enCampo()) { teclado(); mostrarCampo(); } });
  document.addEventListener('focusout', () => setTimeout(cerrarTeclado, 60));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => (enCampo() ? teclado() : cerrarTeclado())); // solo ajusta el espacio de abajo; no desplaza

  // ---------------- 1. Inicio: documento ----------------
  // Diseño de Figma "Rogans Web (2026)" › frame "2": bienvenida, selector del tipo de
  // documento junto al número y teclado numérico, con el logo grande de fondo.
  // Es la pantalla a la que vuelve el kiosco al terminar.
  function bienvenida() { reset(); inicio(); }
  // "Solicitar ayuda" se muestra con texto al llegar al inicio y luego queda solo el icono.
  let ayudaT;
  function presentarAyuda() {
    const b = $('#kayuda'); b.classList.remove('mini');
    clearTimeout(ayudaT); ayudaT = setTimeout(() => b.classList.add('mini'), 4000);
  }
  function inicio() {
    render(`<section class="screen inicio" data-screen="documento">
      <h1><span>Bienvenido a Rogans.</span> Para empezar, ingresa tu documento</h1>
      <p class="lead">Selecciona el tipo y escribe el número sin puntos.</p>
      <div class="doc-fila">
        <div class="doc-tipo">
          <button type="button" id="tipobtn" aria-haspopup="listbox" aria-expanded="false" aria-label="Tipo de documento"><b id="tipoval">${st.tipoDoc}</b><img src="assets/img/figma/chevron-abajo.svg" alt="" width="24" height="24"></button>
          <ul class="doc-tipos" id="tipos" role="listbox" hidden>${D.TIPOS_DOC.map(t => `<li><button type="button" role="option" data-t="${t.id}"><b>${t.id}</b><span>${t.nombre}</span></button></li>`).join('')}</ul>
        </div>
        <div class="doc-num" id="disp" aria-live="polite"></div>
      </div>
      <div class="doc-teclado" id="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}
        <button type="button" class="fn" data-k="back" aria-label="Borrar">${U.ic('delete')}</button><button type="button" data-k="0">0</button><button type="button" class="ok" id="next" aria-label="Buscar mis datos">${U.ic('arrow-right')}</button></div>
    </section>`, 0);
    const disp = $('#disp'), next = $('#next'), menu = $('#tipos'), tb = $('#tipobtn');
    const upd = () => {
      disp.classList.toggle('empty', !st.numero);
      disp.textContent = st.numero ? U.docFmt(st.numero) : 'Número de documento';
      next.disabled = st.numero.length < 5;
    };
    const abrir = on => { menu.hidden = !on; tb.setAttribute('aria-expanded', on); };
    tb.onclick = () => abrir(menu.hidden);
    menu.onclick = e => { const b = e.target.closest('button'); if (!b) return; st.tipoDoc = b.dataset.t; $('#tipoval').textContent = st.tipoDoc; abrir(false); };
    $('#keypad').onclick = e => {
      const b = e.target.closest('button'); if (!b || b === next) return; const k = b.dataset.k;
      abrir(false);
      if (k === 'back') st.numero = st.numero.slice(0, -1); else if (st.numero.length < 12) st.numero += k;
      upd();
    };
    next.onclick = consultar; upd();
    presentarAyuda();
  }

  /* ================= Flujo después del documento =================
     Nuevo:            registro → servicios (abanico) → turno
     Con cita hoy:     tu cita → turno → agendar la próxima (sugerida a
                       8 o 15 días si está en tratamiento)
     Registrado sin cita: servicios → turno
     El kiosco no cobra: lo que haya por pagar (saldo o servicio elegido) se paga en recepción.
     Si un registrado no ha autorizado el tratamiento de datos (Ley 1581), primero el formulario. */

  // ---------------- 2. Buscar al paciente ----------------
  // Sin pantalla de carga: mientras consulta, el botón de buscar del teclado gira y el teclado se bloquea.
  async function consultar() {
    const nx = $('#next'), kp = $('#keypad');
    if (nx) { nx.disabled = true; nx.classList.add('cargando'); nx.setAttribute('aria-label', 'Buscando tus datos…'); }
    if (kp) kp.classList.add('ocupado');
    const p = await S.buscarPacientePorCedula(st.tipoDoc, st.numero);
    if (p) {
      st.paciente = p; st.nuevo = false;
      [st.cita, st.pendientes] = await Promise.all([S.obtenerCitaHoy(p.id), S.obtenerPagosPendientes(p.id)]);
    } else { st.paciente = null; st.nuevo = true; st.cita = null; st.pendientes = []; }
    (st.nuevo || !st.paciente.autorizaDatos ? datos : siguiente)();
  }
  const siguiente = () => (st.cita ? cita() : servicios());

  // ---------------- 3. Datos (registro, o autorización de un registrado) ----------------
  function datos() {
    const p = st.paciente || { tipoDoc: st.tipoDoc, documento: st.numero };
    const f = (id, label, val, attrs = '') => `<div class="field" data-f="${id}"><label for="f_${id}">${label}</label><input id="f_${id}" value="${U.esc(val || '')}" ${attrs}></div>`;
    render(`<section class="screen" data-screen="datos">
      ${st.nuevo
        ? '<h1>Eres nuevo en Rogans.</h1><p class="lead">Regístrate en un minuto.</p>'
        : `<h1>Hola, ${U.esc(U.primerNombre(p.nombre))}.</h1><p class="lead">Confirma tus datos y autoriza su tratamiento para continuar.</p>`}
      <div class="form" id="form">
        ${f('nombre', 'Nombre', p.nombre, st.nuevo ? 'autocomplete="name"' : 'readonly')}
        <div class="field doc" data-f="documento"><label for="f_documento">Documento</label><div class="doc-cajas"><span class="tipo">${p.tipoDoc}</span><input id="f_documento" value="${U.docFmt(p.documento)}" readonly></div></div>
        ${f('celular', 'Celular', p.celular, 'inputmode="tel" autocomplete="tel"')}
        ${f('correo', 'Correo electrónico', p.correo, 'type="email" inputmode="email" autocomplete="email"')}
        ${f('fechaNacimiento', 'Fecha de nacimiento', p.fechaNacimiento, 'type="date"')}
        ${f('ciudad', 'Ciudad', p.ciudad, 'autocomplete="address-level2"')}
        ${f('direccion', 'Dirección', p.direccion, 'autocomplete="street-address"')}
        <label class="consent" id="consent"><input type="checkbox" id="f_autoriza" ${p.autorizaDatos ? 'checked' : ''}><span class="chk" aria-hidden="true"></span>
          <span><b>Autorizo el tratamiento de mis datos personales</b><br>Conforme a la Ley 1581 de 2012 y la política de Rogans, para la prestación del servicio de salud, facturación y contacto.</span></label>
      </div>
      <div class="err" id="err"></div>
      <div class="k-actions"><button class="btn ghost left" id="back">Cambiar documento</button><button class="btn" id="next">${st.nuevo ? 'Registrarme y continuar' : 'Confirmar datos'}</button></div>
    </section>`, 2);
    $('#back').onclick = inicio;
    // Con todos los campos llenos y la autorización marcada, la flecha se abre y dice «Continuar».
    const completo = () => $('#next').classList.toggle('listo', [...document.querySelectorAll('#form input:not([type=checkbox])')].every(i => i.value.trim()) && $('#f_autoriza').checked);
    $('#form').addEventListener('input', completo); $('#form').addEventListener('change', completo); completo();
    $('#next').onclick = async () => {
      const v = id => ($('#f_' + id) || {}).value || '';
      const req = ['celular', 'fechaNacimiento'].concat(st.nuevo ? ['nombre'] : []);
      let ok = true;
      document.querySelectorAll('.field').forEach(el => el.classList.remove('invalid'));
      req.forEach(id => { if (!v(id).trim()) { ok = false; document.querySelector(`[data-f="${id}"]`).classList.add('invalid'); } });
      const aut = $('#f_autoriza').checked; $('#consent').classList.toggle('invalid', !aut);
      if (!ok || !aut) { $('#err').textContent = !aut ? 'Para continuar necesitamos tu autorización de tratamiento de datos.' : 'Completa los campos marcados.'; return; }
      const datosNuevos = { celular: v('celular'), correo: v('correo'), fechaNacimiento: v('fechaNacimiento'), ciudad: v('ciudad'), direccion: v('direccion'), autorizaDatos: true };
      $('#next').disabled = true;
      if (st.nuevo) st.paciente = await S.crearPaciente(Object.assign({ tipoDoc: st.tipoDoc, documento: st.numero, nombre: v('nombre') }, datosNuevos));
      else st.paciente = await S.actualizarPaciente(st.paciente.id, datosNuevos);
      siguiente();
    };
  }

  // ---------------- 4a. Catálogo de especialidades (Figma › frame "7") ----------------
  // Nuevo, o registrado sin cita hoy. Cada especialidad agenda su consulta de valoración
  // (producto del catálogo, que recepción cobra si tiene costo) y lleva el motivo de D.MOTIVOS.
  const SERVICIOS = [
    { id: 'val-capilar', nombre: 'Cuidado capilar', icono: 'sprout', desc: 'Diagnóstico y tratamiento de la caída del cabello.', motivo: 'Consulta / valoración' },
    { id: 'val-piel', nombre: 'Dermatología', icono: 'scan-face', desc: 'Valoración de la piel: manchas, acné y cuidado diario.', motivo: 'Consulta / valoración' },
    { id: 'val-funcional', nombre: 'Medicina funcional', icono: 'activity', desc: 'Tu salud vista de forma integral, desde la causa.', motivo: 'Consulta / valoración' },
    { id: 'val-facial', nombre: 'Cuidado estético', icono: 'sparkles', desc: 'Rejuvenecimiento facial con resultados naturales.', motivo: 'Consulta / valoración' },
    { id: 'otr-psicologia', nombre: 'Salud mental', icono: 'brain', desc: 'Acompañamiento psicológico en un espacio seguro.', motivo: 'Otros servicios' },
    { id: 'otr-sexual', nombre: 'Salud sexual', icono: 'heart', desc: 'Consulta médica confidencial y plan a tu medida.', motivo: 'Otros servicios' },
    { id: 'otr-nutricion', nombre: 'Control de peso', icono: 'weight', desc: 'Plan nutricional y seguimiento para tus metas.', motivo: 'Otros servicios' },
    { id: 'val-predictiva', nombre: 'Medicina predictiva', icono: 'dna', desc: 'Anticipa riesgos de salud con una valoración a fondo.', motivo: 'Consulta / valoración' },
  ];
  function servicios() {
    render(`<section class="screen" data-screen="servicios">
      <h1>${st.nuevo || !st.paciente ? '¿Qué servicio necesitas?' : `Hola, ${U.esc(U.primerNombre(st.paciente.nombre))}. ¿Qué servicio necesitas?`}</h1>
      <p class="lead">Elige el servicio y agenda tu valoración</p>
      <div class="serv-grid" id="servgrid">${SERVICIOS.map(s => `<button type="button" data-s="${s.id}" class="${st.servicio === s.id ? 'on' : ''}" aria-pressed="${st.servicio === s.id}">
        <span class="si">${U.ic(s.icono)}</span><b>${U.esc(s.nombre)}</b><small>${U.esc(s.desc)}</small></button>`).join('')}</div>
      <div class="k-actions"><button class="btn ghost left" id="back">Cambiar documento</button></div>
    </section>`, 3);
    // Tocar una especialidad abre de una vez el calendario para agendar su valoración.
    $('#servgrid').onclick = e => { const b = e.target.closest('button'); if (b) { st.servicio = b.dataset.s; st.agenda = null; agendar(); } };
    $('#back').onclick = inicio;
  }

  // ---------------- 4b. Tu cita de hoy (Figma › frame "4") ----------------
  // Dos tarjetas: los datos del paciente (con "Editar información", que lleva a la app)
  // y la cita: tratamiento, sesión y plan, descripción, pago pendiente y "Continuar con la cita".
  const totalPendiente = () => st.pendientes.reduce((a, f) => a + f.residual, 0);
  const fechaCorta = iso => { if (!iso) return '—'; const [a, m, d] = iso.split('-'); return `${d}/${m}/${a}`; };
  function cita() {
    const c = st.cita, p = st.paciente, total = totalPendiente();
    st.motivo = c.intervaloDias ? 'Control / seguimiento' : 'Consulta / valoración'; st.motivoTxt = c.servicio;
    const dato = (k, v) => `<div class="c-dato"><dt>${k}</dt><dd>${U.esc(v || '—')}</dd></div>`;
    render(`<section class="screen" data-screen="cita">
      <h1>Hola, ${U.esc(U.primerNombre(p.nombre))}. Tienes cita hoy.</h1>
      <p class="lead">Confirma tu llegada y te damos tu turno.</p>
      <div class="cita-grid">
        <div class="card c-paciente">
          <dl>
            ${dato('Documento', `${p.tipoDoc} ${U.docFmt(p.documento)}`)}
            ${dato('Celular', p.celular)}
            ${dato('Correo electrónico', p.correo)}
            ${dato('Fecha de nacimiento', fechaCorta(p.fechaNacimiento))}
            ${dato('Ciudad', p.ciudad)}
            ${dato('Dirección', p.direccion)}
          </dl>
          <button type="button" class="c-editar" id="editar"><img src="assets/img/figma/icono-editar.svg" alt="" width="24" height="24">Editar información</button>
        </div>
        <div class="card c-cita">
          <div class="c-cab">
            <span class="c-ic"><img src="assets/img/figma/icono-tratamiento.svg" alt="" width="32" height="32"></span>
            <div><h2>${U.esc(c.servicio)}</h2><p class="c-sub">${[c.sesion, c.plan].filter(Boolean).map(U.esc).join('<span aria-hidden="true">•</span>')}</p></div>
          </div>
          <p class="c-desc">${U.esc(c.descripcion || '')}</p>
          <div class="c-pie">
            <div class="c-pago">${total > 0
              ? `<span>Pago pendiente</span><b>${U.cop(total).replace(/^\$\s*/, '')}<small>COP</small></b>`
              : `<span>Pago</span><b class="ok">Al día</b>`}</div>
            <button type="button" class="c-continuar" id="continuar">Continuar con la cita<img src="assets/img/figma/icono-continuar.svg" alt="" width="24" height="24"></button>
          </div>
        </div>
      </div>
      <div class="k-actions"><button class="btn ghost left" id="back">Cambiar documento</button><button class="btn" id="next">Continuar con la cita</button></div>
    </section>`, 3);
    $('#back').onclick = inicio;
    $('#next').onclick = $('#continuar').onclick = finalizar;
    $('#editar').onclick = editarEnApp;
  }

  // ---------------- 4c. Editar información → app Rogans ----------------
  // Los datos se editan en la app, no en el kiosco. El QR abre rogansya.com/landing/app-rogans/,
  // que tiene los enlaces a Play Store y App Store.
  function editarEnApp() {
    render(`<section class="screen" data-screen="app">
      <h1>Edita tu información en la app Rogans</h1>
      <p class="lead">Escanea el código con la cámara de tu celular.</p>
      <div class="app-qr">
        <div class="app-codigo"><img src="assets/img/qr-app-rogans.svg" alt="Código QR para descargar la app Rogans" width="290" height="290"></div>
        <ol class="app-pasos">
          <li><b>Escanea el código</b><span>Te lleva a Play Store o App Store, según tu celular.</span></li>
          <li><b>Descarga la app Rogans</b><span>Es gratis y en ella ves tus citas y tratamientos.</span></li>
          <li><b>Actualiza tus datos</b><span>Ingresa con tu documento y edita tu información desde la app.</span></li>
        </ol>
      </div>
      <div class="k-actions"><button class="btn ghost left" id="back">Mi cita</button><button class="btn" id="volver">Volver a mi cita</button></div>
    </section>`, 3);
    $('#back').onclick = $('#volver').onclick = cita;
  }

  function cuentaAtras() {
    clearInterval(timer);
    let n = 30; const cd = $('#cd');
    const tick = () => { if (cd) cd.textContent = `Esta pantalla volverá al inicio en ${n} s`; if (n-- <= 0) bienvenida(); };
    tick(); timer = setInterval(tick, 1000);
    ($('#fin') || $('#next')).onclick = bienvenida;
  }

  // ---------------- 6. Turno: impresora de tiquetes ----------------
  /* Tres etapas, como una impresora térmica: "generando" (mientras se registra el check-in),
     "imprimiendo" (el tiquete sale de la ranura a saltos, una línea a la vez) y "listo".
     Volver desde "Agendar" la muestra ya impresa, sin animar. Con prefers-reduced-motion
     el CSS quita el movimiento. */
  const ETAPAS = { generando: 'Generando tu turno', imprimiendo: 'Imprimiendo tu turno', listo: 'Turno listo' };
  async function finalizar() {
    listo('generando');
    llenarTiquete(); // con el turno aún en blanco, para que la impresora no salte al llenarse
    st.checkin = await S.registrarCheckin({ partnerId: st.paciente.id, motivo: st.motivo, compra: st.compra, pagoIntencion: st.pendientes.length || st.compra || st.valorHoy ? 'recepcion' : null, origen: 'kiosco' });
    if (!body.querySelector('[data-screen=listo]')) return; // ya salió de la pantalla
    llenarTiquete(); pintarRecomendacion();
    etapa('imprimiendo');
    setTimeout(() => {
      if (!body.querySelector('[data-screen=listo]')) return;
      etapa('listo');
      U.toast('Tu turno también te llega por WhatsApp y puedes verlo en la app Rogans.', 7000);
    }, 1800);
  }
  function etapa(e) {
    const r = $('#printer'); if (!r) return;
    r.dataset.stage = e;
    $('#pstatus').textContent = ETAPAS[e];
    const lb = $('#tiquete'); if (lb) lb.setAttribute('aria-hidden', e !== 'listo');
  }
  const porPagarTotal = () => totalPendiente() + (st.compra && !st.compra.pagado ? st.compra.total : 0) + (st.valorHoy || 0);
  function llenarTiquete() {
    const c = st.cita, ahora = new Date(), porPagar = porPagarTotal();
    const fecha = ahora.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
    const hora = ahora.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    $('#tiquete').innerHTML = `
      <img class="t-logo" src="assets/img/figma/logo-pie.svg" alt="Rogans" width="167" height="36">
      <p class="t-meta">${fecha} · ${hora}</p>
      <hr>
      <p class="t-label">Tu turno</p>
      <p class="t-num">${st.checkin ? st.checkin.turno : 'R-···'}</p>
      <hr>
      <dl>
        <div><dt>Paciente</dt><dd>${U.esc(U.primerNombre(st.paciente.nombre))} · ${st.paciente.tipoDoc} ···${U.esc(String(st.paciente.documento).slice(-4))}</dd></div>
        <div><dt>${c ? 'Cita' : 'Servicio'}</dt><dd>${U.esc(st.motivoTxt || st.motivo)}</dd></div>
        ${c || st.horaHoy ? `<div><dt>Hora</dt><dd>${U.esc(c ? c.hora : st.horaHoy)}</dd></div>` : ''}
        <div><dt>Pago</dt><dd>${porPagar > 0 ? `${U.cop(porPagar)} pendiente` : 'Al día'}</dd></div>
      </dl>
      <hr>
      <p class="t-pie">Toma asiento.<br>Te llamamos por tu turno.</p>`;
    fit(); // el tiquete cambia el alto de la pantalla: se vuelve a ajustar para que quepa completo
  }
  /* Recomendación del turno (Figma › frame "5"): una tarjeta que invita a conocer otro servicio.
     Cambia con cada turno (el número del turno elige cuál) y nunca recomienda lo mismo que el
     paciente viene a hacer. Al tocarla se abre el detalle; "Me interesa" deja el interés marcado
     en el check-in para que recepción lo vea. */
  const RECOMENDACIONES = [
    { id: 'regenerativa', icono: 'figma', antes: 'Conoce cómo la', foco: 'Medicina Regenerativa', despues: 'puede contribuir a tu procedimiento',
      detalle: 'Plasma rico en plaquetas, exosomas y factores de crecimiento que ayudan a tu cuerpo a regenerar tejido y potencian los resultados de tu tratamiento.', producto: null },
    { id: 'suero', icono: 'droplet', antes: 'Recarga energía con', foco: 'Sueroterapia', despues: ': vitaminas y antioxidantes directo a tu cuerpo',
      detalle: 'Un cóctel intravenoso de vitaminas, minerales y antioxidantes, formulado según tu valoración. La sesión dura cerca de 45 minutos.', producto: 'cor-sueroterapia' },
    { id: 'facial', icono: 'smile', antes: 'Tu', foco: 'valoración facial', despues: 'es gratis por tiempo limitado',
      detalle: 'Un médico revisa tu piel y te propone el tratamiento de rejuvenecimiento que mejor te va: toxina, ácido hialurónico o bioestimuladores.', producto: 'val-facial' },
    { id: 'bioestimuladores', icono: 'sparkles', antes: 'Descubre los', foco: 'bioestimuladores de colágeno', despues: 'para una piel más firme',
      detalle: 'Estimulan tu propio colágeno para recuperar firmeza y luminosidad de forma progresiva y natural. Incluye limpieza facial profunda.', producto: 'fac-bioestimuladores' },
    { id: 'nutricion', icono: 'heart-pulse', antes: 'Acompaña tu tratamiento con una', foco: 'consulta de nutrición', despues: '',
      detalle: 'Una valoración nutricional y un plan alimentario pensado para ti, para que tu cuerpo responda mejor a tu tratamiento.', producto: 'otr-nutricion' },
  ];
  function recomendacion() {
    const n = st.checkin ? parseInt(String(st.checkin.turno).replace(/\D/g, ''), 10) || 0 : 0;
    const lista = RECOMENDACIONES.filter(r => !r.producto || r.producto !== st.servicio);
    return lista[n % lista.length];
  }
  const icoRec = r => (r.icono === 'figma' ? '<img src="assets/img/figma/icono-recomendacion.svg" alt="" width="42" height="42">' : U.ic(r.icono));
  function verRecomendacion(r) {
    const capa = document.createElement('div');
    capa.className = 'rec-capa';
    capa.innerHTML = `<div class="rec-modal" role="dialog" aria-modal="true" aria-labelledby="rec-t">
      <span class="rec-ic">${icoRec(r)}</span>
      <h2 id="rec-t">${U.esc(r.foco.charAt(0).toUpperCase() + r.foco.slice(1))}</h2>
      <p>${U.esc(r.detalle)}</p>
      <div class="rec-acc"><button type="button" class="c-editar" id="rec-no">Ahora no</button><button type="button" class="c-continuar" id="rec-si">Me interesa</button></div>
    </div>`;
    $('.k-card').appendChild(capa);
    const cerrar = () => capa.remove();
    capa.onclick = e => { if (e.target === capa) cerrar(); };
    $('#rec-no').onclick = cerrar;
    $('#rec-si').onclick = async () => {
      if (r.producto && st.checkin) await S.actualizarCheckin(st.checkin.id, { interes: r.producto });
      cerrar(); U.toast('Listo. Recepción te cuenta más cuando te llame.');
    };
    $('#rec-si').focus();
  }

  function listo(inicial = 'listo') {
    const c = st.cita;
    render(`<section class="screen done turno-screen" data-screen="listo">
      <div class="turno-grid">
        <div class="printer" id="printer" data-stage="${inicial}" aria-label="Impresora de turnos">
          <div class="p-machine">
            <div class="p-screen"><span class="p-ind" aria-hidden="true"><span class="p-spin"></span><span class="p-ok">${U.ic('check')}</span></span><span id="pstatus" role="status" aria-live="polite">${ETAPAS[inicial]}</span></div>
            <div class="p-slot" aria-hidden="true"></div>
          </div>
          <div class="p-output"><div class="p-feed"><article class="p-paper" id="tiquete" aria-hidden="${inicial !== 'listo'}"></article></div></div>
        </div>
        <div class="turno-info">
          <h1>¡Listo, ya tienes tu turno!</h1>
          <p class="lead">${U.esc(U.primerNombre(st.paciente.nombre))}, continúa a la sala de espera y te llamamos.</p>
          ${c ? `<div class="t-prox">
            <b>${c.intervaloDias ? `Tu próxima sesión es en ${c.intervaloDias} días` : '¿Quieres agendar tu próxima consulta?'}</b>
            <p>${c.intervaloDias ? 'Sepárala de una vez y te enviamos la confirmación por WhatsApp.' : 'Déjala separada antes de irte y te enviamos la confirmación por WhatsApp.'}</p>
            <button type="button" class="c-continuar" id="prox">Agendar ${c.intervaloDias ? 'próxima sesión' : 'otra consulta'}<img src="assets/img/figma/icono-continuar.svg" alt="" width="24" height="24"></button>
          </div>` : ''}
          <button type="button" class="t-rec" id="rec"></button>
          <p class="countdown" id="cd"></p>
        </div>
      </div>
      <div class="k-actions"><button class="btn" id="next">Terminar</button></div>
    </section>`, 6);
    if (st.checkin) llenarTiquete();
    pintarRecomendacion();
    cuentaAtras();
    const px = $('#prox'); if (px) px.onclick = () => { clearInterval(timer); agendar(); };
  }
  // La recomendación depende del turno, que llega después de registrar el check-in.
  function pintarRecomendacion() {
    const b = $('#rec'); if (!b) return;
    const r = recomendacion();
    b.dataset.rec = r.id;
    b.innerHTML = `<span class="rec-ic">${icoRec(r)}</span><span class="rec-txt">${U.esc(r.antes)} <b>${U.esc(r.foco)}</b>${r.despues.startsWith(':') ? '' : ' '}${U.esc(r.despues)}</span>`;
    b.onclick = () => verRecomendacion(r);
  }

  // ---------------- 7. Agendar la próxima (Figma › frame "6"; simulado: se guarda solo en el demo) ----------------
  // Calendario del mes y horarios de mañana y tarde. Dos casos:
  // - viene de su cita de hoy: agenda la próxima sesión del mismo tratamiento; en tratamiento
  //   llega con el día sugerido (hoy + intervalo) ya elegido;
  // - viene del catálogo (frame 7): agenda la valoración de la especialidad que tocó.
  // Cada media hora en formato de 24 horas (Figma › frames 9 y 10): mañana de 7:00 a 12:30, tarde de 13:00 a 17:30.
  const medias = (desde, n) => Array.from({ length: n }, (_, i) => `${desde + Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`);
  const HORARIOS = { 'En la mañana': medias(7, 12), 'En la tarde': medias(13, 10) };
  const SIN_AGENDA = [1, 0]; // lunes y domingo no hay agenda (así viene en el diseño)
  const MAX_DIAS = 90;
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const masDias = (n, base = new Date()) => { const d = new Date(base); d.setDate(d.getDate() + n); return d; };
  const isoDia = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const deIso = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
  // Hoy solo se puede agendar una valoración (quien ya tiene cita hoy agenda la próxima) y solo
  // en las horas que aún no han pasado; agendarla para hoy le da turno de una vez.
  const aMin = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const esHoy = iso => iso === isoDia(new Date());
  const pasada = (iso, h) => esHoy(iso) && aMin(h) <= new Date().getHours() * 60 + new Date().getMinutes();
  const hoyAgendable = () => !st.cita && !st.checkin && !pasada(isoDia(new Date()), HORARIOS['En la tarde'].slice(-1)[0]);
  const disponible = d => (esHoy(isoDia(d)) ? hoyAgendable() : d > new Date()) && d <= masDias(MAX_DIAS) && !SIN_AGENDA.includes(d.getDay());
  const primerDisponible = d => { while (!disponible(d)) d = masDias(1, d); return d; };
  const diaTxt = d => { const t = d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }); return t.charAt(0).toUpperCase() + t.slice(1); };
  const ocupado = (iso, i) => (+iso.slice(8) * 7 + i * 3) % 5 === 0; // algunos cupos ocupados, siempre los mismos
  function agendar() {
    const esp = st.cita ? null : SERVICIOS.find(x => x.id === st.servicio);
    const c = st.cita || { servicio: 'Valoración de ' + esp.nombre.toLowerCase() };
    if (!st.agenda) {
      const f = isoDia(primerDisponible(masDias(c.intervaloDias || 1)));
      st.agenda = { sugerido: c.intervaloDias ? f : null, fecha: f, hora: null, mes: f.slice(0, 7) };
    }
    const ag = st.agenda;
    // Valor (Figma › frames 9 y 10): con costo, el valor y que se paga el día de la consulta; si no
    // tiene costo (sesiones ya incluidas en el paquete, valoraciones en promoción), «Gratuito».
    const prod = esp && S.producto(esp.id), valor = prod && prod.precio > 0 && !prod.gratisPromo ? prod.precio : 0;
    const mesMin = isoDia(new Date()).slice(0, 7), mesMax = isoDia(masDias(MAX_DIAS)).slice(0, 7);
    const franjas = Object.entries(HORARIOS).map(([t, hs]) => `<div class="ag-franja"><h3>${t}</h3><div class="ag-horas">${hs.map(h => {
      return `<button type="button" data-h="${h}">${h}</button>`;
    }).join('')}</div></div>`).join('');
    // La pantalla se dibuja una sola vez; los toques solo actualizan el mes, el día o la hora.
    render(`<section class="screen" data-screen="agendar">
      <h1>${esp ? 'Agenda tu valoración' : c.intervaloDias ? 'Agenda tu próxima sesión' : 'Agenda tu próxima consulta'}</h1>
      <p class="lead">${esp ? `${U.esc(esp.nombre)}: elige el día y la hora.` : c.intervaloDias ? `Tu tratamiento es cada ${c.intervaloDias} días.` : 'Elige el día y la hora.'} Te enviamos la confirmación por WhatsApp.</p>
      <div class="ag-wrap">
        <div class="ag-cal">
          <div class="ag-card cal-cab">
            <button type="button" id="calprev" aria-label="Mes anterior"><img class="izq" src="assets/img/figma/cal-flecha.svg" alt="" width="32" height="32"></button>
            <b id="calmes" aria-live="polite"></b>
            <button type="button" id="calnext" aria-label="Mes siguiente"><img src="assets/img/figma/cal-flecha.svg" alt="" width="32" height="32"></button>
          </div>
          <div class="ag-card cal-mes" id="agdias"></div>
        </div>
        <div class="ag-franjas">
          <div class="ag-scroll" id="aghoras">${franjas}</div>
          <div class="ag-valor">
            <div><span>Valor:</span><b>${valor ? U.cop(valor).replace(/^\$\s*/, '') + ' COP' : 'Gratuito'}</b></div>
            ${valor ? '<p>Puedes pagarlo el día de tu consulta</p>' : ''}
            <button type="button" class="ag-ok" id="next" disabled>${esp ? 'Agendar valoración' : c.intervaloDias ? 'Agendar próxima sesión' : 'Agendar consulta'}<img src="assets/img/figma/icono-check-circulo.svg" alt="" width="24" height="24"></button>
          </div>
        </div>
      </div>
      <div class="k-actions"><button class="btn ghost left" id="back">${esp ? 'Servicios' : 'Mi turno'}</button></div>
    </section>`, 6);
    function pintarMes() {
      const [a, m] = ag.mes.split('-').map(Number);
      const vacios = (new Date(a, m - 1, 1).getDay() + 6) % 7; // la semana empieza el lunes
      let celdas = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((l, i) => `<span class="cal-sem${SIN_AGENDA.includes((i + 1) % 7) ? ' off' : ''}" aria-hidden="true">${l}</span>`).join('') + '<span></span>'.repeat(vacios);
      const n = new Date(a, m, 0).getDate();
      for (let d = 1; d <= n; d++) {
        const f = new Date(a, m - 1, d), iso = isoDia(f), sug = iso === ag.sugerido;
        celdas += `<button type="button" data-f="${iso}" class="${sug ? 'sug' : ''}" aria-label="${diaTxt(f)}${sug ? ', sugerido' : ''}" ${disponible(f) ? '' : 'disabled'}>${d}</button>`;
      }
      // Siempre 6 semanas: así el calendario mide lo mismo en todos los meses y la pantalla no salta.
      celdas += '<span class="cal-vacio"></span>'.repeat(42 - vacios - n);
      $('#agdias').innerHTML = celdas;
      $('#calmes').textContent = MESES[m - 1] + (a !== new Date().getFullYear() ? ' ' + a : '');
      $('#calprev').disabled = ag.mes <= mesMin;
      $('#calnext').disabled = ag.mes >= mesMax;
      marcar();
    }
    function marcar() {
      document.querySelectorAll('#agdias button').forEach(b => { const on = b.dataset.f === ag.fecha; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      document.querySelectorAll('#aghoras button').forEach((b, i) => {
        b.disabled = ocupado(ag.fecha, i) || pasada(ag.fecha, b.dataset.h);
        if (b.disabled && ag.hora === b.dataset.h) ag.hora = null;
        const on = b.dataset.h === ag.hora; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      });
      $('#next').disabled = !ag.hora;
      $('#next').firstChild.textContent = esp && esHoy(ag.fecha) ? 'Agendar y tomar turno' : etiqueta;
    }
    const etiqueta = $('#next').firstChild.textContent;
    pintarMes(); fit(); // se mide una sola vez, ya con el calendario puesto
    const mover = n => { const [a, m] = ag.mes.split('-').map(Number); ag.mes = isoDia(new Date(a, m - 1 + n, 1)).slice(0, 7); pintarMes(); };
    $('#calprev').onclick = () => mover(-1);
    $('#calnext').onclick = () => mover(1);
    $('#agdias').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled && b.dataset.f !== ag.fecha) { ag.fecha = b.dataset.f; ag.hora = null; marcar(); } };
    $('#aghoras').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) { ag.hora = b.dataset.h; marcar(); } };
    $('#back').onclick = () => (esp ? servicios() : listo());
    $('#next').onclick = async () => {
      $('#next').disabled = true;
      const serv = c.proxima || c.servicio;
      await S.agendarCita({ partnerId: st.paciente.id, servicio: serv, fecha: ag.fecha, hora: ag.hora });
      if (esp && esHoy(ag.fecha)) { st.motivo = esp.motivo; st.motivoTxt = serv; st.horaHoy = ag.hora; st.valorHoy = valor; return finalizar(); } // es hoy: turno de una vez
      agendado(serv, deIso(ag.fecha));
    };
  }
  function agendado(serv, dia) {
    render(`<section class="screen done" data-screen="agendado">
      <div class="big">${U.ic('calendar-check')}</div><h1>¡Tu cita quedó agendada!</h1>
      <p class="lead">${U.esc(U.primerNombre(st.paciente.nombre))}, te enviamos la confirmación por WhatsApp al ${U.esc(st.paciente.celular || 'celular registrado')}.${st.checkin ? ` Tu turno de hoy sigue siendo el <b>${st.checkin.turno}</b>.` : ''}</p>
      <div class="summary">
        <div><small>Servicio</small><b>${U.esc(serv)}</b></div>
        <div><small>Día</small><b>${diaTxt(dia)}</b></div>
        <div><small>Hora</small><b>${st.agenda.hora}</b></div>
      </div>
      <p class="countdown" id="cd"></p>
      <div class="k-extra"><button class="btn" id="fin">Terminar</button></div>
    </section>`, 6);
    cuentaAtras();
  }

  $('#khome').onclick = bienvenida;
  $('#kayuda').onclick = () => U.toast('Avisamos a recepción: alguien viene a ayudarte en un momento.');

  window.kiosk = { bienvenida };
  bienvenida();
})();
