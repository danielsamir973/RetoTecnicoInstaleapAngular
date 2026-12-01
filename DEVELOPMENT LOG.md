# Bitácora de Desarrollo (DEVELOPMENT LOG)

## Día 1 — Configuración del Workspace, Tailwind v3 y Componentes Base (`ui-button`, `ui-card`)

### Decisiones de diseño
- Se estructuró el workspace con `projects/ui-lib` y `projects/demo-app` y prefijo `ui-` para mantener separación de responsabilidades y una API pública limpia desde `public-api.ts`.
- Se configuraron todos los componentes como `standalone: true`, con `ChangeDetectionStrategy.OnPush` y Signals (`input()`, `output()`, `computed()`).
- En `ui-button`, se normalizó el tamaño `'lg'` (en el PDF figuraba `'19'`, interpretado como error tipográfico/de lectura).

### Registro de uso de IA (Día 1)
- **Prompt / Solicitud:** Configuración inicial en Linux Mint, estructura del workspace con Angular + Tailwind v3 y creación de `<ui-button>` y `<ui-card>` usando Signals y `OnPush`.
- **Qué se aceptó y por qué:** La separación en `projects/ui-lib` y `projects/demo-app`, el uso de `computed()` para derivar clases/bloqueos sin duplicar lógica y la guardia en `handleClick()` para impedir emisiones cuando `disabled` o `loading` son verdaderos.
- **Qué se modificó / revisó:** Verificar los nombres exactos de archivo generados por el CLI y comprobar que no se usen decoradores legacy (`@Input`/`@Output`) ni `any`.

### Retos y soluciones
- *Pendiente de registrar cualquier incidencia específica al ejecutar `ng build ui-lib` o `git push`.*
## Día 2 — Componentes `ui-select` y `ui-table` Genérica + Public API

### Decisiones de diseño
- Se implementó `<ui-select>` con `model<string | null>(null)` para soportar enlace bidireccional (`[(value)]`) y `output<SelectOption>()` para notificar la selección completa.
- Se diseñó `<ui-table>` como componente genérico (`<T extends object>`) para desacoplar la presentación de los modelos de dominio (`Character`, `Episode`, `Location`) y emitir acciones (`view` / `delete`) hacia el componente padre.
- Se contemplaron explícitamente los estados de error, carga con skeleton rows y vacío, priorizando el mensaje de error si ocurre un fallo.

### Registro de uso de IA (Día 2)
- **Prompt / Solicitud:** Implementación de `<ui-select>` y `<ui-table>` genérica usando Signals API, `OnPush`, JSDoc y cero `any`.
- **Qué se aceptó y por qué:** El uso de `model()` para sincronizar el valor seleccionado, la emisión tipada de `TableAction<T>` y el acceso seguro a propiedades de objetos genéricos sin recurrir a `any`.
- **Qué se modificó / revisó:** Ajustar los nombres de archivo según la generación del CLI y verificar que todo quedara reexportado desde `projects/ui-lib/src/public-api.ts`.

### Retos y soluciones
- En `<ui-table>`, al recibir un tipo genérico `T`, TypeScript exige evitar accesos inseguros o `any`; se resolvió tipando el registro como `Record<string, unknown>` al leer celdas y formateando valores de forma segura.