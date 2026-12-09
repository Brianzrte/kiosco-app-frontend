---
name: kiosco-ui-revisar-pr
description: Evaluar de manera independiente un PR de Kiosco contra el issue y el commit presentado.
---

Revisá el diff y los resultados del build y pruebas oficiales sobre el SHA publicado. Contrastá cada criterio con evidencia y comprobá si la regresión detecta el fallo previo. Señalá qué comportamiento se rompe, dónde y cómo reproducirlo. Separá sugerencias de bloqueantes. Emití un veredicto con SHA, criterios pendientes y decisiones para Brian. Un nuevo push requiere revisar el nuevo SHA. Confirmá que el nombre y la base de la rama sigan `ai/context/gitflow.md`. Revisá qué guías de `AGENTS.md` consultó el PR y que el diff actualice las afectadas. Si falta documentar un cambio de contrato, regla de negocio o recorrido, incluilo en el veredicto. Brian decide el merge.
