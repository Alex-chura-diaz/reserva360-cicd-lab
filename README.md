# Reserva360 Mini — proyecto base para laboratorio CI/CD

## Qué incluye este proyecto
- Aplicación web con interfaz de usuario (UI).
- API REST con endpoints de salud, consulta de habitaciones y creación de reservas.
- Lógica de negocio separada.
- Pruebas unitarias con Node.js Test Runner.
- Pruebas de API con Supertest.
- Pruebas UI/E2E con Playwright.
- Script de build que prepara los archivos estáticos en `dist/`.

## Qué NO incluye
El workflow de GitHub Actions **no está creado intencionalmente**. Es el producto que construirás durante el laboratorio.

## Requisitos
- Node.js 22 o superior
- npm
- Git
- Cuenta GitHub y un repositorio al que puedas hacer push

## Preparación local (antes del laboratorio)
```bash
npm install
npx playwright install chromium
npm run build
npm run test:unit
npm run test:api
npm run test:ui
```

Si las tres suites pasan, el proyecto está listo para integrarse en CI/CD.
Para iniciar la aplicación manualmente:
```bash
npm start
```
Abrir `http://localhost:3000`.

## Scripts disponibles
| Script | Propósito |
|---|---|
| `npm run build` | Genera `dist/` a partir de `public/` |
| `npm run test:unit` | Ejecuta pruebas unitarias |
| `npm run test:api` | Ejecuta pruebas de API |
| `npm run test:ui` | Ejecuta pruebas UI/E2E con Playwright |
| `npm start` | Inicia la aplicación |

## Estructura
- `src/domain/booking.js`: reglas de negocio y cálculo del total.
- `src/app.js`: definición de endpoints REST y publicación de la UI.
- `src/server.js`: arranque del servidor.
- `public/`: interfaz web.
- `tests/unit/`: pruebas unitarias.
- `tests/api/`: pruebas de API.
- `tests/ui/`: pruebas E2E.
- `scripts/build.js`: proceso de build.
- `playwright.config.js`: configuración de Playwright y servidor web para E2E.

## Alcance didáctico
El inventario es estático y las reservas se mantienen en memoria. No es una aplicación productiva. El objetivo es aprender a automatizar el flujo build-test-deploy.
