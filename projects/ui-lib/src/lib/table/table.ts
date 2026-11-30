import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

/** Define una columna visible dentro de `<ui-table>`. */
export interface TableColumn {
  /** Clave de propiedad a leer de cada fila. */
  key: string;
  /** Título visible en el encabezado de la columna. */
  header: string;
}

/** Tipos de acciones emitidas por cada fila de la tabla. */
export type TableActionType = 'view' | 'delete';

/** Payload emitido cuando se dispara una acción sobre una fila. */
export interface TableAction<T> {
  /** Acción solicitada (`'view'` o `'delete'`). */
  action: TableActionType;
  /** Registro asociado a la fila. */
  row: T;
}

/**
 * Tabla genérica reutilizable con soporte para estados loading (skeleton), empty, error y acciones por fila.
 */
@Component({
  selector: 'ui-table',
  standalone: true,
  templateUrl: './table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Table<T extends object> {
  /** Definición de columnas a mostrar en la tabla. */
  readonly columns = input.required<TableColumn[]>();

  /** Colección genérica de filas a renderizar. */
  readonly rows = input.required<T[]>();

  /** Muestra filas esqueleto (skeleton rows) mientras se cargan los datos. */
  readonly loading = input<boolean>(false);

  /** Mensaje mostrado cuando `rows` está vacío y no hay carga ni error. */
  readonly emptyMessage = input<string>('No hay registros para mostrar.');

  /** Mensaje de error visible cuando ocurre un fallo de red o carga. */
  readonly errorMessage = input<string | null>(null);

  /** Emite `{ action: 'view' | 'delete', row }` al interactuar con los botones de acción. */
  readonly actionTriggered = output<TableAction<T>>();

  /** Filas ficticias para renderizar el estado skeleton durante la carga. */
  protected readonly skeletonRows: number[] = [1, 2, 3, 4, 5];

  /**
   * Emite la acción `'view'` para la fila indicada.
   * @param row Registro seleccionado para ver detalle.
   */
  public onView(row: T): void {
    this.actionTriggered.emit({ action: 'view', row });
  }

  /**
   * Emite la acción `'delete'` para la fila indicada.
   * @param row Registro seleccionado para eliminar.
   */
  public onDelete(row: T): void {
    this.actionTriggered.emit({ action: 'delete', row });
  }

  /**
   * Obtiene de forma segura el valor de una columna dentro de un objeto genérico.
   * @param row Objeto de fila.
   * @param key Clave solicitada.
   * @returns Representación textual del valor o cadena vacía si no existe.
   */
  public getCellValue(row: T, key: string): string {
    const record = row as Record<string, unknown>;
    const val = record[key];

    if (val === null || val === undefined) {
      return '-';
    }

    if (typeof val === 'object') {
      return JSON.stringify(val);
    }

    return String(val);
  }
}
