# Informe del laboratorio: Construcción de un pipeline CI/CD

## 1. Datos generales

- **Proyecto:** Reserva360 Mini
- **Actividad:** Laboratorio práctico de construcción de un pipeline CI/CD
- **Módulo:** 5 – Testing de regresión e integración continua
- **Repositorio:** https://github.com/Alex-chura-diaz/reserva360-cicd-lab
- **Workflow:** `.github/workflows/cicd.yml`
- **Rama principal:** `main`

## 2. Objetivo

Implementar un pipeline de Integración Continua y Entrega Continua (CI/CD) mediante GitHub Actions para automatizar la construcción de la aplicación, ejecutar pruebas unitarias, pruebas de API y pruebas UI/E2E, y establecer una barrera de calidad antes de permitir un despliegue.

El flujo implementado sigue esta estructura:

Git event → Build → (Unit tests + API tests) → UI/E2E → Quality Gate → Deploy.

## 3. Configuración del pipeline

Se creó el archivo `.github/workflows/cicd.yml`.

El workflow se ejecuta ante:
- Pull Requests dirigidos a `main`.
- Push realizados a `main`.
- Ejecución manual mediante `workflow_dispatch`.

Se definieron los siguientes trabajos:

| Job | Función |
|---|---|
| Build application | Instala dependencias y construye la aplicación. |
| Unit tests | Ejecuta las pruebas unitarias. |
| API tests | Ejecuta las pruebas de endpoints y respuestas HTTP. |
| UI E2E tests | Ejecuta las pruebas de interfaz mediante Playwright. |
| Deploy to Render | Contiene la solicitud de despliegue condicionada a que todas las validaciones pasen y el evento sea un push a `main`. |

### 3.1 Dependencias y paralelismo

- `unit-tests` y `api-tests` dependen de `build`.
- Las pruebas unitarias y de API no dependen entre sí, por lo que pueden ejecutarse en paralelo.
- `ui-tests` depende de ambos trabajos.
- El job de UI descarga el artefacto `reserva360-build`, que contiene el directorio `dist/`.
- `deploy` depende de todos los trabajos anteriores y solo se habilita para eventos push a `main`.

Esta estructura permite detener las etapas posteriores cuando una validación falla.

## 4. Primera ejecución exitosa

Se publicó el workflow en GitHub y se comprobó su ejecución desde la pestaña Actions.

La segunda ejecución del pipeline terminó correctamente, con una duración aproximada de 1 minuto y 34 segundos. Se observaron los trabajos de construcción, pruebas unitarias, pruebas API, pruebas UI/E2E y la etapa de Deploy.

Durante esta validación también se corrigió la configuración del job UI para descargar el artefacto de build. Esto fue necesario porque cada job utiliza un runner limpio y no dispone automáticamente de los archivos generados por otro job.

**Importante sobre Render:** no se configuró el secreto `RENDER_DEPLOY_HOOK`. Por ese motivo, el workflow muestra un aviso y omite la solicitud real de despliegue, terminando ese paso con código exitoso. Por tanto, la ejecución valida el pipeline, pero no demuestra que una aplicación haya sido desplegada y comprobada en Render.

## 5. Experimento de Quality Gate

Para comprobar el comportamiento de la barrera de calidad se realizó un experimento controlado en una rama independiente, sin introducir el cambio defectuoso en `main`.

### 5.1 Preparación del experimento

Se creó la rama:

`experimento-fallo`

En el archivo `src/domain/booking.js` se modificó temporalmente el cálculo del importe total, agregando 10 unidades al resultado.

La modificación permitió comprobar si las pruebas detectaban un resultado incorrecto.

### 5.2 Resultado de las pruebas locales

Se ejecutó:

`npm run test:unit`

Resultado obtenido:

- Pruebas ejecutadas: 5.
- Pruebas aprobadas: 3.
- Pruebas fallidas: 2.

Los fallos mostraron diferencias entre los importes esperados y los obtenidos:

- `250 !== 240`
- `110 !== 100`

Esto confirmó que las pruebas unitarias detectaron el error introducido intencionalmente.

### 5.3 Pull Request con el fallo

Se publicó la rama `experimento-fallo` y se abrió el Pull Request número 1:

https://github.com/Alex-chura-diaz/reserva360-cicd-lab/pull/1

En la ejecución del Pull Request se observó el fallo de las validaciones afectadas y el bloqueo de las etapas posteriores, especialmente UI/E2E y Deploy.

El experimento permitió observar que un cambio que no supera las pruebas no debe avanzar hacia las etapas posteriores del pipeline.

## 6. Reversión y recuperación

Después de recopilar las evidencias del fallo controlado, se revirtió el cambio mediante:

`git revert --no-edit HEAD`

Se generó el commit:

`fd12672 Revert "test: provocar fallo controlado en calculo de total"`

Luego se ejecutaron nuevamente las pruebas unitarias en local.

Resultado:
- Pruebas ejecutadas: 5.
- Aprobadas: 5.
- Fallidas: 0.

Se publicó la reversión en la rama `experimento-fallo`. El Pull Request volvió a ejecutar sus validaciones y se confirmó que los checks finalizaron correctamente.

Finalmente, el Pull Request número 1 se cerró sin fusionarlo. La rama principal permaneció protegida de la modificación experimental.

## 7. Estado final del repositorio

Se regresó a la rama `main` mediante:

`git checkout main`

Se verificó el estado con:

`git status -sb`

Resultado:

`## main...origin/main`

Esto confirma que la rama principal estaba sincronizada con el repositorio remoto y sin cambios pendientes en el momento de la comprobación.

## 8. Respuestas a las preguntas de análisis

### 8.1 ¿Por qué build es una dependencia de los jobs de pruebas?

Porque permite comprobar primero que la aplicación puede construirse correctamente. Además, genera el artefacto `dist/`, que se conserva y se descarga en el job de UI. De esta manera, las etapas posteriores trabajan sobre una construcción válida.

### 8.2 ¿Por qué unit-tests y api-tests pueden ejecutarse en paralelo?

Porque comprueban aspectos diferentes y son independientes entre sí. Las pruebas unitarias verifican reglas de negocio, mientras que las pruebas API comprueban endpoints, códigos HTTP y respuestas. Ambas pueden comenzar después de que termine correctamente el build, sin esperar una a la otra.

### 8.3 ¿Qué ocurriría si ui-tests dependiera únicamente de build?

Las pruebas de interfaz podrían comenzar antes de conocer el resultado de las pruebas unitarias y API. Esto permitiría gastar recursos en una etapa posterior aunque alguna validación anterior ya hubiera detectado un problema. También debilitaría el orden de control definido para el pipeline.

### 8.4 ¿Qué diferencia existe entre que el Deploy Hook acepte una solicitud y que el despliegue esté completamente verificado?

Que Render acepte una solicitud solo confirma que recibió la petición de despliegue. No demuestra que la aplicación haya terminado de construirse, que esté funcionando correctamente ni que sus servicios estén saludables. Para verificarlo se debe añadir una comprobación posterior al despliegue, por ejemplo un smoke test contra `/api/health`.

En esta práctica no se configuró el secreto `RENDER_DEPLOY_HOOK`, por lo que no se realizó un despliegue real.

### 8.5 ¿Qué controles adicionales incorporarías en un pipeline productivo?

Incorporaría:

- Análisis estático de seguridad (SAST).
- Escaneo de vulnerabilidades de dependencias.
- Medición y umbrales mínimos de cobertura.
- Pruebas de contrato entre servicios.
- Pruebas de rendimiento.
- Smoke tests posteriores al despliegue.
- Aprobación manual para producción.
- Estrategia de rollback para recuperar una versión estable.

## 9. Conclusión

La implementación del pipeline CI/CD permitió automatizar la construcción de Reserva360 y organizar las pruebas en etapas relacionadas mediante dependencias.

El experimento de fallo controlado demostró la utilidad del Quality Gate: al introducir un error en la lógica de negocio, las pruebas lo detectaron y las etapas posteriores quedaron bloqueadas. Después de revertir el cambio, las pruebas locales volvieron a pasar y los checks del Pull Request finalizaron correctamente.

El principal riesgo que evita este pipeline es integrar o avanzar con cambios que no han superado las validaciones automatizadas. Antes de utilizarlo en producción, sería necesario reforzar la seguridad, incorporar controles adicionales y verificar la salud de la aplicación después de un despliegue real.

## 10. Registro de evidencias

Las capturas deben incorporarse en la carpeta `docs/evidencias/`. Los nombres siguientes son identificadores propuestos para organizar las imágenes; deben coincidir con los archivos reales al incorporarlos.

| Identificador | Evidencia | Archivo |
|---|---|---|
| EV-01 | Workflow CI/CD creado | Pendiente de incorporar |
| EV-02 | Ejecución exitosa del pipeline | Pendiente de incorporar |
| EV-03 | Grafo de jobs y paralelismo | Pendiente de incorporar |
| EV-04 | Aviso de omisión del despliegue real a Render | Pendiente de incorporar |
| EV-05 | Pruebas unitarias locales con fallo controlado | Pendiente de incorporar |
| EV-06 | Pull Request con checks fallidos | Pendiente de incorporar |
| EV-07 | Grafo del pipeline con el fallo controlado | Pendiente de incorporar |
| EV-08 | Log del job de pruebas fallidas | Pendiente de incorporar |
| EV-09 | Reversión del cambio experimental | Pendiente de incorporar |
| EV-10 | Pruebas unitarias locales después de la reversión | Pendiente de incorporar |
| EV-11 | Pull Request con checks corregidos | Pendiente de incorporar |
| EV-12 | Estado final de la rama main | Pendiente de incorporar |

---

**Fin del informe.**
