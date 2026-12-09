---
name: kiosco-ui-implementar-issue
description: Implementar un issue aprobado de Kiosco en este repositorio y probar sus criterios.
---

Leé el issue y su revisión aprobada. Revisá git status y aislá el trabajo previo. Elegí un recorrido verificable. Para un bug reproducí primero el fallo cuando sea posible. Conservá los datos entre intentos si probás reintentos. Corregí la causa y repetí los casos afectados sobre el commit final.

El backend decide las reglas de negocio. Usá api<T>() y el proxy /api/backend/[...path], conservá la cookie httpOnly. Verificá rutas y permisos en ../backend/internal/bootstrap/router.go. Usá el UI kit y sus tokens, diseño mobile-first desde 320 px y los checklists de ai/skills/ux-ui-supervisor/checklists para accesibilidad, teclado y viewports. Conservá carrito y foco ante una confirmación ambigua.

Ejecutá npm test y npm run lint. Sumá npm run build cuando cambien tipos, page.tsx o route.ts. Para una interacción visible probá el recorrido, los estados de error y el foco con datos de prueba. Usá Playwright o Chrome MCP si están disponibles y el criterio requiere navegador.

Entregá por criterio el resultado esperado, observado, comando o recorrido, evidencia y SHA. Indicá pruebas omitidas, saltadas o bloqueadas. Vinculá el issue al PR sin cierre automático al merge.

Antes de editar ejecutá `python3 scripts/ai/issue-status.py Brianzrte/kiosco-app-frontend NUMERO --require-ready` sustituyendo NUMERO. Requiere gh autenticado con lectura de issues. Si falla, queda pendiente. Revalidá antes de entregar el PR e indicá el hash aprobado junto al SHA probado. Si existe un PR del mismo pedido, retomalo.
