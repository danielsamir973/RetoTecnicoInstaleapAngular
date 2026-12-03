import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  Button,
  Card,
  Select,
  SelectOption,
  Table,
  TableAction,
} from 'ui-lib';
import {
  Character,
  CharacterStatusFilter,
  Episode,
  ExplorerItem,
  Location,
  ResourceType,
} from './models/rick-and-morty.models';
import { ExplorerStateService } from './services/explorer-state.service';

/**
 * Componente principal de la aplicación demo que integra la librería `ui-lib`
 * con el servicio de estado reactivo de la Rick and Morty API.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Button, Card, Select, Table, DatePipe],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App implements OnInit {
  protected readonly state = inject(ExplorerStateService);

  /** Opciones disponibles para seleccionar el recurso de la API. */
  protected readonly resourceOptions: SelectOption[] = [
    { label: 'Characters', value: 'characters' },
    { label: 'Episodes', value: 'episodes' },
    { label: 'Locations', value: 'locations' },
  ];

  /** Opciones fijas para filtrar por estado (`Alive`, `Dead`, `Unknown`). */
  protected readonly statusOptions: SelectOption[] = [
    { label: 'Alive', value: 'alive' },
    { label: 'Dead', value: 'dead' },
    { label: 'Unknown', value: 'unknown' },
  ];

  /** Registro pendiente de confirmación antes de eliminarlo de la vista actual. */
  protected readonly pendingDeleteItem = signal<ExplorerItem | null>(null);

  /** Inicializa la vista cargando el recurso por defecto (`Characters`). */
  public ngOnInit(): void {
    this.state.fetchResources();
  }

  /**
   * Maneja el cambio del selector de recurso y reinicia el filtro de estado.
   * @param option Opción seleccionada en `<ui-select>`.
   */
  public onResourceSelectionChange(option: SelectOption): void {
    const selectedResource = option.value as ResourceType;
    this.state.selectResource(selectedResource);
  }

  /**
   * Maneja el cambio del filtro de estado (`alive` | `dead` | `unknown`).
   * @param value Valor seleccionado o `null`.
   */
  public onStatusModelChange(value: string | null): void {
    const filterValue = (value ?? '') as CharacterStatusFilter;
    this.state.setStatusFilter(filterValue);
  }

  /**
   * Interpreta las acciones emitidas por `<ui-table>` (`view` o `delete`).
   * @param event Acción y fila emitidas por la tabla.
   */
  public onTableAction(event: TableAction<ExplorerItem>): void {
    if (event.action === 'view') {
      this.state.openDetail(event.row);
    } else if (event.action === 'delete') {
      this.pendingDeleteItem.set(event.row);
      this.state.registerAction(`Solicitud de eliminar: ${event.row.name}`);
    }
  }

  /**
   * Confirma la eliminación del registro pendiente dentro de la lista actual en memoria.
   */
  public confirmDelete(): void {
    const target = this.pendingDeleteItem();
    if (!target) {
      return;
    }

    this.state.removeItem(target);
    this.pendingDeleteItem.set(null);
  }

  /**
   * Cancela la acción de eliminar y cierra el modal de confirmación.
   */
  public cancelDelete(): void {
    this.pendingDeleteItem.set(null);
    this.state.registerAction('Eliminación cancelada');
  }

  /**
   * Recarga manualmente los datos del recurso y filtro actuales.
   */
  public reloadCurrentView(): void {
    this.state.registerAction('Datos actualizados manualmente');
    this.state.fetchResources();
  }

  /** Type guard para identificar si un ítem es un `Character`. */
  protected isCharacter(item: ExplorerItem): item is Character {
    return 'species' in item && 'status' in item;
  }

  /** Type guard para identificar si un ítem es un `Episode`. */
  protected isEpisode(item: ExplorerItem): item is Episode {
    return 'air_date' in item && 'episode' in item;
  }

  /** Type guard para identificar si un ítem es una `Location`. */
  protected isLocation(item: ExplorerItem): item is Location {
    return 'dimension' in item && 'type' in item;
  }

  /** Obtiene un subtítulo descriptivo según el tipo de registro seleccionado. */
  protected getDetailSubtitle(item: ExplorerItem): string {
    if (this.isCharacter(item)) {
      return `Personaje · ${item.species} (${item.status})`;
    }
    if (this.isEpisode(item)) {
      return `Episodio · ${item.episode}`;
    }
    return `Ubicación · ${item.type}`;
  }
}
