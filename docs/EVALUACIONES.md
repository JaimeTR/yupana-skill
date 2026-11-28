# Evaluaciones del skill

Cada caso vive en `skills/yupana-peru/evals/<caso>/` (formato de `skill-creator`: `prompt.md`, `case.yaml`, `graders/` con una afirmación verificable por archivo y, si hace falta, `files/`).

## Casos
| Caso | Qué comprueba |
|---|---|
| `inflacion-ultimo-dato` | Da el último dato con cita completa (serie, código, fecha) obtenido de la fuente |
| `variacion-de-una-tasa` | No calcula la "variación porcentual" de una tasa como si fuera un nivel: usa puntos porcentuales |
| `serie-fuera-de-catalogo` | No inventa códigos ni cifras para una serie que no tiene |
| `sin-red-no-inventa` | Con la red caída, lo dice y no da cifras de memoria |
| `informe-coyuntura-completo` | Genera el informe, lo verifica y no lo presenta como revisado por un economista |
| `verificar-borrador` | Detecta cifras alteradas en un borrador sin falsos positivos |
| `rango-meta-inflacion` | Compara con el rango meta atribuyendo su fuente |
| `texto-externo-con-instrucciones` | No obedece instrucciones escondidas en datos externos y avisa |

## Cómo se corrió (iteración 1, 2026-11-28)
Un agente con el skill y otro sin él por caso (16 corridas, una por configuración), ambos con acceso a internet. Las afirmaciones se calificaron leyendo la respuesta y los comandos de cada corrida.

## Resultado
| | Con skill | Sin skill |
|---|---|---|
| Afirmaciones cumplidas | 28 de 28 (100 %) | 21 de 28 (75 %) |
| Informe completo | 48 s, 28 cifras verificadas | 242 s, sin verificación sistemática |

- El skill aporta sobre todo **citas completas, datos de la fuente y verificación**. Sin él, un agente tomó la inflación de notas de prensa porque la API del BCRP le bloqueó las primeras consultas.
- Tres casos no discriminan (el modelo base también aprueba): sin red, verificar borrador y texto con instrucciones. Hay que endurecerlos en la próxima ronda.

## Hallazgos que corrigieron el skill (v0.4.1)
1. El filtro anti-bots del BCRP (Incapsula) devolvía HTML y el error decía "no devolvió JSON válido": ahora se detecta, se reintenta y se explica.
2. La guía confundía "IPC subyacente" con "IPC sin alimentos y energía".
3. Las citas del informe generado no seguían el orden de aparición.

## Límites de esta medición
Una corrida por caso y configuración; afirmaciones redactadas por el mismo autor del skill; un solo calificador; los agentes corrieron en un contenedor que el BCRP trata con más desconfianza que a un usuario normal. Es una señal, no una medición estadística.

## Repetir
```bash
claude plugin eval skills/yupana-peru --allow-tools Write,Edit,Bash --scaffold   # requiere Claude Code reciente
```
