# Antes y después capilar · propuesta (vista previa)

**Vista previa:** https://estebanlopez-rogans.github.io/rogans-preview/antes-despues-capilar/
**PDF para pacientes:** https://estebanlopez-rogans.github.io/rogans-preview/antes-despues-capilar/resultados-reales-rogans-tratamiento-capilar.pdf

Es una **propuesta**: no toca rogansya.com ni rogans-wp. Lleva `noindex, nofollow`, banner de vista previa, sin píxeles y la marca "PROPUESTA – pendiente validación médica y legal". No hay acceso a la App de Rogans; solo se usaron las fotos publicadas en rogansya.com/testimonios/.

## Qué contiene
- `index.html`: galería mobile-first con filtro por ángulo y dos estilos (lado a lado y deslizador).
- `resultados-reales-rogans-tratamiento-capilar.pdf`: 12 páginas, formato 210 × 262,5 mm (4:5), portada, 8 casos, 2 variantes de diseño (diagonal y cuadrícula 2×2) y cierre.
- `img/`: recortes 4:5 (640 × 800, webp) de cada antes y después, alineados.

## Fuente y criterios
- 10 pares capilares de rogansya.com/testimonios/ (categoría "Tratamiento capilar"). La API pública de WP no trae más pares capilares; solo hay otro archivo capilar, el de Esteban López Salcedo, que es un implante a 12 meses y **se dejó fuera** (implante va aparte).
- La web solo publica "Tratamiento capilar": no hay tipo específico, tiempos ni fechas. Cada caso queda con `[Tiempo: validar]` y `Consentimiento de uso: [validar]`.
- Cada jpg original trae el antes a la izquierda y el después a la derecha; se separaron las mitades, se recortaron a 4:5 y se alinearon por cabeza y zona.
- Se retiró la marca "rogans" que cruza la unión de las dos fotos, porque quedaba cortada en cada mitad. La marca de la página la reemplaza.
- Resolución: cada mitad original mide unos 600 px de ancho; los recortes se ven bien en pantalla, pero para imprimir hacen falta los originales.

## Ángulo y comparabilidad
Se etiquetó el ángulo de cada toma (frontal, entradas, coronilla o perfil) y solo se comparan antes y después del mismo ángulo. No hay ninguna foto de perfil en las publicadas.
- **Coincide:** mismo ángulo y altura de cámara similar. Van como destacados.
- **Aproximado:** misma zona, cámara a distinta altura (por ejemplo vista superior contra posterior). Se muestran con nota y no son destacados.
- **No coincide:** no se compara (Javier A.: antes desde arriba, después desde atrás). Hay que repetir la toma.

## Métrica de contraste (por ángulo)
1. Recorte 4:5 alineado de cada mitad.
2. Zona de interés elíptica (coronilla, entradas o frente), del mismo tamaño relativo antes y después.
3. Porcentaje de píxeles de la zona con tono de cuero cabelludo visible (YCbCr de piel, brillo > 80, imagen suavizada).
4. Δ = antes − después, en puntos porcentuales.
5. Puntaje = 50 × Δ/Δmáx + 50 × revisión visual/5.

Limitaciones: depende de luz, color de pelo y cámara; en Irma C. (pelo castaño) la métrica no es confiable y pesa la revisión visual. Sirve para ordenar, no para prometer resultados.

### Ranking de los que coinciden en ángulo (destacados)
| # | Caso | Ángulo | Coincidencia | Cuero cabelludo visible antes | después | Δ (pp) | Visual | Puntaje |
|---|---|---|---|---|---|---|---|---|
| 1 | Jairo G. | Coronilla | Coincide | 41.8 % | 6.7 % | 35.0 | 4/5 | 62.7 |
| 2 | David V. | Coronilla | Coincide | 30.1 % | 0.0 % | 30.1 | 4/5 | 59.5 |
| 3 | Edinson R. | Entradas | Coincide | 70.6 % | 52.5 % | 18.1 | 4/5 | 51.7 |
| 4 | Irma C. | Coronilla | Coincide | 37.4 % | 37.2 % | 0.2 | 4/5 | 40.1 |

### Ranking de los de ángulo aproximado
| # | Caso | Ángulo | Coincidencia | Cuero cabelludo visible antes | después | Δ (pp) | Visual | Puntaje |
|---|---|---|---|---|---|---|---|---|
| 1 | Hugo M. | Coronilla | Aproximado | 77.2 % | 0.0 % | 77.2 | 5/5 | 100.0 |
| 2 | Michael R. | Coronilla | Aproximado | 33.0 % | 0.0 % | 33.0 | 5/5 | 71.4 |
| 3 | Edgar M. | Coronilla | Aproximado | 66.2 % | 33.9 % | 32.3 | 5/5 | 70.9 |
| 4 | Jhoan M. | Frontal | Aproximado | 71.7 % | 45.2 % | 26.6 | 4/5 | 57.2 |
| 5 | Brian C. | Frontal | Aproximado | 49.0 % | 27.8 % | 21.2 | 3/5 | 43.7 |

### Ranking dentro de cada ángulo

**Coronilla:** Hugo M. (100.0, aprox.) > Michael R. (71.4, aprox.) > Edgar M. (70.9, aprox.) > Jairo G. (62.7) > David V. (59.5) > Irma C. (40.1)

**Frontal:** Jhoan M. (57.2, aprox.) > Brian C. (43.7, aprox.)

**Entradas:** Edinson R. (51.7)

Sin ranking: Javier A. (ángulo no coincide; Δ bruto 77,2 pp, no comparable).

## Pendiente de validar
- Autorización de uso de cada foto (web, PDF, app y redes), con fecha.
- Tiempo de tratamiento de cada caso.
- Tipo específico de tratamiento de cada caso.
- Revisión del área médica (comparabilidad, lenguaje) y de Legal (aviso, consentimiento).
- Repetir tomas en el mismo ángulo para los casos aproximados y para Javier A.

## Cómo se construiría en RogansDev/rogans-wp (no se tocó)
1. Rama feature desde develop; PR solo a develop. Sebastián mergea y despliega.
2. **Datos:** reutilizar el CPT `testimonios` con la taxonomía `categorias-testimonios` (Tratamiento capilar / Implante capilar) o crear el CPT `resultado_capilar`. Un registro por caso con campos ACF: ID de paciente, mes del tratamiento, ángulo, consentimiento (estado, fecha, alcance), tipo de tratamiento, foto antes y foto después como dos archivos separados (hoy es un solo jpg con ambas).
3. **Plantilla:** página "Antes y después" con Tailwind v4: cuadrícula mobile-first, filtro por ángulo, deslizador accesible (input range) y bloque de galería para reusar en las páginas de tratamiento capilar.
4. **Imágenes:** webp con `srcset`, `width` y `height`, carga diferida salvo la primera, `alt` descriptivo ("Antes del tratamiento capilar: vista de la coronilla de Jairo G.").
5. **SEO y GEO:** un H1, title y meta, JSON-LD `ImageGallery` con `ImageObject`, preguntas frecuentes cortas ("¿Los resultados son iguales para todos?"), aviso de resultados individuales visible, enlaces internos al diagnóstico y la telemedicina. Se publica solo con consentimiento y validación médica y legal ya registrados.
6. **PDF:** generado desde la misma data con `google-chrome --headless --print-to-pdf`, o botón de descarga.
7. **Seguimiento:** UTM y formularios hacia Odoo como en el resto de landings; ningún píxel nuevo sin aprobación.

## Metadatos que debería tener cada foto (App y web)
| Campo | Para qué | Ejemplo |
|---|---|---|
| Paciente o ID | Ligar la foto a un caso sin exponer el nombre completo | ID interno + nombre de pila e inicial |
| Fecha o mes de tratamiento | Mostrar el tiempo real y no inventarlo | mes de inicio y mes de la foto del después |
| Ángulo | Comparar solo tomas del mismo ángulo | frontal, entradas, coronilla, perfil |
| Consentimiento | Poder publicar | estado, fecha, alcance (web, app, PDF, redes) y vigencia |

Recomendados además: tipo de tratamiento, fecha de la toma, quién la tomó y revisión médica (nombre y fecha). Un protocolo de toma común (misma distancia, luz y altura de cámara por ángulo) evita que los casos queden "aproximados".
