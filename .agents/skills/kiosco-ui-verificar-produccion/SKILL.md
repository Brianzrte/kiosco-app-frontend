---
name: kiosco-ui-verificar-produccion
description: Evaluar el cierre de un issue después del despliegue de Kiosco.
---

Confirmá la versión de cada componente afectado y las migraciones requeridas. Cuando estén activos iniciá una ventana de cinco minutos y corré la prueba focalizada con datos autorizados. Al terminar consultá una vez los logs requeridos de Vercel, Railway o Supabase. Correlacioná versión, ruta, errores y horario. Si los logs están atrasados, reconsultá la misma ventana. Una versión reemplazada, fuente incompleta o fallo relacionado deja el issue abierto. Entregá evidencia y recomendación de cierre. En el piloto Brian contrasta el veredicto antes de habilitar cierres automáticos.
