# Gitflow en Kiosco

Usamos `develop` para integrar la próxima versión y `main` para las versiones que se promueven a producción. El mismo criterio aplica a frontend y backend. El estado de producción se comprueba en el proveedor con el SHA activo. Si un despliegue falla o se revierte, el commit en `main` por sí solo no demuestra qué versión sirve tráfico.

| Trabajo | Rama | Sale de | Destino del PR |
|---|---|---|---|
| Funcionalidad | `feature/<issue>-<descripcion>` | `origin/develop` | `develop` |
| Corrección regular | `fix/<issue>-<descripcion>` | `origin/develop` | `develop` |
| Documentación o mantenimiento | `docs/<descripcion>` o `chore/<descripcion>` | `origin/develop` | `develop` |
| Estabilización de versión | `release/<version>` | `origin/develop` | `main` y luego `develop` |
| Corrección urgente de producción | `hotfix/<issue>-<descripcion>` | `origin/main` | `main` y luego `develop` |

Usá minúsculas y guiones, e incluí el issue cuando exista. `fix/` es la convención de Kiosco para una corrección que puede esperar a la próxima versión. Las ramas de trabajo deberían contener un solo cambio revisable. Si el cambio cruza repos, usá una descripción reconocible en ambos y vinculá los PR.

## Trabajo normal

Actualizá las referencias remotas, comprobá el estado local y creá la rama desde `origin/develop`. Para un PR normal, validá contra `develop`. Incluí el issue, componentes afectados, reglas que deben seguir cumpliéndose, evidencia por criterio y documentación revisada. Actualizá las guías afectadas en ese mismo PR. Si el cambio no altera lo documentado, indicá qué guías revisaste y por qué los recorridos siguen siendo válidos.

## Release y hotfix

Creá `release/<version>` desde `origin/develop` cuando se decida qué cambios se publican. En esa rama entran correcciones, documentación y preparación de la versión. Tras la revisión de Brian, integrá a `main`, etiquetá el commit de versión con `vX.Y.Z` y reincorporá a `develop` el resultado integrado. Conservá la ascendencia de la integración en estas ramas para que Git pueda reconocer qué se publicó. Verificá el despliegue antes de recomendar el cierre de issues que dependan de producción.

Para una falla urgente en producción, sacá `hotfix/` de `origin/main`. Pasá la revisión, promovelo a `main` y etiquetá la versión correctiva. Reincorporá el resultado a `develop` y a la rama de release activa si corresponde. Comprobá que la misma regresión quede cubierta en esas líneas.

Para un release entre repos, anotá las versiones de frontend y backend que pueden coexistir, el orden de despliegue y qué comprobación habilita el paso siguiente. Si hay una migración, comprobá si la versión anterior puede seguir funcionando durante la transición.

## Adopción en los repos existentes

Compará `origin/develop` con `origin/main` en ambos repos antes del primer PR ordinario bajo esta política. Si `develop` todavía no contiene lo que ya está publicado, incorporá `main` a `develop` mediante una sincronización revisada. Si `develop` es ancestro de `main`, el avance puede ser fast-forward. Ante divergencia, revisá el diff y los conflictos antes de integrar. Conservá la historia remota.

Comprobá los checks para las bases `develop`, `main` y `release/*` cuando corresponda, y verificá la rama que usa el proveedor para publicar. Los PR hacia `develop` deben poder validarse sin que eso promueva tráfico a producción.

Referencias: [modelo original de Vincent Driessen](https://nvie.com/posts/a-successful-git-branching-model/) y [guía de Gitflow de Atlassian](https://www.atlassian.com/git/tutorials/comparing-workflows/gitflow-workflow/).
