# Embudo capilar v2 · landing + cuestionario + checkout (prototipo de prueba, estilo Choiz)

**Vista previa / prototipo de prueba. No es el sitio en vivo.** No toca rogansya.com ni WordPress. Todas las páginas llevan `<meta name="robots" content="noindex, nofollow">`; el repo tiene `robots.txt` con `Disallow: /`. Formularios, Odoo y pagos están simulados (no se envía ni se cobra nada) y no hay pixeles, GTM ni GA4.

Ver: https://estebanlopez-rogans.github.io/rogans-preview/embudo-capilar-v2/

## Recorrido

| Paso | Ruta | Qué contiene |
|---|---|---|
| 1. Landing | `/` | Hero con promesa y CTA “Empieza tu evaluación”, cómo funciona (4 pasos), tratamientos con precios, por qué Rogans, sección médica con el equipo real, testimonios reales publicados en rogansya.com, garantías publicadas, FAQ, CTA final, pie con sede y WhatsApp. SEO/GEO: title, meta, un H1, JSON-LD (Organization, MedicalClinic, Service, WebPage, BreadcrumbList, FAQPage). |
| 2. Evaluación | `/evaluacion/#q/sexo` | 14 preguntas, una por pantalla, barra de progreso, botón atrás, ilustraciones Norwood/Ludwig, salidas “no apto” con oferta de consulta médica. |
| 3. Resultado y plan | `/evaluacion/#resultado`, `#plan` | Plan recomendado con precio (sin pedir datos), otras opciones, compra única (3 o 6 meses) o suscripción mensual, complementos. |
| 4. Checkout simulado | `/evaluacion/#checkout` | Contacto, datos para fórmula y factura (cédula solo aquí), envío visible, medio de pago sin preseleccionar (Addi incluido), consentimientos Ley 1581 y teleconsulta. |
| 5. Gracias | `/gracias/` | Confirmación, línea de tiempo pago → revisión médica en 24 h → fórmula → envío, próximos pasos, carga de fotos simulada, garantía, y los datos simulados que irían a Odoo. |
| Validación | `/validacion/` | Lista de pendientes por área. |

## UTM y atribución

`assets/utm.js` lee `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id`, `ttclid`, `gclid` y `fbclid`, los guarda en `sessionStorage` y los añade a los enlaces internos. Si hay `ttclid` y no hay `utm_source`, se asigna `utm_source=tiktok` (campo `source_inferred: "ttclid"`). Los parámetros llegan al payload simulado `odoo_lead_simulado` de la página de gracias.

## Qué cambió frente a v1

Ver el informe de la entrega. En corto: landing completa antes del cuestionario, página de gracias propia, atribución UTM/ttclid, payload simulado para Odoo, tipografía Poppins propia (sin Google Fonts), páginas separadas, marcadores amarillos por área (MÉD / LEGAL / COM), datos reales de rogansya.com (equipo médico, testimonios, legal, envíos, consulta, medios de pago) verificados el 11-dic-2026; Shampoo Renew y Kit Advanced fuera por falta de stock.

## Datos reales de rogansya.com (parte A de /validacion/)

- **Razón social y NIT:** Rogans S.A.S. · NIT 901502763-4. Fuente: https://rogansya.com/terminos-y-condiciones-generales/ y https://rogansya.com/politica-privacidad/
- **Sede:** Autopista Norte # 106-71 (Cra. 45 # 106-71), Piso 4, Oficina 401, Bogotá (Edificio Vihora 106). Fuente: https://rogansya.com/donde-estamos/ y https://rogansya.com/terminos-y-condiciones-generales/
- **Contacto:** salud@rogansya.com · WhatsApp +57 320 923 4629 (24/7). Fuente: https://rogansya.com/ (pie de página)
- **Horario:** Lunes a viernes 8:00 am – 6:00 pm; sábados 9:00 am – 4:00 pm. Fuente: https://rogansya.com/donde-estamos/ y https://rogansya.com/nosotros/
- **Habilitación y vigilancia:** IPS habilitada por la Secretaría Distrital de Salud de Bogotá, vigilada por Supersalud, cumple la Resolución 3100; registro INVIMA y certificación INVIMA en BPE. Fuente: https://rogansya.com/alopecia-rogans/ (preguntas frecuentes)
- **Enlaces legales:** Términos y condiciones, Política de privacidad, Reembolsos y devoluciones, Garantía “Resultados Reales”, PQRS. Fuente: https://rogansya.com/terminos-y-condiciones-generales/ · /politica-privacidad/ · /politica-de-devoluciones-y-reembolsos/ · /terminos-y-condiciones-de-la-garantia-de-tratamientos-capilares-resultados-reales/ · /pqrs/
- **Equipo médico (nombre, cargo, foto):** Ana Milena Cáceres (médica tricóloga), Anamaria Romero (médica tricóloga), Jennifer Prada (dermatología), María Farias (dermatología), Camilo Mateus (médico esteticista, diplomado en tricología). Fuente: https://rogansya.com/especialistas/ y las páginas individuales de cada especialista
- **Testimonios:** Tres testimonios de tratamiento capilar publicados con foto: David Vera, Irma Cortez y Edgar Muñoz (sin cifras ni plazos inventados). Fuente: https://rogansya.com/testimonios/
- **Envío:** Envíos a todo el país desde $10.000; entrega estimada de 1 a 3 días; también se puede recoger en el punto físico. Fuente: Fichas de producto, p. ej. https://rogansya.com/producto/rogans-74-con-dutasteride-y-minoxidil/
- **Cobertura:** Consultas presenciales, virtuales y a domicilio en toda Colombia. Fuente: https://rogansya.com/tratamiento-capilar/ y https://rogansya.com/cuidado-capilar/
- **Consulta médica:** Presencial: gratis. Telemedicina: $50.000 redimibles en el primer tratamiento (se paga para confirmar la cita). Fuente: https://rogansya.com/diagnostico-capilar/ · /telemedicina-cuidado-capilar/ · /consultas-medicas/
- **Medios de pago:** Visa, Mastercard, American Express, Diners, Discover, PSE, Nequi, Addi y Sistecrédito. Fuente: Fichas de producto (imagen de medios de pago) y https://rogansya.com/financiamiento/
- **Financiación:** Tratamiento médico con 0 % de interés; solo cédula y número de celular. Fuente: https://rogansya.com/financiamiento/
- **Precios de productos:** Rogans 74+/72M/71+ $250.000 (90 cáps.); Rogans 74+ 180 cáps. $340.000; Tónico Capilar Rogans 56 $204.000; Tónico Capilar $98.000; Vitapel $189.900 (verificados en la tienda el 11-dic-2026). Fuente: https://rogansya.com/tienda/ y la API de WooCommerce (Store API)
- **Implante capilar:** Desde $9.000.000. Fuente: https://rogansya.com/cuidado-capilar/
- **Garantías publicadas:** Devolución del 100 % antes del despacho si el médico ajusta el precio y no estás de acuerdo; garantía legal y retracto (Ley 1480 de 2011); “Resultados Reales” solo para implante y mesoterapia. Fuente: https://rogansya.com/alopecia-rogans/ · /politica-de-devoluciones-y-reembolsos/ · /terminos-y-condiciones-de-la-garantia-de-tratamientos-capilares-resultados-reales/
- **Tiempos de resultado y efectos secundarios:** Cambios desde el tercer mes y más evidentes después del quinto; efectos secundarios en menos del 3 % de los pacientes y reversibles. Fuente: https://rogansya.com/alopecia-rogans/ (preguntas frecuentes)
- **Consentimiento de datos (texto de base):** La aceptación del tratamiento de datos “según nuestra política de privacidad” y de datos de salud, y la aceptación de los términos y condiciones, tomadas de las secciones 7 y 8 de la política de privacidad. Fuente: https://rogansya.com/politica-privacidad/

## Pendientes de validación (se ven en amarillo, parte B de /validacion/)

**Área médica**
- Las 14 preguntas, sus opciones y los textos “¿Por qué lo preguntamos?”. Es un cuestionario nuevo: no existe en rogansya.com
- Criterios de “no apto” del embudo nuevo: menor de 18, mayor de 65, embarazo / lactancia / embarazo próximo, caída en parches o repentina, dolor-heridas-placas en el cuero cabelludo, cáncer de mama o próstata, enfermedad cardíaca o presión no controlada, enfermedad hepática o renal, lupus o autoinmunes, quimioterapia o inmunosupresores, alergia a minoxidil y a dutasterida a la vez
- Lógica de recomendación de planes (Esencial Oral, Doble Acción, Minoxidil, Dutasterida, Mujer, Prevención): qué respuestas llevan a cada plan y qué síntomas sexuales o de ánimo excluyen la dutasterida
- Si el Tónico Capilar Rogans 56 requiere fórmula y la suposición de dosis (6 meses = 2 unidades de tópicos)
- Ilustraciones Norwood / Ludwig (son esquemas de referencia, no diagnóstico)
- Plazo “Un médico revisa tu caso en 24 h”: no está publicado en rogansya.com; ¿horas hábiles? (hoy el sitio dice que el médico confirma el caso antes del despacho, sin plazo)
- Proceso de revisión médica nuevo (fotos, videollamada, teleconsulta asíncrona) y expectativas de resultados de este embudo
- Textos que citan la Resolución 1644 de 2026 (arts. 18.2 y 20) en resultado, checkout y gracias: redacción exacta y alcance clínico de la valoración asincrónica
- Registro médico (RETHUS) de cada profesional mostrado y su autorización para aparecer en el embudo. rogansya.com publica nombre, cargo y foto, no el registro de cada uno

**Legal**
- Cobertura del reembolso cuando el médico no formula o no aprueba el tratamiento (hoy solo se publica el 100 % ante un ajuste de precio no aceptado), plazos y mecanismo
- Garantía de resultados para el plan de cápsulas: NO existe en rogansya.com (“Resultados Reales” aplica solo a implante y mesoterapia). La propuesta de 180 días de v2 se retiró del prototipo
- Texto de consentimiento propio del checkout nuevo: el de datos parte de la política de privacidad real, pero el flujo de pago como reserva y el contacto si no terminas la compra requieren aprobación
- Consentimiento de teleconsulta asíncrona / consentimiento informado: no existe en rogansya.com
- Condiciones de la suscripción mensual y de su cancelación: no existen en rogansya.com
- Redacción legal de la mención a la Resolución 1644 de 2026 y consentimiento de teleconsulta asincrónica
- Mecanismo de pago como reserva hasta que el médico apruebe (Bold / Addi): es una propuesta nueva
- Reuso en el embudo de las imágenes de pacientes publicadas en rogansya.com/testimonios y de las fotos del equipo médico; lineamientos para publicidad de antes y después

**Comercial**
- Si la valoración médica asincrónica va incluida en el precio del tratamiento sin costo adicional: confirmar
- «Envío discreto»: rogansya.com no publica que el empaque sea discreto (solo dice que las consultas se manejan con discreción). Confirmar antes de prometerlo
- Precio de la suscripción mensual: no existe en rogansya.com (hoy se vende por tratamiento de 3 o 6 meses)
- Costo de envío exacto por ciudad: el sitio solo publica “desde $10.000” y entrega estimada de 1 a 3 días
- Los planes del embudo (3 meses) no coinciden con los kits publicados en rogansya.com/alopecia-rogans/ (Kit en Casa 3 meses $520.000 y 6 meses $710.000; Kit Capilar Básico $190.000). Decidir cuál precio se publica
- Campos del lead que se enviarían a Odoo (hoy simulados): confirmar con Integraciones y Datos
- Kit Advanced (6 meses $2.800.000) y Shampoo Renew figuran sin stock en la tienda (11-dic-2026); se quitaron del prototipo
- Cifra de pacientes atendidos: el sitio muestra +17.000, +40.000 y +82.000 en páginas distintas; por eso no se publica ninguna
- Horario de los sábados: la página Dónde estamos y Nosotros dicen 9:00 am – 4:00 pm; el pie de página del sitio dice 8:00 am. Se usó 9:00 am
- Plazo de respuesta de la financiación: el sitio dice 5 minutos en una página y 24 horas en otra; no se publica plazo. El precio del implante también varía (desde $9.000.000 / $10.000.000 / promo desde $13.000.000)
