import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

/** Niveles de elevación visual permitidos para la tarjeta. */
export type CardElevation = 'flat' | 'raised' | 'outlined';

/**
 * Contenedor tipo tarjeta con cabecera interactiva y proyección de contenido vía ng-content.
 */
@Component({
  selector: 'ui-card',
  standalone: true,
  templateUrl: './card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Card {
  /** Título principal en la cabecera de la tarjeta. */
  readonly title = input.required<string>();

  /** Subtítulo opcional debajo del título. */
  readonly subtitle = input<string | null>(null);

  /** Estilo de elevación o borde del contenedor. */
  readonly elevation = input<CardElevation>('outlined');

  /** Se emite cuando el usuario hace clic en la cabecera de la tarjeta. */
  readonly headerClicked = output<void>();

  /** Clases de Tailwind según la elevación configurada. */
  protected readonly containerClasses = computed(() => {
    const base = 'rounded-xl overflow-hidden transition-colors';

    const elevationMap: Record<CardElevation, string> = {
      flat: 'bg-slate-900/70',
      raised: 'bg-slate-900 shadow-lg shadow-black/30',
      outlined: 'bg-slate-900/80 border border-slate-700',
    };

    return `${base} ${elevationMap[this.elevation()]}`;
  });

  /**
   * Emite el evento `headerClicked` cuando se interactúa con el encabezado.
   */
  public onHeaderClick(): void {
    this.headerClicked.emit();
  }
}
