# AGENTS.md — Organizador de Tiempo (PWA)

## Propósito
PWA local-first para organizar el tiempo diario y actividades. Sin backend, sin auth, sin sincronización en v1.

## Stack (decisión cerrada)
- **Framework:** React 18 + TypeScript (estricto) + Vite.
- **PWA:** `vite-plugin-pwa` (manifest, iconos, service worker, flujo de instalación/offline).
- **Persistencia SQL local:** `sql.js` (SQLite en navegador/WASM) con persistencia de snapshot en IndexedDB. Capa de repositorio/adapter para poder cambiar el motor SQL sin reescribir la UI.
- **Recordatorios:** Notification API del navegador + fallback visual en la app. Sin push server en v1.
- **Estilos/UI:** Tailwind CSS v4 (integrado con `@tailwindcss/vite`) + tokens semánticos en `src/styles/global.css` (`@theme`). Iconos: `lucide-react`. Sin librerías pesadas de componentes.
- **Tema:** claro/oscuro mediante atributo `data-theme` en `<html>` (persistido en localStorage; por defecto respeta `prefers-color-scheme`). Tailwind dark variant vinculada a `data-theme`.

## Estructura
```
src/
  db/            # inicialización SQLite, migraciones, persistencia IndexedDB
  repositories/  # CRUD y consultas (única capa que habla SQL)
  types/         # tipos de dominio y DTOs
  components/    # componentes UI reutilizables
  pages/         # vistas (Hoy, Calendario/Semana)
  hooks/         # hooks de estado/orquestación
  utils/         # utilidades puras (fechas, recurrencia, ids)
  styles/        # estilos globales y tokens de tema (Tailwind + tokens)
  test/          # setup de pruebas
public/          # iconos estáticos PWA
```

## Convenciones
- TypeScript `strict: true`; **no `any` innecesario**.
- La UI **no ejecuta SQL directo**: solo usa `repositories/`.
- Fechas/horas en formato ISO local-friendly:
  - `date`: `YYYY-MM-DD`
  - `start_time` / `end_time`: `HH:mm` (24h)
- Estados de actividad: `pending | in_progress | completed`.
- Prioridad: `low | medium | high`.
- `description`: texto libre opcional (máx. 500), por defecto `''`.
- Recurrencia simple v1: `none | daily | weekly` (documentada en código y migración); no se expone en el formulario de creación/edición.
- IDs: UUID v4 generados en cliente (`crypto.randomUUID()` con fallback).
- UI: usar clases Tailwind + tokens semánticos (`bg-surface`, `text-ink`, `text-accent`, `status-*`, `priority-*`, etc.). No agregar CSS modules nuevos para componentes migrados; evitar estilos duplicados.
- Iconos UI: usar `lucide-react` (consistentes, tamaño/stroke uniforme). No emojis/SVG sueltos para iconografía de interfaz.
- Cambios pequeños y verificables por hito.

## Comandos
> Nota: en este entorno PowerShell puede bloquear `npm.ps1`. Usar `cmd /c npm ...` o `npm.cmd`.

- Instalar dependencias: `cmd /c npm install`
- Desarrollo: `cmd /c npm run dev`
- Build producción: `cmd /c npm run build`
- Preview build: `cmd /c npm run preview`
- Pruebas unitarias: `cmd /c npm run test`
- Lint tipos (typecheck): `cmd /c npm run typecheck`

## Verificación por hito
- **Hito 1:** `cmd /c npm run typecheck` y `cmd /c npm run build` (scaffold + PWA).
- **Hito 2:** `cmd /c npm run test` (repositorio/migraciones) + `cmd /c npm run typecheck`.
- **Hito 3:** `cmd /c npm run build` (UI integrada).
- **Hito 4:** `cmd /c npm run test` y `cmd /c npm run build` (cierre).

## Fuera de alcance v1
Cuentas, nube/sync, IA, APK nativa, push con servidor, widgets complejos.
