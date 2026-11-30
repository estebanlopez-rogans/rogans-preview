/**
 * Eventos estándar de Meta (dataLayer) y convenciones GTM del repo, sin PHI.
 * ViewContent al cargar, landing_cta_click al abrir la agenda, Schedule +
 * generate_lead al pulsar Book now, Contact + contact al clic de WhatsApp.
 * Los tags de GTM-WM7ZCWBV / píxel 501146658671340 / GA4 G-SVZFJE3CJR leen
 * el dataLayer; este archivo no llama a fbq ni envía datos clínicos.
 */
(function () {
  'use strict';

  function slugFromPath() {
    var path = (location.pathname || '/').replace(/\/+$/, '');
    var parts = path.split('/');
    return parts[parts.length - 1] || 'home';
  }

  function pushEvent(name, extra) {
    var data = {
      event: name,
      landing_page: location.pathname || '',
      landing_slug: slugFromPath(),
      page_path: location.pathname || ''
    };
    if (extra) {
      for (var k in extra) {
        if (!Object.prototype.hasOwnProperty.call(extra, k)) continue;
        // Nunca nombre, teléfono, email ni comentarios.
        if (/name|nombre|phone|telefono|email|correo|comment|comentario/i.test(k)) continue;
        data[k] = extra[k];
      }
    }
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(data);
  }

  window.rogansDenverTrack = pushEvent;

  var viewSent = false;
  function sendViewContent() {
    if (viewSent) return;
    viewSent = true;
    pushEvent('ViewContent', { content_category: 'appointment', cta_action: 'page_view' });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sendViewContent);
  } else {
    sendViewContent();
  }

  var leadSent = false;
  function sendSchedule(ctaId) {
    if (leadSent) return;
    leadSent = true;
    pushEvent('Schedule', { cta_id: ctaId || '', cta_action: 'book_now', cta_type: 'form' });
    pushEvent('generate_lead', { cta_id: ctaId || '', cta_action: 'book_now', cta_type: 'form', via: 'accion-global' });
  }
  window.rogansDenverTrackSchedule = sendSchedule;

  function isWhatsAppHref(href) {
    if (!href) return false;
    return /wa\.me|api\.whatsapp|whatsapp\.com|wa\.link/i.test(href);
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest('a,button');
    if (!el) return;

    var href = el.getAttribute('href') || '';
    if (isWhatsAppHref(href) || el.closest('#ht-ctc-chat, .ht-ctc, .ctc-analytics, [class*="click-to-chat"]')) {
      var id = el.id || (el.closest('[id]') && el.closest('[id]').id) || 'whatsapp';
      pushEvent('Contact', { cta_id: id, cta_action: 'whatsapp', cta_type: 'link' });
      pushEvent('contact', { cta_id: id, cta_action: 'whatsapp', cta_type: 'link' });
      return;
    }

    if (
      el.classList.contains('open-sidebar-agendamiento') ||
      el.classList.contains('open-sidebar-appointment-general') ||
      el.classList.contains('open-datetime-general') ||
      el.classList.contains('open-sidebar-datetime-diagnosis')
    ) {
      pushEvent('landing_cta_click', {
        cta_id: el.id || '',
        cta_action: 'open_agenda',
        cta_type: 'button'
      });
    }
  }, true);
})();
