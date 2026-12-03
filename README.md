# Instaleap UI · `ui-lib` + Rick & Morty Explorer

Workspace de Angular con una **librería de componentes propia** (`ui-lib`) y una **aplicación demo** (`demo-app`) que la consume para explorar la [Rick and Morty API](https://rickandmortyapi.com/documentation).

- Angular 22 · TypeScript `strict` · Tailwind CSS **v3** · sin librerías externas de componentes.
- Componentes `standalone` con `ChangeDetectionStrategy.OnPush` y **Signals API** (`input()`, `output()`, `model()`). Sin `@Input()` / `@Output()` y sin `any`.
- Detección de cambios *zoneless* (`provideZonelessChangeDetection()`), sin `zone.js`.

## Arquitectura

```
instaleap-ui-workspace/
├── projects/
│   ├── ui-lib/                      ← la librería (prefijo de selectores: ui-)
│   │   └── src/
│   │       ├── public-api.ts        ← ÚNICA puerta de entrada pública
│   │       └── lib/{button,card,select,table}/
│   └── demo-app/                    ← app que consume 'ui-lib' (prefijo: app-)
│       └── src/app/
│           ├── models/              ← interfaces Character, Episode, Location…
│           ├── services/            ← ExplorerStateService (estado con signals + HTTP)
│           └── app.ts / app.html    ← pantalla única del explorador
├── tailwind.config.js               ← paleta "portal" y fuentes del tema
├── tsconfig.json                    ← strict: true, strictTemplates: true y paths
└── angular.json
```

**Cómo fluyen los datos**

```
Usuario ──► <ui-select>/<ui-button>/<ui-table>      (componentes "tontos": solo emiten eventos)
                  │ output()
                  ▼
              App (app.ts)   traduce eventos en llamadas al servicio
                  │
                  ▼
        ExplorerStateService   ◄── ÚNICO lugar con HTTP y estado (signals)
                  │ signals (rows, loading, errorMessage, page, history…)
                  ▼
              app.html  ──► vuelve a pintar los componentes vía input()
```

La demo importa siempre desde `'ui-lib'` (mapeado en `tsconfig.json` → `paths` a `dist/ui-lib`), nunca desde rutas internas.

## Instalación y ejecución

Requisitos: Node.js 20.19+ (o 22 LTS) y npm.

```bash
npm install
ng build ui-lib        # la demo consume el build de la librería (dist/ui-lib)
ng serve demo-app      # abre http://localhost:4200
```

> Si modificas la librería mientras desarrollas, deja `ng build ui-lib --watch` corriendo en otra terminal.

Otros comandos:

```bash
ng test --watch=false  # pruebas unitarias (Vitest) de componentes, servicio y app
ng build demo-app      # build de producción
```

## API de componentes (`ui-lib`)

Todo se importa desde `'ui-lib'`:

```ts
import { Button, Card, Select, Table, SelectOption, TableColumn, TableAction } from 'ui-lib';
```

### `<ui-button>`

| Nombre | Tipo | Defecto | Descripción |
| --- | --- | --- | --- |
| `label` (input, requerido) | `string` | — | Texto visible del botón |
| `variant` (input) | `'primary' \| 'secondary' \| 'danger'` | `'primary'` | Estilo visual |
| `size` (input) | `'sm' \| 'md' \| 'lg'` | `'md'` | Tamaño |
| `disabled` (input) | `boolean` | `false` | Bloquea la interacción |
| `loading` (input) | `boolean` | `false` | Muestra spinner y bloquea el clic |
| `clicked` (output) | `void` | — | Se emite solo si NO está `disabled` ni `loading` |

```html
<ui-button label="Guardar" variant="primary" size="md" [loading]="saving()" (clicked)="save()" />
```

### `<ui-card>`

| Nombre | Tipo | Defecto | Descripción |
| --- | --- | --- | --- |
| `title` (input, requerido) | `string` | — | Título del header |
| `subtitle` (input) | `string \| null` | `null` | Subtítulo opcional |
| `elevation` (input) | `'flat' \| 'raised' \| 'outlined'` | `'outlined'` | Estilo del contenedor |
| `headerClicked` (output) | `void` | — | Se emite al hacer clic (o Enter) en el header |
| `<ng-content>` | — | — | Proyecta contenido arbitrario en el body |

```html
<ui-card title="Rick Sanchez" subtitle="Personaje · Human" elevation="raised" (headerClicked)="onHeader()">
  <p>Contenido proyectado en el body</p>
</ui-card>
```

### `<ui-select>`

| Nombre | Tipo | Defecto | Descripción |
| --- | --- | --- | --- |
| `options` (input, requerido) | `SelectOption[]` | — | Lista `{ label, value }` |
| `label` (input, requerido) | `string` | — | Etiqueta sobre el select |
| `placeholder` (input) | `string` | `'Seleccionar una opción'` | Texto cuando no hay selección. Es seleccionable: elegirlo vuelve el valor a `null` (quita el filtro) |
| `loading` (input) | `boolean` | `false` | Muestra un skeleton en lugar del select |
| `disabled` (input) | `boolean` | `false` | Bloquea la interacción |
| `value` (model) | `string \| null` | `null` | Valor seleccionado, con two-way binding `[(value)]` |
| `selectionChange` (output) | `SelectOption` | — | Emite el objeto completo al elegir una opción |

```html
<ui-select label="Recurso" [options]="resourceOptions" [(value)]="selected" (selectionChange)="onPick($event)" />
```

### `<ui-table>` (genérica: `Table<T extends object>`)

| Nombre | Tipo | Defecto | Descripción |
| --- | --- | --- | --- |
| `columns` (input, requerido) | `TableColumn[]` | — | Columnas `{ key, header }` |
| `rows` (input, requerido) | `T[]` | — | Datos a renderizar |
| `loading` (input) | `boolean` | `false` | Muestra 5 *skeleton rows* en lugar de los datos |
| `emptyMessage` (input) | `string` | `'No hay registros para mostrar.'` | Texto del estado vacío (ilustrado) |
| `errorMessage` (input) | `string \| null` | `null` | Si no es `null`, reemplaza la tabla por un error (`role="alert"`) |
| `actionTriggered` (output) | `TableAction<T>` | — | Emite `{ action: 'view' \| 'delete', row }` |

Prioridad de estados: **error > loading > vacío > datos**. La tabla no conoce el dominio: solo pinta columnas y emite acciones; el padre interpreta qué hacer.

```html
<ui-table [columns]="cols" [rows]="rows()" [loading]="loading()" [errorMessage]="error()"
          emptyMessage="Sin resultados" (actionTriggered)="onAction($event)" />
```

### Modelos exportados

```ts
type ButtonVariant = 'primary' | 'secondary' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';
type CardElevation = 'flat' | 'raised' | 'outlined';
interface SelectOption { label: string; value: string }
interface TableColumn { key: string; header: string }
type TableActionType = 'view' | 'delete';
interface TableAction<T> { action: TableActionType; row: T }
```

## Demo app: el explorador

- **Recurso** (`Characters` preseleccionado · `Episodes` · `Locations`) → pide el endpoint correspondiente.
- **Filtro de status** (`Alive` · `Dead` · `Unknown`) → solo aplica a personajes; se **reinicia** al cambiar de recurso y se puede quitar eligiendo "Todos los estados".
- **Tabla** con *skeleton* al cargar, estado **vacío** ilustrado y estado de **error** con mensaje claro.
- **Paginación** (Anterior / Siguiente): la API entrega 20 registros por página.
- **Ver** abre un modal con `<ui-card>`; el contenido proyectado con `ng-content` cambia según el tipo de recurso.
- **Eliminar** pide confirmación y quita el registro **solo del estado local** (la API no se modifica; al recargar vuelve). `actionTriggered` emite `{ action: 'delete', row }`.
- **Historial de acciones** al final de la página (cambios de recurso, filtros, páginas, ver, eliminar…), máximo 50 entradas.

### `ExplorerStateService`

Concentra el estado y el HTTP. Los componentes solo leen signals y llaman métodos.

| Signal | Descripción |
| --- | --- |
| `activeResource`, `statusFilter` | Recurso y filtro vigentes |
| `rows`, `loading`, `errorMessage` | Datos y estados de la tabla |
| `page`, `totalPages`, `totalCount`, `hasPrev`, `hasNext` | Paginación (`hasPrev/hasNext` son `computed`) |
| `selectedItem` | Registro abierto en el modal de detalle |
| `history` | Historial de acciones (más reciente primero) |
| `columns`, `isStatusFilterSupported` | Derivados (`computed`) del recurso activo |

Métodos públicos: `selectResource`, `setStatusFilter`, `goToPage`, `fetchResources`, `openDetail`, `closeDetail`, `removeItem`, `registerAction`, `clearHistory`.

## Decisiones de diseño

- **Librería desacoplada del dominio.** `ui-table` es genérica; `Character`, `Episode` y `Location` viven solo en `demo-app`.
- **Un único punto de HTTP.** `ExplorerStateService` usa un `Subject` + `switchMap`: si el usuario cambia de recurso o página mientras hay una petición en curso, la anterior se **cancela** y su respuesta nunca pisa a la nueva.
- **Un 404 de la API no es un error.** La API responde 404 cuando una búsqueda no tiene resultados; el servicio lo traduce a estado vacío. El `errorMessage` queda para fallos reales (sin conexión, 5xx).
- **Estado inmutable en signals.** Se usa `update()` con arreglos nuevos (no `push`), para que los signals notifiquen y `OnPush` repinte.
- **Tailwind v3, no v4**, como pide el enunciado: configurado con PostCSS (`.postcssrc.json`) y `tailwind.config.js`, que además define la paleta `portal` (verde de portal de Rick & Morty) y las fuentes Bangers/Nunito.
- **Zoneless.** Sin `zone.js`; con signals + `OnPush` Angular sabe exactamente qué repintar.
- **Sin SSR.** Se eliminó la configuración de SSR que genera el CLI por defecto: no es necesaria para el reto y añadía superficie innecesaria.
- **Type guards** (`isCharacter`, `isEpisode`, `isLocation`) para mostrar el detalle correcto sin `any`.
- **Estados visuales** definidos en todos los componentes: default, hover, focus, disabled, loading y error.

## Pruebas

`ng test --watch=false` ejecuta 30 pruebas con Vitest: los 4 componentes (por ejemplo, que `ui-button` no emite `clicked` si está `disabled` o `loading`), el servicio (404 como vacío, cancelación con `switchMap`, límites de paginación, historial) y la `App`.

## Convención de commits

[Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `refactor:`, `style:`, `test:`, `docs:`, `chore:`.

Más contexto del proceso (decisiones, uso de IA y retos) en [`DEVELOPMENT_LOG.md`](./DEVELOPMENT_LOG.md).
