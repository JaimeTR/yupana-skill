# Series del BCRP verificadas

Catálogo de **34 series** comprobadas contra la API pública de BCRPData (existen, responden y el nombre coincide con los metadatos oficiales). Se genera con `tools/build-catalog.mjs` a partir de la descarga oficial de metadatos (https://estadisticas.bcrp.gob.pe/estadisticas/series/metadata) y de `tools/catalog-selection.json`. El skill lo usa con `bcrp.mjs search <palabras>`.

> **Último dato observado** = último periodo con valor devuelto por la API al verificar. Es más fiable que la columna "Fecha de fin" de los metadatos oficiales, que a veces va por detrás del dato real.

| Código | Serie (grupo — nombre) | Frecuencia | Decimales | Tipo | Último dato | Verificada |
|---|---|---|---|---|---|---|
| `PN38705PM` | Índice de precios Lima Metropolitana (índice Dic.2021 = 100) — Índice de Precios al Consumidor (IPC) | Mensual | 2 | índice | Oct.2026 | 2026-11-28 |
| `PN01271PM` | Índice de precios Lima Metropolitana (var% mensual) — IPC | Mensual | 2 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PN01272PM` | Índice de precios Lima Metropolitana (var% acumulada) — IPC | Mensual | 2 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PN01273PM` | Índice de precios Lima Metropolitana (var% 12 meses) — IPC | Mensual | 2 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PN38707PM` | Índice de precios Lima Metropolitana (índice Dic.2021 = 100) — IPC Sin Alimentos y Energía | Mensual | 2 | índice | Oct.2026 | 2026-11-28 |
| `PN01277PM` | Índice de precios Lima Metropolitana (var% 12 meses) — IPC Sin Alimentos y Energía | Mensual | 2 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PN01279PM` | Índice de precios Lima Metropolitana (var% 12 meses) — IPC Subyacente | Mensual | 2 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PN01281PM` | Índice de precios Lima Metropolitana (var% 12 meses) — IPC Transables | Mensual | 2 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PN01283PM` | Índice de precios Lima Metropolitana (var% 12 meses) — IPC No Transables | Mensual | 2 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PM05197PA` | Índices fin de periodo (variación porcentual) — Índice de Precios al Consumidor (IPC) | Anual | 1 | tasa / variación | 2025 | 2026-11-28 |
| `PN01207PM` | Tipo de cambio - promedio del periodo (S/ por US$) — Interbancario - Promedio | Mensual | 3 | nivel | Oct.2026 | 2026-11-28 |
| `PN01206PM` | Tipo de cambio - promedio del periodo (S/ por US$) — Interbancario - Venta | Mensual | 3 | nivel | Oct.2026 | 2026-11-28 |
| `PN01215PM` | Tipo de cambio - fin de periodo (S/ por US$) — Interbancario - Venta | Mensual | 3 | nivel | Oct.2026 | 2026-11-28 |
| `PN01210PM` | Tipo de cambio - promedio del periodo (S/ por US$) — Bancario - Promedio | Mensual | 3 | nivel | Oct.2026 | 2026-11-28 |
| `PN01248PM` | Tipo de cambio - promedio del periodo (S/ por US$) — Promedio del Sistema Bancario - var% 12 meses | Mensual | 1 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PD04722MM` | Tasas de interés del Banco Central de Reserva — Tasa de Referencia de la Política Monetaria | Mensual | 2 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PD12301MD` | Tasas de interés — Tasa de Referencia de la Política Monetaria | Diaria | 2 | tasa / variación | 27.Nov.26 | 2026-11-28 |
| `PN07819NM` | Tasas de interés activas y pasivas promedio de las empresas bancarias en MN (términos efectivos anuales) — Tasa Interbancaria Promedio | Mensual | 1 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PN07807NM` | Tasas de interés activas y pasivas promedio de las empresas bancarias en MN (términos efectivos anuales) — Activas - TAMN | Mensual | 1 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PN07827NM` | Tasas de interés activas y pasivas promedio de las empresas bancarias en ME (términos efectivos anuales) — Activas - TAMEX | Mensual | 1 | tasa / variación | Oct.2026 | 2026-11-28 |
| `PN01728AM` | Producto bruto interno y demanda interna (variación porcentual interanual) — PBI | Mensual | 1 | tasa / variación | Sep.2026 | 2026-11-28 |
| `PN01770AM` | Producto bruto interno y demanda interna (índice 2007 = 100) — PBI | Mensual | 1 | índice | Sep.2026 | 2026-11-28 |
| `PN02507AQ` | Producto bruto interno (variación porcentual interanual) — PBI Global | Trimestral | 1 | tasa / variación | T3.26 | 2026-11-28 |
| `PN02538AQ` | Producto bruto interno por tipo de gasto (millones S/ 2007) — PBI | Trimestral | 0 | nivel | T3.26 | 2026-11-28 |
| `PN02529AQ` | Producto bruto interno por tipo de gasto (millones S/ 2007) — Demanda Interna - Consumo Privado | Trimestral | 0 | nivel | T3.26 | 2026-11-28 |
| `PN38714BM` | Balanza comercial - valores FOB (millones US$) — Exportaciones | Mensual | 0 | nivel | Sep.2026 | 2026-11-28 |
| `PN38718BM` | Balanza comercial - valores FOB (millones US$) — Importaciones | Mensual | 0 | nivel | Sep.2026 | 2026-11-28 |
| `PN38723BM` | Balanza comercial - valores FOB (millones US$) — Balanza Comercial | Mensual | 0 | nivel | Sep.2026 | 2026-11-28 |
| `PN38726BM` | Balanza comercial (variación porcentual) — Términos de Intercambio | Mensual | 1 | tasa / variación | Sep.2026 | 2026-11-28 |
| `PN00027MM` | Cuentas monetarias del Banco Central de Reserva del Perú — Reservas Internacionales Netas (millones US$) | Mensual | 0 | nivel | Oct.2026 | 2026-11-28 |
| `PN31879GM` | Puestos de trabajo e ingresos del sector formal — Puestos de trabajo del sector formal total (miles) | Mensual | 1 | nivel | Sep.2026 | 2026-11-28 |
| `PN31880GM` | Puestos de trabajo e ingresos del sector formal — Puestos de trabajo del sector formal total (var.% 12 meses) | Mensual | 1 | tasa / variación | Sep.2026 | 2026-11-28 |
| `PN02124PM` | Remuneraciones — Remuneración Mínima Vital - Nominal (S/) | Mensual | 0 | nivel | Oct.2026 | 2026-11-28 |
| `PN38658FM` | Operaciones del sector público no financiero (millones de soles diciembre 2021) — Resultado Económico | Mensual | 0 | nivel | Oct.2026 | 2026-11-28 |

## Tipos de serie
- **tasa / variación**: ya es un porcentaje o una tasa. No calcules su variación porcentual (sería la "variación de una variación"); para el cambio entre periodos usa `--calc dif` (en puntos).
- **índice**: usa `prev`, `yoy`, `ytd`.
- **nivel**: montos o precios (soles, dólares, miles). Usa `prev`, `yoy`, `ytd`.

## Series descontinuadas
Las series con "(índice 2009 = 100)" figuran como descontinuadas (terminan en 2021): por ejemplo `PN01288PM` y `PN01289PM`. Para informes actuales usa las de **Dic.2021 = 100** (por ejemplo `PN38705PM`).

## Ampliar el catálogo
1. Descarga los metadatos oficiales (CSV) y busca el código de la serie.
2. Añádelo a `tools/catalog-selection.json` con etiquetas de búsqueda.
3. Ejecuta `node tools/build-catalog.mjs <metadatos.csv>` (necesita internet) y revisa el resultado.
4. `npm test` valida la integridad del catálogo.

Con una red corporativa o un proxy, Node necesita `NODE_USE_ENV_PROXY=1` (y `NODE_EXTRA_CA_CERTS` si el proxy inspecciona TLS).
