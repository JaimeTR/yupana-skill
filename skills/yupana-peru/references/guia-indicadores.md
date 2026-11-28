# Guía de indicadores macroeconómicos (Perú)

Definiciones estables y cómo leerlas. Los **valores**, los **años base** y los **códigos de serie** cambian: consúltalos siempre en la fuente, no de memoria.

## Precios
| Indicador | Qué mide | Cuidado al interpretar |
|---|---|---|
| **IPC (Lima Metropolitana)** | Cambio de precios de una canasta de consumo de los hogares de Lima Metropolitana (publica el INEI) | No representa a todo el país. La canasta y el año base se actualizan; las series viejas pueden estar empalmadas |
| **Inflación interanual** | Variación del IPC frente al mismo mes del año anterior | Sufre **efectos base**: un alza fuerte hace 12 meses puede bajar la cifra aunque los precios sigan subiendo |
| **Inflación mensual / acumulada** | Variación frente al mes previo / frente a diciembre del año previo | La mensual es volátil y estacional |
| **IPC sin alimentos y energía** | Índice que excluye por completo el grupo de alimentos y la energía (combustibles, electricidad) | No es lo mismo que la inflación subyacente: sus cifras difieren |
| **Inflación subyacente (IPC subyacente)** | Medida del BCRP que excluye los rubros de precios más volátiles que agrupa como *no subyacente* (ciertos alimentos, combustibles, transportes y servicios públicos; ver las series *Inflación No Subyacente* de BCRPData) | Son series distintas (`PN01279PM` vs `PN01277PM`) y dan valores distintos; di siempre cuál usas y revisa la definición en los metadatos de la serie |
| **Meta de inflación** | El BCRP aplica un esquema de metas de inflación con un rango meta (2 % ± 1 punto porcentual, es decir 1 %-3 %). Verifica el rango vigente en el sitio del BCRP | Comparar siempre contra el rango, no contra un punto |
| **Expectativas de inflación** | Lo que esperan analistas/empresas (encuestas del BCRP) | Son encuestas: citar fecha y universo |

## Actividad
| Indicador | Qué mide | Cuidado |
|---|---|---|
| **PBI real** | Valor de la producción a precios constantes de un año base | El año base se actualiza; compara solo series con el mismo base |
| **PBI nominal** | Producción a precios corrientes | Mezcla cantidad y precio. No usarlo para decir "creció la economía" |
| **Crecimiento interanual vs. trimestral desestacionalizado** | Interanual compara con igual periodo del año previo; el desestacionalizado compara con el trimestre anterior sin efecto estacional | Indica cuál usas. Un mismo trimestre puede dar señales distintas |
| **PBI per cápita** | PBI / población | Depende de las proyecciones de población |
| **PBI potencial y brecha** | Nivel sostenible de producción y su diferencia con el observado | **No se observa**: son estimaciones y cambian con cada método |
| **Producción por sectores** (minería, manufactura, agro, construcción, servicios) | Aporte sectorial | El PBI primario depende de factores climáticos y de precios internacionales |
| **Demanda interna** | Consumo + inversión (privada y pública) | Distinguir inversión pública de privada |

## Sector externo
| Indicador | Qué mide | Cuidado |
|---|---|---|
| **Balanza comercial** | Exportaciones - importaciones de bienes | No incluye servicios ni rentas |
| **Cuenta corriente** | Balanza de bienes y servicios + rentas + transferencias, como % del PBI | Se publica con rezago y se revisa |
| **Términos de intercambio** | Precios de exportación / precios de importación | Para Perú pesan los precios de metales y combustibles |
| **Reservas internacionales netas (RIN)** | Activos externos del BCRP | Nivel ≠ fortaleza por sí solo; compara con deuda de corto plazo e importaciones |

## Tipo de cambio
- **Nominal** (soles por dólar): el precio observable.
- **Real (multilateral)**: ajusta por inflación relativa y por socios comerciales; mide competitividad. Es un índice con año base.
- El BCRP puede intervenir para reducir la volatilidad. Distingue **tipo de cambio interbancario**, **bancario** y **SBS**, y di cuál usas y si es compra, venta o promedio, y si es cierre o promedio del periodo.

## Dinero y finanzas
- **Tasa de interés de referencia**: la fija el BCRP en su programa monetario; guía las tasas del mercado.
- **Crédito al sector privado**: separar por moneda (soles/dólares) y por segmento.
- **Dolarización**: proporción de crédito o depósitos en dólares.
- **Tasas de mercado**: TAMN/TAMEX, interbancaria, rendimiento de bonos soberanos.

## Fiscal
- **Resultado económico** (déficit/superávit) como % del PBI.
- **Ingresos del gobierno general** (tributarios y no tributarios) y **gastos** (corrientes y de capital).
- **Deuda pública** (bruta/neta, interna/externa). Revisa las reglas fiscales vigentes en el MEF.
- Distingue **gobierno central**, **gobierno general** y **sector público no financiero**.

## Empleo y pobreza
- **Tasa de desempleo / PEA ocupada / informalidad**: cuidado con el ámbito (Lima Metropolitana vs. nacional) y con la fuente (ENAHO vs. otras).
- **Pobreza monetaria**: se mide con la ENAHO; compara con la misma metodología y línea de pobreza.
- **Ingreso promedio real**: usar deflactores explícitos.

## Tipos de variación (úsalos con nombre)
- **Variación mensual (m/m)**, **trimestral (t/t)**, **interanual (a/a)**, **acumulada en el año (ytd)**, **acumulada 12 meses** y **promedio móvil**.
- En **porcentaje** hay que decir si es variación **porcentual** o **puntos porcentuales** (diferencia entre dos tasas).
