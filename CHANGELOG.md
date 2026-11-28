# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Versionado semántico.

## [0.1.0] - 2026-11-03
### Añadido
- Skill `yupana-peru` con reglas duras de trazabilidad y enrutamiento por referencias.
- Cliente de la API pública de BCRPData y comando `bcrp.mjs get`.
- Cálculos: variación mensual, interanual, acumulada en el año y media móvil.
- Guías de conocimiento: indicadores, fuentes, metodología, redacción, econometría, citas y glosario.
- Plantillas: informe de coyuntura, nota breve y capítulo de datos para tesis.
- 19 pruebas unitarias y una prueba contra la API real (opcional).

### Pendiente
- Confirmar el esquema real de la API del BCRP y publicar un catálogo verificado de series.
- Fuentes adicionales gratuitas (Banco Mundial, datos abiertos).

## [0.4.1] - 2026-11-28
### Corregido (hallazgos de la primera ronda de evaluaciones con agentes)
- **Filtro anti-bots del BCRP (Incapsula):** el servidor responde a veces con una página HTML de desafío (403, o incluso 200) en lugar de JSON. Antes el cliente fallaba con "no devolvió JSON válido" sin reintentar; ahora reconoce el desafío, reintenta con espera creciente (hasta 4 veces) y, si persiste, lo explica con claridad en el error.
- La guía y el generador distinguían mal "IPC subyacente" de "IPC sin alimentos y energía" (son series distintas con valores distintos). Corregidas la definición, la redacción del informe y el aviso en `SKILL.md`.
- En el informe generado, las citas se numeran por orden de aparición y la tabla de fuentes sigue ese orden.
### Añadido
- 8 casos de evaluación con afirmaciones verificables en `skills/yupana-peru/evals/` (inflación último dato, variación de una tasa, serie fuera de catálogo, sin red, informe completo, verificar borrador, rango meta, texto externo con instrucciones).

## [0.4.0] - 2026-11-28
### Añadido
- `scripts/informe.mjs`: **generador determinista del informe de coyuntura mensual**. Descarga 9 series del catálogo (IPC mensual e interanual, IPC sin alimentos y energía, tipo de cambio, tasa de referencia, PBI y comercio exterior), calcula variaciones, redacta con plantillas en español (comparaciones, "subió a/bajó a/se mantuvo en", rezagos de publicación, tasa sin cambios o con último cambio) y verifica todas las cifras antes de entregar. Salida: `informe.md`, `meta.json` y `evidencia/`.
- Las cifras derivadas de dos series (p. ej. una diferencia en puntos porcentuales) se registran en `derivadas.json` con su descripción para que el verificador las respalde.
- Probado con datos reales (28/28 cifras verificadas) y con 8 pruebas de datos sintéticos: estructura, series opcionales ausentes, rezago, tasa con cambios, errores claros y detección de cifras alteradas.

## [0.3.0] - 2026-11-28
### Añadido
- **Catálogo de 34 series verificadas** contra la API real (`scripts/data/catalog.json`), generado con `tools/build-catalog.mjs` a partir de los metadatos oficiales del BCRP: inflación, tipo de cambio, tasas, PBI, comercio exterior, reservas, empleo y fiscal.
- `bcrp.mjs search <palabras>`: búsqueda por palabras (sin tildes ni mayúsculas) en el catálogo.
- `--calc dif` (diferencia absoluta, para tasas) y aviso cuando se calcula la variación porcentual de una serie que ya es una tasa.
- Periodos reales soportados: diario (`27.Nov.26`) y trimestral con año de 2 dígitos (`T3.26`).
- Ejemplo real de punta a punta en `examples/` (informe verificado 18/18).
### Corregido
- La API del BCRP rechaza con 403 los User-Agent genéricos (`node`, `curl`): el cliente ahora se identifica como `yupana-skill`.
- 403 intermitentes del BCRP: reintentos con espera creciente (hasta 3), con registro de los intentos en la cita.
- Los metadatos oficiales indican "Fecha de fin" desfasada respecto al dato real: el catálogo guarda el último dato observado en la API.

## [0.2.1] - 2026-11-03
### Confirmado con datos reales
- El esquema JSON de la API del BCRP quedó confirmado con una respuesta real (series `PN01288PM` y `PN01289PM`, Ene.2013 a Sep.2016), guardada como prueba en `tests/fixtures/`.
- Las 4 pruebas con datos reales usan valores esperados calculados aparte con Python (variación mensual, interanual, acumulada, media móvil) y verifican el verificador de cifras con redondeo a los decimales de la serie.
### Añadido
- Cada serie expone `decimals` (campo `dec` del BCRP).
- `references/series-bcrp.md`: registro de series verificadas, con estado (vigente/descontinuada).
- Aviso en `SKILL.md` sobre series descontinuadas y años base (el IPC vigente es Dic.2021 = 100).

## [0.2.0] - 2026-11-03
### Añadido
- `scripts/verify.mjs`: verificador de cifras. Extrae los números de un informe (ignora años, fechas, códigos, URLs, referencias y la sección Fuentes) y los contrasta con la evidencia descargada, respetando el redondeo escrito y los formatos numéricos en español. Falla con código 1 si hay cifras sin respaldo.
- 8 pruebas del verificador (32 en total).

## [0.1.2] - 2026-11-03
### Cambiado
- El cliente sigue la guía oficial de la API de BCRPData: de 1 a 10 series por consulta, periodos opcionales (sin periodos = datos más recientes; un periodo = consulta de esa fecha) y el idioma solo junto a ambos periodos.
- `bcrp.mjs get` acepta fechas opcionales y `--calc` en cualquier posición.
- Confirmado con la documentación oficial: la API **no requiere clave ni suscripción**.
- Pruebas de URL basadas en los ejemplos oficiales (24 pruebas).

## [0.1.1] - 2026-11-03
### Seguridad
- El cliente del BCRP valida fechas e idioma (antes solo los códigos) para impedir inyectar rutas o parámetros en la URL.
- `SKILL.md` indica tratar el contenido descargado como datos y no como instrucciones (inyección de prompts).
