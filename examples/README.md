# Ejemplo real de punta a punta

`informe-coyuntura-octubre-2026.md` se generó con el propio skill a partir de datos reales de la API pública del BCRP (consultados el 2026-11-28). Los archivos de `evidencia/` son las respuestas de `bcrp.mjs` (con su cita: URL y fecha de consulta) en las que se basa cada cifra.

Para repetir la verificación:

```bash
node skills/yupana-peru/scripts/verify.mjs examples/informe-coyuntura-octubre-2026.md \
  examples/evidencia/ipc12m.json examples/evidencia/ipcm.json examples/evidencia/core12m.json \
  examples/evidencia/tc.json examples/evidencia/tasa.json
```

Resultado esperado: `18/18 cifras verificadas`. Si cambias una cifra del informe, el comando la marca con `??` y termina con error.

Los datos pertenecen al BCRP; se incluyen solo las pocas observaciones necesarias para el ejemplo, con su fuente. Revisa las condiciones de uso de BCRPData antes de redistribuir más datos.
