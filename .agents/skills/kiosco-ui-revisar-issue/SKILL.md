---
name: kiosco-ui-revisar-issue
description: Revisar el alcance técnico de un pedido de Kiosco antes de autorizar su implementación.
---

Leé el issue abierto, el código afectado y las reglas vigentes. Contrastá el ejemplo con el comportamiento actual. Para cambios entre repos registrá contrato, versiones compatibles y orden de despliegue. Si caja, datos o permisos requieren una decisión de producto, devolvé la pregunta a Brian.

Entregá el veredicto con motivos y criterios verificables. Para el piloto, un colaborador humano con acceso al repo registra la revisión favorable comentando `/kiosco listo HASH`. Brian registra su intención con `/kiosco implementar HASH`. Ambos usan el hash del título y cuerpo vigentes, visible en el resumen de la Action o ejecutando `python3 scripts/ai/issue-status.py Brianzrte/kiosco-app-frontend NUMERO`. Un cambio de alcance requiere revisar el contenido nuevo. Ante un bloqueo posterior, cerrar temporalmente el pedido o retirar la aprobación editando o borrando su comentario. La revisión automática con identidad propia queda para una siguiente etapa.
