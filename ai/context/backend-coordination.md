# Coordinación con backend

El issue compartido identifica los dos repositorios y sus despliegues independientes.

## El backend es la fuente de las reglas de negocio

El frontend **refleja** decisiones; no las toma. Todo lo que sea una regla —
qué transiciones de estado son válidas, quién puede devolver qué, cómo se
calcula un total, qué cuenta como "hoy"— pertenece al backend, se valida ahí y
llega a la UI como datos o como un `{ message }` de error.

Consecuencias prácticas:

- El error se muestra tal como vino. No se traduce, no se reinterpreta.
- No se agregan validaciones de cliente que el backend no impone. Sí se pueden
  evitar llamadas obviamente inválidas (campo vacío) como ayuda de UX.
- No se recalculan agregados en el navegador (ver `module-map.md`, sección
  Reports).


## Contrato y despliegue

Verificá el método y roles en ../backend/internal/bootstrap/router.go, los DTOs y el caso de uso. Si falta un endpoint, registrá en el issue dependiente método, ruta, entrada, resultado, errores y rol, y vinculá el issue backend. Implementá los pasos independientes. Comprobá la versión desplegada y el contrato sobre una instancia autorizada antes de declarar desbloqueada la UI. Usá datos reales de prueba; nunca simules éxito para ocultar un contrato faltante.
