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
