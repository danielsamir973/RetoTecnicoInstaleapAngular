# Bitácora de Desarrollo — `ui-lib` + Rick & Morty Explorer

Esta bitácora documenta el proceso: decisiones, uso de herramientas de IA (qué se pidió, qué se aceptó y por qué, qué se modificó o rechazó) y retos con sus soluciones. El uso de IA fue constante y se declara de forma transparente.

---

## Día 1 — Entorno, workspace, Tailwind v3 y componentes base (`ui-button`, `ui-card`)

### Decisiones de diseño
- Se estructuró el workspace con `projects/ui-lib` (prefijo `ui-`) y `projects/demo-app`, de modo que la demo consuma la librería solo a través de `public-api.ts`.
- Todos los componentes son `standalone: true`, con `ChangeDetectionStrategy.OnPush` y Signals (`input()`, `output()`, `computed()`).
- En `ui-button` el tamaño `'lg'` sigue el enunciado (`'sm' | 'md' | 'lg'`).

### Uso de IA
- **Prompt (resumen):** Actuar como mentor técnico senior de Angular 17+/TypeScript estricto/Tailwind v3 para completar la prueba en 3 días, trabajando en Linux Mint y con Git/GitHub y Conventional Commits desde cero, explicando cada bloque de código y comprobando mi comprensión con preguntas. Después, configuración del workspace y creación de `<ui-button>` y `<ui-card>` con Signals y `OnPush`.
- **Qué se aceptó y por qué:** La separación `ui-lib` / `demo-app`; el uso de `computed()` para derivar clases y el bloqueo sin duplicar lógica; y la guardia en `handleClick()` que impide emitir `clicked` cuando `disabled` o `loading` son verdaderos (cumple literalmente el enunciado).
- **Qué se modificó o revisó:** Se verificaron los nombres de archivo que genera el CLI actual (sin sufijo `.component`) y que no hubiera `@Input`/`@Output` ni `any`.

### Retos y soluciones
- El workspace quedó inicialmente con la configuración de **Tailwind v4** (`@tailwindcss/postcss` y `@import 'tailwindcss'`), que el enunciado prohíbe. Se detectó más tarde y se corrigió a v3 (ver Día 3).

---

## Día 2 — `ui-select`, `ui-table` genérica y Public API

### Decisiones de diseño
- `<ui-select>` usa `model<string | null>(null)` para el enlace bidireccional `[(value)]` y `output<SelectOption>()` para emitir la opción completa.
- `<ui-table>` es genérica (`<T extends object>`): no conoce el dominio, solo renderiza columnas y emite `{ action, row }`. El padre decide qué hacer.
- Estados explícitos de la tabla: error, carga con *skeleton rows*, vacío y datos, priorizando el error.
- Se definieron interfaces `Character`, `Episode` y `Location` (sin `any`) en la demo.

### Uso de IA
- **Prompt (resumen):** Implementar `<ui-select>` y `<ui-table>` genérica con Signals API, `OnPush`, JSDoc y cero `any`, y modelos tipados para la Rick and Morty API.
- **Qué se aceptó y por qué:** `model()` para sincronizar el valor; la emisión tipada `TableAction<T>`; y el acceso seguro a propiedades de un `T` genérico sin `any`.
- **Qué se modificó o revisó:** Se comprobó que todo estuviera reexportado desde `public-api.ts` y se ajustaron nombres de archivo según el CLI.

### Retos y soluciones
- En `<ui-table>`, leer una propiedad de un tipo genérico `T` en modo estricto sin `any`: se resolvió tratando la fila como `Record<string, unknown>` al leer celdas y formateando el valor de forma controlada.

---

## Día 3 — Integración con la API, modales y estabilización

### Decisiones de diseño
- Todo el estado (recurso activo, filtro, registros, loading, error, detalle) y las peticiones HTTP viven en `ExplorerStateService` con signals; los componentes no hacen HTTP.
- Modal de detalle con `<ui-card>` y `ng-content`, con *type guards* por recurso; y modal de confirmación antes de eliminar (eliminación solo en estado local, opcional según el enunciado).
- `provideHttpClient()` y detección de cambios *zoneless*.

### Uso de IA
- **Prompt (resumen):** Crear el servicio de estado, integrar la vista principal con los modales de detalle y eliminación, y diagnosticar errores de compilación, arranque y estilos.
- **Qué se aceptó y por qué:** Mantener HTTP fuera de los componentes y derivar columnas y estados con `computed()`.
- **Qué se modificó o revisó:** Se corrigió una duplicación de `appConfig`, se ajustó el arranque *zoneless* y se alineó PostCSS con Tailwind v3.

### Retos y soluciones
- **`Can't resolve 'tailwindcss'` y `Multiple exports with the same name "appConfig"`:** se instaló `tailwindcss@^3`, se pusieron las directivas `@tailwind base/components/utilities` en `styles.css` y se unificó un único `appConfig`.
- **`NG0908` (requiere Zone.js) y `TS2882` al importar `zone.js`:** el proyecto no tiene `zone.js`; se quitó el import y se usó `provideZonelessChangeDetection()`.
- **Estilos sin aplicar y `Cannot find module '@tailwindcss/postcss'`:** `.postcssrc.json` apuntaba al plugin de Tailwind v4. Se desinstaló `@tailwindcss/postcss` y se configuró `"tailwindcss": {}` y `"autoprefixer": {}`.

---

## Día 3 (cierre) — Revisión externa, correcciones, extras y documentación

### Decisiones de diseño
- **Cancelación de peticiones:** el servicio usa un `Subject` + `switchMap`. Si el usuario cambia de recurso o página con una petición en vuelo, la anterior se cancela y no puede pisar a la nueva (condición de carrera).
- **404 = estado vacío, no error:** la API responde 404 cuando no hay resultados. El `errorMessage` queda reservado para fallos reales (sin conexión, 5xx).
- **Filtro de status quitable:** el *placeholder* de `ui-select` ahora es seleccionable y devuelve el valor a `null`.
- **Paginación** (Anterior/Siguiente con `page`, `totalPages`, `hasPrev`, `hasNext` como `computed`) y **historial de acciones** (signal con arreglo inmutable, máximo 50 entradas). Ambos se añadieron al ver un ejemplo de otro proyecto; el enunciado solo exigía los 20 primeros resultados.
- **Estado vacío ilustrado** (SVG) en `ui-table`, como pide el apartado de UX.
- **Tema Rick & Morty:** paleta `portal` y fuentes Bangers/Nunito definidas en `tailwind.config.js`; el verde genérico `emerald` se sustituyó por `portal` en toda la app.
- **Se eliminó la configuración de SSR** (`server.ts`, `express`, `@angular/ssr`, `@angular/platform-server`): venía por defecto del CLI, no era necesaria y no la podía justificar.
- `strict: true` y `strictTemplates: true` se declararon de forma explícita en `tsconfig.json`; se borró el componente de plantilla `UiLib` (no era `OnPush` y no se usaba); el selector de la demo pasó de `ui-root` a `app-root` para distinguirlo del prefijo de la librería.
- En el build de producción se desactivó el *inlining* de fuentes de Google (`optimization.fonts: false`) para que compilar no dependa de internet; las fuentes se cargan igualmente desde `index.html`.

### Uso de IA

**1. Revisión del proyecto completo**
- **Prompt:** *"ya hice prácticamente todo, aquí está el .zip del proyecto completo, dime qué le falta y cómo puedo comprobarlo según la revisión anterior que le aplique y te pase, [...]respecto al README y el DEVELOPMENT_LOG, verifícamelo y ayúdame a pulir la redacción también por favor"* (adjuntando el `.zip`).
- **Qué se aceptó y por qué:** El diagnóstico se verificó contra el código y el historial de Git: la corrección a Tailwind v3 y el trabajo del Día 3 seguían sin commit, el repositorio tenía un README por defecto, la bitácora tenía errores y un test fallaba (`app.spec.ts`).
- **Qué se modificó o rechazó:** Se tomaron como ideas, no como verdad, los extras vistos en otro proyecto (paginación, historial); se implementaron a mi manera dentro de la arquitectura existente.

**2. Contraste con la propuesta de otra IA**
- **Prompt:** Se pasó la revisión anterior a la IA con la que desarrollé los Días 1-3 y se trajo su respuesta para compararla.
- **Qué se rechazó y por qué:** Su `tsconfig.json` completo **omitía el bloque `paths`** (sin él `demo-app` no encuentra `'ui-lib'`), así que solo se añadieron `strict` y `strictTemplates`. Su README incluía un input `type` inexistente en `ui-button`, decía que `ui-card` no tenía outputs (tiene `headerClicked`) y rompía las tablas Markdown por los `|` sin escapar. Su bitácora usaba descripciones genéricas de uso de IA.
- **Qué se aceptó:** El orden de trabajo (commits pendientes → ajustes técnicos → servicio → documentación).

**3. Implementación final y verificación**
- **Prompt (resumen):** Pedí completar lo que faltaba para cumplir el enunciado (corrección del servicio, README, bitácora y pruebas) y que se comprobara que el proyecto compilara y funcionara, para poder revisarlo y entenderlo antes de entregar.
- **Qué se aceptó y por qué:** `switchMap` para cancelar peticiones viejas, el 404 como estado vacío, la paginación, el historial y las pruebas unitarias. Cada uno resuelve un punto concreto del enunciado o un riesgo real (por ejemplo, que una respuesta lenta pisara a una más reciente).
- **Qué verifiqué yo:** Antes de aplicar los cambios hice un respaldo completo del proyecto. Luego los apliqué, ejecuté `ng build`, `ng test` (30 pruebas pasando) y `ng serve demo-app` con la API real, y recorrí el flujo completo: cambio de recurso, filtro, paginación, detalle, eliminar con confirmación e historial. Hice los commits uno por uno, agrupados por tema.
- **Qué se modificó o ajustó:** Los comandos y la forma de aplicar los cambios se adaptaron a mi proyecto en lugar de usar un script automático, para conservar lo que ya tenía.

### Retos y soluciones
- **Respuestas pisadas al cambiar rápido de recurso:** se resolvió con `switchMap` y se cubrió con una prueba que comprueba que las peticiones anteriores quedan canceladas.
- **Una búsqueda sin resultados aparecía como error:** la API devuelve 404 en ese caso; se tradujo a estado vacío.
- **No había forma de quitar el filtro de status:** el *placeholder* del select pasó a ser seleccionable.
- **Tailwind v4 en el historial de Git:** el primer commit del proyecto traía la configuración de v4; se corrigió con un commit `fix:` en lugar de reescribir la historia.
- **No se veía el error de red en el video:** al poner "Sin conexión" en DevTools la tabla seguía mostrando datos. Entendí que el estado de error solo aparece cuando hay una petición nueva, y que el navegador puede responder desde caché. Lo resolví desactivando el caché y pulsando "Actualizar datos".
