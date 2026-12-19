/*
 * Atribución del prototipo (v2). Lee UTM y click IDs de la URL, los guarda en sessionStorage
 * (solo esta pestaña) y los pasa por todo el recorrido: landing → evaluación → checkout → gracias.
 * No usa cookies, no carga pixeles ni GTM/GA4 y no envía nada a ningún servidor.
 * Regla: si no hay utm_source pero viene ttclid, utm_source = "tiktok" (fuente inferida).
 */
(function () {
  "use strict";
  var KEY = "rogans-embudo-capilar-v2-attr";
  var UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id"];
  var IDS = ["ttclid", "gclid", "fbclid"];
  var data = {};
  try { data = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { data = {}; }
  var q = new URLSearchParams(location.search), found = false;
  UTM.concat(IDS).forEach(function (k) { var v = q.get(k); if (v) { data[k] = v.slice(0, 200); found = true; } });
  if (found && !q.get("utm_source") && data.ttclid && !data.utm_source) { data.utm_source = "tiktok"; data.source_inferred = "ttclid"; }
  if (found && q.get("utm_source")) delete data.source_inferred;
  if (!data.landing_url) { data.landing_url = location.origin + location.pathname + location.search; data.referrer = document.referrer || null; data.first_seen = new Date().toISOString(); }
  try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}

  function qs() {
    var p = new URLSearchParams();
    UTM.concat(IDS).forEach(function (k) { if (data[k]) p.set(k, data[k]); });
    var s = p.toString(); return s ? "?" + s : "";
  }
  window.RogansAttr = { get: function () { var o = {}; Object.keys(data).forEach(function (k) { o[k] = data[k]; }); return o; }, qs: qs };

  // Añade los parámetros a los enlaces internos del prototipo (por si se abren en otra pestaña).
  document.addEventListener("DOMContentLoaded", function () {
    var s = qs(); if (!s) return;
    document.querySelectorAll("a[href]").forEach(function (a) {
      var h = a.getAttribute("href");
      if (!h || /^(https?:|mailto:|tel:|javascript:|#)/i.test(h)) return;
      var i = h.indexOf("#"), path = i >= 0 ? h.slice(0, i) : h, hash = i >= 0 ? h.slice(i) : "";
      if (path.indexOf("?") >= 0) return;
      a.setAttribute("href", path + s + hash);
    });
  });
})();
