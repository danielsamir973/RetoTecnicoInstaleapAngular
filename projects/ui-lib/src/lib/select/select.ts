import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
} from '@angular/core';

/** Representa una opción disponible dentro de `<ui-select>`. */
export interface SelectOption {
  /** Texto visible para el usuario. */
  label: string;
  /** Valor interno asociado a la opción. */
  value: string;
}

/**
 * Selector desplegable tipado con `model()` para two-way binding y `output()` al cambiar.
 */
@Component({
  selector: 'ui-select',
  standalone: true,
  templateUrl: './select.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Select {
  /** Lista de opciones disponibles para seleccionar. */
  readonly options = input.required<SelectOption[]>();

  /** Etiqueta visible ubicada sobre el selector. */
  readonly label = input.required<string>();

  /** Texto mostrado cuando no hay un valor seleccionado. */
  readonly placeholder = input<string>('Seleccionar una opción');

  /** Indica si el selector está cargando datos. */
  readonly loading = input<boolean>(false);

  /** Bloquea la interacción del selector si es verdadero. */
  readonly disabled = input<boolean>(false);

  /** Valor seleccionado con soporte de enlace bidireccional (`[(value)]`). */
  readonly value = model<string | null>(null);

  /** Emite el objeto `SelectOption` completo cuando cambia la selección. */
  readonly selectionChange = output<SelectOption>();

  /** Determina si el control debe bloquearse. */
  protected readonly isBlocked = computed(
    () => this.disabled() || this.loading()
  );

  /** Clases visuales del elemento `<select>` según estado. */
  protected readonly selectClasses = computed(() => {
    const base =
      'w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-400';

    if (this.isBlocked()) {
      return `${base} border-slate-700 bg-slate-800/70 text-slate-400 cursor-not-allowed`;
    }

    return `${base} border-slate-600 bg-slate-900 text-slate-100 hover:border-emerald-500 cursor-pointer`;
  });

  /**
   * Maneja el cambio de valor en el selector nativo, actualiza `value` y emite `selectionChange`.
   * @param event Evento DOM disparado al cambiar la opción seleccionada.
   */
  public onValueChange(event: Event): void {
    if (this.isBlocked()) {
      return;
    }

    const target = event.target as HTMLSelectElement;
    const selectedValue = target.value === '' ? null : target.value;
    this.value.set(selectedValue);

    if (selectedValue !== null) {
      const matchedOption = this.options().find(
        (opt) => opt.value === selectedValue
      );
      if (matchedOption) {
        this.selectionChange.emit(matchedOption);
      }
    }
  }
}
