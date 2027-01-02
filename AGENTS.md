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
- Confirmaciones: las acciones de estado final (completar) usan un modal propio accesible (`ConfirmModal`: `role="dialog"`, `aria-modal`, Escape/backdrop, foco inicial y retorno, tokens semánticos e iconos `lucide-react`), orquestado desde `App`; solo se escribe en BD tras confirmación positiva. La eliminación conserva `window.confirm` por ahora.
- Estado `completed`: la card se atenúa por completo (`opacity-50`, sin ocultarla ni añadir columnas), derivado de `status`, en ambas vistas (Hoy y Semana); se mantienen activos Editar y Eliminar. El botón de completar está disponible en ambas vistas.
- Contadores de actividades: se muestran como badge/pill numérico y cuentan solo `pending | in_progress`, excluyendo `completed`.
- Recordatorios: no se disparan para actividades con `status === 'completed'`; al completar se retiran también los avisos visuales ya mostrados de esa actividad.
- IDs: UUID v4 generados en cliente (`crypto.randomUUID()` con fallback).
- UI: usar clases Tailwind + tokens semánticos (`bg-surface`, `text-ink`, `text-ink-inverse`, `text-accent`, `status-*`, `priority-*`, `notice-*`, `bg-backdrop`, etc.). Reutilizar las utilidades `focus-ring` y `modal-panel` definidas en `global.css` en lugar de repetir anillos de foco o animaciones. No agregar CSS modules nuevos para componentes migrados; evitar estilos duplicados.
- Iconos UI: usar `lucide-react` (consistentes, tamaño/stroke uniforme). No emojis/SVG sueltos para iconografía de interfaz.
- Móvil primero: objetivos táctiles ≥44px (`size-11`/`h-11`), campos de formulario a `text-base` en móvil (evita el auto-zoom de iOS), `viewport-fit=cover` con safe areas `env()`, títulos fluidos con `text-balance` y sin desbordamiento horizontal de la página; la vista semanal usa carrusel horizontal con snap, una diapositiva por día al ancho completo del contenedor y cards `flush` (sin borde ni radio propios, separadas por divisores) alineadas con el resto de la vista.
- Paleta: azul `#2457d6` (claro) / `#5b93ff` (oscuro) con superficies azuladas de tres niveles (`bg`, `surface`, `surface-muted`) y tokens semánticos en `global.css`; todo par de texto/fondo cumple ≥4.5:1 en ambos temas.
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
