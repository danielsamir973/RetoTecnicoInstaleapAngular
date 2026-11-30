import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

/** Variantes visuales permitidas para el botón. */
export type ButtonVariant = 'primary' | 'secondary' | 'danger';

/** Tamaños disponibles para el botón. */
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Componente de botón reutilizable construido con Angular Signals y Tailwind CSS v3.
 */
@Component({
  selector: 'ui-button',
  standalone: true,
  templateUrl: './button.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Button {
  /** Texto visible dentro del botón. */
  readonly label = input.required<string>();

  /** Variante visual del botón. */
  readonly variant = input<ButtonVariant>('primary');

  /** Tamaño del botón. */
  readonly size = input<ButtonSize>('md');

  /** Bloquea la interacción del usuario si es verdadero. */
  readonly disabled = input<boolean>(false);

  /** Muestra un spinner y bloquea el clic mientras está en carga. */
  readonly loading = input<boolean>(false);

  /** Evento emitido al hacer clic solo si el botón no está deshabilitado ni cargando. */
  readonly clicked = output<void>();

  /** Indica si el botón no debe aceptar clics. */
  protected readonly isInteractionBlocked = computed(
    () => this.disabled() || this.loading()
  );

  /** Construye las clases de Tailwind según variante, tamaño y estado. */
  protected readonly buttonClasses = computed(() => {
    const base =
      'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2';

    const sizeMap: Record<ButtonSize, string> = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base',
    };

    const variantMap: Record<ButtonVariant, string> = {
      primary:
        'bg-emerald-600 text-white hover:bg-emerald-500 focus:ring-emerald-400',
      secondary:
        'bg-slate-700 text-slate-100 hover:bg-slate-600 focus:ring-slate-400',
      danger:
        'bg-rose-600 text-white hover:bg-rose-500 focus:ring-rose-400',
    };

    const stateClasses = this.isInteractionBlocked()
      ? 'opacity-60 cursor-not-allowed'
      : 'cursor-pointer';

    return `${base} ${sizeMap[this.size()]} ${variantMap[this.variant()]} ${stateClasses}`;
  });

  /**
   * Maneja el clic del usuario y emite `clicked` únicamente si el botón está disponible.
   */
  public handleClick(): void {
    if (this.isInteractionBlocked()) {
      return;
    }
    this.clicked.emit();
  }
}
