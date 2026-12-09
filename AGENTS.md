# Kiosco App · frontend

Brian define el comportamiento y decide el merge. El issue aprobado registra alcance, aceptación y evidencia del cambio. Las decisiones permanentes de negocio, permisos, datos y arquitectura siguen vigentes. Ante un conflicto o una ampliación de alcance, registrá la decisión pendiente para Brian. Una dependencia nueva requiere una decisión explícita.

El backend decide las reglas de negocio. Usá api<T>() y el proxy /api/backend/[...path], conservá la cookie httpOnly. Verificá rutas y permisos en ../backend/internal/bootstrap/router.go. Usá el UI kit y sus tokens, diseño mobile-first desde 320 px y los checklists de ai/skills/ux-ui-supervisor/checklists para accesibilidad, teclado y viewports. Conservá carrito y foco ante una confirmación ambigua.

Ejecutá npm test y npm run lint. Sumá npm run build cuando cambien tipos, page.tsx o route.ts. Para una interacción visible probá el recorrido, los estados de error y el foco con datos de prueba. Usá Playwright o Chrome MCP si están disponibles y el criterio requiere navegador.

## Contexto antes de implementar

1. Leé [Componentes y recorridos](ai/context/componentes.md) en la sección del cambio. Seguí la ruta, la vista, la función de `src/lib` y el consumidor afectado.
2. Si cambia el intercambio con Go, contrastá el [contrato HTTP](ai/context/api-contract.md) y la [coordinación entre repos](ai/context/backend-coordination.md) con el router y el caso de uso de backend.
3. Aplicá [Gitflow](ai/context/gitflow.md). En cada PR indicá qué guías revisaste y actualizá en ese mismo diff los recorridos, permisos, contratos o pruebas que cambien.

## Flujo de Codex

- [Revisar el alcance del issue](.agents/skills/kiosco-ui-revisar-issue/SKILL.md)

- [kiosco-ui-preparar-issue](.agents/skills/kiosco-ui-preparar-issue/SKILL.md)
- [kiosco-ui-implementar-issue](.agents/skills/kiosco-ui-implementar-issue/SKILL.md)
- [kiosco-ui-revisar-pr](.agents/skills/kiosco-ui-revisar-pr/SKILL.md)
- [kiosco-ui-verificar-produccion](.agents/skills/kiosco-ui-verificar-produccion/SKILL.md)

Consultá ai/context según el área afectada y el código para confirmar el comportamiento actual. Para trabajo en curso trasladá al issue sus decisiones y criterios pendientes antes de retomarlo. El historial de especificaciones conserva reglas de producto y evidencia anterior. Los procedimientos anteriores de roles, escritura, sincronización y archivo quedan reemplazados para Codex por los skills de arriba.
