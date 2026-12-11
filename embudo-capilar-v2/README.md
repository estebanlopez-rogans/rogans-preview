# Embudo capilar v2 · landing + cuestionario + checkout (prototipo de prueba, estilo Choiz)

**Vista previa / prototipo de prueba. No es el sitio en vivo.** No toca rogansya.com ni WordPress. Todas las páginas llevan `<meta name="robots" content="noindex, nofollow">`; el repo tiene `robots.txt` con `Disallow: /`. Formularios, Odoo y pagos están simulados (no se envía ni se cobra nada) y no hay pixeles, GTM ni GA4.

Ver: https://estebanlopez-rogans.github.io/rogans-preview/embudo-capilar-v2/

## Recorrido

| Paso | Ruta | Qué contiene |
|---|---|---|
| 1. Landing | `/` | Hero con promesa y CTA “Empieza tu evaluación”, cómo funciona (4 pasos), tratamientos con precios, por qué Rogans, sección médica, testimonios (ejemplo), garantía, FAQ, CTA final, pie con sede y WhatsApp. SEO/GEO: title, meta, un H1, JSON-LD (Organization, MedicalClinic, Service, WebPage, BreadcrumbList, FAQPage). |
| 2. Evaluación | `/evaluacion/#q/sexo` | 14 preguntas, una por pantalla, barra de progreso, botón atrás, ilustraciones Norwood/Ludwig, salidas “no apto” con oferta de consulta médica. |
| 3. Resultado y plan | `/evaluacion/#resultado`, `#plan` | Plan recomendado con precio (sin pedir datos), otras opciones, compra única (3 o 6 meses) o suscripción mensual, complementos. |
| 4. Checkout simulado | `/evaluacion/#checkout` | Contacto, datos para fórmula y factura (cédula solo aquí), envío visible, medio de pago sin preseleccionar (Addi incluido), consentimientos Ley 1581 y teleconsulta. |
| 5. Gracias | `/gracias/` | Confirmación, línea de tiempo pago → revisión médica en 24 h → fórmula → envío, próximos pasos, carga de fotos simulada, garantía, y los datos simulados que irían a Odoo. |
| Validación | `/validacion/` | Lista de pendientes por área. |

## UTM y atribución

`assets/utm.js` lee `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id`, `ttclid`, `gclid` y `fbclid`, los guarda en `sessionStorage` y los añade a los enlaces internos. Si hay `ttclid` y no hay `utm_source`, se asigna `utm_source=tiktok` (campo `source_inferred: "ttclid"`). Los parámetros llegan al payload simulado `odoo_lead_simulado` de la página de gracias.

## Qué cambió frente a v1

Ver el informe de la entrega. En corto: landing completa antes del cuestionario, página de gracias propia, atribución UTM/ttclid, payload simulado para Odoo, tipografía Poppins propia (sin Google Fonts), páginas separadas, marcadores amarillos por área (MÉD / LEGAL / COM), precios reverificados el 10-dic-2026 y Shampoo Renew fuera de complementos por falta de stock.

## Pendientes de validación (se ven en amarillo)


**Área médica**
- Las 14 preguntas, sus opciones y los textos “¿Por qué lo preguntamos?”
- Criterios de “no apto”: menor de 18, mayor de 65, embarazo / lactancia / embarazo próximo, caída en parches o repentina, dolor-heridas-placas en el cuero cabelludo, cáncer de mama o próstata, enfermedad cardíaca o presión no controlada, enfermedad hepática o renal, lupus o autoinmunes, quimioterapia o inmunosupresores, alergia a minoxidil y a dutasterida a la vez
- Lógica de recomendación de planes (Esencial Oral, Doble Acción, Minoxidil, Dutasterida, Mujer, Prevención): qué respuestas llevan a cada plan y qué síntomas sexuales o de ánimo excluyen la dutasterida
- Si el Tónico Capilar Rogans 56 requiere fórmula y la suposición de dosis (6 meses = 2 unidades de tópicos)
- Ilustraciones Norwood / Ludwig (son esquemas de referencia, no diagnóstico)
- Plazo “Un médico revisa tu caso en 24 h”: ¿horas hábiles?
- Proceso de revisión médica (fotos, videollamada) y claims de la sección médica / expectativas de resultados
- Nombres, especialidad y registro de los médicos que se mostrarán (no se muestra ningún nombre en este prototipo)

**Legal**
- Garantía de devolución: reembolso del 100 % si el médico no formula, plazos y condiciones
- Garantía de resultados a 180 días con adherencia (propuesta): promesa, requisitos y redacción
- Consentimiento de tratamiento de datos (Ley 1581 de 2012) y política de datos
- Consentimiento de teleconsulta asíncrona / consentimiento informado
- Condiciones de la suscripción mensual y de su cancelación
- Mecanismo de pago como reserva hasta que el médico apruebe (Bold / Addi) y medios de pago
- Testimonios (todos son de ejemplo), autorización de pacientes y la cifra “[X] pacientes atendidos”
- Texto legal del pie de página y términos

**Comercial**
- Precio de la suscripción mensual (hoy “Precio por confirmar”)
- Costo y tiempos de envío por ciudad (hoy “Precio por confirmar”)
- Valor de la consulta médica en vivo: $50.000 redimibles en unas páginas y gratis en otras
- Condiciones de financiación
- Disponibilidad del Kit Tratamiento Capilar Advanced (figura sin stock en la tienda el 10-dic-2026) y del Shampoo Renew (sin stock, se quitó de los complementos)
- Precios verificados en rogansya.com el 10-dic-2026 (siguen iguales al 17-nov): Rogans 74+/72M/71+ $250.000 (90 cáps.) y $340.000 (180); Tónico 56 $204.000; Tónico $98.000; Vitapel $189.900
